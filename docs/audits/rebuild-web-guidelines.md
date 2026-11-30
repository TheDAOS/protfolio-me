# Web Interface Guidelines review — 2026-11-30

Reviewed the bundled `web-design-guidelines/references/command.md` against the rebuilt source and Chrome output. Original personal wording and the explicitly requested clip-path animation take precedence over generic copy/style defaults.

## app/page.tsx

- `app/page.tsx:70` — pass: Next images retain original alt text, explicit dimensions and responsive sizes; below-fold images use default lazy loading.
- `app/page.tsx:105` — pass: tab state parses URL on mount/popstate; pending transitions are cancelled and stale commits guarded.
- `app/page.tsx:195` — pass: named tablist, selected state, controls/label relationships, roving focus, Arrow/Home/End handling. Native buttons support Enter/Space.
- `app/page.tsx:266` — pass: selected project announced politely.
- `app/page.tsx:281` — fixed: decorative cat stops under reduced motion/document hiding and has keyboard-operable Pause/Play.
- `app/page.tsx:320` — pass: visible-on-focus skip link reaches main content.
- `app/page.tsx:449` — fixed: contact links no longer inherit the kit's 36px icon layout; meaningful address break opportunities prevent single-character overflow. Links retain their full original text/destinations.
- Intentional: personal first-person wording, original project names and contact heading remain unchanged; generic second-person/Title Case rules do not justify deleting original copy.

## app/globals.css

- `app/globals.css:169` — fixed: reserved status box and absolutely positioned indicator prevent layout shift when status text changes.
- `app/globals.css:212` — pass: section anchors reserve header space within their section padding; focusable links/buttons also receive scroll margin at line 1439.
- `app/globals.css:1370` — pass: reduced motion disables CSS assembly/transitions, restores visible content and hides decorative overlays.
- `app/globals.css:1418` — pass: failed client code exposes all original project content; print has an equivalent stacked layout.
- `app/globals.css:1441` — pass: safe-area insets applied at edges/header/footer. Touch targets, tap highlight and focus outlines are explicit.
- Assembly animates transform, opacity and clip-path only. No scroll animation of layout properties, no transition-all, no disabled zoom or hover-only essential content.

## app/lib/agentic-build/engine.mjs

- `app/lib/agentic-build/engine.mjs:40` — pass: hydrated targets are unobserved.
- `app/lib/agentic-build/engine.mjs:66` — pass: keyboard focus reveals its containing section immediately.
- `app/lib/agentic-build/engine.mjs:70` — pass: live reduced-motion changes hydrate all sections.
- `app/lib/agentic-build/engine.mjs:94` — fixed: stalled IntersectionObserver fails open without a polling loop or second observer.
- Cleanup removes all registered listeners/timers and disconnects observation.

## app/layout.tsx

Pass: language, original title/description/canonical/social/JSON-LD, additive matching theme color, viewport-fit, self-hosted Next/font output and no-JS fallback. Root suppressHydrationWarning is restricted to the bootstrap's deliberate dataset mutation. Original Vercel integrations remain; their hosting endpoints return 404 locally (recorded in the verification report).

No unresolved functional accessibility finding in the reviewed scope. This was source plus automated/visual Chrome review, not a screen-reader or physical-device certification.
