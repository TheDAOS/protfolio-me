# Architecture

The Next.js App Router serves one portfolio page. `app/layout.tsx` supplies Geist fonts, canonical/SEO/Open Graph/Twitter metadata, ProfilePage/Person JSON-LD and existing Vercel Analytics/Speed Insights. `app/robots.ts` and `app/sitemap.ts` retain `https://sanju.fyi`. There is no backend or CMS.

`app/portfolio-data.mjs` centralizes the original factual portfolio data. `app/page.tsx` renders navigation, hero with the original Lottie cat, scroll-driven technology strip, three project cards with status filters, About, contact/social links and footer. The requested dark editorial design uses Tailwind 4 and native CSS. Existing Motion dependencies remain installed but the assembly system adds no animation dependency.

`app/lib/agentic-build/` provides a reusable blueprint → assembling → hydrated lifecycle, timing configuration, early progressive enhancement, one shared section observer, fast-scroll bypass, keyboard focus reveal, reduced-motion support and optional desktop/tablet status HUD. `app/globals.css` reserves final content geometry and animates only transform, opacity and clip-path. Status-filter transitions use the native View Transitions API with a frame-flash fallback. No chat UI or ghost cursor is present.

Aetherius retains its stretched semantic GitHub link. Mara and UP77 remain private, non-linking cards. MY WORK now links to #projects; the previously inert résumé control now clearly requests a résumé by email. All original content, public assets, metadata and integrations are preserved.

See `docs/AGENTIC_BUILD.md` for source map, timing values and verification. `npm test` runs deterministic engine/content/technology-strip tests, `scripts/smoke.sh` checks local HTTP, and `npm run test:browser` checks a running production build using Playwright. Playwright is development-only. Production builds use Google build-time fonts and can require network access. Generated Graphify output remains local and disposable.
