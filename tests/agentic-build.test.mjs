import { test } from "node:test";
import assert from "node:assert/strict";
import { setupBuildEngine } from "../app/lib/agentic-build/engine.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";

function fixture({
  reduced = false,
  observer = true,
  failOpen = false,
  stalled = false,
  sectionHeight = 900,
  viewportHeight = 900,
  viewportWidth = 1440,
} = {}) {
  let clock = 0;
  const timers = new Map(),
    listeners = new Map(),
    mediaListeners = new Map();
  const sections = ["hero", "projects", "about"].map((name, index) => ({
    dataset: {
      buildSection: name,
      buildState: index ? "blueprint" : "assembling",
      ...(index ? {} : { buildImmediate: "" }),
    },
    getBoundingClientRect: () => ({ height: sectionHeight }),
    querySelector: () => null,
  }));
  const markers = sections.map((section) => {
    const marker = {
      dataset: { buildEntry: "" },
      parentElement: section,
      style: {},
    };
    section.querySelector = (selector) =>
      selector === "[data-build-entry]" ? marker : null;
    return marker;
  });
  const media = {
    matches: reduced,
    addEventListener: (name, fn) => mediaListeners.set(name, fn),
    removeEventListener: (name) => mediaListeners.delete(name),
  };
  let observeCallback;
  const observed = new Set();
  let observers = 0,
    disconnected = false,
    options;
  const root = {
    documentElement: { dataset: { buildMotion: failOpen ? "off" : "on" } },
    querySelectorAll: () => sections,
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name) => listeners.delete(name),
  };
  const win = {
    document: root,
    scrollY: 0,
    innerWidth: viewportWidth,
    innerHeight: viewportHeight,
    performance: { now: () => clock },
    matchMedia: () => media,
    setTimeout: (fn, delay) => {
      const id = {};
      timers.set(id, { fn, at: clock + delay });
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name) => listeners.delete(name),
    ...(observer
      ? {
          IntersectionObserver: class {
            constructor(fn, opts) {
              observers++;
              observeCallback = fn;
              options = opts;
            }
            observe(el) {
              observed.add(el);
            }
            unobserve(el) {
              observed.delete(el);
            }
            disconnect() {
              disconnected = true;
              observed.clear();
            }
          },
        }
      : {}),
  };
  const statuses = [];
  const stop = setupBuildEngine(win, root, (status) => statuses.push(status));
  // Native observation always delivers an initial batch, even off-screen.
  if (observeCallback && !stalled)
    observeCallback(
      sections.map((target, i) => ({
        target,
        boundingClientRect: { top: i ? 900 : 0 },
        rootBounds: { top: 0 },
        intersectionRect: { height: i ? 0 : viewportHeight },
        isIntersecting: i === 0,
        intersectionRatio: i === 0 ? 1 : 0,
      })),
    );
  return {
    sections,
    markers,
    observe: (entries) => observeCallback(entries),
    win,
    listeners,
    observed,
    statuses,
    stop,
    timers,
    get observers() {
      return observers;
    },
    get options() {
      return options;
    },
    get disconnected() {
      return disconnected;
    },
    enter: (index, ratio = 1) =>
      observeCallback([
        {
          isIntersecting: ratio > 0,
          intersectionRatio: ratio,
          target: sections[index],
          boundingClientRect: { top: 100 },
          rootBounds: { top: 0 },
          intersectionRect: { height: ratio * sectionHeight },
        },
        {
          isIntersecting: ratio > 0,
          intersectionRatio: Math.min(1, ratio / config.entryVisibleRatio),
          target: markers[index],
        },
      ]),
    tick(ms) {
      clock += ms;
      for (const [id, timer] of timers)
        if (timer.at <= clock) {
          timers.delete(id);
          timer.fn();
        }
    },
    hide(hidden) {
      root.hidden = hidden;
      listeners.get("visibilitychange")();
    },
    reduce() {
      media.matches = true;
      mediaListeners.get("change")();
    },
  };
}

test("one observer, immediate hero, extended settle, no replay and complete cleanup", () => {
  const f = fixture();
  assert.equal(f.observers, 1);
  assert.equal(f.options.rootMargin, "0px 0px -12% 0px");
  assert.equal(f.sections[0].dataset.buildState, "assembling");
  f.tick(config.mobileTotalMs);
  assert.equal(f.sections[0].dataset.buildState, "hydrated");
  assert.equal(f.observed.has(f.sections[0]), false);
  f.enter(1);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(config.mobileTotalMs - 1);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(1);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  f.enter(1);
  assert.equal(f.timers.size, 0);
  f.stop();
  assert.equal(f.disconnected, true);
  assert.equal(f.listeners.size, 0);
});

test("a section waits for meaningful visibility and scrolling never cancels work", () => {
  const f = fixture();
  f.enter(1, 0.01);
  f.tick(500);
  assert.equal(f.sections[1].dataset.buildState, "blueprint");
  f.enter(1, 0.5);
  f.win.scrollY = 1500;
  f.listeners.get("scroll")?.();
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  assert.equal(f.sections[0].dataset.buildState, "assembling");
  assert.equal(f.sections[2].dataset.buildState, "blueprint");
  f.stop();
});

