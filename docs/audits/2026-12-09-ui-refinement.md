# UI refinement — 2026-12-09

Implementation of the approved [December review](2026-12-03-ui-look-and-feel-review.md), following [the plan](../UI_REFINEMENT_PLAN.md). Branch: `feat/agentic-build-ui`. No deployment or remote push is part of this work.

## Changes

- **Reliable entry:** one IntersectionObserver watches each section and its bounded entry marker. Marker height uses 35% of available viewport height (capped by section height), accounting for percentage root margins resolving against viewport width. A marker entering completely starts construction; direct jumps into a section also work. Tablet hero now reserves at least 768px so its content and technology strip cannot overlap Projects in short landscape; below 360px the hero grows with its content. The 844×390 landscape failure is covered by a production-browser regression. Offscreen pause/resume, no replay, focus reveal, failed-client fallbacks and reduced motion remain.
- **Touch pacing:** the fallback uses a coherent 2400ms clock. Finish animation is available on touch as well as desktop. Desktop retains the longer task-based sequence, capped at 8000ms.
- **Purposeful motion:** coherent copy groups replace two-word fragments. Geometry-based local ownership hands distant work to a worker at its actual location; fast travel is preserved. Hero top/right and left/bottom frame paths connect at their endpoints. Name/action adjustments remain attached to the actual moving corners. Component-driven chapters suppress the old generic phase/progress overlay, removing the second unrelated clock.
- **Projects:** dark surround and contained image canvases, visible inspection affordances, native modal viewer with fit/full-size images, scrollable inspection, original assets, factual project descriptions/technology lists and source/private status. Tabs, keyboard navigation, URL state, original assets and source links are retained. Without JavaScript the preview links open the original images.
- **Editorial polish:** smaller About companion with original animation and Pause/Play; one primary contact email button (the header arrow is now decorative), full-width mobile social rows, larger handles and copy-email success/failure feedback (with a dedicated tablet action column). Current chapter is reflected in navigation `aria-current` and the settled desktop HUD. Chivo, oversized name and red/black identity remain.

## Verification

Commands run from the repository:

```sh
npm test
npm run lint
npm run typecheck
./scripts/lint-architecture.sh
./scripts/smoke.sh
npm run build
npm run start -- --hostname 127.0.0.1 --port 34174
npm run test:hero
npm run test:components
npm run test:assembly
npm run test:viewport
npm run test:motion
npm run test:refinement
npm run test:browser
```

- Unit suite: 33 tests, including original data/asset/SEO preservation, bounded landscape entry, fast flings past entry markers, hidden-document/sliver behavior and local worker handoff.
- Construction tests: original image-placement/resize grip and dependency checks retained; zero measured CLS in component and section tests. Name/action grip error below 0.001px in the sampled diagnostic timelines. Hidden sections retain their same animation objects on return.
- A local Chrome animation-frame sample measured median and p95 16.7ms, one interval over 25ms (33.3ms maximum). This is one headless-machine sample, not a universal 60 FPS claim or a substitute for visual review.
- New UI regression: 320/375/768/844-landscape/1440 layouts, real viewport entry, no hero/Projects overlap, readable copy-email control widths, untouched future sections, image viewer keyboard containment/Escape/focus return, full-size dimensions, scroll-lock cleanup, private-project status, copy-email success/failure, current navigation and reduced motion. It also inspects authored cursor tracks for the previously reported >300px travel in <150ms while visible.
- Full browser suite passed with zero measured CLS and exactly one assembly observer at all four standard widths: 375/768/1024/1440 widths, original links/local assets/routes, stable stage geometry, keyboard/deep links, View Transition fallback and rapid switching, no-JS/blocked bundles/missing observer and reduced motion.

The refinement regression passes at all five viewport sizes. At 1440px the scene-local workers number 12 / 16 / 8 / 17 across hero / Projects / About / Contact; these are scene totals, not a claim that every cursor is visible simultaneously. All four tracks have **zero >300px moves in <150ms while visible**, and all component overlays are hidden. Playwright CLI independently checked the four overlays and captured construction/settled frames. Its only console errors were the existing local Vercel Analytics/Speed Insights script 404s, which require Vercel hosting.

Evidence is retained in `docs/audits/refinement-preview/`, including screenshots and machine-readable results. Diagnostic grip/placement tests seek component timelines; the refinement and CLI screenshots use natural-time playback.

![Projects on desktop](refinement-preview/1440-projects.png)

![Project inspector on mobile](refinement-preview/375-viewer.png)

![Previously blank landscape Projects now renders](refinement-preview/844-projects.png)

Final narrow-layout checks also verify the technology strip stays within the hero at every tested width and the copy-email label retains a usable width. The final production build, lint, TypeScript check and changed-file formatting checks pass. Earlier failed attempts exposed and corrected light-theme token inheritance, the generic overlay selector precedence, and short-viewport content overflow; the retained final results reflect the fixes.

## Source map and tuning

- `app/lib/agentic-build/config.mjs`: `totalMs`, `mobileTotalMs`, mobile resolve/content/stagger tokens, `component*Ms`, `workerLocalRadiusPx`, `entryVisibleRatio`. `parallelCursors` and `hud` remain the switches.
- `engine.mjs` / `components.tsx`: section lifecycle, entry markers, HUD/current navigation.
- `worker-locality.mjs` / `component-build.mjs`: measured local worker assignment and native Web Animation operations.
- `construction-tasks.mjs` / `section-scenes.mjs`: copy grouping and real component recipes.
- `app/project-preview.tsx`, `app/copy-email.tsx`, `app/page.tsx`, `app/globals.css`: viewer, contact actions and presentation.
- `scripts/ui-refinement-smoke.mjs`: reproduction of this review's functional and choreography issues.

## Limits and future material

No project facts, screenshots, outcomes or personal claims were invented. The inspector makes existing evidence easier to examine; fuller contribution/decision/outcome case studies and a gameplay clip still need verified source material. Mara's original diagram is preserved. No external email was sent, no new runtime dependency or telemetry was added, and the existing integrations remain. This pass does not certify all browsers, physical-device performance or visual approval by the owner; final inspection uses local Chrome. Historical TasteSkill reports are not presented as a fresh full gate pass.
