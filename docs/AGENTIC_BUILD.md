> Current revision (2026-12-09): [UI refinement plan](UI_REFINEMENT_PLAN.md) and [verification](audits/2026-12-09-ui-refinement.md). The approved purposeful hero remains. Viewport entry, local worker ownership, readable phrases, touch controls and project inspection now follow the December review. Historical reports below describe older implementations.

# Agentic build UI

Rebuilt after the user's rejection of the first design. Next.js App Router, React, TypeScript and Tailwind remain. Chivo/Chivo Mono, signal red/black, a dark project chapter with contained light image canvases and four chapters replace the previous design. Original portfolio facts, assets, cat animation, technology strip, SEO and Vercel integrations remain.

## Source map

- `app/portfolio-data.mjs`: unchanged original copy, project statuses/stacks, assets and external links.
- `app/lib/agentic-build/config.mjs`: timing tokens, observer margin, entry visibility fraction and `hud` toggle; generates CSS variables and early bootstrap.
- `app/lib/agentic-build/engine.mjs`: one observer, state transitions, visibility pause/resume, focus reveal, reduced motion, stalled-observer fallback and cleanup.
- `app/lib/agentic-build/components.tsx`: `BuildSection`, structural overlays and status updates.
- `app/page.tsx`: four chapters, fixed-geometry project tabs, URL/keyboard behavior, cat pause control and original contact actions.
- `app/globals.css`: responsive geometry, native assembly, small crosshair/hover responses and failure/print fallbacks.
- `public/taste/`: unmodified TasteSkill system/motion CSS and licence. No new animation runtime.
- `tests/fixtures/portfolio-baseline.json`: independent content/asset/SEO baseline from `38aa279`.
- `scripts/browser-smoke.mjs`: production browser checks; `docs/audits/rebuild-verification.md`: results and skill audit limitations.

## Component construction

The approved project pilot now supplies the shared renderer for all four sections. The rejected mask engine has been removed.

- `task-graph.mjs`: validates explicit dependencies, serializes each worker's jobs and allows unrelated jobs to overlap.
- `section-scenes.mjs`: maps real DOM parts and defines distinct hero, About and Contact recipes. Hero composes its name, role, copy, button surfaces/labels/icons and individual technologies. About builds a companion surface before placing the original cat, then attaches its pause control. Contact places each social row before its name/handle and assembles email/footer actions separately.
- `project-tasks.mjs`: preserves the approved project recipe and its short interaction pass.
- `component-build.mjs`: measures final geometry once, then runs rails, surface expansion, whole-object media placement, text chunks, individual chips, controls and rows on one native Web Animations timeline. Cursor contact follows the surface edge and media grip. Cleanup cancels every actual-part and decorative animation together.

`npm run test:components` checks project contact and handoffs. `npm run test:viewport` reproduces sliver entry, fast scrolling, offscreen hold and exact resume. `npm run test:assembly` checks the remaining recipes in a real browser, including delayed child labels, mirrored technology copies, companion grip, individual social rows and zero CLS. No construction recipe uses clip-path masks. Mobile fallback content also uses transform/opacity.

## Timing and controls

All durations, travel distances, media scale and visibility tokens live in `app/lib/agentic-build/config.mjs`. Desktop assembly is capped by **8000ms** and completes after its last real task plus `cursorExitMs`. Adjust `component*Ms` for individual operations. Recipes own task order in `section-scenes.mjs` and `project-tasks.mjs`; `construction-tasks.mjs` groups coherent copy phrases without changing whitespace. There are no automatic binding, highlighting or inspection jobs. Hero content precedes permanent background construction, with one deliberate name resize and one primary-action expansion.

`worker-locality.mjs` uses the measured entry/exit points of real operations. Tasks farther than `workerLocalRadiusPx` (240px) from a worker's previous endpoint get another local worker, preserving schedule dependencies. Short travel remains 80ms; longer line drawing, placement and adjustments keep their actual duration. Worker counts depend on geometry, rather than an arbitrary fixed cursor count. Temporary outer progress/phase overlays are suppressed for component-driven scenes.

The hero starts immediately: its name resolves first, followed by role/copy, buttons and technology items. Its technology strip temporarily rests at its starting position so workers place stable targets; native scroll motion and the existing Firefox fallback resume when assembly ends. All repeated strip copies share their corresponding item's animation, preserving continuous scrolling after completion.

