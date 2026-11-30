# AI memory

- Sanju's portfolio. Aetherius and UP77 are in progress; Mara is a prototype. Only Aetherius has a public source link. Do not invent experience, projects, résumé files or links.
- The user requested the dark editorial agentic-build redesign on `feat/agentic-build-ui`, based on `origin/main` at `38aa279`. Preserve the original content, assets, cat, technology strip, SEO and integrations. See `docs/AGENTIC_BUILD.md` for animation architecture and tuning.
- Next.js App Router / React / TypeScript / Tailwind. `@/*` still maps to `public/*`. Original content is centralized in `app/portfolio-data.mjs` and protected by a baseline fixture. The assembly engine uses browser APIs; no new animation dependency. Playwright is development-only.
- `npm run lint`, `npm run typecheck`, `npm test`, `./scripts/smoke.sh`, `./scripts/lint-architecture.sh`, `npm run build`; production browser checks via `npm run test:browser` after starting the server on port 34174.
- No-JS/failure and reduced-motion modes must remain readable. Keep animation geometry stable, including the HUD. Preserve native anchors, private-project semantics and email actions.
- Existing Vercel telemetry and Google fonts are part of the site; do not remove integrations without direction. Never push without explicit approval; inspect protection/rules before any authorized push or merge, and never bypass without separate explicit approval.

- 2026-11-30: User rejected the initial agentic visual direction and requested a complete rebuild using TasteSkill, Awesome Design MD, Web Interface Guidelines and Playwright CLI. Four chapters now use Chivo, signal red/black and a white project stage. The cat moved to About and gained a pause button. Project status filters were replaced by keyboard-accessible project tabs with URL state. HUD moved inline in the header. See `docs/REBUILD_PLAN.md` for explicit user-brief precedence over generic skill rules and the rebuild verification report for actual outcomes.

- Palette correction: the user explicitly dislikes the green direction and requested neo red/black. Use the signal-red/neutral-black TasteSkill brand tokens; do not revert to the original green deal.

- User requested substantially longer, full-page agentic assembly rather than quick hydration. Section construction now lasts 2600ms, with staged wireframes, a scan, stepped progress and 280ms group stagger. This explicitly replaces the earlier 600ms/sub-700ms pacing; retain immediate fast-scroll/focus/reduced-motion bypasses and quick project switching.

- 2026-11-30 motion correction: user rejected jitter and requested multiple simultaneous PC agent cursors. Current lifecycle is 3600ms with continuous reveals, three native-WAAPI workers anchored to real layout/type/media targets, and 900ms tab feedback. This supersedes the prior stepped 2600ms sequence and original one-reticle constraint. Preserve red/black, original content and bypasses. Desktop motion checks and a new 1440×900/60fps recording are documented in `docs/audits/parallel-build.md`.

- Latest correction: the user rejected roaming cursors and their quick exit. The current 8000ms desktop sequence ties actual content masks and frame bounds to each pointer, with one owner per target, two batches in the hero, task/completion labels and a sustained finish pause. This supersedes the decorative 3600ms version. Finish animation, focus, fast scrolling and reduced motion reveal content immediately. See `docs/audits/task-build.md`.
