/** Measure purposeful edits on real DOM geometry, not cursor counts. */
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { sectionBuildTasks } from "../app/lib/agentic-build/section-scenes.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";
const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-hero-qa";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto(url);
  await page.waitForFunction(
    () => document.querySelector("#top").dataset.buildRecipe === "components",
  );
  assert.equal(
    await page
      .locator("#top > .build-overlay")
      .evaluate((el) => getComputedStyle(el).display),
    "none",
    "Real hero structure must replace the old outer overlay",
  );
  assert.ok(
    await page
      .locator("#top .component-cursor svg path")
      .evaluateAll((els) =>
        els.every((el) => el.getAttribute("d").startsWith("M0 0")),
      ),
    "Visible cursor tip must coincide with the measured grip origin",
  );
  const counts = await page.locator("#top").evaluate((el) => ({
    copy: el.querySelectorAll('[data-component-part="copy"]').length,
    technologies: el.querySelectorAll(
      ".tech-repeat:first-child [data-component-part]",
    ).length,
  }));
  const tasks = sectionBuildTasks("top", counts);
  const edits = [];
  for (const [part, worker] of [
    ["name", "name.02"],
    ["primary", "primary.05"],
  ]) {
    const task = tasks.find((t) => t.id === part);
    const travel = Math.min(config.componentTravelMs, task.duration * 0.3);
    for (const fraction of [0.3, 0.6, 0.78, 0.95]) {
      const time = task.start + travel + (task.duration - travel) * fraction;
      const measure = await page.evaluate(
        ({ time, part, worker }) => {
          const root = document.querySelector("#top");
          const animations = document
            .getAnimations()
            .filter(
              (a) =>
                a.id.startsWith("component:") && root.contains(a.effect.target),
            );
          animations.forEach((a) => {
            a.pause();
            a.currentTime = time;
          });
          const el = root.querySelector(`[data-component-part="${part}"]`),
            r = el.getBoundingClientRect();
          const cursor = root.querySelector(`[data-worker="${worker}"]`),
            m = new DOMMatrix(getComputedStyle(cursor).transform),
            origin = root.getBoundingClientRect();
          return {
            error: Math.hypot(
              origin.x + m.m41 - r.right,
              origin.y + m.m42 - r.bottom,
            ),
            scale: new DOMMatrix(getComputedStyle(el).transform).a,
            owners: animations.filter((a) => a.effect.target === el).length,
          };
        },
        { time, part, worker },
      );
      assert.ok(
        measure.error < 0.1,
        `${part}: grip detached ${JSON.stringify(measure)}`,
      );
      assert.equal(
        measure.owners,
        1,
        "One animation must own placement and resizing",
      );
      if (fraction < 0.44)
        assert.ok(Math.abs(measure.scale - config.adjustmentScale) < 0.001);
      if (fraction > 0.9) assert.equal(measure.scale, 1);
      edits.push({ part, fraction, ...measure });
    }
  }
  const firstStructure = Math.min(
    ...tasks.filter((t) => t.id.startsWith("structure-")).map((t) => t.start),
  );
  const hidden = await page.evaluate((time) => {
    document
      .getAnimations()
      .filter((a) => a.id.startsWith("component:"))
      .forEach((a) => {
        a.pause();
        a.currentTime = time;
      });
    return [
      ...document.querySelectorAll('#top [data-component-part^="structure-"]'),
    ].every((el) => {
      const s = getComputedStyle(el),
        r = el.getBoundingClientRect();
      return s.opacity === "0" || r.width === 0 || r.height === 0;
    });
  }, firstStructure - 1);
  assert.ok(hidden, "Permanent background must wait for content");
  await page.getByRole("button", { name: "Finish animation" }).click();
  const finished = await page.locator("#top").evaluate((root) => ({
    structure: [
      ...root.querySelectorAll('[data-component-part^="structure-"]'),
    ].every(
      (el) =>
        getComputedStyle(el).opacity === "1" &&
        el.getBoundingClientRect().width > 0,
    ),
    workers: root.querySelectorAll(".build-cursor").length,
    animations: document
      .getAnimations()
      .filter((a) => a.id.startsWith("component:")).length,
    icons: root.querySelectorAll(".ui-icon").length,
    brands: [
      ...root.querySelectorAll(".tech-repeat:first-child img.technology-icon"),
    ].every((el) => el.complete && el.naturalWidth > 0),
  }));
  assert.equal(finished.structure, true);
  assert.equal(finished.workers, 0);
  assert.equal(finished.animations, 0);
  assert.equal(finished.brands, true);
  assert.ok(finished.icons > 0);
  await page.waitForTimeout(500);
  assert.equal(
    await page
      .locator(".component-bind,.component-contact,.build-cursor")
      .count(),
    0,
  );
  const result = { edits, firstStructure, finished };
  writeFileSync(
    `${output}/hero-construction-results.json`,
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
