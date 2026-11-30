import test from "node:test";
import assert from "node:assert/strict";
import { planParallelBuild } from "../app/lib/agentic-build/parallel-build.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";
const rects = ["layout", "type", "media", "controls", "type", "layout"].map(
  (role, i) => ({
    role,
    x: 60 + i * 100,
    y: 120 + i * 80,
    width: 250,
    height: 120,
  }),
);
const point = (transform) =>
  [...transform.matchAll(/-?\d+(?:\.\d+)?(?=px)/g)].map((m) => Number(m[0]));
test("every real element has exactly one worker, with simultaneous work and sustained presence", () => {
  const plans = planParallelBuild(rects, 1440, 900);
  assert.equal(plans.length, 3);
  const tasks = plans.flatMap((p) => p.tasks);
  assert.equal(tasks.length, rects.length);
  assert.equal(new Set(tasks.map((t) => t.rect)).size, rects.length);
  assert.ok(
    Math.max(...plans.map((p) => p.tasks[0].revealAt)) <
      Math.min(...plans.map((p) => p.tasks[0].doneAt)),
  );
  for (const p of plans) {
    assert.equal(p.keyframes[0].opacity, 0);
    assert.equal(p.keyframes.at(-1).opacity, 0);
    assert.equal(p.keyframes.at(-2).opacity, 1);
    assert.ok(
      p.keyframes.at(-2).offset >= 0.9,
      "Workers remain through the completion pause",
    );
    for (let i = 1; i < p.keyframes.length; i++)
      assert.ok(
        p.keyframes[i].offset > p.keyframes[i - 1].offset &&
          p.keyframes[i].offset <= 1,
      );
    for (const t of p.tasks) {
      assert.ok(
        t.drawAt < t.revealAt && t.revealAt < t.doneAt && t.doneAt < t.end,
      );
      assert.ok(t.end < p.duration);
    }
  }
});
test("content reveal and frame growth stay at the actual cursor tip throughout each task", () => {
  for (const p of planParallelBuild(rects, 1440, 900))
    for (const t of p.tasks) {
      for (let i = 0; i <= config.cursorSamples; i++) {
        const at = t.revealAt + (i / config.cursorSamples) * t.revealMs;
        const f = p.keyframes.find(
          (f) => Math.abs(f.offset - at / p.duration) < 1e-8,
        );
        assert.ok(f);
        const [x, y] = point(f.transform);
        const remaining =
          Number(t.reveal[i].clipPath.match(/ ([\d.]+)%/)[1]) / 100;
        assert.ok(
          Math.abs(x - (t.rect.x + t.rect.width * (1 - remaining))) < 0.002,
        );
        assert.ok(Math.abs(y - (t.rect.y + t.rect.height / 2)) < 0.002);
        const drawAt = t.drawAt + (i / config.cursorSamples) * t.drawMs;
        const df = p.keyframes.find(
          (f) => Math.abs(f.offset - drawAt / p.duration) < 1e-8,
        );
        const [dx, dy] = point(df.transform);
        assert.ok(
          Math.abs(dx - (t.rect.x + t.rect.width * (1 - remaining))) < 0.002,
        );
        assert.ok(
          Math.abs(dy - (t.rect.y + t.rect.height * (1 - remaining))) < 0.002,
        );
      }
    }
});
test("interaction plans preserve ownership, fit their shorter timeline, and empty content is a no-op", () => {
  const plans = planParallelBuild(rects, 1440, 900, true);
  for (const p of plans) {
    assert.equal(p.duration, config.interactionBuildMs);
    assert.ok(p.tasks.at(-1).end < p.duration);
  }
  assert.deepEqual(planParallelBuild([], 1440, 900), []);
});

test("fractional task boundaries stay monotonic in compact tab timelines", () => {
  for (const interaction of [false, true])
    for (const targets of [rects, rects.slice(0, 4)]) {
      for (const plan of planParallelBuild(targets, 1440, 900, interaction)) {
        for (let i = 1; i < plan.keyframes.length; i++)
          assert.ok(plan.keyframes[i].offset > plan.keyframes[i - 1].offset);
      }
    }
});
