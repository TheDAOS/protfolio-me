import test from "node:test";
import assert from "node:assert/strict";
import { scheduleBuildTasks } from "../app/lib/agentic-build/task-graph.mjs";
test("dependencies hand off work while independent workers overlap", () => {
  const tasks = scheduleBuildTasks([
    { id: "rails", worker: 0, duration: 600 },
    { id: "slot", worker: 0, duration: 800, after: ["rails"] },
    { id: "image", worker: 2, duration: 1800, after: ["slot"] },
    { id: "title", worker: 1, duration: 500, after: ["rails"] },
    { id: "copy", worker: 1, duration: 900, after: ["title"] },
    { id: "action", worker: 0, duration: 400, after: ["copy", "image"] },
  ]);
  const byId = Object.fromEntries(tasks.map((t) => [t.id, t]));
  assert.equal(byId.image.start, byId.slot.end);
  assert.ok(
    byId.copy.start < byId.image.end && byId.copy.end > byId.image.start,
  );
  assert.equal(byId.action.start, byId.image.end);
  for (const t of tasks)
    for (const dep of t.after || []) assert.ok(t.start >= byId[dep].end);
});
test("a worker cannot manipulate two components at once", () => {
  const tasks = scheduleBuildTasks([
    { id: "a", worker: 1, duration: 800 },
    { id: "b", worker: 1, duration: 300 },
    { id: "c", worker: 2, duration: 600 },
  ]);
  assert.equal(tasks[1].start, 800);
  assert.equal(tasks[2].start, 0);
});
test("invalid graphs fail explicitly rather than leaving invisible content", () => {
  assert.throws(
    () =>
      scheduleBuildTasks([
        { id: "a", worker: 0, duration: 1, after: ["missing"] },
      ]),
    /missing/i,
  );
  assert.throws(
    () =>
      scheduleBuildTasks([
        { id: "a", worker: 0, duration: 1, after: ["b"] },
        { id: "b", worker: 1, duration: 1, after: ["a"] },
      ]),
    /cycle/i,
  );
  assert.throws(
    () =>
      scheduleBuildTasks([
        { id: "a", worker: 0, duration: 1 },
        { id: "a", worker: 1, duration: 2 },
      ]),
    /duplicate/i,
  );
  assert.throws(
    () => scheduleBuildTasks([{ id: "a", worker: 0, duration: -1 }]),
    /duration/i,
  );
});

test("real project recipes cover all parts and fit the section lifecycle", async () => {
  const { projectBuildTasks } =
    await import("../app/lib/agentic-build/project-tasks.mjs");
  const { buildAnimationConfig: config } =
    await import("../app/lib/agentic-build/config.mjs");
  for (const [copies, chips] of [
    [1, 2],
    [4, 3],
    [6, 6],
  ]) {
    const tasks = projectBuildTasks(copies, chips),
      byId = Object.fromEntries(tasks.map((t) => [t.id, t]));
    assert.ok(byId.image.start >= byId.surface.end);
    assert.ok(byId["action-label"].start >= byId.action.end);
    assert.ok(byId.action.start >= byId.image.end);
    assert.equal(
      tasks.filter((t) => t.kind === "copy" && t.id.startsWith("copy-")).length,
      copies,
    );
    assert.equal(
      tasks.filter((t) => t.kind === "chip" && t.id.startsWith("chip-")).length,
      chips,
    );
    assert.ok(
      Math.max(...tasks.map((t) => t.end)) <=
        config.totalMs - config.componentHoldMs,
    );
  }
});
