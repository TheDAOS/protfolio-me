import { startProjectBuild, stopProjectBuild } from "./project-build.mjs";
import { buildAnimationConfig as config } from "./config.mjs";
const active = new WeakMap();
const lanes = [
  { label: "layout.01", roles: ["layout"] },
  { label: "type.02", roles: ["type"] },
  { label: "ui.03", roles: ["media", "controls"] },
];
const smooth = (t) => t * t * (3 - 2 * t);
const transform = (p) =>
  `translate3d(${p.x.toFixed(3)}px,${p.y.toFixed(3)}px,0)`;

/** Each target belongs to one worker. Its clip and the pointer share the same samples. */
export function planParallelBuild(rects, width, height, interaction = false) {
  if (!rects.length || width <= 0 || height <= 0) return [];
  const duration = interaction ? config.interactionBuildMs : config.totalMs;
  const timeScale = duration / config.totalMs;
  return lanes
    .map((lane, index) => {
      const targets = rects.filter((r) => lane.roles.includes(r.role));
      if (!targets.length) return null;
      const begin =
        (config.cursorStartMs + index * config.cursorStaggerMs) * timeScale;
      const finish =
        duration - (config.cursorExitMs + config.cursorDoneMs) * timeScale;
      const slot = (finish - begin) / targets.length;
      const phaseTotal =
        config.cursorTravelMs +
        config.cursorDrawMs +
        config.cursorResetMs +
        config.cursorWorkMs +
        config.cursorVerifyMs;
      const unit = slot / phaseTotal;
      const frames = [];
      const tasks = [];
      let point = { x: targets[0].x + 18, y: targets[0].y + 18 };
      frames.push({ offset: 0, transform: transform(point), opacity: 0 });
      function move(to, at, length, entering = false) {
        const from = point;
        for (let i = 0; i <= config.cursorSamples; i++) {
          const t = i / config.cursorSamples,
            s = smooth(t);
          frames.push({
            offset: (at + t * length) / duration,
            transform: transform({
              x: from.x + (to.x - from.x) * s,
              y: from.y + (to.y - from.y) * s,
            }),
            opacity: entering ? Math.min(1, t * 5) : 1,
          });
        }
        point = to;
      }
      targets.forEach((rect, i) => {
        const at = begin + i * slot;
        const drawAt = at + config.cursorTravelMs * unit;
        const drawMs = config.cursorDrawMs * unit;
        const revealAt = drawAt + drawMs + config.cursorResetMs * unit;
        const revealMs = config.cursorWorkMs * unit;
        const doneAt = revealAt + revealMs;
        const a = { x: rect.x, y: rect.y },
          b = { x: rect.x + rect.width, y: rect.y + rect.height };
        const left = { x: rect.x, y: rect.y + rect.height / 2 },
          right = { x: rect.x + rect.width, y: left.y };
        move(a, at, drawAt - at, i === 0);
        move(b, drawAt, drawMs);
        move(left, drawAt + drawMs, revealAt - drawAt - drawMs);
        move(right, revealAt, revealMs);
        frames.push({
          offset: (at + slot) / duration,
          transform: transform(point),
          opacity: 1,
        });
        const draw = [],
          reveal = [],
          edge = [];
        for (let k = 0; k <= config.cursorSamples; k++) {
          const t = k / config.cursorSamples,
            s = smooth(t),
            remaining = (100 * (1 - s)).toFixed(5);
          draw.push({
            offset: t,
            clipPath: `inset(0 ${remaining}% ${remaining}% 0)`,
          });
          reveal.push({
            offset: t,
            opacity: 1,
            clipPath: `inset(-0.2em ${remaining}% -0.3em -0.05em)`,
          });
          edge.push({
            offset: t,
            transform: `translateX(${(rect.width * s).toFixed(3)}px)`,
          });
        }
        tasks.push({
          rect,
          at,
          drawAt,
          drawMs,
          revealAt,
          revealMs,
          doneAt,
          end: at + slot,
          draw,
          reveal,
          edge,
        });
      });
      frames.push({
        offset: (duration - config.cursorExitMs * timeScale) / duration,
        transform: transform(point),
        opacity: 1,
      });
      frames.push({ offset: 1, transform: transform(point), opacity: 0 });
      return {
        label: lane.label,
        index,
        duration,
        tasks,
        keyframes: [
          ...new Map(
            frames.map((f) => {
              const offset = Number(f.offset.toFixed(9));
              return [offset, { ...f, offset }];
            }),
          ).values(),
        ],
      };
    })
    .filter(Boolean);
}
export function stopParallelBuild(section) {
  stopProjectBuild(section);
  active.get(section)?.();
}