test("offscreen work retains its remaining time and resumes without replay", () => {
  const f = fixture();
  f.enter(1);
  f.tick(1200);
  f.enter(1, 0);
  assert.equal(f.sections[1].dataset.buildPaused, "true");
  f.tick(config.mobileTotalMs * 2);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.enter(1, 0.5);
  assert.equal(f.sections[1].dataset.buildPaused, "false");
  f.tick(config.mobileTotalMs - 1201);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(1);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  f.enter(1);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  f.stop();
});

test("reduced motion, missing observer and failed bootstrap are readable", () => {
  for (const opts of [
    { reduced: true },
    { observer: false },
    { failOpen: true },
  ]) {
    const f = fixture(opts);
    assert.ok(f.sections.every((el) => el.dataset.buildState === "hydrated"));
    assert.equal(f.timers.size, 0);
    f.stop();
  }
});

test("live reduced-motion change cancels all choreography permanently", () => {
  const f = fixture();
  f.enter(1);
  f.reduce();
  assert.ok(f.sections.every((el) => el.dataset.buildState === "hydrated"));
  assert.equal(f.timers.size, 0);
  assert.equal(f.observed.size, 0);
  assert.equal(f.statuses.at(-1).ready, true);
  f.stop();
});

test("keyboard focus reveals a blueprint before interacting", () => {
  const f = fixture();
  f.listeners.get("focusin")({ target: { closest: () => f.sections[2] } });
  assert.equal(f.sections[2].dataset.buildState, "hydrated");
  f.stop();
  assert.equal(f.timers.size, 0);
});

test("a stalled observer fails open without polling or a second observer", () => {
  const f = fixture({ stalled: true });
  f.tick(config.failOpenMs);
  assert.ok(f.sections.every((el) => el.dataset.buildState === "hydrated"));
  assert.equal(f.disconnected, true);
  assert.equal(f.observers, 1);
  f.stop();
  assert.equal(f.timers.size, 0);
});

test("extended assembly remains active through content and resolve stages", () => {
  const f = fixture();
  f.enter(1);
  f.tick(config.mobileResolveAtMs);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(config.mobileTotalMs - config.mobileResolveAtMs - 1);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(1);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  assert.ok(
    config.contentDelayMs +
      config.contentMs +
      config.maxStaggerItems * config.staggerMs <
      config.mobileTotalMs,
  );
  f.stop();
});

test("Finish animation cancels active work and reveals all remaining sections", () => {
  const f = fixture();
  f.enter(1);
  f.listeners.get("build:finish")();
  assert.ok(f.sections.every((el) => el.dataset.buildState === "hydrated"));
  assert.equal(f.timers.size, 0);
  f.stop();
  assert.equal(f.listeners.size, 0);
});

test("height-only browser chrome resizing does not stop a scroll build", () => {
  const f = fixture();
  f.enter(1);
  f.win.innerHeight = 820;
  f.listeners.get("resize")();
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.win.innerWidth = 768;
  f.listeners.get("resize")();
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  f.stop();
});
test("a hidden document suspends work and returns to the same remaining duration", () => {
  const f = fixture();
  f.enter(1);
  f.tick(600);
  f.hide(true);
  f.tick(config.mobileTotalMs);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.hide(false);
  f.tick(config.mobileTotalMs - 600);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  f.stop();
});

test("short landscape uses a bounded entry marker and direct mid-section jumps start", () => {
  const f = fixture({
    sectionHeight: 1342,
    viewportHeight: 390,
    viewportWidth: 844,
  });
  assert.ok(parseFloat(f.markers[1].style.height) < 102);
  assert.deepEqual(f.options.threshold, [0, 1]);
  f.observe([
    { target: f.markers[1], isIntersecting: true, intersectionRatio: 1 },
  ]);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(config.mobileTotalMs);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  assert.equal(f.observed.has(f.markers[1]), false);
  f.observe([
    {
      target: f.sections[2],
      isIntersecting: true,
      intersectionRatio: 0.2,
      boundingClientRect: { top: -200 },
      rootBounds: { top: 0 },
      intersectionRect: { height: 280 },
    },
  ]);
  assert.equal(f.sections[2].dataset.buildState, "assembling");
  f.stop();
});

test("returning to a visible tab does not start a section seen only as a sliver", () => {
  const f = fixture();
  f.enter(1, 0.01);
  f.hide(true);
  f.hide(false);
  assert.equal(f.sections[1].dataset.buildState, "blueprint");
  f.enter(1, 0.5);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.stop();
});

test("a fast fling past a partly visible marker still starts the visible section", () => {
  const f = fixture({
    sectionHeight: 1342,
    viewportHeight: 390,
    viewportWidth: 844,
  });
  f.enter(1, 0.01);
  f.sections[1].getBoundingClientRect = () => ({
    top: -200,
    bottom: 1142,
    height: 1342,
  });
  f.observe([
    {
      target: f.markers[1],
      isIntersecting: false,
      intersectionRatio: 0,
      boundingClientRect: { bottom: -100 },
      rootBounds: { top: 0, bottom: 289 },
    },
  ]);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.stop();
});
