# Hero construction and deliberate adjustment plan

Status: implemented locally from `8e9356c` on `feat/agentic-build-ui`. See [verification and evidence](audits/hero-construction.md).

## Agreed direction

Keep the oversized Sanju name, red/black palette, existing typography, real portfolio content and viewport-owned builds. Redesign the first panel with more permanent structure so longer construction has a purpose. Cursors first construct content, make two deliberate adjustments, then construct the surrounding background and icon details. Each cursor stays within one nearby work area and leaves when finished.

Remove the automatic underline/bind/check passes throughout the site and the inspection-only project-switch animation. No emoji or font-dependent pictograms: use consistent inline SVG UI icons and authentic technology SVG marks. Do not add invented facts, statistics, logs, chat, floating instructions or filler cards.

## Implementation

1. Replace the generic finishing scheduler with real task scheduling only. Assign workers by local component/area. No targetless travel or forced worker-count tests.
2. Hero: preserve the name-led layout and final dimensions. Add permanent low-contrast frame segments, grid divisions/corner details, and SVG technology marks. These render in the real DOM and remain after construction.
3. Deliberate edits: place the name slightly smaller, then resize it once into its final oversized treatment; expand the primary action surface once into its final width. Cursor grips follow the actual transformed corner. Use one continuous animation per adjusted target to avoid competing animation fills and flicker.
4. Content completes before the surrounding structural layer assembles. Workers building the name, role, copy, each action and technology area own their nearby tasks. Background workers appear at their own work locations rather than travelling from completed content.
5. Preserve existing section layouts outside the hero, content/assets/SEO, project tab behavior, the cat, technology-strip integration, accessibility and failure fallbacks. Remove meaningless finishing jobs from all sections. Project selection remains immediate with its short native transition.
6. Preserve one observer, 35% entry, in-view scroll continuity and offscreen/hidden-document pause/resume. Reduced motion, keyboard focus and Finish animation immediately reveal everything. All geometry is reserved before animation; transform/opacity only.

## Verification and review

- Deterministic tests: no bind/inspect/verify filler, real dependency handoffs, local worker ownership, no duplicate target ownership, adjustment bounds and exact copy preservation.
- Production browser: mid-adjustment grip contact, permanent structure hidden before the content stage and visible after completion, no post-build tracing, correct cleanup/resume, SVG icons, original links/assets and CLS 0.
- Inspect 375, 768, 1024 and 1440px and a representative moving hero shot before finalizing. Keep technical results separate from subjective visual approval.
- Run unit tests, lint, typecheck, production build, smoke, architecture and relevant browser suites. Record a fresh 60fps preview and document actual measured cadence.
- Update owning project context and commit locally. No remote push is authorized by this implementation request.

## Progress

- [x] Write the agreed plan before edits.
- [x] Implement purposeful scheduling and local ownership.
- [x] Build and adjust the richer hero; replace symbols with SVG icons.
- [x] Verify motion/contact, fallbacks, content and responsive geometry.
- [ ] Record the review and make local commits.
