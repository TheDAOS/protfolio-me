/** Real-browser contract for the distinct hero, companion and contact recipes. */
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { sectionBuildTasks } from "../app/lib/agentic-build/section-scenes.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-rollout-qa";
const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(15000);
const errors = [],
  results = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript(() => {
  window.__assemblyCLS = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (!e.hadRecentInput) window.__assemblyCLS += e.value;
  }).observe({ type: "layout-shift", buffered: true });
});
try {
  for (const id of ["top", "about", "contact"]) {
    await page.goto("about:blank");
    await page.goto(`${url}/#${id}`);
    await page.waitForFunction(
      (id) => document.getElementById(id).dataset.buildRecipe === "components",
      id,
    );
    assert.ok(
      (await page.locator(`#${id} .build-cursor`).count()) >=
        (id === "top" ? 10 : 6),
    );
    const counts = await page.locator(`#${id}`).evaluate((el) => ({
      copy: el.querySelectorAll('[data-component-part="copy"]').length,
      technologies: el.querySelectorAll(
        ".tech-repeat:first-child [data-component-part]",
      ).length,
      socials: el.querySelectorAll('[data-component-part="social"]').length,
    }));
    const tasks = sectionBuildTasks(id, counts);
    const sample = async (time) =>
      page.evaluate(
        ({ id, time }) => {
          const root = document.getElementById(id);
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
          const parts = [...root.querySelectorAll("[data-component-part]")].map(
            (el) => ({
              key: el.dataset.componentPart,
              opacity: Number(getComputedStyle(el).opacity),
              scale: new DOMMatrix(getComputedStyle(el).transform).a,
            }),
          );
          const target = root.querySelector(
            '[data-component-part="companion"]',
          );
          let gripError;
          if (target) {
            const r = target.getBoundingClientRect(),
              origin = root.getBoundingClientRect();
            const cursor = root.querySelector('[data-tasks~="companion"]');
            const m = new DOMMatrix(getComputedStyle(cursor).transform);
            gripError = Math.hypot(
              m.m41 + origin.x - r.x - r.width * 0.82,
              m.m42 + origin.y - r.y - r.height * 0.16,
            );
          }
          return {
            parts,
            gripError,
            swipe: animations.some((a) =>
              a.effect.getKeyframes().some((f) => f.clipPath),
            ),
          };
        },
        { id, time },
      );
    const task = (name) => tasks.find((t) => t.id === name);
    const opacity = (shot, key) =>
      shot.parts.find((p) => p.key === key).opacity;
    const early = await sample(900);
    assert.equal(early.swipe, false);
    const operation =
      id === "top" ? "primary" : id === "about" ? "companion-surface" : "email";
    const child =
      id === "top"
        ? "primary-label"
        : id === "about"
          ? "companion"
          : "email-label";
    const placement = await sample(task(operation).end - 20);
    assert.ok(
      opacity(placement, operation) > 0.9,
      JSON.stringify({ id, placement }),
    );
    assert.equal(
      opacity(placement, child),
      0,
      `${id}: child must wait for its surface`,
    );
    let detail;
    if (id === "top") {
      detail = await sample(task("technology-2").start);
      const first = detail.parts.filter((p) => p.key === "technology-0");
      assert.ok(
        first.length > 1 && first.every((p) => p.opacity === 1),
        "Mirrored strip copies must assemble together",
      );
      assert.equal(opacity(detail, "technology-3"), 0);
    } else if (id === "about") {
      detail = await sample(
        task("companion").start + task("companion").duration * 0.5,
      );
      assert.ok(detail.gripError < 1, JSON.stringify(detail));
      assert.equal(opacity(detail, "pause-label"), 0);
      assert.ok(detail.parts.find((p) => p.key === "companion").scale < 1);
    } else {
      detail = await sample(task("social-1").start);
      const rows = detail.parts.filter((p) => p.key === "social");
      assert.equal(rows[0].opacity, 1);
      assert.equal(rows[2].opacity, 0);
      assert.equal(opacity(detail, "footer-back"), 0);
    }
    await page.screenshot({ path: `${output}/${id}-construction.png` });
    await sample(config.totalMs - 500);
    await page.screenshot({ path: `${output}/${id}-completed.png` });
    await page.getByRole("button", { name: "Finish animation" }).click();
    assert.equal(await page.locator(".build-cursor").count(), 0);
    assert.ok(
      await page
        .locator("[data-component-part]")
        .evaluateAll((els) =>
          els.every((el) => getComputedStyle(el).opacity === "1"),
        ),
    );
    const cls = await page.evaluate(() => window.__assemblyCLS);
    assert.equal(cls, 0, `${id}: layout shift`);
    results.push({ id, taskCount: tasks.length, cls, construction: detail });
  }
  assert.deepEqual(errors, []);
  writeFileSync(
    `${output}/page-assembly-results.json`,
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      results.map(({ id, taskCount, cls, construction }) => ({
        id,
        taskCount,
        cls,
        gripError: construction.gripError,
        swipe: construction.swipe,
      })),
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
