# Content and stack audit

Base: `origin/main`, `38aa279b1b2441e07df0d23a4d5c2dd816cd267a`. Created `feat/agentic-build-ui` before edits. The repository is named **protfolio-me**.

Next.js 16 App Router, React 19, TypeScript 5, Tailwind 4, Geist / Geist Mono. Existing Motion and Lottie dependencies; no new runtime dependency is needed. npm scripts: dev, build, start, lint, format, format:check. Existing deterministic technology-strip tests and HTTP smoke script. Routes: `/`, `/robots.txt`, `/sitemap.xml`, favicon, public assets. No API/backend routes.

`app/portfolio-data.mjs` extracts all personal copy, technology names, project descriptions, statuses, tags, image paths/alt text, employer link, email and social links. `tests/fixtures/portfolio-baseline.json` independently records the original content, links and SHA-256 of every public asset. No existing project is dropped, rewritten or promoted to a finished product. Aetherius alone has a public repository; Mara and UP77 remain private. Existing image provenance remains in `docs/PROJECT_VISUALS.md`.

The source contains no résumé file/link and no separate employment chronology. MY WORK and RESUME were inert buttons. MY WORK will link to the existing projects anchor; Request résumé will use the existing email address. No fabricated experience or résumé is introduced. Navigation anchors #top, #projects, #about and #contact remain intact.

Preserve title, description, canonical URL, author, creator, Open Graph, Twitter metadata, ProfilePage/Person JSON-LD, robots, sitemap, social image, favicon, all public assets, Vercel Analytics and Speed Insights. Retain the animated cat and scroll-driven technology strip, adding reduced-motion support. The requested redesign intentionally replaces the old bright neo-brutalist styling and character-by-character hero entrance with dark editorial styling and section assembly.
