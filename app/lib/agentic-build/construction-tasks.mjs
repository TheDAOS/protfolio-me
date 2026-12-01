import { buildAnimationConfig as config } from "./config.mjs";
import { scheduleBuildTasks } from "./task-graph.mjs";

export const workerNames = [
  "frame.01",
  "type.02",
  "media.03",
  "copy.04",
  "controls.05",
  "detail.06",
  "bind.07",
  "check.08",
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
    verify: config.componentVerifyMs,
  };
  const add = (id, worker, kind, target = id, after = []) => {
    tasks.push({ id, worker, kind, target, after, duration: durations[kind] });
    return id;
  };
  return { tasks, add };
}

/** Two finishing workers bind each completed component, never roam over unrelated points. */
export function finishTasks(tasks) {
  const details = tasks.filter((t) => !["rails", "verify"].includes(t.kind));
  details.forEach((task, i) =>
    tasks.push({
      id: `bind-${task.id}`,
      worker: 6 + (i % 2),
      kind: "bind",
      target: task.target,
      after: [task.id],
      duration: config.componentBindMs,
    }),
  );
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
  return text.match(/\s*(?:\S+\s*){1,2}/g) || [text];
}
