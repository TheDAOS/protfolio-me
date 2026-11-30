import { buildAnimationConfig as config } from "./config.mjs";

const active = new WeakMap();
const lanes = [
  { label: "layout.01", roles: ["layout"] },
  { label: "type.02", roles: ["type"] },
  { label: "ui.03", roles: ["media", "controls"] },
];
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

/** Deterministic, sampled Bézier paths; the browser interpolates transforms. */
export function planParallelBuild(rects, width, height, interaction = false) {
  if (!rects.length) return [];
  const duration = interaction ? config.interactionBuildMs : config.totalMs;
  const scale = duration / config.totalMs;
  return lanes.map((lane, index) => {
    const candidates = rects
      .filter((r) => lane.roles.includes(r.role))
      .sort((a, b) => lane.roles.indexOf(a.role) - lane.roles.indexOf(b.role));
    const pool = candidates.length ? candidates : rects;
    const first = pool[0];
    const second =
      pool.length > 1
        ? pool[1]
        : rects[(rects.indexOf(first) + 1) % rects.length];
    const anchor = (r) => ({
      x: clamp(r.x + 12, 12, width - 120),
      y: clamp(r.y + 10, 96, height - 60),
    });
    const edge = (r) => ({
      x: clamp(r.x + Math.min(r.width * 0.7, 240), 12, width - 120),
      y: clamp(r.y + 10, 96, height - 60),
    });
    const a = anchor(first),
      b = edge(first),
      c = anchor(second),
      d = edge(second);
    const start = {
      x: clamp(a.x + (index % 2 ? 150 : -130), 12, width - 120),
      y: clamp(a.y - 110, 96, height - 60),
    };
    const base =
      (config.cursorStartMs + index * config.cursorStaggerMs) * scale;
    const travel = config.cursorTravelMs * scale,
      work = config.cursorWorkMs * scale;
    const frames = [
      {
        offset: 0,
        transform: `translate3d(${start.x}px,${start.y}px,0)`,
        opacity: 0,
      },
    ];
    const segment = (
      from,
      to,
      begin,
      length,
      bend,
      entering = false,
      exiting = false,
    ) => {
      for (let step = 0; step <= config.cursorSamples; step++) {
        const t = step / config.cursorSamples;
        const s = t * t * (3 - 2 * t);
        const control = {
          x: (from.x + to.x) / 2,
          y: (from.y + to.y) / 2 + bend,
        };
        const x =
          (1 - s) ** 2 * from.x + 2 * (1 - s) * s * control.x + s * s * to.x;
        const y =
          (1 - s) ** 2 * from.y + 2 * (1 - s) * s * control.y + s * s * to.y;
        frames.push({
          offset: (begin + t * length) / duration,
          transform: `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`,
          opacity: entering ? Math.min(1, t * 4) : exiting ? 1 - t : 1,
        });
      }
    };
    segment(start, a, base, travel, -35, true);
    segment(a, b, base + travel, work, 8);
    segment(b, c, base + travel + work, travel, index % 2 ? -45 : 45);
    segment(c, d, base + travel * 2 + work, work, -8);
    const end = base + travel * 2 + work * 2;
    segment(
      d,
      { x: d.x + 12, y: d.y - 16 },
      end,
      config.cursorExitMs * scale,
      0,
      false,
      true,
    );
    frames.push({
      offset: 1,
      transform: `translate3d(${d.x + 12}px,${d.y - 16}px,0)`,
      opacity: 0,
    });
    // Adjacent segments share endpoints; keep one keyframe per instant.
    const keyframes = [...new Map(frames.map((f) => [f.offset, f])).values()];
    return {
      label: lane.label,
      index,
      duration,
      keyframes,
      visits: [
        { rect: first, at: base + travel, work },
        { rect: second, at: base + travel * 2 + work, work },
      ],
    };
  });
}

export function stopParallelBuild(section) {
  active.get(section)?.();
}

