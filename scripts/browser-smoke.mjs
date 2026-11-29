/** Production browser acceptance checks. Start `npm run start -- --port 34174` first. */
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { portfolio } from "../app/portfolio-data.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";

const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-agentic-qa";
mkdirSync(output, { recursive: true });
const baseline = JSON.parse(
  readFileSync(
    new URL("../tests/fixtures/portfolio-baseline.json", import.meta.url),
  ),
);
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
  headless: true,
});
const results = [];
async function createPage(options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.__buildQA = {
      cls: 0,
      observers: 0,
      states: [],
      heroReadableAt: null,
    };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput) window.__buildQA.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
    const NativeObserver = window.IntersectionObserver;
    window.IntersectionObserver = class extends NativeObserver {
      constructor(...args) {
        super(...args);
        if (args[1]?.rootMargin === "0px 0px -12% 0px")
          window.__buildQA.observers++;
      }
    };
    const track = () => {
      const hero = document.querySelector("h1");
      if (
        hero &&
        getComputedStyle(hero).opacity === "1" &&
        ["none", "inset(0px)"].includes(getComputedStyle(hero).clipPath)
      ) {
        window.__buildQA.heroReadableAt = performance.now();
      } else requestAnimationFrame(track);
    };
    requestAnimationFrame(track);
    new MutationObserver((records) => {
      for (const { target } of records)
        if (target.dataset?.buildSection)
          window.__buildQA.states.push({
            section: target.dataset.buildSection,
            state: target.dataset.buildState,
          });
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-build-state"],
    });
  });
  return { context, page, errors };
}
const dimensions = (page) =>
  page.locator("[data-build-section]").evaluateAll((elements) =>
    elements.map((el) => ({
      id: el.id,
      width: el.offsetWidth,
      height: el.offsetHeight,
    })),
  );
const states = (page) =>
  page
    .locator("[data-build-section]")
    .evaluateAll((elements) => elements.map((el) => el.dataset.buildState));
const readable = (page) =>
  page
    .locator(".build-content")
    .evaluateAll((elements) =>
      elements.every((el) => getComputedStyle(el).opacity === "1"),
    );

