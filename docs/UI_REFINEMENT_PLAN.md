# Portfolio UI refinement plan

Kind: personal developer portfolio / software.
Direction: editorial engineering studio; preserve Chivo, oversized Sanju, signal red/black, all original content/assets, cat, technology strip, SEO and integrations.

Approved 2026-12-09 following `audits/2026-12-03-ui-look-and-feel-review.md`. Work stays on `feat/agentic-build-ui`; no remote push is authorized by this implementation request.

## Delivery sequence

1. **Reliable viewing** — replace the unattainable section-area entry test with a bounded viewport entry marker, using the existing single IntersectionObserver. Preserve offscreen pause/resume and no replay. Make Finish animation accessible on touch; give the small-screen fallback its own shorter pacing. Test short landscape, portrait, reduced motion, focus and failed JavaScript.
2. **Purposeful construction** — reveal coherent copy clauses; keep fast parallel workers but keep their work local. Hand off distant tasks rather than showing cross-page travel. Pair permanent frame paths at connected corners. Remove the redundant generic progress/phase clock from component-driven scenes. Keep the longer content-first/background-second hero and its real adjustments.
3. **Project evidence** — use a dark chapter with a contained image canvas; add accessible full-size image viewing and factual project notes derived only from existing portfolio data. Preserve source links, private labels, tabs, keyboard navigation and URL state. Do not fabricate outcomes, contributions or screenshots.
4. **Editorial polish** — rebalance the About companion without removing its animation; simplify Contact hierarchy, improve mobile rows, add copy-email feedback and current-section navigation. Refine hero supporting details without replacing the approved name treatment.
5. **Verify and hand off** — run unit tests, lint, typecheck, architecture/smoke checks, production build and browser regression suites. Inspect 375/768/1440 and short landscape screenshots plus representative motion. Record measured results and limitations; update project context. Make scoped local commits only.

## Acceptance criteria

- Unvisited sections stay blueprint; short/tall sections start when meaningfully visible and always become readable.
- Offscreen work resumes the same timeline; reduced motion and Finish reveal all content.
- No visible distant travel between unrelated construction tasks; no automatic highlight/underline/inspection filler.
- Copy stays exact and resolves in readable groups. Permanent background construction follows hero content.
- Desktop keeps multiple fast workers and meaningful longer scenes; mobile has a visible escape control.
- Image viewer supports keyboard, Escape, focus return and reduced motion. All original project/source/contact data remain available.
- No horizontal overflow at target widths; no new layout shift caused by construction.
- Final visual inspection is evidence, not a claim of user approval or universal 60 FPS.

## Scope and design references

The review is the implementation specification. Existing TasteSkill styling and Web Interface Guidelines inform polish; the user-approved identity, real contacts and agentic choreography take precedence over generic skill templates. No palette redeal, fabricated personal information, extra animation runtime or unrelated integration changes.

## Progress

- [x] Confirm owning repository context, branch and unchanged reviewed baseline.
- [x] Reliable viewing.
- [x] Purposeful construction.
- [x] Project evidence.
- [x] Editorial polish.
- [ ] Verification, context and local commits.
