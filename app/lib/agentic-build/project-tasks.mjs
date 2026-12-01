import { buildAnimationConfig as config } from "./config.mjs";
import { taskBuilder, finishTasks } from "./construction-tasks.mjs";
import { scheduleBuildTasks } from "./task-graph.mjs";

export function projectBuildTasks(
  copyCount,
  chipCount,
  interaction = false,
  tabCount = 3,
) {
  if (interaction)
    return scheduleBuildTasks(
      [
        "surface",
        "title",
        "image",
        "meta",
        "action",
        "tabs",
        "copy-0",
        "chip-0",
      ].map((target, worker) => ({
        id: `inspect-${target}`,
        worker,
        kind: "inspect",
        target,
        duration: config.interactionBuildMs,
      })),
    );
  const { tasks, add } = taskBuilder();
  add("rails", 0, "rails", "stage");
  add("heading", 1, "text");
  add("surface", 0, "surface", "surface", ["rails"]);
  add("image", 2, "media", "image", ["surface"]);
  add("title", 1, "text", "title", ["heading"]);
  add("tabs", 4, "control", "tabs", ["rails"]);
  for (let i = 0; i < tabCount; i++) {
    add(`tab-${i}`, 4, "control", `tab-${i}`, ["tabs"]);
    add(`tab-number-${i}`, 5, "copy", `tab-number-${i}`, [`tab-${i}`]);
    add(`tab-label-${i}`, 5, "copy", `tab-label-${i}`, [`tab-${i}`]);
    add(`tab-status-${i}`, 5, "copy", `tab-status-${i}`, [`tab-${i}`]);
    add(`tab-cross-${i}`, 5, "chip", `tab-cross-${i}`, [`tab-label-${i}`]);
  }
  let previous = "title";
  for (let i = 0; i < copyCount; i++)
    previous = add(`copy-${i}`, 3, "copy", `copy-${i}`, [previous]);
  add("meta", 5, "text", "meta", ["rails"]);
  for (let i = 0; i < chipCount; i++)
    add(`chip-${i}`, 0, "chip", `chip-${i}`, ["title"]);
  add("action", 4, "control", "action", ["image", previous]);
  add("action-label", 1, "text", "action-label", ["action"]);
  return finishTasks(tasks);
}
