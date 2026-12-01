import { startComponentBuild, stopComponentBuild } from "./component-build.mjs";
import { buildAnimationConfig as config } from "./config.mjs";

/**
 * One observer per mounted page. Content is never inserted by this engine.
 * @param {Window & typeof globalThis} win
 * @param {Document} root
 * @param {(status: {ready: boolean, complete: number, total: number, active: string}) => void} onStatus
 */
export function setupBuildEngine(win, root, onStatus) {
  const sections = [...root.querySelectorAll("[data-build-section]")];
  const motion = win.matchMedia("(prefers-reduced-motion: reduce)");
  const timers = new Map();
  let observer;
  let observerHealthTimer;
  let lastY = win.scrollY;
  let lastTime = win.performance.now();
  let fastUntil = -1;
  let stopped = false;
  const report = () => {
    const complete = sections.filter(
      (el) => el.dataset.buildState === "hydrated",
    ).length;
    const active = sections.find(
      (el) => el.dataset.buildState === "assembling",
    );
    onStatus({
      ready: complete === sections.length,
      complete,
      total: sections.length,
      active: active?.dataset.buildSection ?? "",
    });
  };
  const hydrate = (el) => {
    if (!sections.includes(el)) return;
    stopComponentBuild(el);
    win.clearTimeout(timers.get(el));
    timers.delete(el);
    el.dataset.buildState = "hydrated";
    const overlay = el.querySelector("[data-build-overlay]");
    if (overlay) overlay.dataset.active = "false";
    observer?.unobserve(el);
    report();
  };
  const start = (el) => {
    if (stopped || el.dataset.buildState === "hydrated" || timers.has(el))
      return;
    if (motion.matches || win.performance.now() <= fastUntil)
      return hydrate(el);
    el.dataset.buildState = "assembling";
    startComponentBuild(win, el);
    timers.set(
      el,
      win.setTimeout(() => hydrate(el), config.totalMs),
    );
    report();
  };
  const onScroll = () => {
    const now = win.performance.now();
    const velocity =
      Math.abs(win.scrollY - lastY) / Math.max(1, now - lastTime);
    lastY = win.scrollY;
    lastTime = now;
    if (velocity >= config.fastScrollPxPerMs) {
      fastUntil = now + config.velocityWindowMs;
      sections.forEach(stopComponentBuild);
      for (const el of timers.keys()) hydrate(el);
    }
  };
  const onResize = () => {
    sections.forEach(stopComponentBuild);
    for (const el of timers.keys()) hydrate(el);
  };
  const onFocus = (event) => {
    const el = event.target?.closest?.("[data-build-section]");
    if (el) hydrate(el);
  };
  const finishAll = () => {
    win.clearTimeout(observerHealthTimer);
    root.documentElement.dataset.buildMotion = "off";
    sections.forEach(hydrate);
  };
  const onMotion = () => {
    if (motion.matches) {
      win.clearTimeout(observerHealthTimer);
      root.documentElement.dataset.buildMotion = "off";
      sections.forEach(hydrate);
    }
  };
  const failOpen = root.documentElement.dataset.buildMotion !== "on";
  root.documentElement.dataset.buildOwned = "true";
  if (
    !motion.matches &&
    !failOpen &&
    typeof win.IntersectionObserver === "function"
  ) {
    observer = new win.IntersectionObserver(
      (entries) => {
        win.clearTimeout(observerHealthTimer);
        entries.forEach((entry) => {
          if (entry.isIntersecting) start(entry.target);
        });
      },
      { rootMargin: config.rootMargin, threshold: 0 },
    );
    // An observer that never delivers even its initial entries must fail open.
    observerHealthTimer = win.setTimeout(() => {
      sections.forEach(hydrate);
      observer.disconnect();
    }, config.failOpenMs);
    sections.forEach((el) => {
      observer.observe(el);
      if ("buildImmediate" in el.dataset) start(el);
    });
  } else {
    sections.forEach(hydrate);
  }
  win.addEventListener("scroll", onScroll, { passive: true });
  win.addEventListener("resize", onResize);
  win.addEventListener("build:finish", finishAll);
  root.addEventListener("focusin", onFocus);
  motion.addEventListener("change", onMotion);
  report();
  return () => {
    stopped = true;
    observer?.disconnect();
    sections.forEach(stopComponentBuild);
    win.clearTimeout(observerHealthTimer);
    for (const timer of timers.values()) win.clearTimeout(timer);
    timers.clear();
    win.removeEventListener("scroll", onScroll);
    win.removeEventListener("resize", onResize);
    win.removeEventListener("build:finish", finishAll);
    root.removeEventListener("focusin", onFocus);
    motion.removeEventListener("change", onMotion);
  };
}
