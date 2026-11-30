import { buildAnimationConfig as config } from "./config.mjs";
import { scheduleBuildTasks } from "./task-graph.mjs";
const scenes = new WeakMap();
const workerNames = ["layout.01", "type.02", "media.03"];
const ease = "cubic-bezier(.22,.75,.2,1)";
const translate = (p) => `translate3d(${p.x}px,${p.y}px,0)`;

/** A real project is built from distinct operations and explicit handoffs. */
export function projectBuildTasks(copyCount, chipCount, interaction = false) {
  if (interaction)
    return scheduleBuildTasks([
      {
        id: "inspect-layout",
        worker: 0,
        kind: "inspect",
        target: "surface",
        duration: config.interactionBuildMs,
      },
      {
        id: "inspect-copy",
        worker: 1,
        kind: "inspect",
        target: "title",
        duration: config.interactionBuildMs,
      },
      {
        id: "inspect-media",
        worker: 2,
        kind: "inspect",
        target: "image",
        duration: config.interactionBuildMs,
      },
    ]);
  const tasks = [
    {
      id: "rails",
      worker: 0,
      kind: "rails",
      target: "stage",
      duration: config.componentRailsMs,
    },
    {
      id: "heading",
      worker: 1,
      kind: "text",
      target: "heading",
      duration: config.componentHeadingMs,
    },
    {
      id: "surface",
      worker: 0,
      kind: "surface",
      target: "surface",
      after: ["rails"],
      duration: config.componentSurfaceMs,
    },
    {
      id: "image",
      worker: 2,
      kind: "media",
      target: "image",
      after: ["surface"],
      duration: config.componentMediaMs,
    },
    {
      id: "title",
      worker: 1,
      kind: "text",
      target: "title",
      after: ["rails"],
      duration: config.componentHeadingMs,
    },
    {
      id: "tabs",
      worker: 0,
      kind: "control",
      target: "tabs",
      after: ["surface"],
      duration: config.componentActionMs,
    },
  ];
  let previous = "title";
  for (let i = 0; i < copyCount; i++) {
    const id = `copy-${i}`;
    tasks.push({
      id,
      worker: 1,
      kind: "copy",
      target: id,
      after: [previous],
      duration: config.componentTextMs,
    });
    previous = id;
  }
  tasks.push({
    id: "meta",
    worker: 1,
    kind: "text",
    target: "meta",
    after: [previous],
    duration: config.componentTextMs,
  });
  let lastChip = "tabs";
  for (let i = 0; i < chipCount; i++) {
    const id = `chip-${i}`;
    tasks.push({
      id,
      worker: 0,
      kind: "chip",
      target: id,
      after: ["title", lastChip],
      duration: config.componentChipMs,
    });
    lastChip = id;
  }
  tasks.push({
    id: "action",
    worker: 0,
    kind: "control",
    target: "action",
    after: ["image", "meta", lastChip],
    duration: config.componentActionMs,
  });
  tasks.push({
    id: "action-label",
    worker: 1,
    kind: "text",
    target: "action-label",
    after: ["action"],
    duration: config.componentTextMs,
  });
  tasks.push({
    id: "verify",
    worker: 0,
    kind: "verify",
    target: "stage",
    after: ["action-label"],
    duration: config.componentVerifyMs,
  });
  const scheduled = scheduleBuildTasks(tasks);
  const available =
    config.totalMs - config.componentHoldMs - config.cursorExitMs;
  const scale = Math.min(
    1,
    available / Math.max(...scheduled.map((t) => t.end)),
  );
  return scheduled.map((t) => ({
    ...t,
    start: t.start * scale,
    end: t.end * scale,
    duration: t.duration * scale,
  }));
}
export function stopProjectBuild(section) {
  scenes.get(section)?.();
}

