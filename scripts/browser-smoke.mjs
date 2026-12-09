/** Checks a running production build. Manual design review also uses Playwright CLI. */
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { portfolio } from "../app/portfolio-data.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";
const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-rebuild-qa";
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
      shifts: [],
      observers: 0,
      states: [],
      heroReadableAt: null,
    };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput) {
          window.__buildQA.cls += entry.value;
          window.__buildQA.shifts.push({
            value: entry.value,
            at: entry.startTime,
            sources: entry.sources.map((s) => ({
              node: s.node?.outerHTML.slice(0, 160),
              previous: s.previousRect,
              current: s.currentRect,
            })),
          });
        }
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
      const hero = [
        ...document.querySelectorAll(
          "#top .build-content, #top [data-build-role], #top [data-component-part]",
        ),
      ];
      if (
        hero.length &&
        hero.every((el) => {
          const style = getComputedStyle(el);
          return (
            style.opacity === "1" &&
            (style.clipPath === "none" ||
              (
                style.clipPath.replace(/-\s+/g, "-").match(/-?\d*\.?\d+/g) ?? []
              ).every((value) => Number(value) <= 0))
          );
        })
      )
        window.__buildQA.heroReadableAt = performance.now();
      else requestAnimationFrame(track);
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
    .locator(".build-content, [data-component-part]")
    .evaluateAll((elements) =>
      elements.every((el) => getComputedStyle(el).opacity === "1"),
    );
