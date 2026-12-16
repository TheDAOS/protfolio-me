# Review evidence — 3 December 2026

Reviewed commit: `18658638f442abe7658a208bea44d4b7bf5d523b`.

See `docs/audits/2026-12-03-ui-look-and-feel-review.md` for interpretation and limitations.

Each `.js.txt` file is a Playwright CLI `run-code --filename=...` callback. Start the existing production build with `npm run start -- --hostname 127.0.0.1 --port 34174`, create `/tmp/portfolio-design-review-2026-12-03`, then open a named CLI browser session. Run the scripts sequentially in this order: desktop (`design-review`), mobile, edge, motion, travel. The review artifacts are not application tests and do not modify source code.

- `desktop.json`: settled desktop sections, heading/body sizes, control geometry, project tab keyboard result.
- `mobile.json`: the 5.5-second mobile motion/control check and settled section geometry.
- `edge.json`: landscape visibility failure and 320px entry. `maxRatioBeforeRootMargin` is a generous upper bound, not the actual observed intersection ratio.
- `motion.json`: component timeline samples; generic CSS animation timing is not synchronized to these diagnostic seeks. Inactive project panels are excluded from visible copy.
- `travel.json`: visible-cursor keyframe segments longer than 300px and shorter than 150ms, excluding fades with endpoint opacity below 0.5. This measures authored paths, not device frame cadence.
- Screenshots: naturally settled 1440/375 layouts, tablet layout after Finish, edge cases, and diagnostic motion states.

No live-deployment, real-phone or cross-browser certification is implied.
