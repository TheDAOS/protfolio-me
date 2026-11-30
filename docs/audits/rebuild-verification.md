**GATE: OPEN 17 (rounds used up)**

# Rebuild verification — 2026-11-30

TasteSkill completed three rounds: 30 → 19 → 17 open findings. This is not a TasteSkill PASS. Functional verification passes; the remaining design-tool findings and five waivers are reproduced below. This report does not claim user visual approval.

## Requested tools and design

- **TasteSkill 2.5.1:** used the Chivo + Chivo Mono deal and then `start.mjs brand` for the user-requested signal red/black palette, unmodified system/motion CSS, copy lint, full consistency audit, layout/performance/screenshot tools and finish gate. The user rejected green; neutral black now provides the surface and vivid signal red carries actions; the inverse white project stage keeps the real screenshots legible.
- **Awesome Design MD:** consulted the bundled Vercel and OpenCode references for equal edges, technical typography, restrained structure and neutral grounds. No reference branding or copy was transplanted.
- **Web Interface Guidelines:** audited source and browser output; details in `rebuild-web-guidelines.md`.
- **Playwright CLI:** used the installed `npx --no-install playwright cli` to open the production site, inspect 1440/768/375/320px, navigate chapters, switch projects, use keyboard controls and inspect reduced motion. The standalone production suite adds deterministic measurements at 375/768/1024/1440px.

Voice: Sanju's original informal first-person copy, exact factual project descriptions, no invented experience or availability. No new coined business name, assumed personal fact, form, fake contact address, stock photograph or missing client art. The original canonical domain remains `https://sanju.fyi/`.

The dealt assistant-window hero was replaced by the name-led composition because the brief explicitly forbids chat/prompt/isolated AI demo UI. Dealt letter-by-letter and iris moments were replaced with the required native 600ms chunk/clip assembly. Kit JavaScript entrance timing and no-scroll-reveal rules cannot override the user's lifecycle, fast-scroll and timing requirements. See `../REBUILD_PLAN.md` for all scope decisions. There is no shader, 3D scene or reticle.

## Functional checks

Passed: `npm run lint`, `npm run typecheck`, `npm test` (12 tests), `npm run build`, `./scripts/smoke.sh`, `./scripts/lint-architecture.sh`, `npm run test:browser`. Targeted Prettier and `git diff --check` also pass. All original content, asset hashes and SEO values match the independently extracted default-branch baseline. All original local routes/assets return HTTP 200.

Browser measurements and paths are recorded in `rebuild-browser-results.json`. All measured widths have **CLS 0**, one assembly observer, unchanged section geometry and complete hero readability within 700ms. Tabs passed native/fallback transitions, keyboard arrows, URL/deep-link state, rapid switching and reduced motion. All content remains available with JavaScript disabled or the client bundle blocked. Missing/stalled observer behavior has deterministic coverage. Fast scrolling snaps sections and returning up does not replay. Cat Pause/Play works.

External destinations: CoinSwitch, GitHub profile, Aetherius repository and Mastodon returned HTTP 200. LinkedIn returned HTTP 999 to the automated client; the unchanged original link was retained. Mail/resume actions were checked without sending email.

## Exact additional tool commands

Commands ran from the portfolio repository. `$TASTE` below abbreviates `/home/iris/Documents/projects/Yggdrasil/.agents/skills/design-taste-frontend`.

