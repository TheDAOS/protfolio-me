/** Regression evidence for the December UI review: entry, locality and real interactions. */
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
const url = process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:34174";
const output = process.env.PORTFOLIO_QA_DIR || "/tmp/portfolio-refinement-qa";
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [];
const errors = [];
try {
  for (const [width, height] of [
    [375, 812],
    [768, 1024],
    [844, 390],
    [1440, 900],
    [320, 640],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width < 1024,
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(
      () => document.documentElement.dataset.buildOwned === "true",
    );
    if (width < 1024) {
      assert.ok(
        await page
          .getByRole("button", { name: "Finish animation" })
          .isVisible(),
      );
      await page.waitForFunction(
        () => document.querySelector("#top").dataset.buildState === "hydrated",
        null,
        { timeout: 5000 },
      );
    } else
      await page.waitForFunction(
        () => document.querySelector("#top").dataset.buildState === "hydrated",
      );
    assert.equal(
      await page.locator("#projects").getAttribute("data-build-state"),
      "blueprint",
    );
    assert.ok(
      await page.evaluate(() => {
        const hero = document.querySelector("#top").getBoundingClientRect();
        const toolkit = document
          .querySelector("#toolkit")
          .getBoundingClientRect();
        return toolkit.bottom <= hero.bottom;
      }),
      `${width}: hero content overlaps the next chapter`,
    );
    await page.screenshot({ path: `${output}/${width}-hero.png` });
    if (width === 844) {
      await page.evaluate(() =>
        scrollTo({
          top:
            document.querySelector("#projects").offsetTop -
            (innerHeight - innerWidth * 0.12) +
            8,
          behavior: "instant",
        }),
      );
      await page.waitForTimeout(150);
      assert.equal(
        await page.locator("#projects").getAttribute("data-build-state"),
        "blueprint",
      );
      await page.evaluate(() =>
        scrollTo({
          top: document.querySelector("#projects").offsetTop + 140,
          behavior: "instant",
        }),
      );
    } else {
      await page.evaluate(() =>
        scrollTo({
          top: document.querySelector("#projects").offsetTop - 80,
          behavior: "instant",
        }),
      );
    }
    await page.waitForFunction(
      () =>
        document.querySelector("#projects").dataset.buildState === "assembling",
    );
    await page.waitForFunction(
      () =>
        document.querySelector("#projects").dataset.buildState === "hydrated",
    );
    assert.equal(
      await page.locator("#about").getAttribute("data-build-state"),
      "blueprint",
    );
    assert.equal(
      await page
        .locator(".work-panels")
        .evaluate((el) => getComputedStyle(el).opacity),
      "1",
    );
    await page.screenshot({ path: `${output}/${width}-projects.png` });
    const dimensions = await page
      .locator("[data-build-section]")
      .evaluateAll((els) =>
        els.map((el) => ({ id: el.id, height: el.offsetHeight })),
      );
    const preview = page.getByRole("link", {
      name: "Inspect Aetherius project",
    });
    await preview.focus();
    await page.keyboard.press("Enter");
    const viewer = page.getByRole("dialog", { name: "Aetherius" });
    assert.ok(await viewer.isVisible());
    assert.equal(
      await page.evaluate(() => document.activeElement.className),
      "viewer-close",
    );
    await page.keyboard.press("Shift+Tab");
    assert.ok(
      await page.evaluate(() =>
        document.querySelector("dialog[open]").contains(document.activeElement),
      ),
    );
    await viewer.getByRole("button", { name: "Full-size image" }).click();
    assert.equal(
      await viewer
        .locator(".viewer-image img")
        .evaluate((el) => el.getBoundingClientRect().width),
      1440,
    );
    await viewer.getByRole("button", { name: "Fit image" }).click();
    assert.ok(
      await viewer
        .locator(".viewer-image img")
        .evaluate((el) => el.complete && el.naturalWidth > 0),
    );
    await page.screenshot({ path: `${output}/${width}-viewer.png` });
    await page.keyboard.press("Escape");
    assert.equal(await viewer.isVisible(), false);
    assert.equal(
      await page.evaluate(() =>
        document.activeElement.getAttribute("aria-label"),
      ),
      "Inspect Aetherius project",
    );
    await page.waitForFunction(
      () => document.documentElement.style.overflow === "",
    );
    await page.getByRole("tab", { name: /Mara/ }).click();
    await page.getByRole("link", { name: "Inspect Mara project" }).click();
    assert.ok(
      await page
        .getByRole("dialog", { name: "Mara" })
        .getByText("Private repository", { exact: true })
        .isVisible(),
    );
    await page.keyboard.press("Escape");
    for (const id of ["about", "contact"]) {
      await page.evaluate(
        (id) =>
          scrollTo({
            top: document.getElementById(id).offsetTop - 80,
            behavior: "instant",
          }),
        id,
      );
      await page.waitForFunction(
        (id) => document.getElementById(id).dataset.buildState === "hydrated",
        id,
      );
      assert.equal(
        await page
          .locator(`.site-header nav a[href='#${id}']`)
          .getAttribute("aria-current"),
        "location",
      );
      await page.screenshot({ path: `${output}/${width}-${id}.png` });
    }
    assert.ok(
      await page
        .locator(".copy-email button")
        .evaluate((el) => el.getBoundingClientRect().width >= 120),
      `${width}: copy-email label squeezed`,
    );
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text) => {
            window.__copiedEmail = text;
          },
        },
      }),
    );
    await page.getByRole("button", { name: "Copy email address" }).click();
    assert.equal(
      await page.evaluate(() => window.__copiedEmail),
      "sanjusanthosh46@gmail.com",
    );
    assert.ok(
      await page.getByText("Email copied", { exact: true }).isVisible(),
    );
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw Error("denied");
      };
    });
    await page.getByRole("button", { name: "Copy email address" }).click();
    assert.ok(
      await page.getByText("Couldn’t copy. Use the email link.").isVisible(),
    );
    assert.ok(
      (await page
        .locator('a[href="mailto:sanjusanthosh46@gmail.com"]')
        .count()) > 0,
    );
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      `${width}: overflow`,
    );
    results.push({
      width,
      height,
      dimensions,
      entry: true,
      viewer: true,
      focusReturn: true,
      copyEmail: true,
    });
    await context.close();
  }
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  for (const id of ["top", "projects", "about", "contact"]) {
    await page.goto(`${url}/#${id}`);
    await page.waitForFunction(
      (id) => document.getElementById(id).dataset.buildRecipe === "components",
      id,
    );
    const motion = await page.locator(`#${id}`).evaluate((root) => {
      const cursors = document
        .getAnimations()
        .filter(
          (a) =>
            a.effect.target.matches(".build-cursor") &&
            root.contains(a.effect.target),
        );
      const jumps = [];
      for (const animation of cursors) {
        const frames = animation.effect.getKeyframes(),
          duration = animation.effect.getTiming().duration;
        for (let i = 1; i < frames.length; i++) {
          const a = frames[i - 1],
            b = frames[i],
            m = new DOMMatrix(a.transform),
            n = new DOMMatrix(b.transform);
          const distance = Math.hypot(m.m41 - n.m41, m.m42 - n.m42),
            ms = (b.offset - a.offset) * duration;
          if (
            +a.opacity >= 0.5 &&
            +b.opacity >= 0.5 &&
            distance > 300 &&
            ms < 150
          )
            jumps.push({
              worker: animation.effect.target.dataset.worker,
              distance,
              ms,
            });
        }
      }
      return {
        workers: cursors.length,
        jumps,
        overlay: getComputedStyle(root.querySelector(".build-overlay")).display,
      };
    });
    assert.deepEqual(motion.jumps, [], `${id}: distant short travel`);
    assert.equal(motion.overlay, "none");
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${output}/${id}-construction.png` });
    results.push({ id, ...motion });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.waitForFunction(
    () => document.documentElement.dataset.buildOwned === "true",
  );
  assert.ok(
    await page
      .locator("[data-build-section]")
      .evaluateAll((els) =>
        els.every((el) => el.dataset.buildState === "hydrated"),
      ),
  );
  assert.deepEqual(errors, []);
  writeFileSync(
    `${output}/refinement-results.json`,
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
