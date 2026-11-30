/** Production-browser checks for simultaneous workers, cancellation and live cadence. */
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-pc-qa";
mkdirSync(output, { recursive: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
try {
  await page.addInitScript(() => {
    window.__cadence = [];
    let previous;
    const tick = (t) => {
      if (previous && document.querySelector('[data-build-state="assembling"]'))
        window.__cadence.push(t - previous);
      previous = t;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto(url);
  await page.waitForFunction(
    () => document.querySelectorAll(".build-cursor").length === 3,
  );
  assert.equal(
    await page
      .locator("[data-build-workspace]")
      .first()
      .getAttribute("aria-hidden"),
    "true",
  );
  await page.waitForTimeout(3650);
  assert.equal(await page.locator(".build-cursor").count(), 0);
  const cadence = await page.evaluate(() => {
    const a = window.__cadence.slice(5).sort((a, b) => a - b);
    return {
      frames: a.length,
      medianMs: a[Math.floor(a.length * 0.5)],
      p95Ms: a[Math.floor(a.length * 0.95)],
      over25ms: a.filter((n) => n > 25).length,
      maxMs: Math.max(...a),
    };
  });
  // Mid-flight user preference and viewport changes must remove the entire scene.
  await page.reload();
  await page.waitForFunction(
    () => document.querySelectorAll(".build-cursor").length === 3,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => !document.querySelector(".build-cursor"));
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.waitForFunction(
    () => document.querySelectorAll(".build-cursor").length === 3,
  );
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForFunction(() => !document.querySelector(".build-cursor"));
  await page.reload();
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".build-cursor").count(), 0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload();
  await page.waitForFunction(
    () => document.querySelectorAll(".build-cursor").length === 3,
  );
  await page.evaluate(() => scrollTo(0, 1800));
  await page.waitForTimeout(100);
  assert.equal(await page.locator(".build-cursor").count(), 0);
  await page.getByRole("tab", { name: /Mara/ }).click();
  await page.waitForFunction(
    () => document.querySelectorAll("#projects .build-cursor").length === 3,
  );
  await page.getByRole("tab", { name: /UP77/ }).click();
  await page.waitForTimeout(1400);
  assert.equal(await page.locator(".build-cursor").count(), 0);
  const result = {
    cadence,
    checks:
      "desktop concurrency, completion cleanup, live reduced motion, resize, tablet exclusion, fast scroll and rapid tab cleanup passed",
  };
  writeFileSync(
    `${output}/parallel-results.json`,
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
