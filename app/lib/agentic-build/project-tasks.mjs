import { buildAnimationConfig as config } from "./config.mjs";
import { scheduleBuildTasks } from "./task-graph.mjs";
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
