import { buildAnimationConfig as config } from "./config.mjs";
import { collectSectionScene } from "./section-scenes.mjs";
import { localizeWorkers } from "./worker-locality.mjs";
const scenes = new WeakMap();
const ease = "cubic-bezier(.22,.75,.2,1)";
const translate = (p) => `translate3d(${p.x}px,${p.y}px,0)`;
export function stopComponentBuild(section) {
  scenes.get(section)?.();
}

export function pauseComponentBuild(section) {
  scenes.get(section)?.pause();
}
export function resumeComponentBuild(section) {
  scenes.get(section)?.resume();
}

export function startComponentBuild(win, section, interaction = false) {
  stopComponentBuild(section);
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
  const scene = collectSectionScene(section, interaction);
  if (!scene || Object.values(scene.elements).some((el) => !el)) return;
  const {
    elements,
    tasks: plannedTasks,
    mirrors = new Map(),
    workerNames: plannedNames,
  } = scene;
  // Freeze only the assembling toolkit, then measure all of its final boxes together.
  section.dataset.buildDriven = "true";
  section.dataset.buildRecipe = "components";
  const origin = section.getBoundingClientRect();
  // Read every final box before introducing any transform or overlay.
  const boxes = Object.fromEntries(
    Object.entries(elements).map(([key, el]) => {
      const r = el.getBoundingClientRect(),
        first = el.getClientRects()[0] || r;
      return [
        key,
        {
          x: r.x - origin.x,
          y: r.y - origin.y,
          width: r.width,
          height: r.height,
          baseline: {
            x: first.x - origin.x + 4,
            y: first.bottom - origin.y - 4,
            width: first.width,
          },
        },
      ];
    }),
  );
  // Responsive-only hidden details have no physical work location. Keep schedule dependencies, skip their rendering.
  const visibleTasks = plannedTasks.filter(
    (t) => boxes[t.target].width > 0 && boxes[t.target].height > 0,
  );
  if (!visibleTasks.length) return;
  const cursorPoint = (task) => {
    const b = boxes[task.target];
    return task.kind === "surface"
      ? { x: b.x + b.width, y: b.y + b.height }
      : task.kind === "media"
        ? { x: b.x + b.width * 0.82, y: b.y + b.height * 0.16 }
        : task.kind === "rails"
          ? { x: b.x + b.width, y: b.y }
          : b.baseline;
  };
  const geometry = (task) => {
    const b = boxes[task.target],
      end = cursorPoint(task);
    if (task.kind === "lineX" || task.kind === "lineY")
      return {
        entry: { x: b.x, y: b.y },
        exit: {
          x: b.x + (task.kind === "lineX" ? b.width : 0),
          y: b.y + (task.kind === "lineY" ? b.height : 0),
        },
      };
    if (task.kind === "resize" || task.kind === "expand")
      return {
        entry: {
          x: b.x + b.width * config.adjustmentScale,
          y:
            b.y +
            b.height * (task.kind === "resize" ? config.adjustmentScale : 1),
        },
        exit: { x: b.x + b.width, y: b.y + b.height },
      };
    if (task.kind === "surface")
      return { entry: { x: end.x, y: b.y + b.height * 0.025 }, exit: end };
    return { entry: end, exit: end };
  };
  const { tasks, workerNames } = localizeWorkers(
    visibleTasks,
    geometry,
    plannedNames,
    config.workerLocalRadiusPx,
  );
  const total = Math.max(...tasks.map((t) => t.end)) + config.cursorExitMs;
  const doc = section.ownerDocument,
    fragment = doc.createDocumentFragment(),
    jobs = [],
    animations = [];
  const cleanup = () => {
    if (scenes.get(section) !== cleanup) return;
    scenes.delete(section);
    animations.forEach((a) => a.cancel());
    workspace.replaceChildren();
    workspace.dataset.active = "false";
  };
  let suspended = [];
  cleanup.pause = () => {
    suspended = animations.filter(
      (a) => a.playState === "running" || a.pending,
    );
    suspended.forEach((a) => a.pause());
  };
  cleanup.resume = () => {
    suspended.forEach((a) => a.play());
    suspended = [];
  };
  scenes.set(section, cleanup);
  section.dataset.buildDriven = "true";
  section.dataset.buildRecipe = "components";
  workspace.dataset.active = "true";
  const animate = (el, frames, duration, delay = 0, easing = ease) =>
    jobs.push(() => {
      for (const target of [el, ...(mirrors.get(el) || [])]) {
        const a = target.animate(frames, {
          duration,
          delay,
          fill: "both",
          easing,
        });
        a.id = `component:${target.dataset.componentPart || target.className}`;
        animations.push(a);
      }
    });
  const add = (tag, className, box) => {
    const el = doc.createElement(tag);
    el.className = className;
    if (box)
      Object.assign(el.style, {
        left: `${box.x}px`,
        top: `${box.y}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
      });
    fragment.append(el);
    return el;
  };
  const visibility = (el, from, to = total, opacity = 1) =>
    animate(
      el,
      [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: Math.max(0, from / total - 0.000001) },
        { opacity, offset: from / total },
        {
          opacity,
          offset: Math.max(
            from / total,
            (to - config.interactionFrameMs) / total,
          ),
        },
        { opacity: 0, offset: to / total },
        { opacity: 0, offset: 1 },
      ],
      total,
      0,
      "linear",
    );
  // Each rail has its own transform origin; none is a content mask.
  const rails = (box) => [
    { x: box.x, y: box.y, width: box.width, height: 1, axis: "X" },
    { x: box.x, y: box.y, width: 1, height: box.height, axis: "Y" },
    { x: box.x + box.width, y: box.y, width: 1, height: box.height, axis: "Y" },
    { x: box.x, y: box.y + box.height, width: box.width, height: 1, axis: "X" },
  ];
  const cursorFrames = workerNames.map(() => []);
  const workerEnds = workerNames.map(() => 0);
  let previousPoints = workerNames.map(() => null);
  for (const task of tasks) {
    const el = elements[task.target],
      b = boxes[task.target];
    const travel = Math.min(config.componentTravelMs, task.duration * 0.3);
    const actionAt = task.start + travel,
      actionMs = task.duration - travel;
    const destination = cursorPoint(task);
    const points = cursorFrames[task.worker];
    const from = previousPoints[task.worker] || {
      x: geometry(task).entry.x - 18,
      y: geometry(task).entry.y - 18,
    };
    const idle = task.start - workerEnds[task.worker] > config.workerIdleMs;
    if (points.length && idle)
      points.push({
        offset: (workerEnds[task.worker] + config.workerIdleMs) / total,
        transform: translate(from),
        opacity: 0,
      });
    if (!points.length)
      points.push({ offset: 0, transform: translate(from), opacity: 0 });
    points.push({
      offset: task.start / total,
      transform: translate(from),
      opacity: previousPoints[task.worker] && !idle ? 1 : 0,
    });
    if (["resize", "expand"].includes(task.kind)) {
      const scale = config.adjustmentScale;
      const twoAxes = task.kind === "resize";
      const final = { x: b.x + b.width, y: b.y + b.height };
      const picked = {
        x: b.x + b.width * scale,
        y: twoAxes ? b.y + b.height * scale : final.y,
      };
      const small = twoAxes ? `scale(${scale})` : `scaleX(${scale})`;
      // One timeline owns both placement and adjustment; the cursor grips the real lower corner.
      for (const [fraction, point] of [
        [0, picked],
        [config.adjustmentHoldUntil, picked],
        [config.adjustmentSettleAt, final],
      ])
        points.push({
          offset: (actionAt + actionMs * fraction) / total,
          transform: translate(point),
          opacity: 1,
          easing: ease,
        });
      Object.assign(destination, final);
      animate(
        el,
        [
          { opacity: 0, transform: small, offset: 0 },
          { opacity: 1, transform: small, offset: config.adjustmentPlaceAt },
          {
            opacity: 1,
            transform: small,
            offset: config.adjustmentHoldUntil,
            easing: ease,
          },
          {
            opacity: 1,
            transform: "scale(1)",
            offset: config.adjustmentSettleAt,
          },
          { opacity: 1, transform: "scale(1)", offset: 1 },
        ],
        actionMs,
        actionAt,
        "linear",
      );
    } else if (task.kind === "lineX" || task.kind === "lineY") {
      const axis = task.kind === "lineX" ? "X" : "Y";
      const start = { x: b.x, y: b.y };
      Object.assign(destination, {
        x: b.x + (axis === "X" ? b.width : 0),
        y: b.y + (axis === "Y" ? b.height : 0),
      });
      points.push({
        offset: actionAt / total,
        transform: translate(start),
        opacity: 1,
        easing: ease,
      });
      animate(
        el,
        [
          { opacity: 1, transform: `scale${axis}(0)` },
          { opacity: 1, transform: `scale${axis}(1)` },
        ],
        actionMs,
        actionAt,
      );
    } else if (task.kind === "media") {
      const scale = config.componentMediaScale,
        dx = b.width * 0.08,
        dy = b.height * 0.04;
      const picked = {
        x: b.x + b.width / 2 + (destination.x - b.x - b.width / 2) * scale + dx,
        y:
          b.y +
          b.height / 2 +
          (destination.y - b.y - b.height / 2) * scale +
          dy,
      };
      points.push({
        offset: actionAt / total,
        transform: translate(picked),
        opacity: 1,
        easing: ease,
      });
      points.push({
        offset: (actionAt + actionMs * 0.2) / total,
        transform: translate(picked),
        opacity: 1,
        easing: ease,
      });
      points.push({
        offset: (actionAt + actionMs * 0.85) / total,
        transform: translate(destination),
        opacity: 1,
      });
      animate(
        el,
        [
          {
            opacity: 0,
            transform: `translate3d(${dx}px,${dy}px,0) scale(${scale})`,
            offset: 0,
          },
          {
            opacity: 1,
            transform: `translate3d(${dx}px,${dy}px,0) scale(${scale})`,
            offset: 0.12,
          },
          {
            opacity: 1,
            transform: `translate3d(${dx}px,${dy}px,0) scale(${scale})`,
            offset: 0.2,
            easing: ease,
          },
          {
            opacity: 1,
            transform: "translate3d(0,0,0) scale(1)",
            offset: 0.85,
          },
          { opacity: 1, transform: "translate3d(0,0,0) scale(1)", offset: 1 },
        ],
        actionMs,
        actionAt,
        "linear",
      );
    } else {
      points.push({
        offset: actionAt / total,
        transform: translate(destination),
        opacity: 1,
      });
      if (task.kind === "rails") {
        for (const [index, line] of rails(b).entries()) {
          const guide = add("i", `component-rail agent-${task.worker}`, line);
          animate(
            guide,
            [
              { transform: `scale${line.axis}(0)` },
              { transform: `scale${line.axis}(1)` },
            ],
            actionMs * 0.65,
            actionAt + index * actionMs * 0.06,
          );
          visibility(
            guide,
            actionAt,
            Math.min(total, task.end + config.componentSurfaceMs),
            0.4,
          );
        }
      } else if (task.kind === "surface") {
        points[points.length - 1].transform = translate({
          x: destination.x,
          y: b.y + b.height * 0.025,
        });
        points[points.length - 1].easing = ease;
        animate(
          el,
          [
            { opacity: 0, transform: "scaleY(.025)" },
            { opacity: 1, transform: "scaleY(1)" },
          ],
          actionMs,
          actionAt,
        );
      } else if (task.kind === "row") {
        points[points.length - 1].transform = translate({
          x: destination.x + config.componentOffsetPx,
          y: destination.y,
        });
        points[points.length - 1].easing = ease;
        animate(
          el,
          [
            {
              opacity: 0,
              transform: `translateX(${config.componentOffsetPx}px)`,
            },
            { opacity: 1, transform: "translateX(0)" },
          ],
          actionMs,
          actionAt,
        );
      } else if (task.kind === "copy") {
        // Inline chunks keep original wrapping and spacing; compose clauses, never swipe them.
        animate(
          el,
          [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }],
          actionMs,
          actionAt,
        );
      } else if (task.kind === "text") {
        animate(
          el,
          [
            {
              opacity: 0,
              transform: `translateY(${config.componentOffsetPx / 2}px)`,
            },
            { opacity: 1, transform: "translateY(0)", offset: 0.65 },
            { opacity: 1, transform: "translateY(0)" },
          ],
          actionMs,
          actionAt,
        );
      } else if (task.kind === "chip") {
        const lifted = {
          x: b.x + b.width / 2 + (destination.x - b.x - b.width / 2) * 0.85,
          y:
            b.y +
            b.height / 2 +
            (destination.y - b.y - b.height / 2) * 0.85 -
            config.componentOffsetPx,
        };
        points[points.length - 1].transform = translate(lifted);
        points[points.length - 1].easing = ease;
        points.push({
          offset: (actionAt + actionMs * 0.75) / total,
          transform: translate(destination),
          opacity: 1,
        });
        animate(
          el,
          [
            {
              opacity: 0,
              transform: `translateY(-${config.componentOffsetPx}px) scale(.85)`,
            },
            { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.75 },
            { opacity: 1, transform: "translateY(0) scale(1)" },
          ],
          actionMs,
          actionAt,
        );
      } else if (task.kind === "control") {
        animate(
          el,
          [
            { opacity: 0, transform: "scaleX(.1)" },
            { opacity: 1, transform: "scaleX(1)", offset: 0.75 },
            { opacity: 1, transform: "scaleX(1)" },
          ],
          actionMs,
          actionAt,
        );
      }
    }
    points.push({
      offset: task.end / total,
      transform: translate(destination),
      opacity: 1,
    });
    previousPoints[task.worker] = destination;
    workerEnds[task.worker] = task.end;
  }
  for (let worker = 0; worker < workerNames.length; worker++) {
    const frames = cursorFrames[worker];
    if (!frames.length) continue;
    const cursor = add("div", `build-cursor component-cursor agent-${worker}`);
    cursor.dataset.worker = workerNames[worker];
    cursor.dataset.tasks = tasks
      .filter((task) => task.worker === worker)
      .map((task) => task.id)
      .join(" ");
    cursor.innerHTML =
      '<svg viewBox="0 0 24 28" width="24" height="28"><path d="M0 0L18 15L10 16L6 24Z" fill="currentColor" stroke="var(--bg)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    const label = doc.createElement("span");
    label.className = "cursor-label";
    label.textContent = workerNames[worker];
    cursor.append(label);
    const final = previousPoints[worker];
    const doneAt = Math.min(total, workerEnds[worker] + config.workerIdleMs);
    frames.push(
      { offset: doneAt / total, transform: translate(final), opacity: 0 },
      { offset: 1, transform: translate(final), opacity: 0 },
    );
    const normalized = [
      ...new Map(
        frames.map((f) => {
          const offset = Number(f.offset.toFixed(9));
          return [offset, { ...f, offset }];
        }),
      ).values(),
    ].sort((a, b) => a.offset - b.offset);
    animate(cursor, normalized, total, 0, "linear");
    animate(
      label,
      normalized.map((f) => ({
        offset: f.offset,
        transform: `translateX(${Math.min(0, origin.width - Number(f.transform.match(/translate3d\(([-\d.]+)/)[1]) - 180)}px)`,
      })),
      total,
      0,
      "linear",
    );
  }
  workspace.append(fragment);
  try {
    jobs.forEach((job) => job());
    const epoch = doc.timeline.currentTime;
    animations.forEach((a) => {
      a.startTime = epoch;
    });
    Promise.all(animations.map((a) => a.finished)).then(cleanup, () => {});
  } catch (error) {
    cleanup();
    throw error;
  }
  return total;
}
