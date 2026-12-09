import { projectBuildTasks } from "../app/lib/agentic-build/project-tasks.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-component-qa";
mkdirSync(output, { recursive: true });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript(() => {
  window.__componentCLS = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (!e.hadRecentInput) window.__componentCLS += e.value;
  }).observe({ type: "layout-shift", buffered: true });
});
try {
  await page.goto(`${url}/#projects`);
  await page.waitForFunction(
    () =>
      document.querySelector("#projects").dataset.buildRecipe === "components",
  );
  const counts = await page.locator("#projects .is-active").evaluate((el) => ({
    copy: el.querySelectorAll('[data-component-part="copy"]').length,
    chips: el.querySelectorAll('[data-component-part="chip"]').length,
  }));
  const tasks = projectBuildTasks(counts.copy, counts.chips);
  const task = (id) => tasks.find((t) => t.id === id);
  const samples = {
    surface: task("surface").start + task("surface").duration * 0.6,
    copy: task("copy-1").start,
    media: task("image").start + task("image").duration * 0.5,
  };
  const construction = await page.evaluate((samples) => {
    const root = document.querySelector("#projects");
    const all = document
      .getAnimations()
      .filter((a) => a.id.startsWith("component:"));
    const at = (time) =>
      all.forEach((a) => {
        a.pause();
        a.currentTime = time;
      });
    const tip = (worker) => {
      const m = new DOMMatrix(
          getComputedStyle(root.querySelector(`[data-tasks~="${worker}"]`))
            .transform,
        ),
        r = root.getBoundingClientRect();
      return { x: m.m41 + r.x, y: m.m42 + r.y };
    };
    const current = () =>
      [...root.querySelectorAll('.is-active [data-component-part="copy"]')].map(
        (el) => Number(getComputedStyle(el).opacity),
      );
    at(samples.surface);
    const surface = root
        .querySelector(".is-active .project-image")
        .getBoundingClientRect(),
      layout = tip("surface");
    const surfaceError = Math.hypot(
      layout.x - surface.right,
      layout.y - surface.bottom,
    );
    const mediaBeforeSlot = Number(
      getComputedStyle(root.querySelector(".is-active img")).opacity,
    );
    at(samples.copy);
    const partialCopy = current();
    at(samples.media);
    const img = root.querySelector(".is-active img"),
      r = img.getBoundingClientRect(),
      media = tip("image");
    const mediaError = Math.hypot(
      media.x - (r.left + r.width * 0.82),
      media.y - (r.top + r.height * 0.16),
    );
    const imageScale = new DOMMatrix(getComputedStyle(img).transform).a;
    const swipe = all.some((a) =>
      a.effect.getKeyframes().some((frame) => frame.clipPath),
    );
    return {
      surfaceError,
      mediaBeforeSlot,
      partialCopy,
      mediaError,
      imageScale,
      swipe,
    };
  }, samples);
  assert.ok(construction.surfaceError < 1, JSON.stringify(construction));
  assert.equal(construction.mediaBeforeSlot, 0);
  assert.ok(
    construction.partialCopy.some((n) => n === 1) &&
      construction.partialCopy.some((n) => n === 0),
    JSON.stringify(construction),
  );
  assert.ok(construction.mediaError < 1, JSON.stringify(construction));
  assert.ok(construction.imageScale > 0.72 && construction.imageScale < 1);
  assert.equal(construction.swipe, false);
  await page.screenshot({ path: `${output}/project-placement.png` });
  // Stop restores every actual child, including the image and source action.
  await page.getByRole("button", { name: "Finish animation" }).click();
  assert.equal(await page.locator("#projects .build-cursor").count(), 0);
  assert.ok(
    await page
      .locator(".work-panel.is-active [data-component-part]")
      .evaluateAll((els) =>
        els.every((el) => getComputedStyle(el).opacity === "1"),
      ),
  );
  await page.getByRole("tab", { name: /Mara/ }).click();
  await page.getByRole("tab", { name: /UP77/ }).click();
  await page.waitForTimeout(2100);
  assert.equal(await page.locator("#projects .build-cursor").count(), 0);
  assert.equal(
    await page.locator(".work-panel.is-active .project-copy h3").textContent(),
    "UP77",
  );
  await page.reload();
  await page.waitForFunction(
    () => document.querySelectorAll("#projects .build-cursor").length >= 6,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(
    () => !document.querySelector("#projects .build-cursor"),
  );
  assert.ok(
    await page
      .locator(".work-panel.is-active [data-component-part]")
      .evaluateAll((els) =>
        els.every((el) => getComputedStyle(el).opacity === "1"),
      ),
  );
  assert.deepEqual(errors, []);
  const cls = await page.evaluate(() => window.__componentCLS);
  assert.equal(cls, 0);
  const result = {
    construction,
    cls,
    checks:
      "whole-image placement, cursor contact, dependency handoff, separate copy chunks, no swipe, immediate finish, rapid tabs, reduced-motion cancellation",
  };
  writeFileSync(
    `${output}/component-results.json`,
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