try {
  for (const width of [375, 768, 1440]) {
    const { page, context, errors } = await createPage({
      viewport: { width, height: 900 },
      isMobile: width === 375,
      hasTouch: width === 375,
    });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForFunction(
      () => document.querySelector("#top").dataset.buildState === "hydrated",
    );
    await page.screenshot({ path: `${output}/${width}-hero.png` });
    const before = await dimensions(page);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      `${width}: horizontal overflow`,
    );
    assert.equal(await page.evaluate(() => window.__buildQA.observers), 1);
    assert.equal(
      await page.locator("#projects").getAttribute("data-build-state"),
      "blueprint",
    );
    assert.equal(await page.locator('a[href="#projects"]').count(), 2);
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent),
      "Skip to content",
    );
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      () => document.activeElement.id === "main-content",
    );
    // Low velocity intentionally exercises the choreography instead of its fast-scroll bypass.
    let scrollSteps = 0;
    while (
      (await page.locator("#contact").getAttribute("data-build-state")) !==
      "hydrated"
    ) {
      assert.ok(
        ++scrollSteps < 100,
        "Scrolling did not hydrate the contact section",
      );
      await page.evaluate(() => scrollBy({ top: 180, behavior: "instant" }));
      await page.waitForTimeout(180);
    }
    await page.waitForTimeout(config.totalMs + 50);
    assert.deepEqual(
      await dimensions(page),
      before,
      `${width}: assembly changed layout dimensions`,
    );
    assert.ok((await states(page)).every((state) => state === "hydrated"));
    assert.ok(await readable(page));
    for (const project of portfolio.projects) {
      assert.ok(await page.getByText(project.desc, { exact: true }).count());
      const img = page.getByAltText(project.previewAlt);
      assert.equal(
        await img.evaluate((el) => el.complete && el.naturalWidth > 0),
        true,
        project.preview,
      );
    }
    const actualLinks = await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((el) => el.getAttribute("href")));
    for (const link of baseline.links)
      assert.ok(actualLinks.includes(link), `Missing original link: ${link}`);
    assert.equal(
      new URL(await page.locator('link[rel="canonical"]').getAttribute("href"))
        .href,
      "https://sanju.fyi/",
    );
    assert.equal(await page.title(), "Sanju | Frontend Developer");
    assert.equal(
      await page.locator('meta[property="og:image"]').getAttribute("content"),
      "https://sanju.fyi/og-image.jpg",
    );
    const profile = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    );
    assert.deepEqual(profile, baseline.metadata.profile);
    assert.equal(profile.mainEntity.sameAs.length, 3);
    await page.screenshot({
      path: `${output}/${width}-full.png`,
      fullPage: true,
    });
    assert.equal(await page.locator(".build-hud").isVisible(), width > 700);
    // Filter with native view transitions, then force the fallback path.
    await page.getByRole("button", { name: "Prototype", exact: true }).click();
    await page.waitForTimeout(250);
    assert.equal(await page.locator(".project-card:visible").count(), 1);
    assert.ok(await page.locator(".project-mara").isVisible());
    assert.equal(
      await page.locator(".result-count").textContent(),
      "01 projects",
    );
    // Switching away and back before the snapshot update must preserve the last intent.
    await page.evaluate(() => {
      const buttons = document.querySelectorAll(".filters button");
      buttons[1].click();
      buttons[2].click();
    });
    await page.waitForTimeout(200);
    assert.equal(
      await page.locator('.filters button[aria-pressed="true"]').textContent(),
      "Prototype",
    );
    assert.equal(await page.locator(".project-card:visible").count(), 1);
    await page.evaluate(() => {
      document.startViewTransition = undefined;
    });
    await page
      .getByRole("button", { name: "In progress", exact: true })
      .click();
    assert.equal(await page.locator(".project-card:visible").count(), 2);
    await page.getByRole("button", { name: "All work", exact: true }).click();
    assert.equal(await page.locator(".project-card:visible").count(), 3);
    await page.waitForTimeout(250);
    const qa = await page.evaluate(() => ({
      ...window.__buildQA,
      fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
    }));
    assert.ok(
      qa.states.some(
        (item) =>
          item.section === "03 // projects" && item.state === "assembling",
      ),
      "Slow scroll did not exercise assembly",
    );
    assert.equal(qa.cls, 0, `${width}: nonzero CLS`);
    assert.ok(
      qa.heroReadableAt - qa.fcp <= 700,
      `Hero took ${qa.heroReadableAt - qa.fcp}ms after first paint`,
    );
    assert.deepEqual(errors, []);
    results.push({
      width,
      cls: qa.cls,
      observers: qa.observers,
      heroReadableAfterFcpMs: Math.round(qa.heroReadableAt - qa.fcp),
      filters: "native, rapid switching and fallback passed",
      content: "all original links and projects preserved",
    });
    await context.close();
  }
  for (const mode of [
    "reduced-motion",
    "live-reduced-motion",
    "no-js",
    "no-observer",
    "failed-client",
  ]) {
    const { page, context, errors } = await createPage({
      viewport: { width: 375, height: 900 },
      reducedMotion: mode === "reduced-motion" ? "reduce" : "no-preference",
      javaScriptEnabled: mode !== "no-js",
    });
    if (mode === "no-observer")
      await page.addInitScript(() => {
        delete window.IntersectionObserver;
      });
    if (mode === "failed-client")
      await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto(url, { waitUntil: "networkidle" });
    if (mode === "live-reduced-motion")
      await page.emulateMedia({ reducedMotion: "reduce" });
    if (mode === "failed-client") await page.waitForTimeout(config.failOpenMs);
    assert.ok(await readable(page), `${mode}: content not readable`);
    if (!["no-js", "failed-client"].includes(mode))
      assert.ok((await states(page)).every((state) => state === "hydrated"));
    if (mode === "reduced-motion") {
      assert.equal(
        await page.evaluate(() => document.getAnimations().length),
        0,
      );
      await page
        .getByRole("button", { name: "Prototype", exact: true })
        .click();
      assert.equal(await page.locator(".project-card:visible").count(), 1);
      const svg = page.locator(".companion-canvas svg");
      const firstFrame = await svg.innerHTML();
      await page.waitForTimeout(200);
      assert.equal(
        await svg.innerHTML(),
        firstFrame,
        "Reduced-motion cat still animates",
      );
    }
    assert.deepEqual(errors, []);
    results.push({ mode, readable: true });
    await context.close();
  }
  const { page, context } = await createPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => scrollTo({ top: 1800, behavior: "instant" }));
  await page.waitForTimeout(80);
  assert.equal(
    await page.locator("#projects").getAttribute("data-build-state"),
    "hydrated",
  );
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(80);
  assert.equal(
    await page.locator("#projects").getAttribute("data-build-state"),
    "hydrated",
  );
  results.push({ fastScroll: "snapped within 80ms; no replay" });
  for (const path of [
    "/",
    "/robots.txt",
    "/sitemap.xml",
    "/favicon.ico",
    ...Object.keys(baseline.assets).map(
      (path) => "/" + path.replace("public/", ""),
    ),
  ]) {
    const response = await page.request.get(url + path);
    assert.equal(response.status(), 200, path);
  }
  results.push({
    routes: "all routes and every original public asset returned 200",
  });
  await context.close();
  writeFileSync(
    `${output}/results.json`,
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
