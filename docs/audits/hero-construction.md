# Purposeful hero construction — 2026-12-02

Implemented on `feat/agentic-build-ui`, after the user's approval of the [hero plan](../HERO_CONSTRUCTION_PLAN.md). No remote push was requested for this implementation.

## Result

The oversized Sanju name and red/black identity remain. Ten local hero work areas construct real content, then permanent frame segments and a web/mobile drawing. The name and primary button each have one deliberate placement/hold/resize sequence. Every cursor action now belongs to construction; automatic bind/underline and inspect/check passes are removed throughout the site. Project switches retain their native transition and short frame feedback without pretend inspection workers.

The hero's main content finishes at 2880ms with the current copy; its permanent structure follows. Desktop scenes complete with the final real task plus a 400ms cursor exit instead of padding the remainder to eight seconds. The eight-second cap and mobile CSS fallback remain. No claims, projects or personal data were invented. Original content, links, project assets, cat, technology-strip behavior, SEO and Vercel integrations are preserved.

UI icons use consistent Lucide SVG geometry. The technology strip uses local original SVG brand marks. Credits and licenses are in `public/icons/`. The Web/iOS/Android detail illustrates the existing introduction; it is decorative, hidden from assistive technology, and does not add an interactive demo or fake chat.

## Architecture and tuning

- `app/lib/agentic-build/section-scenes.mjs`: local hero ownership, actual component dependencies and the permanent `heroStructure` list.
- `construction-tasks.mjs`: schedules supplied tasks only; no automatic finishing jobs.
- `component-build.mjs`: one animation owns each adjusted target; cursor and object share the same easing and grip geometry. Permanent lines draw with scale transforms. Cursor tip is at its measured origin. No per-frame JavaScript movement loop.
- `engine.mjs`: uses the scene's actual duration; preserves the single observer, 35% entry, scroll continuity, offscreen/hidden-document pause and same-timeline resume.
- `config.mjs`: tune `componentResizeMs`, `componentExpandMs`, `adjustmentScale`, `adjustmentPlaceAt`, `adjustmentHoldUntil`, `adjustmentSettleAt`, `componentLineMs`, `componentTravelMs`, and `cursorExitMs`. `parallelCursors` toggles workers; `hud` toggles header status. There is no independent roaming reticle.
- `app/page.tsx`, `app/ui-icon.tsx`, `app/globals.css`: reserved hero geometry, persistent details, SVG icons and responsive presentation.

## Verification

Commands run from the repository:

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm run smoke
bash scripts/lint-architecture.sh
npm run start -- --hostname 127.0.0.1 --port 34174
PORTFOLIO_QA_DIR=/tmp/portfolio-hero-qa npm run test:hero
PORTFOLIO_QA_DIR=/tmp/portfolio-hero-qa npm run test:components
PORTFOLIO_QA_DIR=/tmp/portfolio-hero-qa npm run test:assembly
PORTFOLIO_QA_DIR=/tmp/portfolio-hero-qa npm run test:motion
PORTFOLIO_QA_DIR=/tmp/portfolio-hero-qa npm run test:viewport
PORTFOLIO_QA_DIR=/tmp/portfolio-hero-qa npm run test:browser
```

All 28 deterministic tests pass, including the independent original data/assets/SEO baseline. Lint, typecheck, build, smoke and architecture checks pass. Production browser checks pass at 375×812, 768×1024, 1024×768 and 1440×900 with CLS **0** and one observer. Original local assets and crawler routes return 200. Native/fallback/keyboard/URL/rapid project switching, cat pause, deep links, no JavaScript, blocked client bundles, missing observer, live reduced motion and Finish animation pass.

New browser measurements sample each adjustment at four points. Grip error is below 0.001px, exactly one animation owns each adjusted target, the background waits until content completes, and permanent structure survives worker cleanup. No post-build bind/contact/inspection overlays remain. A targeted browser assertion also prevents the old outer hero overlay from being drawn over the new permanent structure. Viewport checks retain the exact same animation objects through offscreen pause/resume. Worker-count assertions no longer demand artificial concurrent finishing passes.

Visual inspection covered desktop, tablet and phone. It caught a compact desktop caption collision at 1024px; the drawing now reserves sufficient height and places the phone higher at that width. The final recording checks this corrected layout. No material outside-hero layout redesign was made.

## Design review limits

TasteSkill's **`GATE: OFF (no build active)`** is reported as returned; this is not a gate pass. Its standalone layout checker ran unchanged and returned 17 advisory findings: 12 sparse-section reports on deliberately unvisited blueprint sections, two tablet column-edge reports, and three mobile section-height reports on those unbuilt sections. Logs are retained. The checker does not wait for this site's viewport-owned construction. The task-specific browser suite scrolls into and settles each section before checking geometry and readability. No checker code, DOM visibility or brand content was changed to manufacture a pass.

The Awesome Design MD Vercel reference informed hairline precision and type hierarchy; the user's explicit palette and oversized-name direction take precedence over the reference's palette or generic TasteSkill composition rules. Web Interface Guidelines review covered semantic links/buttons, decorative SVG hiding, focus, reserved image dimensions, reduced motion, interruptibility and transform/opacity-only assembly. Brand colors remain authentic at icon size; they do not change the red/black site palette.

Local Vercel analytics endpoints still return 404 because hosting supplies them; the original integrations remain. Existing external URLs were preserved, not republished or independently revalidated in this pass. Technical measurements and our visual review do not imply the user's approval of the new motion design.

## Evidence

Results and tool logs: `docs/audits/rebuild-preview/hero-construction/`. The Playwright CLI recording script is retained there. Raw browser artifacts are in `/tmp/portfolio-hero-qa/`.

Skill checks (logs retained, not represented as passing):

```sh
node /home/iris/Documents/projects/Yggdrasil/.agents/skills/design-taste-frontend/scripts/gate.mjs http://127.0.0.1:34174/
node /home/iris/Documents/projects/Yggdrasil/.agents/skills/design-taste-frontend/assets/layout/check.mjs --url http://127.0.0.1:34174/ --profile /tmp/portfolio-hero-layout --sizes 1440x900,1024x768,768x1024,375x812 --shots /tmp/portfolio-hero-qa/taste-layout
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=hero-construction run-code --filename=.playwright-cli/hero-record.js
```

Final video: `/home/iris/Videos/Portfolio/purposeful-hero-construction-60fps.mp4` (1440×900, 60fps, 23.20 seconds / 1392 encoded frames). Recorded with a fresh Playwright CLI session and a single cadence sampler: 1127 active-build frame intervals, median/p95 **16.7ms**, maximum **16.8ms**, zero intervals over 25ms. These are local Chrome measurements, not a performance guarantee for every device. Final 1024px icon/caption gap: 7.22px; no horizontal overflow. The storyboard shows the placement, adjustment, background construction and settled hero.

Implementation commit: `476742d`. The full verification and visual evidence are committed separately; neither commit was pushed.
