# Extended assembly pacing

The user requested a longer, full agentic build sequence rather than brief hydration. The section lifecycle now lasts **2600ms**, replacing the earlier 600ms limit and sub-700ms hero target. The red/black design and original portfolio content remain intact.

- Frame draws over 460ms; wireframe blocks draw sequentially.
- A 1500ms scan begins after the frame.
- Three-step content reveals take 740ms after a 420ms lead-in, with 280ms group offsets. All hero content resolves around 2000ms.
- Decorative phase labels track draw frame → place content → settle frame. A stepped hairline indicates visual assembly progress.
- The construction frame remains until the final 400ms dissolve; the section settles at 2600ms and never replays.
- The large name's reveal mask includes its glyph overhang, keeping the descender visible during the longer final pause.
- Project switching retains its separate 120ms interaction frame, 150ms detail reveal and 160ms reframe timing.

All durations are in `app/lib/agentic-build/config.mjs`. Fast-scroll, keyboard-focus and reduced-motion bypasses remain immediate; no-JS, failed-client and stalled-observer fail-open behavior remains. A stalled observer still reveals content early rather than waiting for the extended choreography. No new dependency or layout animation was introduced.

## Verification

Passed `npm run lint`, `npm run typecheck`, `npm test` (13 tests), `npm run build`, `./scripts/smoke.sh`, `./scripts/lint-architecture.sh`, and `PORTFOLIO_QA_DIR=/tmp/portfolio-extended-qa npm run test:browser` against the production server on port 34174.

Browser checks cover 375/768/1024/1440px, CLS 0, stable dimensions, all original links/assets/SEO, project switching and keyboard/URL state, reduced motion, no JavaScript, failed client code, fast scrolling, no replay and cat pause. Full hero readability measured 1996–2000ms after first contentful paint across those widths. Exact results: [extended-assembly-results.json](extended-assembly-results.json).

Playwright CLI recorded the actual sequence and inspected distinct frame/content/settle states before hydration. The hero remained 1440×900 throughout. The sampled frames were visually checked, including the full descender during settling. [Updated motion preview](rebuild-preview/extended-assembly.webm).

Existing Vercel hosting endpoints still return two local 404 console messages; no application runtime exception occurred. This is a focused motion update; the earlier TasteSkill OPEN 17 design audit remains historical, not a new claim of passing that gate. Earlier screenshot and timing records describe the previous 600ms implementation.
