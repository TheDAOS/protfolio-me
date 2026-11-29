/** All assembly pacing in milliseconds; velocity in CSS pixels / millisecond. */
export const buildAnimationConfig = Object.freeze({
  totalMs: 600,
  frameMs: 120,
  scanMs: 300,
  contentDelayMs: 160,
  contentMs: 260,
  staggerMs: 55,
  maxStaggerItems: 3,
  overlayFadeMs: 150,
  reframeMs: 160,
  detailMs: 150,
  hoverMs: 160,
  fastScrollPxPerMs: 1.5,
  velocityWindowMs: 160,
  failOpenMs: 1800,
  rootMargin: "0px 0px -12% 0px",
  hud: true,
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
