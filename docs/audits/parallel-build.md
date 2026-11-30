# Parallel PC build — 2026-11-30

The user requested smoother motion and multiple desktop cursors constructing elements simultaneously. This revision replaces stepped reveals/progress with continuous easing, extends the decorative sequence to 3600ms and adds three native Web Animations workers anchored to real layout, typography, media and controls. The content finishes revealing at about 2080ms. Project changes trigger a 900ms parallel pass without delaying selection. Red/black surfaces and every original content/asset/SEO baseline are preserved.

## Evidence

- `rebuild-preview/parallel-hero.png`: three workers visible during the actual hero assembly; all overlays are decorative and ignore input.
- `rebuild-preview/parallel-results.json`: production Chrome checks for three concurrent cursors, completion, reduced-motion cancellation, resize cancellation, tablet exclusion, fast scrolling and rapid project-switch cleanup.
- 15 deterministic tests passed, including continuous bounded cursor paths, simultaneous work windows, timeline limits, interaction scaling, engine lifecycle and original content/assets/SEO.
- Browser suite passed at 375×812, 768×1024, 1024×768 and 1440×900. CLS **0** at every size; exactly one section observer. Complete hero readability after first contentful paint: **2063 / 2072 / 2061 / 2062ms** respectively. Native/fallback tabs, keyboard, URL state, failures, reduced motion, original local routes/assets and cat controls passed.
- Live entrance sampling in headless Chrome at 1440×900: **216 intervals**, median **16.7ms**, p95 **16.8ms**, max **16.8ms**, **0 over 25ms**. This is a local measurement, not a guarantee for every device/browser.
- Separate smooth-scroll inspection observed all four sections assemble for 3600ms and then hydrate; no accidental velocity bypass occurred.

## Recording

Final local video: `/home/iris/Videos/Portfolio/agentic-pc-build-60fps.mp4` (1440×900, H.264, 60fps, 24.9 seconds). The source is a fresh 60fps VP9 recording from the newer Yggdrasil Playwright CLI, not an upsample of the old 800×450/25fps recording. The MP4 conversion trims idle lead-in and preserves source frame cadence; no motion interpolation was used. Original source and inspection data are under `/tmp/portfolio-pc-qa/`.

During recording, 1425 measured browser intervals had median **16.7ms**, p95 **16.8ms**, with **22 over 25ms**, maximum **50ms**. Encoding/capture adds occasional missed frames. Inspection of decoded continuous-scroll segments found roughly **56–57 visibly changing frames per second** (mean luma-difference threshold 0.12 at 288×180). Therefore the file is 60fps and substantially smoother, but it is not evidence of a perfectly locked 60 unique frames every second. Representative hero, projects, About and Contact frames were visually reviewed.

## Commands

```sh
npm run lint
npm run typecheck
npm test
npm run build
./scripts/smoke.sh
./scripts/lint-architecture.sh
npm run start -- --hostname 127.0.0.1 --port 34174
npm run test:browser
node scripts/parallel-build-smoke.mjs
# Also available as npm run test:motion
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-pc open http://127.0.0.1:34174 --browser=chrome
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-pc video-start /tmp/portfolio-pc-qa/pc-build-60fps.webm --size=1440x900 --fps=60
# run-code executes an eased requestAnimationFrame scroll and project-tab walkthrough
/home/iris/Documents/projects/Yggdrasil/node_modules/.bin/playwright-cli -s=portfolio-pc video-stop
ffprobe -v error -count_frames -show_entries stream=width,height,codec_name,avg_frame_rate,nb_read_frames -show_entries format=duration,size -of json /home/iris/Videos/Portfolio/agentic-pc-build-60fps.mp4
```

All pacing and switches are in `app/lib/agentic-build/config.mjs`: `parallelCursors` disables workers, `hud` disables header status, `totalMs` controls the section sequence, `cursor*` tunes worker paths, and `interactionBuildMs` controls tab feedback. Workers are excluded on small/touch screens and under reduced motion. Static geometry is measured once; only transform, opacity and clip-path animate.

This focused motion verification does not supersede the earlier TasteSkill audit's documented open findings or claim user visual approval. Existing local Vercel telemetry 404s remain hosting-specific; no integrations were removed. This revision is local and has not been deployed.
