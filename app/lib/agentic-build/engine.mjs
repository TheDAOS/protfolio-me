import {
  startComponentBuild,
  stopComponentBuild,
  pauseComponentBuild,
  resumeComponentBuild,
} from "./component-build.mjs";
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
  const visible = new Map();
  let stopped = false;
  let viewportWidth = win.innerWidth;
  const report = () => {
    const complete = sections.filter(
      (el) => el.dataset.buildState === "hydrated",
    ).length;
    const active = sections.find(
      (el) =>
        el.dataset.buildState === "assembling" &&
        el.dataset.buildPaused !== "true",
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
    win.clearTimeout(timers.get(el)?.id);
    timers.delete(el);
    el.dataset.buildState = "hydrated";
    el.dataset.buildPaused = "false";
    const overlay = el.querySelector("[data-build-overlay]");
    if (overlay) overlay.dataset.active = "false";
    observer?.unobserve(el);
    report();
  };
  const runTimer = (el, run) => {
    run.started = win.performance.now();
    run.paused = false;
    run.id = win.setTimeout(() => hydrate(el), run.remaining);
    el.dataset.buildPaused = "false";
  };
  const pause = (el) => {
    const run = timers.get(el);
    if (!run || run.paused) return;
    win.clearTimeout(run.id);
    run.remaining = Math.max(
      0,
      run.remaining - (win.performance.now() - run.started),
    );
    run.paused = true;
    el.dataset.buildPaused = "true";
    pauseComponentBuild(el);
    report();
  };
  const start = (el) => {
    if (stopped || el.dataset.buildState === "hydrated") return;
    if (motion.matches) return hydrate(el);
    const existing = timers.get(el);
    if (existing) {
      if (existing.paused) {
        resumeComponentBuild(el);
        runTimer(el, existing);
        report();
      }
      return;
    }
    el.dataset.buildState = "assembling";
    const duration = startComponentBuild(win, el) ?? config.totalMs;
    const run = { remaining: duration, paused: false };
    timers.set(el, run);
    runTimer(el, run);
    report();
  };
  const onVisibility = () => {
    for (const el of sections) {
      if (root.hidden) pause(el);
      else if (visible.get(el)) start(el);
    }
  };
  const onResize = () => {
    if (win.innerWidth === viewportWidth) return;
    viewportWidth = win.innerWidth;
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
          const inView =
            entry.isIntersecting &&
            entry.intersectionRatio >= config.entryVisibleRatio;
          visible.set(entry.target, inView);
          if (inView && !root.hidden) start(entry.target);
          else if (!entry.isIntersecting || entry.intersectionRatio === 0)
            pause(entry.target);
        });
      },
      {
        rootMargin: config.rootMargin,
        threshold: [0, config.entryVisibleRatio],
      },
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
  root.addEventListener("visibilitychange", onVisibility);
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
    for (const timer of timers.values()) win.clearTimeout(timer.id);
    timers.clear();
    root.removeEventListener("visibilitychange", onVisibility);
    win.removeEventListener("resize", onResize);
    win.removeEventListener("build:finish", finishAll);
    root.removeEventListener("focusin", onFocus);
    motion.removeEventListener("change", onMotion);
  };
}
