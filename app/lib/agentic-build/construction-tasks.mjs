import { buildAnimationConfig as config } from "./config.mjs";
import { scheduleBuildTasks } from "./task-graph.mjs";

export const workerNames = [
  "frame.01",
  "type.02",
  "media.03",
  "copy.04",
  "controls.05",
  "detail.06",
  "toolkit.07",
  "grid.08",
  "web.09",
  "mobile.10",
];

export function taskBuilder() {
  const tasks = [];
  const durations = {
    rails: config.componentRailsMs,
    surface: config.componentSurfaceMs,
    media: config.componentMediaMs,
    text: config.componentHeadingMs,
    copy: config.componentTextMs,
    chip: config.componentChipMs,
    control: config.componentActionMs,
    row: config.componentActionMs,
    resize: config.componentResizeMs,
    expand: config.componentExpandMs,
    lineX: config.componentLineMs,
    lineY: config.componentLineMs,
  };
  const add = (id, worker, kind, target = id, after = []) => {
    tasks.push({ id, worker, kind, target, after, duration: durations[kind] });
    return id;
  };
  return { tasks, add };
}

/** Schedule only operations that construct a real DOM part. */
export function finishTasks(tasks) {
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

/** Exact whitespace stays in the DOM; compose short phrases without reflow or character typing.
 * @param {string} text
 * @returns {string[]}
 */
export function splitBuildCopy(text) {
  const clauses = text.split(/(?<=[,;.!?])(?=\s)|(?=\s+and\s+)/);
  const groups = [];
  let pending = "";
  for (const clause of clauses) {
    pending += clause;
    if (pending.trim().split(/\s+/).length >= 5) {
      groups.push(pending);
      pending = "";
    }
  }
  if (pending) {
    if (groups.length && pending.trim().split(/\s+/).length < 4)
      groups[groups.length - 1] += pending;
    else groups.push(pending);
  }
  return groups.length ? groups : [text];
}
