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

## Component-construction milestone

The user rejected the generic cursor wipe. The current first milestone uses `project-build.mjs` and `task-graph.mjs` for the active project panel. These use transform/opacity operations on separate real DOM parts rather than clip-path masks. Media waits for its layout slot, copy is composed in independent fragments, technology chips attach individually, and the source action waits for media and copy. Task durations are the `component*` tokens in `config.mjs`. `npm run test:components` checks actual object contact, dependency handoff, separate copy staging, absence of wipes, interruption and zero CLS.

The hero, About and Contact remain on the previous engine below. The migration plan is `docs/COMPONENT_ASSEMBLY_PLAN.md`; initial evidence is `docs/audits/component-build.md`. This first milestone is not a claim that the page-wide migration is complete.

## Timing and controls

All timing and velocity tokens live in `app/lib/agentic-build/config.mjs`. Desktop assembly lasts **8000ms**, at the user's request for workers that visibly perform longer tasks. `parallel-build.mjs` now owns the actual content reveal, not merely a decorative cursor layer. Each `[data-build-role]` element has exactly one worker. Nested targets are avoided so a parent cannot hide an already-completed child.

Three workers operate simultaneously: layout, type, and media/controls. Every task approaches its real element, drags a frame from its upper-left to lower-right corner, returns to the content's left edge, reveals the real DOM behind a moving tool edge, then pauses with a completion label. Frame, cursor and content use identical easing samples and one document-timeline start time. The task slot scales to each worker's target count; there are no arbitrary roaming waypoints or duplicate assignments. Workers remain through the last completion pause and fade during the final **400ms**. Labels stay within the section's horizontal bounds.

Only transform, opacity and clip-path animate. Bounds are measured once and document layout never changes. There is no per-frame JavaScript loop for the workers. The scene clears on completion, resize, fast scroll, focus, reduced motion, unmount, or the desktop **Finish animation** button. That button reveals all remaining sections immediately. Rapid project changes replace the previous scene. A **1600ms** interaction pass checks the newly selected project without hiding already-readable copy or delaying selection.

The hero starts immediately. On desktop, its first batch (name, role, intro) resolves around 3.2 seconds, and its second batch (company, toolkit, actions) around 6.55 seconds. This explicitly supersedes the earlier two-second readability target in response to the latest user correction. Mobile/touch retains the continuous CSS content reveal at approximately **2080ms**, without cursors. Reduced motion and focus remain immediate. All content remains server-rendered at final dimensions. No JavaScript means readable HTML and stacked projects. A blocked client bundle or stalled observer fails open after **1800ms**.

One IntersectionObserver uses `rootMargin: "0px 0px -12% 0px"`. Hydrated sections are unobserved and do not replay. Scroll velocity at or above **1.5px/ms** bypasses intermediate animation for **160ms**; an in-flight assembly also completes immediately. Keyboard focus reveals its section. Reduced motion hydrates everything and stops assembly, scanlines, the cat and technology strip; toggling it during a session also works. Cleanup removes listeners, timers and observation.

Project tabs share a grid cell so the largest original panel reserves the stage dimensions. Tabs support arrows/Home/End, semantic tab roles, selected state, polite announcements and `?project=mara` / `?project=up77` deep links. View Transitions commit synchronously, crossfade the stage and flash its frame for **160ms**; the no-API fallback updates directly and uses native frame/clip animation. Interaction timing stays separate (`interactionFrameMs: 120`, `detailMs: 150`) so project switching remains quick despite the longer section entrance. Rapid requests cancel older transitions and guard against stale commits. Reduced motion switches directly. Aetherius links to its real GitHub repository; Mara and UP77 remain private.

Set `buildAnimationConfig.hud = false` to omit the inline header status. Its geometry is reserved, including its fixed-position dot, and it is hidden on mobile. Set `parallelCursors = false` to disable the three workers. They run only at desktop widths of at least 1024px with a fine, hover-capable pointer, and never with reduced motion. This explicitly follows the user’s later request for multiple PC cursors, superseding the original optional single-reticle limit. No pointer tracking loop is used. No modal, drawer, chat box or prompt UI was introduced.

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
node scripts/parallel-build-smoke.mjs
```

`PLAYWRIGHT_CHANNEL`, `PORTFOLIO_TEST_URL`, `PORTFOLIO_QA_DIR` override installed Chrome, the URL and artifacts. Default screenshots/results: `/tmp/portfolio-rebuild-qa/`. The browser suite measures CLS and all hero content becoming readable, verifies 375/768/1024/1440px, unchanged geometry, one observer, all original links, assets and local routes, native/fallback/rapid tab switching, keyboard/URL/deep links, slow/fast scroll, no replay, reduced-motion changes, cat pause, no JavaScript and client/observer failures. No email is sent.

See the rebuild verification report for the exact final results, requested skill usage, screenshots, open TasteSkill findings and external-link limitations. These are local checks, not a deployment or a claim of user visual approval.

Latest motion verification: `docs/audits/task-build.md`. Earlier reports describe historical versions, including the rejected 3600ms decorative cursor sequence.
