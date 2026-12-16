# Full-page component construction

The user approved the project-card pilot at `2e5ef00` and requested continuation. The shared component renderer now drives all four sections. The red/black design, original content/assets/SEO, technology strip, cat, links and integrations remain. No animation dependency was added.

## What changed

- Hero: name, role and copy compose independently; buttons grow before their labels/icons; each technology item attaches separately. Repeated strip copies mirror the logical item. Strip scrolling rests during construction so cursor targets stay stable, then resumes.
- Projects: the approved surface/image/text/chip/action recipe is preserved. Project switching retains the shorter 1600ms inspection feedback.
- About: the companion surface expands before the original animated cat is placed as a whole object. The pause control and label follow. Biography clauses compose independently.
- Contact: each social row is placed before its name/handle, while heading/copy/email build in parallel. Footer actions finish afterward.
- `component-build.mjs` renders operations, `section-scenes.mjs` owns section mappings/recipes, `project-tasks.mjs` preserves the project timeline, and `task-graph.mjs` schedules dependencies. `engine.mjs` still owns the single observer, state machine and cancellation.
- Removed the rejected mask engine, its unused styles/timing tokens and its obsolete tests. Component construction and mobile content fallback animate transform/opacity. Timing and feature toggles remain centralized in `config.mjs`.

Desktop sequences last eight seconds, honoring the user's longer-build request. The name resolves early; all hero content resolves around 5.5 seconds, followed by alignment/settling. Mobile uses the simpler two-second fallback; reduced motion, fast scroll, focus and Finish animation remain immediate.

## Verification

22 deterministic tests pass, including original portfolio data/assets/SEO, lifecycle/cleanup, task dependencies, worker serialization, parallel jobs, bounds and technology fallback. ESLint, TypeScript, production build, local smoke and source architecture checks pass.

The production browser suite passes at 375×812, 768×1024, 1024×768 and 1440×900, with **CLS 0** and exactly one section observer at every size. All original local assets/routes return 200; original URLs and metadata are present. Tab keyboard/URL/deep-link/native/fallback/rapid switching, cat pause, no replay, reduced-motion changes, no JavaScript, missing observer and blocked client bundles pass. External destinations were preserved; this does not establish third-party uptime or send email.

Visual inspection found and fixed an interaction between new label spans and older icon-only CSS: mobile buttons lost their visible labels, and desktop hover could rotate label text. Selectors now target decorative icons only. Regression checks verify visible label geometry on every viewport and text remaining stationary on hover.

The new browser recipe checks verify separate control/label stages, technology mirror synchronization, companion placement and social rows. No component animation keyframe contains `clipPath`. The companion-to-cursor grip error is **0.00424px**. The preserved project surface and image errors remain **0.00058px** and **0.00061px**. Completion and cancellation restore all real parts.

The standalone desktop motion check sampled 481 intervals with median/p95 **16.7ms**, maximum **16.8ms**, and zero intervals over 25ms. This is local timing evidence, not a guarantee for every device or every exported video frame.

## Exact checks

```sh
npm test
npm run lint
npm run typecheck
npm run build
./scripts/smoke.sh
./scripts/lint-architecture.sh
npm run start -- --hostname 127.0.0.1 --port 34174
npm run test:components
npm run test:assembly
npm run test:motion
npm run test:browser
npx prettier --check app/lib/agentic-build/*.mjs app/page.tsx app/globals.css scripts/page-assembly-smoke.mjs scripts/parallel-build-smoke.mjs scripts/browser-smoke.mjs tests/section-recipes.test.mjs tests/build-task-graph.test.mjs package.json
git diff --check
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-rollout open http://127.0.0.1:34174/ --browser=chrome
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-rollout run-code --filename=.playwright-cli/full-component-recording.js
```

The build and browser suites were rerun after the mobile label correction. The full browser suite now checks the individual component parts when measuring hero readiness.

## Evidence and limits

Raw construction frames and results: `/tmp/portfolio-rollout-qa/`. Responsive captures: `/tmp/portfolio-rebuild-qa/`. Selected evidence is retained under `docs/audits/rebuild-preview/full-components/`.

This is a focused motion/UX rollout using the existing TasteSkill-derived design. It is not a new claim that the previously open full TasteSkill gate passes. The earlier audit limitations and local Vercel telemetry 404s remain unchanged. User approval covered the project pilot; the full-page rollout is newly available for review. Nothing was pushed or deployed in this continuation.

## Recorded walkthrough

`/home/iris/Videos/Portfolio/full-component-assembly-60fps.mp4` contains the complete hero → projects (including Mara/UP77 switches) → About → Contact walkthrough. Verified with ffprobe: H.264, **1440×900, 60/1fps, 2531 frames, 42.183 seconds**. Source: `/tmp/portfolio-rollout-qa/full-component-assembly-60fps.webm`.

Recorded assembly cadence: **1920 samples**, median **16.7ms**, p95 **16.8ms**, maximum **16.8ms**, zero intervals above **25ms**. The rendered sequence was inspected as sequential frames for independent component placement, sustained work, intact content and clean completed sections. This does not claim that all encoded frames are unique or that every device will maintain the same cadence.

The MP4 was exported with:

```sh
ffmpeg -v error -i /tmp/portfolio-rollout-qa/full-component-assembly-60fps.webm -an -c:v libopenh264 -b:v 10000000 -threads 4 -pix_fmt yuv420p -movflags +faststart /home/iris/Videos/Portfolio/full-component-assembly-60fps.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames -show_entries format=duration,size -of json /home/iris/Videos/Portfolio/full-component-assembly-60fps.mp4
```