/** Measure all anchors once, then animate only transform, opacity and clip-path. */
export function startParallelBuild(win, section, interaction = false) {
  stopParallelBuild(section);
  const workspace = section?.querySelector("[data-build-workspace]");
  if (
    !workspace ||
    !config.parallelCursors ||
    win.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !win.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
    ).matches
  )
    return;
  const origin = section.getBoundingClientRect();
  const rects = [...section.querySelectorAll("[data-build-role]")]
    .filter((el) => !el.closest(".work-panel:not(.is-active)"))
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        role: el.dataset.buildRole,
        x: r.left - origin.left,
        y: r.top - origin.top,
        width: r.width,
        height: r.height,
      };
    })
    .filter((r) => r.width > 0 && r.height > 0);
  const plans = planParallelBuild(
    rects,
    origin.width,
    origin.height,
    interaction,
  );
  if (!plans.length) return;
  const doc = section.ownerDocument,
    animations = [];
  const cleanup = () => {
    if (active.get(section) !== cleanup) return;
    active.delete(section);
    animations.forEach((animation) => animation.cancel());
    workspace.replaceChildren();
    workspace.dataset.active = "false";
  };
  active.set(section, cleanup);
  workspace.dataset.active = "true";
  const fragment = doc.createDocumentFragment();
  const jobs = [];
  for (const plan of plans) {
    const cursor = doc.createElement("div");
    cursor.className = `build-cursor agent-${plan.index}`;
    cursor.innerHTML =
      '<svg viewBox="0 0 24 28" width="24" height="28"><path d="M2 2L20 17L12 18L8 26Z" fill="currentColor" stroke="var(--bg)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    const label = doc.createElement("span");
    label.className = "cursor-label";
    label.textContent = plan.label;
    cursor.append(label);
    fragment.append(cursor);
    jobs.push(() =>
      animations.push(
        cursor.animate(plan.keyframes, {
          duration: plan.duration,
          fill: "both",
          easing: "linear",
        }),
      ),
    );
    for (const visit of plan.visits) {
      const frame = doc.createElement("div");
      frame.className = `agent-target agent-${plan.index}`;
      Object.assign(frame.style, {
        width: `${visit.rect.width}px`,
        height: `${visit.rect.height}px`,
        transform: `translate3d(${visit.rect.x}px,${visit.rect.y}px,0)`,
      });
      const scan = doc.createElement("i");
      scan.className = "agent-target-scan";
      frame.append(scan);
      const ring = doc.createElement("i");
      ring.className = "agent-tap";
      Object.assign(ring.style, {
        left: `${visit.rect.x + 4}px`,
        top: `${visit.rect.y + 2}px`,
      });
      fragment.append(frame, ring);
      jobs.push(() => {
        animations.push(
          frame.animate(
            [
              { opacity: 0, clipPath: "inset(0 100% 100% 0)" },
              { opacity: 0.55, clipPath: "inset(0)", offset: 0.25 },
              { opacity: 0.3, offset: 0.75 },
              { opacity: 0, clipPath: "inset(0)" },
            ],
            {
              duration:
                visit.work +
                (config.overlayFadeMs * plan.duration) / config.totalMs,
              delay: visit.at,
              fill: "both",
              easing: "ease-out",
            },
          ),
        );
        animations.push(
          scan.animate(
            [
              { transform: "translateY(-100%)", opacity: 0 },
              { opacity: 0.35, offset: 0.25 },
              { transform: "translateY(100%)", opacity: 0 },
            ],
            {
              duration: visit.work,
              delay: visit.at,
              fill: "both",
              easing: "linear",
            },
          ),
        );
        animations.push(
          ring.animate(
            [
              { opacity: 0, transform: "scale(.25)" },
              { opacity: 0.8, offset: 0.2 },
              { opacity: 0, transform: "scale(2)" },
            ],
            {
              duration: config.cursorTapMs,
              delay: visit.at,
              fill: "both",
              easing: "ease-out",
            },
          ),
        );
      });
    }
  }
  workspace.append(fragment);
  jobs.forEach((job) => job());
  Promise.all(animations.map((a) => a.finished)).then(cleanup, () => {});
}
