# Agentic build UI

The portfolio remains Next.js App Router, React, TypeScript and Tailwind with the existing Geist fonts, Lottie cat, native scroll-driven technology strip (and Firefox fallback), metadata, crawler routes and Vercel integrations. No animation runtime was added. Playwright is a development-only acceptance-test dependency.

## Source map

- `app/portfolio-data.mjs`: verbatim portfolio copy, original projects/statuses/stacks, images and external links.
- `app/lib/agentic-build/config.mjs`: all timing tokens, observer margin, velocity threshold and `hud` toggle. CSS variables and the early bootstrap are generated here.
- `app/lib/agentic-build/engine.mjs`: one shared IntersectionObserver observing all five sections, one-time state transitions, scroll velocity bypass, focus reveal, live reduced-motion handling and cleanup.
- `app/lib/agentic-build/components.tsx`: reusable `BuildSection`/`BuildWorkspace`, decorative overlays and the optional live status HUD.
- `app/page.tsx`: dark editorial sections, retained cat and technology strip, status filters, contact actions and navigation.
- `app/globals.css`: geometry, responsive layouts, compositor-only assembly keyframes, media reveals, crosshairs, interaction crossfades and accessibility fallbacks.
- `tests/fixtures/portfolio-baseline.json`: independently extracted original content, asset hashes, links and SEO values from `38aa279`.
- `scripts/browser-smoke.mjs`: production browser acceptance checks and screenshots.

## Pacing and behavior

The real content is server-rendered at its final dimensions. The bootstrap enables visual masking before paint only when motion is allowed. Without JavaScript the page remains readable; a delayed/failed client bundle fails open after 1800ms. The hero starts its CSS reveal on first paint, independently of React startup.

Each section moves from blueprint to assembling to hydrated. Hairlines draw for 120ms; the scan lasts 300ms. Text reveals in three clip steps over 260ms after a 160ms delay. Cards stagger by 55ms, capped at three items, finishing by 530ms. Blueprint chrome dissolves over the last 150ms of the 600ms lifecycle. Hydrated targets are unobserved and never replay. Keep content delay + content duration + maximum stagger below total duration when tuning.

The observer uses `0px 0px -12% 0px`. Scroll speeds at or above 1.5 CSS px/ms bypass choreography for newly intersected and currently assembling sections, with a 160ms velocity window. Keyboard focus immediately reveals its containing section. Reduced-motion changes hydrate all content and stop the cat and technology strip. Cleanup disconnects observation and removes listeners/timers.

Project status filters use native `document.startViewTransition`, synchronously commit the new filter, and flash the grid frame for 160ms. Browsers without that API update immediately with the same frame flash. Native snapshot geometry animation is disabled; only opacity crossfades. Critical content never depends on hover. Mara and UP77 stay non-linking private cards. No modal or drawer was added.

The HUD reserves a fixed box so changing status text cannot cause layout shifts. It is hidden at mobile widths and with reduced motion; set `buildAnimationConfig.hud` to `false` to omit it entirely. The optional ghost reticle was deliberately omitted, so there is no reticle toggle or pointer-tracking loop.

## Content decisions

MY WORK now targets `#projects`. The old RESUME button had no URL or asset; Request résumé opens an email request to the existing contact address. No résumé or employment history was invented. All public assets remain byte-identical, including the three project images, cat JSON, social card and unused starter SVGs. Original metadata and structured data remain semantically identical.

## Verification

Final local Chrome acceptance run (2026-11-29): CLS **0** at 375, 768 and 1440px. Hero fully readable by **670ms, 655ms and 656ms** after first contentful paint respectively. One assembly observer at every width; native filtering, rapid switching and fallback filtering passed. Eleven deterministic tests passed. Complete browser results are in `docs/audits/agentic-build-browser-results.json`; screenshots remain in `/tmp/portfolio-agentic-qa/`.

```sh
npm run lint
npm run typecheck
npm test
npm run build
./scripts/smoke.sh
./scripts/lint-architecture.sh
npm run start -- --hostname 127.0.0.1 --port 34174
# In another terminal:
npm run test:browser
```

The browser check uses installed Google Chrome by default. `PLAYWRIGHT_CHANNEL`, `PORTFOLIO_TEST_URL` and `PORTFOLIO_QA_DIR` can override the browser channel, running production server URL and screenshot destination. Default artifacts are in `/tmp/portfolio-agentic-qa/`. This is a headless `--smoke` check, not a deployment.

Coverage: 375/768/1440px layouts, all content and link destinations, unchanged section dimensions, CLS, hero readability, one assembly observer, slow/fast scrolling, no replay, both filter paths and rapid switching, keyboard skip navigation, reduced motion (including changing the preference while open), stopped cat, no JavaScript, failed client bundles, missing IntersectionObserver, SEO, every public asset and crawler routes.

External URL checks: CoinSwitch, GitHub profile, Aetherius and Mastodon returned HTTP 200. LinkedIn returned HTTP 999 to the automated client; its original URL is unchanged. Mail actions are checked as links without sending email. Existing Vercel telemetry is retained and is served by the hosting integration, not the local Next server.
