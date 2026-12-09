# UI refinement evidence

Final implementation evidence for `docs/audits/2026-12-09-ui-refinement.md`.

- `refinement-results.json`: final five-viewport checks, focus/clipboard interactions and local cursor travel checks; includes 844×390 and 320px regressions.
- `browser-results.json`: full browser suite, zero measured CLS at 375/768/1024/1440, one observer, content/routes/assets, tabs and failure/reduced-motion modes.
- `component-results.json`, `page-assembly-results.json`, `viewport-results.json`: placement/grip, dependency and same-timeline resume checks.
- `parallel-results.json`: one local frame-cadence sample; not a cross-device FPS guarantee.
- `unit-tests.txt`: 33 passing deterministic tests.
- PNGs: final responsive screenshots and natural-time construction captures. The landscape screenshot is taken after the fast fling into Projects; its heading is intentionally above the viewport.

Reproduce with package scripts in the audit report. The original December 3 review remains under `docs/audits/rebuild-preview/design-review-2026-12-03/` for comparison. No new external assets or project facts were introduced.