Only transform and opacity animate during component construction. Bounds are measured once; no per-frame JavaScript or React updates drive the workers. Scenes clear on completion, width changes, focus, reduced motion, unmount, or the **Finish animation** button on desktop and touch. That button reveals all remaining sections immediately. Project selection keeps only the quick View Transition/frame feedback; it does not schedule extra cursor work.

Mobile/touch retains the simpler CSS reveal without cursors, now with a separate `mobileTotalMs` (2400ms) and coordinated mobile content/stagger/resolve tokens. Reduced motion and focus remain immediate. All content stays server-rendered at final dimensions. No JavaScript means readable HTML and stacked projects. A blocked client bundle or stalled observer fails open after **1800ms**. The user's longer-build request supersedes the original sub-700ms completion target.

One IntersectionObserver uses `rootMargin: "0px 0px -12% 0px"`. Hydrated sections are unobserved and do not replay. Each section has an absolute entry marker sized to 35% of the smaller of its height and the available observer viewport. The same observer watches both marker and section using thresholds 0 and 1. Full marker visibility starts construction; direct jumps into the middle of a section also work. This prevents tall sections from remaining hidden in short landscape viewports. Scrolling, including a fast fling, never finishes an active build. At zero intersection its timeline and lifecycle timer pause; returning onscreen resumes the same animation objects and remaining duration. Hidden tabs pause too. Height-only browser chrome changes do not cancel work. This explicitly supersedes the original velocity-bypass requirement at the user’s request. Keyboard focus reveals its section. Reduced motion hydrates everything and stops assembly, scanlines, the cat and technology strip; toggling it during a session also works. Cleanup removes listeners, timers and observation.

Project tabs share a grid cell so the largest original panel reserves the stage dimensions. Tabs support arrows/Home/End, semantic tab roles, selected state, polite announcements and `?project=mara` / `?project=up77` deep links. View Transitions commit synchronously, crossfade the stage and flash its frame for **160ms**; the no-API fallback updates directly and uses native frame/clip animation. Interaction timing stays separate (`interactionFrameMs: 120`, `detailMs: 150`) so project switching remains quick despite the longer section entrance. Rapid requests cancel older transitions and guard against stale commits. Reduced motion switches directly. Aetherius links to its real GitHub repository; Mara and UP77 remain private.

Set `buildAnimationConfig.hud = false` to omit the inline header status. Its geometry is reserved, including its fixed-position dot, and it is hidden on mobile. Set `parallelCursors = false` to disable workers. They run only at desktop widths of at least 1024px with a fine, hover-capable pointer, and never with reduced motion. This explicitly follows the user’s later request for multiple PC cursors, superseding the original optional single-reticle limit. No pointer tracking loop is used. `app/project-preview.tsx` provides native image-inspection dialogs with fit/full-size views, factual notes and the original source/private status. No chat or prompt UI exists.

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
npm run test:motion
npm run test:components
npm run test:assembly
npm run test:viewport
npm run test:hero
npm run test:refinement
```

`PLAYWRIGHT_CHANNEL`, `PORTFOLIO_TEST_URL`, `PORTFOLIO_QA_DIR` override installed Chrome, the URL and artifacts. Default screenshots/results: `/tmp/portfolio-rebuild-qa/`. The browser suite measures CLS and all hero content becoming readable, verifies 375/768/1024/1440px, unchanged geometry, one observer, all original links, assets and local routes, native/fallback/rapid tab switching, keyboard/URL/deep links, slow/fast scroll, no replay, reduced-motion changes, cat pause, no JavaScript and client/observer failures. No email is sent.

See the rebuild verification report for the exact final results, requested skill usage, screenshots, open TasteSkill findings and external-link limitations. These are local checks, not a deployment or a claim of user visual approval.

Latest viewport/busy-worker verification: `docs/audits/viewport-busy-build.md`. Earlier page-wide verification: `docs/audits/full-component-build.md`. The plan and user-approved project pilot are recorded in `docs/COMPONENT_ASSEMBLY_PLAN.md`. Earlier reports describe historical versions, including the rejected decorative cursor and swipe sequences.
