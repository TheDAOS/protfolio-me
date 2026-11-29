# protfolio-me — Current state

Sanju's portfolio: Next.js 16 App Router, React 19, TypeScript and Tailwind 4. Repository: `TheDAOS/protfolio-me`.

## Current branch and scope

`feat/agentic-build-ui`, created from fetched default branch `origin/main` at `38aa279` on 2026-11-29. The requested redesign replaces the bright neo-brutalist styling with a dark editorial interface assembled on scroll. Work is local; no push or deployment is authorized.

## Behavior

- Five sections use a shared 600ms blueprint → assembling → hydrated engine with one IntersectionObserver, immediate hero, 55ms card stagger, fast-scroll bypass, focus reveal, reduced-motion support and failure-safe readable HTML.
- Native project status filters have View Transition crossfades and a 160ms frame flash, with a no-API fallback. The optional status HUD is hidden on mobile; no ghost reticle or chat UI is present.
- Aetherius and UP77 retain In progress status; Mara remains a Prototype. Aetherius alone links to its public repository. Original descriptions, stacks and image framing/content are retained.
- The Lottie cat and scroll-driven technology strip remain animated, with reduced-motion support. All original assets and SEO/structured data are preserved, along with Vercel Analytics/Speed Insights.
- MY WORK links to #projects. The old résumé button had no destination or file; Request résumé now composes an email request to the existing contact address.
- Content baseline: `docs/audits/agentic-build-content.md` and `tests/fixtures/portfolio-baseline.json`. Architecture, tuning, verification and limitations: `docs/AGENTIC_BUILD.md`.

## Verification tooling

`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `./scripts/smoke.sh`, `./scripts/lint-architecture.sh`, and `npm run test:browser` against a running production server. Browser tests use installed Chrome at 375/768/1440px and cover layout shifts, motion, navigation, filters, image/routes/content/SEO, and progressive enhancement. Screenshot/results artifacts default to `/tmp/portfolio-agentic-qa/`.

Google build-time fonts can require network access. Existing Vercel telemetry runs through the hosting integration. LinkedIn rejects automated URL checks (HTTP 999); the original address is unchanged. No email was sent. Dependency installation reported zero npm vulnerabilities.
