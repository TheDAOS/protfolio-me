# protfolio-me — Current state

Sanju's portfolio: Next.js 16 App Router, React 19, TypeScript and Tailwind 4. Repository: `TheDAOS/protfolio-me`.

## Branch and scope

`feat/agentic-build-ui`, originally created from fetched `origin/main` at `38aa279` on 2026-11-29. The user rejected the first visual implementation and requested a complete rebuild with TasteSkill, Awesome Design MD, Web Interface Guidelines and Playwright CLI. The rebuilt design uses Chivo, signal red/black, a white project stage, and four chapters. The eight-second cursor version was pushed with explicit approval at `5b4dcb0`. The user rejected its generic swipe choreography and requested a written plan and implementation start. The user approved the project-card pilot and requested continuation. All four sections use component construction; that rollout was pushed at `23f92e0`. The user then reported scroll cancellation, premature section starts and insufficient cursor activity. That viewport revision was pushed at `8e9356c`. The user subsequently rejected its automatic underlining/highlighting passes and approved a more purposeful hero: content construction, two deliberate adjustments, then permanent background construction. The new revision is local; see `docs/HERO_CONSTRUCTION_PLAN.md`.

## Behavior

- One assembly engine capped at 8000ms (desktop completes with its last real task), one IntersectionObserver, immediate hero, 35% visibility entry, offscreen pause/resume, focus reveal, reduced motion and failure-safe content.
- Three project tabs share fixed geometry and use View Transitions, a 160ms frame flash, fallback animation, keyboard navigation, URL state and rapid-switch protection. All original project data and images are retained.
- About contains the original animated cat with Pause/Play. The original technology strip and its Firefox fallback remain. Reduced motion stops both.
- Status is inline in the header and hidden on mobile. The project stage now uses dependency-scheduled component construction: surface expansion, whole-image placement, separate text fragments, individual chips and source-action assembly. Hero, About and Contact now have their own dependency recipes for text/actions/technologies, companion placement and individual social rows. The rejected swipe engine has been removed. Hero workers own local name, role, copy, action, toolkit and structure regions. The name and primary action each resize once; real web/mobile drawings and frame lines then assemble and remain. Automatic bind/inspect/check jobs are removed everywhere, including project switches. UI icons use Lucide SVGs; technology marks use pinned original SVG assets. Scrolling never skips construction. Finish animation reveals everything immediately. No fake chat.
- Original links, assets, SEO, structured data and Vercel integrations remain. Request résumé composes an email request; no résumé file existed in the baseline.

## Verification

See `docs/audits/hero-construction.md`, `docs/audits/viewport-busy-build.md`, `docs/audits/full-component-build.md`, `docs/COMPONENT_ASSEMBLY_PLAN.md`, `docs/audits/component-build.md`, `docs/audits/task-build.md`, `docs/audits/parallel-build.md`, `docs/audits/rebuild-verification.md` and `docs/AGENTIC_BUILD.md`. Deterministic tests cover original data/assets/SEO, engine state/cleanup/failure paths and technology fallback. Production browser checks cover 375/768/1024/1440px, zero layout shift, hero timing, project transitions/keyboard/URL/deep links, reduced motion, no JavaScript, blocked client bundles, fast scrolling and all local routes/assets.

Use `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `./scripts/smoke.sh`, `./scripts/lint-architecture.sh`; run `npm run test:browser` against production at port 34174. Artifacts default to `/tmp/portfolio-rebuild-qa/`. Final visual evidence also uses the Playwright CLI and TasteSkill's own browser checkers.

Google fonts are fetched at build time. Vercel telemetry endpoints return 404 on local Next and are preserved for hosting. LinkedIn rejected the earlier automated link check with HTTP 999; the original URL is retained. No email sent.