```sh
node "$TASTE/scripts/start.mjs" brand --page software --bg "#0a0a0a" --surface "#151515" --ink "#f5f5f5" --muted "#ababab" --accent "#ff4438" --type chivo --radius sharp
node "$TASTE/scripts/copy-lint.mjs" .taste-skill/page.html --kind software
node "$TASTE/scripts/consistency.mjs" http://127.0.0.1:34174/ --widths 1440,1024,820,768,390 --rhythm-widths 1440,820,768,390 --profile .taste-skill/chrome-check --page software --category "Frontend developer portfolio" --primary "View projects"
node "$TASTE/scripts/perf.mjs" http://127.0.0.1:34174/ --profile .taste-skill/chrome-perf --json .taste-skill/performance.json
node "$TASTE/assets/layout/check.mjs" --url http://127.0.0.1:34174/ --profile .taste-skill/chrome-layout --sizes 1440x900,1024x768,820x1180,768x1024,390x844 --shots .taste-skill/shots/layout
node "$TASTE/scripts/shoot.mjs" --url http://127.0.0.1:34174/ --w 1440 --out .taste-skill/shots/1440.png --profile .taste-skill/chrome-shoot
node "$TASTE/scripts/gate.mjs" http://127.0.0.1:34174/
npx --no-install playwright cli -s=portfolio-rebuild open http://127.0.0.1:34174/ --browser=chrome
npx --no-install playwright cli -s=portfolio-rebuild run-code --filename=.playwright-cli/visual-review.js
npx --no-install playwright cli -s=portfolio-rebuild run-code --filename=.playwright-cli/motion-review.js
npx --no-install playwright cli -s=portfolio-rebuild close
```

Skill browser processes ran sequentially. Its CSS files were checked byte-for-byte against the skill copies. Browser profiles and generated scratch files are ignored. No checker source or baseline fixture was altered to hide a failure. Playwright's missing FFmpeg helper was installed in its local browser cache for motion capture; no production dependency was added.

## Limitations and interpretation

Vercel Analytics/Speed Insights hosting endpoints return local HTTP 404; their pre-existing integrations remain by instruction. These cause the local asset audit's failure and two browser console errors. Application runtime exceptions are absent. Local synthetic performance is not a field/Core Web Vitals claim. No physical device, screen reader or deployed hosting integration was tested.

Copy lint: **0 FAIL / 2 WARN** on preserved copy. The author's original greeting contains an exclamation mark; Mara is an existing project name that the kit flags as a generic name. Both remain because original content must be preserved.

The initial full consistency run found genuine issues (contact links inheriting icon dimensions, spacing, pause-control bounds, status-dot layout shift). These were corrected and rechecked. Remaining template rules are listed individually below, including intentional choices rather than presenting all of them as bugs or all as false positives.

## Performance and layout tool results

TasteSkill performance (three-load medians, local CPU Chrome): **2 FAIL / 3 WARN**. Both failures are the retained Vercel hosting endpoints. Desktop/mobile transfers are 381.3/342.8 KiB, CSS 21.8 KiB, two font files total 58.8 KiB, no long tasks and CLS 0. FCP medians are 72/56ms; LCP medians are 392/432ms. These fast localhost values are not network/field claims. Parsed JavaScript is 812.6 KiB (228.9 KiB transferred), above the kit's warning threshold; existing React/Next/Lottie remain. The mobile image-size warning is the original scalable Mara SVG, not a low-resolution raster.

The full layout checker completed at 1440×900, 1024×768, 820×1180, 768×1024 and 390×844. It reports 21 findings: 15 repeated sparse-content findings measured while sections are still masked, four tablet column-edge preferences and two mobile whole-screen-height preferences. The three unique sparse findings are waived with explicit reasons; mobile sections intentionally grow to fit original content. Actual hydrated layouts are reviewed separately through Playwright CLI and the skill's screenshots. The first consistency pass reported 139 FAIL / 33 WARN across its five sizes; it includes repeated findings and predates the fixes described above. The final gate below is the current audit status.

## User-directed palette correction

The user rejected the green preview and requested neo red/black. TasteSkill's `start.mjs brand` generated the replacement tokens: black `#0a0a0a`, charcoal `#151515`, off-white `#f5f5f5`, muted grey `#ababab`, and signal red `#ff4438`. All green UI tints, scan highlights, borders and theme metadata were replaced; original project imagery was preserved. The contact heading and cat ground use red, while the project section remains a neutral off-white inverse surface. Chivo and all interaction/assembly behavior remain.

