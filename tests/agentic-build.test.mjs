import { test } from "node:test";
import assert from "node:assert/strict";
import { setupBuildEngine } from "../app/lib/agentic-build/engine.mjs";
import { buildAnimationConfig as config } from "../app/lib/agentic-build/config.mjs";

function fixture({
  reduced = false,
  observer = true,
  failOpen = false,
  stalled = false,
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
    querySelector: () => null,
  }));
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
      sections.map((target) => ({ target, isIntersecting: false })),
    );
  return {
    sections,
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
    enter: (index) =>
      observeCallback([{ isIntersecting: true, target: sections[index] }]),
    tick(ms) {
      clock += ms;
      for (const [id, timer] of timers)
        if (timer.at <= clock) {
          timers.delete(id);
          timer.fn();
        }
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
  f.tick(config.totalMs);
  assert.equal(f.sections[0].dataset.buildState, "hydrated");
  assert.equal(f.observed.has(f.sections[0]), false);
  f.enter(1);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(config.totalMs - 1);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(1);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  f.enter(1);
  assert.equal(f.timers.size, 0);
  f.stop();
  assert.equal(f.disconnected, true);
  assert.equal(f.listeners.size, 0);
});

test("fast scroll hydrates newly intersected and already assembling sections immediately", () => {
  const f = fixture();
  f.tick(20);
  f.win.scrollY = 600;
  f.listeners.get("scroll")();
  f.enter(1);
  assert.equal(f.sections[0].dataset.buildState, "hydrated");
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  assert.equal(f.timers.size, 0);
  f.tick(config.velocityWindowMs + 1);
  f.enter(2);
  assert.equal(f.sections[2].dataset.buildState, "assembling");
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
  f.tick(config.resolveAtMs);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(config.totalMs - config.resolveAtMs - 1);
  assert.equal(f.sections[1].dataset.buildState, "assembling");
  f.tick(1);
  assert.equal(f.sections[1].dataset.buildState, "hydrated");
  assert.ok(
    config.contentDelayMs +
      config.contentMs +
      config.maxStaggerItems * config.staggerMs <
      config.totalMs,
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
