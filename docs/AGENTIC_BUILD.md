# Agentic build UI

Rebuilt after the user's rejection of the first design. Next.js App Router, React, TypeScript and Tailwind remain. Chivo/Chivo Mono, signal red/black, a white project stage and four chapters replace the previous design. Original portfolio facts, assets, cat animation, technology strip, SEO and Vercel integrations remain.

## Source map

- `app/portfolio-data.mjs`: unchanged original copy, project statuses/stacks, assets and external links.
- `app/lib/agentic-build/config.mjs`: timing tokens, observer margin, velocity threshold and `hud` toggle; generates CSS variables and early bootstrap.
- `app/lib/agentic-build/engine.mjs`: one observer, state transitions, velocity bypass, focus reveal, reduced motion, stalled-observer fallback and cleanup.
- `app/lib/agentic-build/components.tsx`: `BuildSection`, structural overlays and status updates.
- `app/page.tsx`: four chapters, fixed-geometry project tabs, URL/keyboard behavior, cat pause control and original contact actions.
- `app/globals.css`: responsive geometry, native assembly, small crosshair/hover responses and failure/print fallbacks.
- `public/taste/`: unmodified TasteSkill system/motion CSS and licence. No new animation runtime.
- `tests/fixtures/portfolio-baseline.json`: independent content/asset/SEO baseline from `38aa279`.
- `scripts/browser-smoke.mjs`: production browser checks; `docs/audits/rebuild-verification.md`: results and skill audit limitations.

## Timing and controls

All duration and velocity tokens live in `app/lib/agentic-build/config.mjs`. Total assembly: **2600ms**, extended at the user's request. Frame: **460ms**. Scan: **1500ms**, starting after the frame. Content: **740ms**, starting after **420ms**, staggered by **280ms** for up to three offsets. The latest content settles at **2000ms**. The frame settles from **1800ms**, then the overlay fades during the last **400ms**. A stepped progress hairline and sequential wireframe blocks make the construction visible throughout. Decorative labels track draw frame → place content → settle frame. CSS assigns the group offsets through `--build-index`; keep `contentDelayMs + contentMs + 3 × staggerMs <= totalMs` when tuning.

Real content is server-rendered at final dimensions. The pre-paint bootstrap enables masking only when motion is allowed. The hero's CSS assembly starts immediately and now reveals its complete content over about two seconds; this intentionally supersedes the original sub-700ms request. Fast-scroll, focus and reduced-motion bypasses remain immediate. Without JavaScript, content stays readable and all projects stack. Blocked/delayed client code fails open after **1800ms**. An observer that never delivers its initial entries also fails open after **1800ms**; there is no polling loop.

One IntersectionObserver uses `rootMargin: "0px 0px -12% 0px"`. Hydrated sections are unobserved and do not replay. Scroll velocity at or above **1.5px/ms** bypasses intermediate animation for **160ms**; an in-flight assembly also completes immediately. Keyboard focus reveals its section. Reduced motion hydrates everything and stops assembly, scanlines, the cat and technology strip; toggling it during a session also works. Cleanup removes listeners, timers and observation.

Project tabs share a grid cell so the largest original panel reserves the stage dimensions. Tabs support arrows/Home/End, semantic tab roles, selected state, polite announcements and `?project=mara` / `?project=up77` deep links. View Transitions commit synchronously, crossfade the stage and flash its frame for **160ms**; the no-API fallback updates directly and uses native frame/clip animation. Interaction timing stays separate (`interactionFrameMs: 120`, `detailMs: 150`) so project switching remains quick despite the longer section entrance. Rapid requests cancel older transitions and guard against stale commits. Reduced motion switches directly. Aetherius links to its real GitHub repository; Mara and UP77 remain private.

Set `buildAnimationConfig.hud = false` to omit the inline header status. Its geometry is reserved, including its fixed-position dot, and it is hidden on mobile. No ghost reticle was added, so there is no reticle toggle or pointer tracking loop. No modal, drawer, chat box or prompt UI was introduced.

## Content decisions

The formerly inert MY WORK action now links to `#projects`. The original résumé control had no file or URL: Request résumé opens an email request to the existing address. No experience, résumé or project was invented. Existing public assets remain byte-identical; original SEO/JSON-LD remain intact, with additive page-kind/theme metadata. All original copy remains in the data module and rendered page.

## Verification

Run against the production build:

```sh
npm run lint
npm run typecheck
npm test
npm run build
./scripts/smoke.sh
./scripts/lint-architecture.sh
npm run start -- --hostname 127.0.0.1 --port 34174
# Another terminal:
npm run test:browser
```

`PLAYWRIGHT_CHANNEL`, `PORTFOLIO_TEST_URL`, `PORTFOLIO_QA_DIR` override installed Chrome, the URL and artifacts. Default screenshots/results: `/tmp/portfolio-rebuild-qa/`. The browser suite measures CLS and all hero content becoming readable, verifies 375/768/1024/1440px, unchanged geometry, one observer, all original links, assets and local routes, native/fallback/rapid tab switching, keyboard/URL/deep links, slow/fast scroll, no replay, reduced-motion changes, cat pause, no JavaScript and client/observer failures. No email is sent.

See the rebuild verification report for the exact final results, requested skill usage, screenshots, open TasteSkill findings and external-link limitations. These are local checks, not a deployment or a claim of user visual approval.

Latest pacing verification: `docs/audits/extended-assembly.md`. Earlier rebuild audit timings describe the previous 600ms version.
