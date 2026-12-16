# Viewport-owned builds and eight workers

The user reported that scrolling stopped the animation, that Projects had already started before they reached it, and that three slow workers were not busy enough. This revision explicitly replaces the original fast-scroll bypass requirement.

## Behavior

- One IntersectionObserver still watches all sections with the existing bottom margin. A section starts at **35% intersection**, rather than when its first pixel enters. Hero starts immediately.
- There is no scroll-velocity cancellation handler. Fast scrolling within a section keeps it building. Unvisited chapters keep their blueprint state.
- Completely offscreen work pauses both its remaining lifecycle timer and its running native animations. Returning resumes the **same animation objects**, with their saved progress. Finished children stay finished. Hidden browser tabs pause too.
- Height-only browser chrome changes no longer finish builds. Width changes still invalidate measured geometry and finish existing work. Keyboard focus, reduced motion, Finish animation and failure fallbacks remain immediate.
- Eight roles replace three: frame, type, media, copy, controls, detail, bind and check. Travel is **80ms** instead of 180ms; media placement is **900ms** instead of 2100ms. Copy, chips and controls take 240–380ms per operation before timeline fitting.
- Copy composes in whitespace-preserving two-word phrases. Project tab numbers, titles, statuses and icons are separate jobs. About heading parts, company, companion and pause control have explicit handoffs. Binding workers trace the baseline of each completed component; they do not wander between unrelated points. Idle workers fade.
- Responsive-hidden targets are omitted from rendering, preventing cursors from targeting their zero-sized boxes. All bounds are measured once; native Web Animations drive movement without per-frame JS/React updates.

The recipes schedule **49 hero, 69 project, 35 About and 61 Contact tasks**, with peak concurrent work from **7 / 6 / 7 / 6** workers respectively. Eight workers are available in each scene; dependencies determine which ones are active. The visible-time lifecycle remains capped at eight seconds, with tasks finishing earlier where a section contains less content.

## Regression evidence

26 deterministic tests pass. They cover meaningful entry, no scroll cancellation, offscreen remaining time, hidden-tab suspension, height-only resize, original data/assets/SEO, phrase fidelity, task dependencies, worker serialization, six-or-more overlapping workers and existing accessibility/failure paths.

The new `test:viewport` reproduces the reported sequence in production Chrome:

1. Wait for the hero to finish: Projects remains a blueprint.
2. Expose only a sliver: Projects still does not start.
3. Bring it into view: eight worker elements are created.
4. Scroll quickly inside it: construction continues.
5. Leave it offscreen for 1.1 seconds: its animation times stay fixed.
6. Return: the same objects resume from approximately 717ms to 833ms, without replay or instant hydration.
7. About/Contact remain untouched, and Finish animation cleans up everything.

Project surface/media contact errors remain below **0.001px**; companion grip error is **0.00372px**. No component animation keyframe uses a clip-path wipe. Control/label dependencies, separately composed text, mirrored technology items, rapid tab changes, reduced-motion cleanup and final readability pass.

The standalone motion check sampled 481 browser intervals: median/p95 **16.7ms**, maximum **16.8ms**, zero intervals over 25ms. These are local browser measurements, not a guarantee across devices.

The final responsive production suite passes at **375×812, 768×1024, 1024×768 and 1440×900**, with **CLS 0** and one observer at every size. Hero content becomes readable around 2.74 seconds on desktop and 2.06 seconds on mobile/tablet while finishing work continues. Native/fallback/rapid/keyboard/URL project switching, original links and assets, cat controls, reduced motion, no JavaScript, missing observer and blocked client bundles pass. All original local routes/assets return 200; external URLs are preserved without claiming third-party uptime.

## Commands

```sh
npm test
npm run lint
npm run typecheck
npm run build
./scripts/lint-architecture.sh
./scripts/smoke.sh
npm run start -- --hostname 127.0.0.1 --port 34174
export PORTFOLIO_QA_DIR=/tmp/portfolio-busy-qa
npm run test:viewport
npm run test:components
npm run test:assembly
npm run test:motion
npm run test:browser
git diff --check
```

Source and tuning: `app/lib/agentic-build/engine.mjs`, `component-build.mjs`, `construction-tasks.mjs`, `section-scenes.mjs`, `project-tasks.mjs`, and `config.mjs`. `entryVisibleRatio` sets the entry threshold; `componentTravelMs` and the other operation tokens tune speed; `parallelCursors` and `hud` toggle workers/status.

The red/black design, real portfolio content, original assets/URLs/metadata and integrations remain. Existing local Vercel telemetry 404s are unchanged. This is a focused motion/behavior revision, not a new full TasteSkill gate pass or a claim of user visual approval. No push or deployment was requested for this revision.

## Recorded review

`/home/iris/Videos/Portfolio/viewport-busy-build-60fps.mp4` — H.264, **1440×900, 60fps, 39.5 seconds, 2370 frames**. The walkthrough scrolls during the hero, leaves Projects mid-construction and returns, switches projects, then visits About and Contact. All sections end hydrated. Intermediate and completed frames were inspected for distinct work, staged labels, readable settled layouts and preserved scrolling.

During recording, **1858** sampled browser intervals had median/p95 **16.7ms**, maximum **16.8ms**, and zero intervals above **25ms**. This is local timing evidence; an encoded 60fps video does not guarantee every frame is unique or every device runs at that rate.

Selected evidence: `docs/audits/rebuild-preview/viewport-busy/`. Raw captures: `/tmp/portfolio-busy-qa/`. The Playwright CLI source script is saved with the evidence as `recording.js.txt`.

```sh
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-busy open http://127.0.0.1:34174/ --browser=chrome
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-busy run-code --filename=.playwright-cli/viewport-busy-recording.js
ffmpeg -v error -i /tmp/portfolio-busy-qa/viewport-busy-build-60fps.webm -an -c:v libopenh264 -b:v 10000000 -threads 4 -pix_fmt yuv420p -movflags +faststart /home/iris/Videos/Portfolio/viewport-busy-build-60fps.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames -show_entries format=duration,size -of json /home/iris/Videos/Portfolio/viewport-busy-build-60fps.mp4
npx prettier --check app/lib/agentic-build/*.mjs app/page.tsx app/globals.css scripts/*smoke.mjs tests/agentic-build.test.mjs tests/build-task-graph.test.mjs tests/section-recipes.test.mjs
```

Formatting passes for changed code. A broader check also identified pre-existing formatting in the untouched `tests/tech-strip-fallback.test.mjs`; it was left unchanged.