try {
  for (const [width, height] of [
    [375, 812],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    const { page, context, errors } = await createPage({
      viewport: { width, height },
      hasTouch: width === 375,
      isMobile: width === 375,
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
      `${width}: overflow`,
    );
    assert.equal(await page.evaluate(() => window.__buildQA.observers), 1);
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent),
      "Skip to content",
    );
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      () => document.activeElement.id === "main-content",
    );
    // Visit each section. Offscreen work must not finish unseen anymore.
    for (const id of ["projects", "about", "contact"]) {
      await page.evaluate(
        (id) =>
          scrollTo({
            top:
              document.getElementById(id).getBoundingClientRect().top +
              scrollY -
              80,
            behavior: "instant",
          }),
        id,
      );
      await page.waitForFunction(
        (id) => document.getElementById(id).dataset.buildState === "hydrated",
        id,
      );
    }
    assert.deepEqual(
      await dimensions(page),
      before,
      `${width}: assembly changed dimensions`,
    );
    assert.ok((await states(page)).every((state) => state === "hydrated"));
    assert.ok(await readable(page));
    // Labels are now distinct DOM parts. Icon-only responsive/hover rules must not affect them.
    for (const name of ["primary-label", "resume-label", "email-label"]) {
      const label = page.locator(`[data-component-part="${name}"]`);
      assert.ok(await label.isVisible(), `${width}: hidden ${name}`);
      assert.ok(
        await label.evaluate((el) => el.getBoundingClientRect().width > 40),
      );
    }
    if (width >= 768) {
      const label = page.locator('[data-component-part="primary-label"]');
      await label.hover();
      await page.waitForTimeout(config.hoverMs + 30);
      assert.equal(
        await label.evaluate((el) => getComputedStyle(el).transform),
        "none",
        "Button text must not rotate with its icon",
      );
    }

    const links = await page
      .locator("a[href]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    for (const link of baseline.links)
      assert.ok(links.includes(link), `Missing original link ${link}`);
    assert.equal(await page.title(), "Sanju | Frontend Developer");
    assert.deepEqual(
      JSON.parse(
        await page.locator('script[type="application/ld+json"]').textContent(),
      ),
      baseline.metadata.profile,
    );
    assert.equal(
      new URL(await page.locator('link[rel="canonical"]').getAttribute("href"))
        .href,
      "https://sanju.fyi/",
    );
    await page.screenshot({
      path: `${output}/${width}-full.png`,
      fullPage: true,
    });
    const stageSize = await page
      .locator(".work-panels")
      .evaluate((el) => ({ width: el.offsetWidth, height: el.offsetHeight }));
    for (const project of portfolio.projects) {
      await page.getByRole("tab", { name: new RegExp(project.title) }).click();
      await page.waitForTimeout(320);
      assert.ok(
        await page
          .locator(".project-copy")
          .getByText(project.desc, { exact: true })
          .isVisible(),
      );
      const img = page
        .locator(".project-image")
        .getByAltText(project.previewAlt);
      await img.evaluate((el) => el.decode());
      assert.equal(
        await img.evaluate((el) => el.complete && el.naturalWidth > 0),
        true,
      );
      assert.deepEqual(
        await page.locator(".work-panels").evaluate((el) => ({
          width: el.offsetWidth,
          height: el.offsetHeight,
        })),
        stageSize,
        "Tab changed stage geometry",
      );
    }
    await page.getByRole("tab", { name: /Mara/ }).focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(250);
    assert.equal(
      await page
        .getByRole("tab", { name: /UP77/ })
        .getAttribute("aria-selected"),
      "true",
    );
    assert.ok(page.url().includes("project=up77"));
    await page.evaluate(() => {
      const tabs = document.querySelectorAll('[role="tab"]');
      tabs[0].click();
      tabs[2].click();
    });
    await page.waitForTimeout(250);
    assert.equal(
      await page
        .getByRole("tab", { name: /UP77/ })
        .getAttribute("aria-selected"),
      "true",
      "Rapid switch lost final intent",
    );
    await page.evaluate(() => {
      document.startViewTransition = undefined;
    });
    await page.getByRole("tab", { name: /Mara/ }).click();
    assert.equal(
      await page
        .getByRole("tab", { name: /Mara/ })
        .getAttribute("aria-selected"),
      "true",
    );
    const qa = await page.evaluate(() => ({
      ...window.__buildQA,
      fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
    }));
    assert.ok(
      qa.states.some(
        (item) =>
          item.section === "02 // projects" && item.state === "assembling",
      ),
    );
    assert.equal(qa.cls, 0, `${width}: CLS ${JSON.stringify(qa.shifts)}`);
    assert.ok(
      qa.heroReadableAt - qa.fcp <=
        (width >= 1024
          ? config.totalMs
          : config.contentDelayMs +
            config.contentMs +
            config.maxStaggerItems * config.staggerMs) +
          150,
      `Hero readability ${qa.heroReadableAt - qa.fcp}ms`,
    );
    assert.deepEqual(errors, []);
    results.push({
      width,
      height,
      cls: qa.cls,
      heroReadableAfterFcpMs: Math.round(qa.heroReadableAt - qa.fcp),
      observerCount: qa.observers,
      projectTabs: "native, fallback, keyboard, URL and rapid switching passed",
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
      viewport: { width: 375, height: 812 },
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
    assert.ok(await readable(page), mode);
    if (["no-js", "failed-client"].includes(mode))
      for (const project of portfolio.projects)
        assert.ok(
          await page
            .locator(".project-copy")
            .getByText(project.desc, { exact: true })
            .isVisible(),
        );
    else assert.ok((await states(page)).every((state) => state === "hydrated"));
    if (mode === "reduced-motion") {
      assert.equal(
        await page.evaluate(() => document.getAnimations().length),
        0,
      );
      const svg = page.locator(".companion-canvas svg");
      const frame = await svg.innerHTML();
      await page.waitForTimeout(200);
      assert.equal(await svg.innerHTML(), frame);
      for (const project of portfolio.projects) {
        await page
          .getByRole("tab", { name: new RegExp(project.title) })
          .click();
        assert.ok(
          await page
            .locator(".project-copy")
            .getByText(project.desc, { exact: true })
            .isVisible(),
        );
        assert.equal(
          await page.evaluate(() => document.getAnimations().length),
          0,
        );
      }
    }
    assert.deepEqual(errors, []);
    results.push({ mode, readable: true });
    await context.close();
  }
  const { page, context } = await createPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto(url + "/?project=mara#projects", {
    waitUntil: "networkidle",
  });
  assert.equal(
    await page.getByRole("tab", { name: /Mara/ }).getAttribute("aria-selected"),
    "true",
    "Deep link",
  );
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() =>
    scrollTo({
      top: document.querySelector("#projects").offsetTop - 80,
      behavior: "instant",
    }),
  );
  await page.waitForFunction(
    () =>
      document.querySelector("#projects").dataset.buildState === "assembling",
  );
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(
    () => document.querySelector("#projects").dataset.buildPaused === "true",
  );
  assert.equal(
    await page.locator("#projects").getAttribute("data-build-state"),
    "assembling",
  );
  await page.getByRole("button", { name: "Finish animation" }).click();
  await page.getByRole("button", { name: "Pause animation" }).click();
  const svg = page.locator(".companion-canvas svg");
  const frame = await svg.innerHTML();
  await page.waitForTimeout(200);
  assert.equal(await svg.innerHTML(), frame);
  results.push({
    fastScroll: "does not complete construction; offscreen work pauses",
    catPause: "passed",
    deepLink: "passed",
  });
  for (const path of [
    "/",
    "/robots.txt",
    "/sitemap.xml",
    "/favicon.ico",
    ...Object.keys(baseline.assets).map(
      (path) => "/" + path.replace("public/", ""),
    ),
  ])
    assert.equal((await page.request.get(url + path)).status(), 200, path);
  results.push({ routes: "all original assets and routes return 200" });
  await context.close();
  writeFileSync(
    `${output}/results.json`,
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
