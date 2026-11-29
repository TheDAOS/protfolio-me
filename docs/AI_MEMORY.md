# AI memory

- Sanju's portfolio. Aetherius and UP77 are in progress; Mara is a prototype. Only Aetherius has a public source link. Do not invent experience, projects, résumé files or links.
- The user requested the dark editorial agentic-build redesign on `feat/agentic-build-ui`, based on `origin/main` at `38aa279`. Preserve the original content, assets, cat, technology strip, SEO and integrations. See `docs/AGENTIC_BUILD.md` for animation architecture and tuning.
- Next.js App Router / React / TypeScript / Tailwind. `@/*` still maps to `public/*`. Original content is centralized in `app/portfolio-data.mjs` and protected by a baseline fixture. The assembly engine uses browser APIs; no new animation dependency. Playwright is development-only.
- `npm run lint`, `npm run typecheck`, `npm test`, `./scripts/smoke.sh`, `./scripts/lint-architecture.sh`, `npm run build`; production browser checks via `npm run test:browser` after starting the server on port 34174.
- No-JS/failure and reduced-motion modes must remain readable. Keep animation geometry stable, including the HUD. Preserve native anchors, private-project semantics and email actions.
- Existing Vercel telemetry and Google fonts are part of the site; do not remove integrations without direction. Never push without explicit approval; inspect protection/rules before any authorized push or merge, and never bypass without separate explicit approval.