Calculated contrast: red/black **5.78:1**, off-white/black **18.16:1**, muted grey/charcoal **7.95:1**. Small text on the light project surface stays black. Final CLI screenshots and the final gate use this palette. The broader performance/layout measurements above were captured before this color-only correction; they are identified as such rather than presented as a fresh performance run.

## Final visual evidence

- [Desktop hero](rebuild-preview/desktop-hero.png)
- [Desktop projects](rebuild-preview/desktop-projects.png)
- [Mobile contact](rebuild-preview/mobile-contact.png)
- [7.76-second assembly and interaction recording](rebuild-preview/assembly.webm)

The final red/black Chrome run measured all hero content readable in **580, 580, 583 and 580ms** after first contentful paint at **375, 768, 1024 and 1440px** respectively. CLS was **0** at all four. CLI screenshots also covered **320px**. The motion recording shows hero assembly, slow scrolling into Projects, Mara/UP77 tab changes, About assembly and pausing the cat; sampled frames were inspected. The 375px contact screenshot confirms readable address breaks and unobstructed footer/navigation.

All five sizes were also captured with TasteSkill's shoot tool before the palette correction (layout unchanged). The retained report screenshots above are the final red/black version. The tool's module-type warning comes from its existing Yggdrasil package configuration; the portfolio lint/typecheck/build remain clean.

## Final gate: all open findings

The original brief takes precedence on scroll assembly, structural hairlines, preserved wording/technology-strip behavior and the native entrance engine. The large contact heading, type-led hero/contact, screenshot-first project stage and natural mobile section heights are deliberate design choices that do not meet every generic kit layout rule. The local analytics failure is real and hosting-specific. None of these are silently reported as passes.

1. **assets** — `(the page)`. the script _vercel/speed-insights/script.js did not load (404) Suggested kit change: fix the path, or remove the reference.

2. **no-visual** — `section#top "Sanju. — Frontend developer"`. no picture, effect or mock in this section; a feature section needs a visual Suggested kit change: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits.

3. **text-only** — `section#contact "Wanna Chat?"`. the closing section is only text: no picture, icon, mock or effect in it Suggested kit change: give the section a visual: a photograph that fits, the real icons, or a UI fragment on a ground.

4. **copy-headings** — `section#projects > div.wrap > div.work-heading.build-content > h2 "Selected work."`. "Selected work." names no product, part, place or section (3 headings like it; at most one brand line per page) (and 2 more like it: "Aetherius", "Wanna Chat?") Suggested kit change: name the thing in every heading: the product, a part, the place or a section noun.

5. **heading-scale** — `section#contact > div.wrap > div.contact-heading.build-content > h2 "Wanna Chat?"`. h2 headings in 2 sizes, 76px ("Selected work.") to 150px (x1.97) Suggested kit change: size headings by level: the h1 largest, one size per level, each level below the one above.

6. **hero-enter** — `section#top`. the hero does not enter on load: no head line setting html.m-enter (motion.md, The hero's entrance) Suggested kit change: put data-enter on the hero <section> and keep the head line from starter.html that sets html.m-enter.

7. **moment-none** — `(the page)`. a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md) Suggested kit change: deal one (moments.mjs pick --page software) and mount it in its own section.

8. **section-air** — `section#projects > div.wrap > div.project-tabs.build-content "01AetheriusIn progress+02MaraPrototype+0"`. a bottom border across 100% of the container, between the section's content: sections and their parts are told apart by air and ground, not lines (SR-3) Suggested kit change: take the rule out: sections and their parts are parted by their ground and the air between them.

9. **section-air** — `section#contact > div.wrap > footer.page-footer.build-content "Sanju© 2026 — Built with chaos and coffe"`. a top border across 100% of the container, between the section's content: sections and their parts are told apart by air and ground, not lines (SR-3) Suggested kit change: take the rule out: sections and their parts are parted by their ground and the air between them.