export function startParallelBuild(win, section, interaction = false) {
  stopParallelBuild(section);
  const workspace = section?.querySelector("[data-build-workspace]");
  if (
    !workspace ||
    !config.parallelCursors ||
    win.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !win.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
    ).matches
  )
    return;
  if (section.id === "projects")
    return startProjectBuild(win, section, interaction);
  const origin = section.getBoundingClientRect();
  const rects = [...section.querySelectorAll("[data-build-role]")]
    .filter((el) => !el.closest(".work-panel:not(.is-active)"))
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        role: el.dataset.buildRole,
        label: el.dataset.buildLabel || el.dataset.buildRole,
        x: r.left - origin.left,
        y: r.top - origin.top,
        width: r.width,
        height: r.height,
      };
    })
    .filter((r) => r.width > 0 && r.height > 0);
  const plans = planParallelBuild(
    rects,
    origin.width,
    origin.height,
    interaction,
  );
  if (!plans.length) return;
  const doc = section.ownerDocument,
    animations = [],
    jobs = [],
    fragment = doc.createDocumentFragment();
  const cleanup = () => {
    if (active.get(section) !== cleanup) return;
    active.delete(section);
    animations.forEach((a) => a.cancel());
    workspace.replaceChildren();
    workspace.dataset.active = "false";
  };
  active.set(section, cleanup);
  section.dataset.buildDriven = "true";
  workspace.dataset.active = "true";
  function animate(el, frames, duration, delay = 0) {
    jobs.push(() => {
      const a = el.animate(frames, {
        duration,
        delay,
        fill: "both",
        easing: "linear",
      });
      animations.push(a);
    });
  }
  function labelPhase(parent, text, from, to, total) {
    const span = doc.createElement("span");
    span.textContent = text;
    parent.append(span);
    // Visibility boundaries are discrete; pointer, frame and content motion remain continuous.
    animate(
      span,
      [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: Math.max(0, from / total - 0.00001) },
        { opacity: 1, offset: from / total },
        { opacity: 1, offset: to / total },
        { opacity: 0, offset: Math.min(1, to / total + 0.00001) },
        { opacity: 0, offset: 1 },
      ],
      total,
    );
  }
  for (const plan of plans) {
    const cursor = doc.createElement("div");
    cursor.className = `build-cursor agent-${plan.index}`;
    cursor.dataset.worker = plan.label;
    cursor.innerHTML =
      '<svg viewBox="0 0 24 28" width="24" height="28"><path d="M2 2L20 17L12 18L8 26Z" fill="currentColor" stroke="var(--bg)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    const label = doc.createElement("span");
    label.className = "cursor-label";
    cursor.append(label);
    const owner = doc.createElement("b");
    owner.textContent = plan.label;
    label.append(owner);
    const action = doc.createElement("span");
    action.className = "cursor-action";
    label.append(action);
    animate(cursor, plan.keyframes, plan.duration);
    animate(
      label,
      plan.keyframes.map((frame) => {
        const x = Number(frame.transform.match(/translate3d\(([-\d.]+)/)[1]);
        return {
          offset: frame.offset,
          transform: `translateX(${Math.min(0, origin.width - x - 240)}px)`,
        };
      }),
      plan.duration,
    );
    for (const task of plan.tasks) {
      const { rect } = task;
      const frame = doc.createElement("div");
      frame.className = `agent-target agent-${plan.index}`;
      Object.assign(frame.style, {
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      });
      const edge = doc.createElement("i");
      edge.className = `agent-reveal-edge agent-${plan.index}`;
      Object.assign(edge.style, {
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        height: `${rect.height}px`,
      });
      const badge = doc.createElement("span");
      badge.className = `agent-complete agent-${plan.index}`;
      badge.textContent = `✓ ${rect.label}`;
      Object.assign(badge.style, {
        left: `${rect.x}px`,
        top: `${Math.max(0, rect.y - 25)}px`,
      });
      fragment.append(frame, edge, badge);
      animate(frame, task.draw, task.drawMs, task.drawAt);
      animate(
        frame,
        [
          { opacity: 0, offset: 0 },
          {
            opacity: 0,
            offset: Math.max(0, task.drawAt / plan.duration - 0.00001),
          },
          { opacity: 0.65, offset: task.drawAt / plan.duration },
          { opacity: 0.65, offset: task.doneAt / plan.duration },
          {
            opacity: 0,
            offset: Math.min(
              1,
              (task.doneAt +
                (config.cursorVerifyMs * plan.duration) / config.totalMs) /
                plan.duration,
            ),
          },
          { opacity: 0, offset: 1 },
        ],
        plan.duration,
      );
      if (!interaction)
        animate(
          rect.el,
          [
            ...task.reveal.slice(0, -1),
            {
              ...task.reveal.at(-1),
              clipPath: "inset(-0.2em -0.05em -0.3em -0.05em)",
            },
          ],
          task.revealMs,
          task.revealAt,
        );
      animate(edge, task.edge, task.revealMs, task.revealAt);
      animate(
        edge,
        [
          { opacity: 0, offset: 0 },
          {
            opacity: 0,
            offset: Math.max(0, task.revealAt / plan.duration - 0.00001),
          },
          { opacity: 1, offset: task.revealAt / plan.duration },
          { opacity: 1, offset: task.doneAt / plan.duration },
          {
            opacity: 0,
            offset: Math.min(1, task.doneAt / plan.duration + 0.00001),
          },
          { opacity: 0, offset: 1 },
        ],
        plan.duration,
      );
      animate(
        badge,
        [
          { opacity: 0, offset: 0 },
          {
            opacity: 0,
            offset: Math.max(0, task.doneAt / plan.duration - 0.00001),
          },
          {
            opacity: 1,
            offset: Math.min(1, (task.doneAt + 100) / plan.duration),
          },
          { opacity: 1, offset: 1 },
        ],
        plan.duration,
      );
      const name = rect.label;
      labelPhase(
        action,
        `drag frame · ${name}`,
        task.at,
        task.revealAt,
        plan.duration,
      );
      labelPhase(
        action,
        `${interaction ? "check" : rect.role === "type" ? "write" : rect.role === "media" ? "render" : "place"} · ${name}`,
        task.revealAt,
        task.doneAt,
        plan.duration,
      );
      const last = task === plan.tasks.at(-1);
      labelPhase(
        action,
        `✓ ${name} ready`,
        task.doneAt,
        last ? plan.duration : task.end,
        plan.duration,
      );
    }
    // Cursors render over their targets and labels, never behind the reveal edge.
    fragment.append(cursor);
  }
  workspace.append(fragment);
  jobs.forEach((job) => job());
  // One shared document-timeline origin prevents drift between actual content and its tool.
  const epoch = doc.timeline.currentTime;
  animations.forEach((a) => {
    a.startTime = epoch;
  });
  Promise.all(animations.map((a) => a.finished)).then(cleanup, () => {});
}
