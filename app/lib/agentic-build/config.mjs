/** All assembly pacing in milliseconds; entry as a fraction of the available viewport. */
export const buildAnimationConfig = Object.freeze({
  totalMs: 8000,
  mobileTotalMs: 2400,
  mobileResolveAtMs: 1700,
  mobileContentMs: 500,
  mobileStaggerMs: 100,
  entryBottomMarginRatio: 0.12,
  workerLocalRadiusPx: 240,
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
  entryVisibleRatio: 0.35,
  failOpenMs: 1800,
  rootMargin: "0px 0px -12% 0px",
  hud: true,
  parallelCursors: true,
  cursorExitMs: 400,
  componentTravelMs: 80,
  componentRailsMs: 420,
  componentSurfaceMs: 520,
  componentHeadingMs: 360,
  componentMediaMs: 900,
  componentTextMs: 360,
  componentChipMs: 240,
  componentActionMs: 380,
  componentHoldMs: 700,
  componentResizeMs: 1600,
  componentExpandMs: 1200,
  componentLineMs: 540,
  adjustmentScale: 0.84,
  adjustmentPlaceAt: 0.16,
  adjustmentHoldUntil: 0.44,
  adjustmentSettleAt: 0.9,
  workerIdleMs: 260,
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