10. **one-heading** — `section#projects > div.wrap > div.work-heading.build-content > h2 "Selected work."`. headings of two sections show whole on one screen at 7 of 55 scroll positions (12.7%; at scroll 250, 300, 350, 400px), here with "Frontenddeveloper.": at most 3% on a desktop (SR-5) Suggested kit change: make the sections one screen tall so their headings sit a screen apart and two never share one.

11. **container-edges** — `section#top > div.wrap "01Personal portfolioHEY THERE! I'M Sanju"`. the hero's .wrap holds 4 children, 0 of them .hero-text: one .hero-text and at most one strip (SR-6) Suggested kit change: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing.

12. **container-edges** — `article#work-aetherius > div.project-copy > div.project-meta > span:nth-of-type(1) "01 / 03"`. 4 text blocks start on a left line at x 960, 880px from the container's left: text starts on the container's left, or on one split line (x 623, 732, 841) (also "Aetherius", "A Git-backed Markdown workspace ", "React") (SR-6) Suggested kit change: start the text on the container's left, or on the one split line every split shares.

13. **row-lines** — `div#toolkit > div.tech-window "Next.js+Swift+TypeScript+Flutter+Node.js"`. a clipped carousel: its window runs 222-1360px, not on the container at 80-1360px; 1 item cut at rest (SR-7) Suggested kit change: show every item inside the container, or stack them: no sideways scroller, no half-cut carousel.

14. **split-pair** — `article#work-aetherius "01 / 03In progressAetheriusA Git-backed "`. the split's left column starts with a picture or a box, not text: text left, the visual right, on every split (SR-8) Suggested kit change: put the text in the left column and the visual in the right, on every split.

15. **scroll-reveal** — `section#projects "02 Projects / index Selected work. Aethe"`. starts "build-resolve" (0.3 s) the moment it is scrolled into view (an IntersectionObserver) on div.work-heading.build-content Suggested kit change: show it at rest: no fade, rise or unmask when it is scrolled into view.

16. **screen-height** — `#projects section.section.build-section "02Projects / indexSelected work."`. 903px, 1.07 screens; a section is exactly one or two (--h), or on a phone at least one that its content fills Suggested kit change: make the section exactly one or two screens (--h: 1 or 2).

17. **screen-height** — `#about section.section.build-section "03About meHey, I'm Sanju.I'm a f"`. 895px, 1.06 screens; a section is exactly one or two (--h), or on a phone at least one that its content fills Suggested kit change: make the section exactly one or two screens (--h: 1 or 2).

## Applied waivers

- **motion-layer** — `html[data-motion]`. The unchanged TasteSkill motion.css is imported by app/globals.css and bundled into the Next stylesheet; the link-name heuristic does not recognize bundled CSS. Hover behavior is verified in Chrome.

- **hidden-content** — `article#work-mara > div.project-copy > div.project-meta > span:nth-of-type(1) "02 / 03"`. This is an inactive tab panel, not unrevealed content. Reduced motion leaves the project tabs fully functional; all three panels were selected and checked in reduced-motion Chrome. No-JS exposes them all.

- **sparse** — `#projects section.section.build-section "02Projects / indexSelected work."`. The layout probe measures masked blueprint children before scroll entry. The hydrated section is inspected in Playwright screenshots and retains exact dimensions; scroll assembly is explicitly required by the user.

- **sparse** — `#about section.section.build-section "03About meHey, I'm Sanju.I'm a f"`. The layout probe measures masked blueprint children before scroll entry. The hydrated section is inspected in Playwright screenshots and retains exact dimensions; scroll assembly is explicitly required by the user.

- **sparse** — `#contact section.section.build-section "04ContactWanna Chat?+I'm always "`. The layout probe measures masked blueprint children before scroll entry. The hydrated section is inspected in Playwright screenshots and retains exact dimensions; scroll assembly is explicitly required by the user.

The gate also reports **14 warnings**; the complete machine-readable findings are in `rebuild-taste-findings.json`. No checker code was modified.
