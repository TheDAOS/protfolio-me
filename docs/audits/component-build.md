# Component construction — first implementation milestone

The user requested a plan and implementation start after rejecting the previous cursor-led swipe. `docs/COMPONENT_ASSEMBLY_PLAN.md` records the intended page-wide migration. This milestone changes the real active project panel only; hero, About and Contact retain the previous animation pending the remaining plan.

## Implemented

- Deterministic task graph with dependency handoffs and one active task per worker.
- Actual preview surface expands into its reserved slot. The screenshot waits for that surface, then appears as a whole object and moves into place with its cursor.
- Title, description clauses and metadata compose separately; original strings and wrapping are preserved.
- Technology tags attach individually. The source action and its label assemble after media and copy complete; private-project labels remain private.
- Final guides mark alignment. Short project-switch feedback keeps selected content readable.
- Project construction uses transform and opacity, with no clip-path animation in its recipe. It uses the existing observer, lifecycle and cancellation paths.

## Verification

22 unit tests passed, including graph dependency order, parallel work, worker serialization, invalid graphs, lifecycle bounds and all original content/assets/SEO fixtures. Lint, TypeScript, production build, smoke and architecture checks passed.

Production browser evidence:

- Surface-to-cursor error: **0.000579px**.
- Image-to-cursor grip error: **0.000606px**.
- Image opacity before its slot completes: **0**.
- At an intermediate sample, copy fragments have opacities **1 / 0.801603 / 0 / 0** rather than appearing as one block.
- Intermediate image scale: **0.949895**; it is a transformed whole object.
- Component animation keyframes containing `clipPath`: **none**.
- Finish animation, rapid project switching, reduced-motion cancellation and final child readability passed.
- CLS **0** at 375×812, 768×1024, 1024×768 and 1440×900; one section observer at each size.
- Existing browser checks passed for keyboard/URL tabs, native/fallback/rapid transitions, all local routes/assets, cat controls, reduced motion, no JavaScript, failed client and missing observer. The hero retains its previous measured pacing because it is not migrated in this milestone.

Evidence files: `rebuild-preview/component-placement.png` and `rebuild-preview/component-results.json`. Raw browser artifacts are in `/tmp/portfolio-component-qa/`.

## Commands

```sh
npm test
npm run lint
npm run typecheck
npm run build
./scripts/smoke.sh
./scripts/lint-architecture.sh
npm run start -- --hostname 127.0.0.1 --port 34174
node scripts/component-build-smoke.mjs
# Same check is now exposed as npm run test:components
PORTFOLIO_QA_DIR=/tmp/portfolio-component-qa npm run test:motion
PORTFOLIO_QA_DIR=/tmp/portfolio-component-qa npm run test:browser
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=component-build open http://127.0.0.1:34174/#projects --browser=chrome
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=component-build run-code --filename=.playwright-cli/component-recording.js
```

The focused browser checks do not constitute user visual approval or a new full TasteSkill gate pass. The earlier audit limitations remain documented. Existing Vercel local telemetry 404s remain unchanged. No dependencies, portfolio facts, original assets or external integrations were replaced.

## Recorded review

Normal preview: `/home/iris/Videos/Portfolio/component-assembly-project-preview-60fps.mp4` — 1440×900 H.264, 60fps, 13.7 seconds, 822 frames. It shows the project entrance and the shorter Mara/UP77 selection feedback. A separate label-hidden source at `/tmp/portfolio-component-qa/project-components-without-labels.webm` was recorded and its sequential frames inspected: surface expansion, complete-image placement, independent copy/chips and finishing guides remain distinguishable without text describing the action.

During the recorded project entrance, 476 sampled browser intervals had median/p95 16.7ms, maximum 16.8ms and zero intervals above 25ms. This is local browser timing, not a guarantee of every exported frame being unique or every device holding 60fps.

The checkpoint is intentionally scoped to the real project component. The next plan milestone migrates the remaining sections using the distinct operations. Nothing was pushed during this implementation start.