export function startProjectBuild(win, section, interaction = false) {
  stopProjectBuild(section);
  const panel = section.querySelector(".work-panel.is-active");
  const workspace = section.querySelector("[data-build-workspace]");
  if (!panel || !workspace) return;
  const elements = {
    stage: panel,
    surface: panel.querySelector(".project-image"),
    image: panel.querySelector('[data-component-part="image"]'),
    heading: section.querySelector(".work-heading"),
    tabs: section.querySelector(".project-tabs"),
    title: panel.querySelector('[data-component-part="title"]'),
    meta: panel.querySelector('[data-component-part="meta"]'),
    action: panel.querySelector(".project-source,.private-label"),
    "action-label": panel.querySelector('[data-component-part="action-label"]'),
  };
  const copies = [...panel.querySelectorAll('[data-component-part="copy"]')],
    chips = [...panel.querySelectorAll('[data-component-part="chip"]')];
  copies.forEach((el, i) => (elements[`copy-${i}`] = el));
  chips.forEach((el, i) => (elements[`chip-${i}`] = el));
  if (Object.values(elements).some((el) => !el)) return;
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
          },
        },
      ];
    }),
  );
  const tasks = projectBuildTasks(copies.length, chips.length, interaction);
  const total = interaction ? config.interactionBuildMs : config.totalMs;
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
  scenes.set(section, cleanup);
  section.dataset.buildDriven = "true";
  section.dataset.buildRecipe = "components";
  workspace.dataset.active = "true";
  const animate = (el, frames, duration, delay = 0, easing = ease) =>
    jobs.push(() => {
      const a = el.animate(frames, { duration, delay, fill: "both", easing });
      a.id = `component:${el.dataset.componentPart || el.className}`;
      animations.push(a);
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
  const cursorFrames = [[], [], []];
  let previousPoints = workerNames.map(() => null);
  const cursorPoint = (task) => {
    const b = boxes[task.target];
    return task.kind === "surface"
      ? { x: b.x + b.width, y: b.y + b.height }
      : task.kind === "media"
        ? { x: b.x + b.width * 0.82, y: b.y + b.height * 0.16 }
        : task.kind === "rails" || task.kind === "verify"
          ? { x: b.x + b.width, y: b.y }
          : b.baseline;
  };
  for (const task of tasks) {
    const el = elements[task.target],
      b = boxes[task.target];
    const travel = Math.min(config.componentTravelMs, task.duration * 0.3);
    const actionAt = task.start + travel,
      actionMs = task.duration - travel;
    const destination = cursorPoint(task);
    const points = cursorFrames[task.worker];
    const from = previousPoints[task.worker] || {
      x: destination.x - 18,
      y: destination.y - 18,
    };
    if (!points.length)
      points.push({ offset: 0, transform: translate(from), opacity: 0 });
    points.push({
      offset: task.start / total,
      transform: translate(from),
      opacity: previousPoints[task.worker] ? 1 : 0,
    });
    if (task.kind === "media") {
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
      if (
        task.kind === "rails" ||
        task.kind === "verify" ||
        task.kind === "inspect"
      ) {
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
            task.kind === "rails"
              ? Math.min(total, task.end + config.componentSurfaceMs)
              : Math.min(total, task.end + config.componentHoldMs),
            task.kind === "rails" ? 0.4 : 0.7,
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
      if (!["rails", "verify", "inspect"].includes(task.kind)) {
        const tap = add("i", `component-contact agent-${task.worker}`, {
          x: destination.x - 5,
          y: destination.y - 5,
          width: 10,
          height: 10,
        });
        animate(
          tap,
          [
            { opacity: 0, transform: "scale(.5)" },
            { opacity: 0.9, transform: "scale(1)", offset: 0.3 },
            { opacity: 0, transform: "scale(1.6)" },
          ],
          Math.min(actionMs, config.componentChipMs),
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
  }
  for (let worker = 0; worker < 3; worker++) {
    const frames = cursorFrames[worker];
    if (!frames.length) continue;
    const cursor = add("div", `build-cursor component-cursor agent-${worker}`);
    cursor.dataset.worker = workerNames[worker];
    cursor.innerHTML =
      '<svg viewBox="0 0 24 28" width="24" height="28"><path d="M2 2L20 17L12 18L8 26Z" fill="currentColor" stroke="var(--bg)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    const label = doc.createElement("span");
    label.className = "cursor-label";
    label.textContent = workerNames[worker];
    cursor.append(label);
    const final = previousPoints[worker];
    frames.push(
      {
        offset:
          (total - config.cursorExitMs * (total / config.totalMs)) / total,
        transform: translate(final),
        opacity: 1,
      },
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
}
