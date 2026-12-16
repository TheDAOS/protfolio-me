import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-busy-qa";
const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const state = (id) => page.locator(`#${id}`).getAttribute("data-build-state");
const scrollToRatio = (ratio) =>
  page.evaluate((ratio) => {
    const section = document.querySelector("#projects");
    const bounds = section.getBoundingClientRect();
    // IntersectionObserver's percentage margins resolve against the root width.
    const observerBottom = innerHeight - innerWidth * 0.12;
    scrollTo({
      top: scrollY + bounds.top - observerBottom + bounds.height * ratio,
      behavior: "instant",
    });
  }, ratio);
try {
  await page.goto(url);
  await page.waitForTimeout(config.totalMs + 200);
  assert.equal(
    await state("projects"),
    "blueprint",
    "Unvisited projects must not run in the background",
  );
  await scrollToRatio(0.08);
  await page.waitForTimeout(500);
  assert.equal(
    await state("projects"),
    "blueprint",
    "A sliver must not spend the project entrance",
  );
  await scrollToRatio(0.5);
  await page.waitForFunction(
    () =>
      document.querySelector("#projects").dataset.buildRecipe === "components",
  );
  const workers = await page.locator("#projects .build-cursor").count();
  assert.ok(workers >= 6);
  await page.evaluate(
    () =>
      (window.__projectAnimations = document
        .getAnimations()
        .filter(
          (a) =>
            a.id.startsWith("component:") &&
            document.querySelector("#projects").contains(a.effect.target),
        )),
  );
  await page.evaluate(
    () =>
      (window.__projectClock = window.__projectAnimations.find((a) =>
        a.effect.target.classList.contains("build-cursor"),
      )),
  );
  await page.waitForTimeout(500);
  await page.evaluate(() => scrollBy({ top: 120, behavior: "instant" }));
  await page.waitForTimeout(150);
  assert.equal(
    await state("projects"),
    "assembling",
    "Fast scrolling inside the section must keep it running",
  );
  const running = await page.evaluate(() => window.__projectClock.currentTime);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(
    () => document.querySelector("#projects").dataset.buildPaused === "true",
  );
  const pausedClock = await page.evaluate(
    () => window.__projectClock.currentTime,
  );
  const paused = await page.evaluate(() =>
    window.__projectAnimations.map((a) => a.currentTime),
  );
  await page.waitForTimeout(1100);
  const held = await page.evaluate(() =>
    window.__projectAnimations.map((a) => a.currentTime),
  );
  assert.ok(
    held.every((time, i) => Math.abs(time - paused[i]) < 20),
    "Offscreen timeline advanced",
  );
  assert.equal(await state("projects"), "assembling");
  await scrollToRatio(0.55);
  await page.waitForFunction(
    () => document.querySelector("#projects").dataset.buildPaused === "false",
  );
  await page.waitForTimeout(120);
  const resumed = await page.evaluate(() => ({
    same: window.__projectAnimations.every((a) =>
      document.getAnimations().includes(a),
    ),
    time: window.__projectClock.currentTime,
  }));
  assert.equal(
    resumed.same,
    true,
    "Returning must resume the same objects, not replay",
  );
  assert.ok(resumed.time > pausedClock && resumed.time < pausedClock + 500);
  await page.screenshot({ path: `${output}/project-busy-resumed.png` });
  assert.equal(await state("about"), "blueprint");
  assert.equal(await state("contact"), "blueprint");
  await page.getByRole("button", { name: "Finish animation" }).click();
  assert.equal(await page.locator(".build-cursor").count(), 0);
  assert.deepEqual(errors, []);
  const result = {
    workers,
    runningMs: running,
    pausedMs: pausedClock,
    resumedMs: resumed.time,
    sameTimeline: resumed.same,
    checks:
      "unvisited/sliver gating, fast scroll continuity, offscreen hold, same-timeline resume, future chapters untouched, finish cleanup",
  };
  writeFileSync(
    `${output}/viewport-results.json`,
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(result);
} finally {
  await browser.close();
}
