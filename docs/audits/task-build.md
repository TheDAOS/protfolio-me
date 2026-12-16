# Cursors perform the build — 2026-11-30

The user rejected the previous video because the cursors roamed independently of the page and disappeared too quickly. The previous content masks followed unrelated CSS timings. This revision makes each desktop worker drive the actual DOM mask and frame geometry from the same sampled trajectory and document-timeline origin.

Each target has exactly one owner. Three workers drag real frames, reveal content at their moving tool edge, pause with a completed label, and continue to their next task. The hero has two batches: name/role/intro, then company/toolkit/actions. Workers remain visible through the completion pause and fade during the final 400ms of an 8000ms sequence. The desktop Finish animation control hydrates every section immediately. Mobile, touch, reduced motion, focus and fast-scroll bypasses remain available. Tab selection stays immediate; its 1600ms check pass does not hide already-readable text.

## Verification

- 18 deterministic tests passed: exclusive ownership, overlapping work, synchronized pointer/frame/content samples, completion dwell, fractional boundary ordering, immediate finish, original content/assets/SEO, and existing engine/technology-strip behavior.
- Production-browser alignment checks sample the actual DOM at fixed animation times. Cursor-to-content error: **0.000534px**. Cursor-to-drawn-corner error: **0.000338px**. Second-batch buttons remain masked until their assigned task.
- Desktop entrance: **481 measured intervals**, median **16.7ms**, p95 **16.7ms**, maximum **16.8ms**, **0 over 25ms** in this local Chrome run.
- Cleanup passed for completion, reduced motion, resize, fast scrolling, rapid tabs and Finish animation. No worker runs on tablet/touch layouts.
- Responsive production checks passed at 375×812, 768×1024, 1024×768 and 1440×900. **CLS 0** and exactly one section observer at every size. Complete hero readability after FCP: **2063 / 2064 / 6564 / 6587ms**. The deliberate desktop pacing follows the latest user correction; mobile content retains its shorter reveal.
- All original local routes/assets, content fixtures, keyboard navigation, tab URLs, native/fallback/rapid transitions, cat pause, no-JS, failed-client and missing-observer checks passed.
- Responsive finished states and intermediate construction frames were visually reviewed. This is not a claim of user visual approval or a new full TasteSkill audit; earlier audit limitations remain documented.

## Recording

Fresh Playwright CLI recording at 1440×900 and 60fps, converted directly from VP9 to H.264 without frame interpolation:

`/home/iris/Videos/Portfolio/agentic-building-actions-60fps.mp4`

Verified export: **40.833 seconds**, **2450 frames**, **1440×900**, **60/1 fps**, H.264, **18.9 MB**.

During recording: **2422** measured browser intervals, median/p95 **16.7ms**, **4 over 25ms**, maximum **33.3ms**. These are local measurements; a 60fps container is not a guarantee of perfect frame delivery on every device. Source and QA artifacts: `/tmp/portfolio-task-qa/`. The new recording supersedes the rejected decorative-cursor preview, which remains available for comparison.

Evidence: `rebuild-preview/building-actions.png` and `rebuild-preview/task-results.json`.

## Commands run

```sh
npm test
npm run lint
npm run typecheck
npm run build
./scripts/smoke.sh
./scripts/lint-architecture.sh
npm run start -- --hostname 127.0.0.1 --port 34174
PORTFOLIO_QA_DIR=/tmp/portfolio-task-qa npm run test:motion
PORTFOLIO_QA_DIR=/tmp/portfolio-task-qa npm run test:browser
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-tasks open http://127.0.0.1:34174 --browser=chrome
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-tasks run-code --filename=.playwright-cli/task-recording.js
```

The recording uses `page.screencast.start({size:{width:1440,height:900},fps:60})`, real-time playback, eased scrolling, project selection and no external overlays. `ffprobe` verifies dimensions, frame count and rate after encoding. The local Vercel telemetry 404s are unchanged hosting-specific behavior; no integration was removed.

Tune `app/lib/agentic-build/config.mjs`: `totalMs`, `cursorDrawMs`, `cursorWorkMs`, `cursorVerifyMs`, `cursorDoneMs`, `cursorExitMs`, `interactionBuildMs`, `parallelCursors`, and `hud`. Task phases scale to the available duration and number of targets. Fractional offsets are normalized before Web Animations receives them, avoiding out-of-order boundaries in shortened interaction timelines.
