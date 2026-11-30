import test from "node:test";
import assert from "node:assert/strict";
import { planParallelBuild } from "../app/lib/agentic-build/parallel-build.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";
const rects = ["layout", "type", "media", "controls"].map((role, i) => ({
  role,
  x: 60 + i * 200,
  y: 140 + i * 80,
  width: 250,
  height: 160,
}));
test("three simultaneous workers have continuous bounded paths and finish inside lifecycle", () => {
  const plans = planParallelBuild(rects, 1440, 900);
  assert.equal(plans.length, 3);
  assert.equal(new Set(plans.map((p) => p.visits[0].rect.role)).size, 3);
  assert.ok(
    Math.max(...plans.map((p) => p.visits[0].at)) <
      Math.min(...plans.map((p) => p.visits[0].at + p.visits[0].work)),
  );
  for (const plan of plans) {
    assert.equal(plan.keyframes[0].opacity, 0);
    assert.equal(plan.keyframes.at(-1).opacity, 0);
    for (let i = 1; i < plan.keyframes.length; i++) {
      const f = plan.keyframes[i],
        previous = plan.keyframes[i - 1];
      assert.ok(f.offset > previous.offset && f.offset <= 1);
      const point = (s) =>
        [...s.matchAll(/-?\d+(?:\.\d+)?(?=px)/g)].map((m) => Number(m[0]));
      const [x, y] = point(f.transform),
        [px, py] = point(previous.transform);
      assert.ok(x >= 0 && x < 1440 && y >= 0 && y < 900);
      assert.ok(
        Math.hypot(x - px, y - py) < 45,
        "No discontinuous cursor teleport",
      );
    }
    assert.ok(
      plan.visits.at(-1).at + plan.visits.at(-1).work + config.overlayFadeMs <
        plan.duration,
    );
  }
});
test("interaction choreography scales paths without changing anchors or leaving long tails", () => {
  const full = planParallelBuild(rects, 1440, 900),
    quick = planParallelBuild(rects, 1440, 900, true);
  quick.forEach((p, i) => {
    assert.equal(p.duration, config.interactionBuildMs);
    assert.deepEqual(p.keyframes, full[i].keyframes);
    assert.equal(
      p.visits[0].at / p.duration,
      full[i].visits[0].at / full[i].duration,
    );
  });
  assert.deepEqual(planParallelBuild([], 1440, 900), []);
});
