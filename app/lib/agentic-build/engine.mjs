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
  const eligible = new Set();
  const markers = new Map(
    sections.map((el) => [el, el.querySelector("[data-build-entry]")]),
  );
  const sizeMarkers = () => {
    // Percentage root margins resolve against viewport width, not height.
    const available = Math.max(
      1,
      win.innerHeight - win.innerWidth * config.entryBottomMarginRatio,
    );
    for (const [el, marker] of markers) {
      if (marker)
        marker.style.height = `${Math.min(el.getBoundingClientRect().height, available) * config.entryVisibleRatio}px`;
    }
  };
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
    const marker = markers.get(el);
    if (marker) observer?.unobserve(marker);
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
    const duration = startComponentBuild(win, el) ?? config.mobileTotalMs;
    const run = { remaining: duration, paused: false };
    timers.set(el, run);
    runTimer(el, run);
    report();
  };
  const onVisibility = () => {
    for (const el of sections) {
      if (root.hidden) pause(el);
      else if (visible.get(el) && (timers.has(el) || eligible.has(el)))
        start(el);
    }
  };
  const onResize = () => {
    sizeMarkers();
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
          const isMarker = "buildEntry" in entry.target.dataset;
          const el = isMarker ? entry.target.parentElement : entry.target;
          if (isMarker) {
            const fullyEntered =
              entry.isIntersecting && entry.intersectionRatio >= 1;
            // A fast fling can move a partly visible marker above the root
            // without ever reporting ratio 1. Start if its section still fills
            // enough of the viewport; do not finish or skip the construction.
            let passedEntry = false;
            if (
              visible.get(el) &&
              entry.boundingClientRect?.bottom <= entry.rootBounds?.top
            ) {
              const box = el.getBoundingClientRect();
              const visibleHeight = Math.max(
                0,
                Math.min(box.bottom, entry.rootBounds.bottom) -
                  Math.max(box.top, entry.rootBounds.top),
              );
              passedEntry =
                visibleHeight >= parseFloat(entry.target.style.height);
            }
            if (fullyEntered || passedEntry) {
              visible.set(el, true);
              eligible.add(el);
              if (!root.hidden) start(el);
            }
            return;
          }
          visible.set(el, entry.isIntersecting);
          if (!entry.isIntersecting) pause(el);
          else {
            // Resume existing work at any visible position. A direct jump into
            // the middle of a tall section can skip its entry marker entirely.
            const markerHeight = parseFloat(
              markers.get(el)?.style.height || "0",
            );
            const jumpedInside =
              entry.boundingClientRect.top <= entry.rootBounds.top &&
              entry.intersectionRect.height >= markerHeight;
            if (jumpedInside) eligible.add(el);
            if (!root.hidden && (timers.has(el) || jumpedInside)) start(el);
          }
        });
      },
      {
        rootMargin: config.rootMargin,
        threshold: [0, 1],
      },
    );
    // An observer that never delivers even its initial entries must fail open.
    observerHealthTimer = win.setTimeout(() => {
      sections.forEach(hydrate);
      observer.disconnect();
    }, config.failOpenMs);
    sizeMarkers();
    sections.forEach((el) => {
      observer.observe(el);
      if (markers.get(el)) observer.observe(markers.get(el));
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
