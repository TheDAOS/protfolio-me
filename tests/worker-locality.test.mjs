import test from "node:test";
import assert from "node:assert/strict";
import { localizeWorkers } from "../app/lib/agentic-build/worker-locality.mjs";
test("connected frame jobs retain ownership, distant jobs hand off without changing dependencies", () => {
  const tasks = [
    { id: "top", worker: 0, start: 0, end: 500 },
    { id: "right", worker: 0, start: 500, end: 1000 },
    { id: "left", worker: 0, start: 1000, end: 1500 },
    { id: "bottom", worker: 0, start: 1500, end: 2000 },
  ];
  const points = {
    top: [
      { x: 0, y: 0 },
      { x: 1280, y: 0 },
    ],
    right: [
      { x: 1280, y: 0 },
      { x: 1280, y: 400 },
    ],
    left: [
      { x: 0, y: 0 },
      { x: 0, y: 400 },
    ],
    bottom: [
      { x: 0, y: 400 },
      { x: 1280, y: 400 },
    ],
  };
  const result = localizeWorkers(
    tasks,
    (t) => ({ entry: points[t.id][0], exit: points[t.id][1] }),
    ["frame.01"],
    240,
  );
  assert.deepEqual(
    result.tasks.map((t) => t.worker),
    [0, 0, 1, 1],
  );
  assert.deepEqual(
    result.tasks.map((t) => ({ ...t, worker: 0 })),
    tasks,
  );
  assert.deepEqual(result.workerNames, ["frame.01", "frame.02"]);
});
