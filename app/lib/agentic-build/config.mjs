/** All assembly pacing in milliseconds; velocity in CSS pixels / millisecond. */
export const buildAnimationConfig = Object.freeze({
  totalMs: 8000,
  frameMs: 460,
  scanMs: 1500,
  contentDelayMs: 520,
  contentMs: 900,
  staggerMs: 220,
  maxStaggerItems: 3,
  overlayFadeMs: 500,
  resolveAtMs: 6800,
  interactionFrameMs: 120,
  reframeMs: 160,
  detailMs: 150,
  hoverMs: 160,
  fastScrollPxPerMs: 1.5,
  velocityWindowMs: 160,
  failOpenMs: 1800,
  rootMargin: "0px 0px -12% 0px",
  hud: true,
  parallelCursors: true,
  cursorStartMs: 100,
  cursorStaggerMs: 140,
  cursorTravelMs: 260,
  cursorWorkMs: 1400,
  cursorExitMs: 400,
  cursorDrawMs: 700,
  cursorResetMs: 200,
  cursorVerifyMs: 400,
  cursorDoneMs: 600,
  cursorSamples: 32,
  interactionBuildMs: 1600,
  componentTravelMs: 180,
  componentRailsMs: 760,
  componentSurfaceMs: 880,
  componentHeadingMs: 620,
  componentMediaMs: 2100,
  componentTextMs: 460,
  componentChipMs: 360,
  componentActionMs: 600,
  componentVerifyMs: 900,
  componentHoldMs: 700,
  componentOffsetPx: 28,
  componentMediaScale: 0.72,
});

export const buildCssVariables = Object.fromEntries(
  Object.entries(buildAnimationConfig)
    .filter(([key]) => key.endsWith("Ms"))
    .map(([key, value]) => [
      `--build-${key.replace(/Ms$/, "").replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase())}`,
      `${value}ms`,
    ]),
);

// Executed before the page paints. No JavaScript means ordinary readable HTML.
// A failed/delayed client bundle fails open instead of leaving invisible content.
export const buildBootstrap = `(()=>{const r=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){r.dataset.buildMotion='on';setTimeout(()=>{if(r.dataset.buildOwned!=='true')r.dataset.buildMotion='off'},${buildAnimationConfig.failOpenMs})}})()`;
