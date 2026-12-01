import test from "node:test";
import assert from "node:assert/strict";
import { sectionBuildTasks } from "../app/lib/agentic-build/section-scenes.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";
for (const id of ["top", "about", "contact"])
  test(`${id} has coordinated construction with a bounded, collision-free task graph`, () => {
    const tasks = sectionBuildTasks(id, {
      copy: 10,
      technologies: 7,
      socials: 4,
    });
    const byId = new Map(tasks.map((t) => [t.id, t]));
    assert.equal(new Set(tasks.map((t) => t.worker)).size, 8);
    assert.ok(new Set(tasks.map((t) => t.kind)).size >= 4);
    for (const t of tasks) {
      for (const dep of t.after || [])
        assert.ok(t.start >= byId.get(dep).end - 1e-6);
      assert.ok(t.end <= config.totalMs - config.componentHoldMs);
    }
    for (let w = 0; w < 8; w++) {
      const lane = tasks
        .filter((t) => t.worker === w)
        .sort((a, b) => a.start - b.start);
      for (let i = 1; i < lane.length; i++)
        assert.ok(lane[i].start >= lane[i - 1].end - 1e-6);
    }
    const peak = Math.max(
      ...tasks.map(
        (t) =>
          new Set(
            tasks
              .filter((a) => a.start <= t.start && a.end > t.start)
              .map((a) => a.worker),
          ).size,
      ),
    );
    assert.ok(peak >= 6, `${id}: only ${peak} workers actually overlap`);
    assert.ok(
      tasks.some((a) =>
        tasks.some(
          (b) => a.worker !== b.worker && a.start < b.end && b.start < a.end,
        ),
      ),
    );
  });
test("actions and media wait for their actual prerequisites", () => {
  const about = new Map(
    sectionBuildTasks("about", { copy: 3 }).map((t) => [t.id, t]),
  );
  assert.ok(about.get("companion").start >= about.get("companion-surface").end);
  assert.ok(about.get("pause-label").start >= about.get("pause").end);
  const hero = new Map(
    sectionBuildTasks("top", { copy: 2, technologies: 7 }).map((t) => [
      t.id,
      t,
    ]),
  );
  assert.ok(hero.get("primary-label").start >= hero.get("primary").end);
  assert.ok(hero.get("resume-label").start >= hero.get("resume").end);
  const contact = new Map(
    sectionBuildTasks("contact", { copy: 3, socials: 4 }).map((t) => [t.id, t]),
  );
  for (let i = 0; i < 4; i++)
    assert.ok(
      contact.get(`social-label-${i}`).start >= contact.get(`social-${i}`).end,
    );
});

test("short copy parts preserve every original character", async () => {
  const { splitBuildCopy } =
    await import("../app/lib/agentic-build/construction-tasks.mjs");
  for (const text of [
    "Building fast, responsive web applications.",
    "Hey, I'm Sanju.",
    "one two three four five",
    "  leading  spaces\nand a newline",
  ]) {
    assert.equal(splitBuildCopy(text).join(""), text);
    assert.ok(
      splitBuildCopy(text).every(
        (part) => part.trim().split(/\s+/).length <= 2,
      ),
    );
  }
});
