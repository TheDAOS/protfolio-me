# Portfolio UI and feel review — 3 December 2026

**Recommendation:** develop the current identity into an editorial engineering studio: oversized personal typography, a restrained red/black system, strong evidence of real projects, and visible construction whose movements have clear causes and lasting results.

The foundation is distinctive. The next improvement should concentrate on motion choreography, project presentation, mobile behavior and a more consistent visual hierarchy. The largest current defects are not solved by changing the font or adding more decorative elements.

**Scope:** review only. No application code, portfolio content, animations or integrations were changed. Reviewed local production build of `18658638f442abe7658a208bea44d4b7bf5d523b` on `feat/agentic-build-ui`. This is not a verification of the deployed website. The working audience assumption is developers, prospective collaborators and people evaluating Sanju's frontend work.

## 1. What should stay

- The oversized **Sanju.** wordmark is the strongest identifying element. Preserve its scale, red period and confident placement.
- Chivo and Chivo Mono already form a coherent pair. Keep prose in the sans face and reserve mono for compact metadata.
- Retain signal red, neutral black, generous margins, thin rules and the existing four-part navigation.
- Preserve genuine portfolio content, images, links, statuses, technology marks and the original cat. Keep private projects explicitly private.
- Keep multiple purposeful workers, the name/button adjustment moments, viewport-owned starts, offscreen pause/resume and reduced-motion support.
- Keep the real project assets in their own colors. The website palette does not need to recolor products or third-party logos.
- Keep keyboard-accessible project tabs and URL state. Both the tab keyboard action and reduced-motion readability worked in this review.

The desktop page has good alignment and contrast. The tested primary links and controls on mobile have useful 44–56px heights; the issue is not generally undersized touch targets. At the sampled widths I found no horizontal page overflow.

## 2. Findings that deserve attention first

| Priority                    | Finding                                                                 | Evidence                                                                                                                               | Recommended change                                                                                                           |
| --------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| P1 — functional             | Projects can remain permanently invisible in a short landscape viewport | At 844×390, its height is 1341.66px; it remained `blueprint` with panel opacity 0 after nine seconds                                   | Make entry achievable relative to the available viewport, with observer thresholds that actually deliver the needed callback |
| P1 — interaction            | Mobile has long motion without the on-page Finish control               | At 375×812 and 5.5 seconds, hero state was still `assembling`, overlay visible and animations running; Finish was `display:none`       | Expose an accessible stop/finish choice across input types and use a deliberate mobile motion recipe                         |
| P1 — core visual experience | Some cursor travel is still effectively a teleport                      | Hero frame worker: 1280px in 80ms; project type worker: 911px in 80ms; contact detail worker: 1093px in 72ms                           | Connect neighboring operations and hand work to another local worker instead of crossing the entire page                     |
| P2 — readability            | Copy is assembled in two-word fragments                                 | At 1.8 seconds, Aetherius still reads only “A Git-backed Markdown workspace with live”; hero and contact sentences are also incomplete | Construct complete clauses or lines early, while the longer build continues on meaningful structure                          |
| P2 — motion coherence       | Outer frame/progress uses a different clock from actual construction    | Current desktop scene budgets are 4.94s / 5.90s / 3.52s / 4.46s; generic progress still uses 7.5s and its resolve phase starts at 6.8s | Derive progress and phase labels from the real scene, or remove redundant progress chrome                                    |
| P2 — portfolio value        | Project descriptions show features but little engineering reasoning     | One screenshot/diagram and one paragraph per project; two end with a private-repository label                                          | Add concise, factual project details and better visual inspection paths                                                      |
| P2 — visual continuity      | The full white project chapter is a large tonal jump                    | The black header persists above an almost entirely white screen                                                                        | Explore dark surrounding chrome with a contained light project canvas, preserving original asset colors                      |
| P2 — navigation             | Navigation never indicates the current section                          | All three navigation links had no `aria-current` in every settled chapter                                                              | Add a subtle section marker and semantic current-location state                                                              |
| P2 — mobile reading         | Social handles are small and awkwardly broken                           | 11px handles wrap across narrow 157.5px columns at 375px                                                                               | Use full-width contact rows on phones, 13–14px secondary text, and an explicit copy-email action                             |
| P3 — composition            | About's saturated circle dominates the personal copy                    | A 420px red disc is one of the largest colored areas in the site                                                                       | Keep the cat, reduce its visual weight and connect its frame to the wider design system                                      |

Priority expresses implementation order, not a formal accessibility conformance rating. Findings below distinguish measured defects from design judgment.

### Landscape visibility: a confirmed failure

`app/lib/agentic-build/engine.mjs:129` requires `intersectionRatio >= 0.35`. At 844×390, even the generous upper bound before any root margin is only `390 / 1341.66 = 29.1%`. No scrolling position can satisfy 35% for this section. The observer's initial callback also clears the fail-open timer, so the existing health check does not rescue this case.

The negative percentage root margin makes short, wide viewports more sensitive. Percentage root margins resolve against the root's width, not height; this matters when designing the fix. [Intersection Observer specification](https://www.w3.org/TR/intersection-observer/#dom-intersectionobserver-rootmargin)

Use an achievable visible-pixel/viewport-relative condition, with matching observer notifications, or an appropriately sized entry sentinel. Retain one observer and the user's requirement that unvisited sections do not build early. Do not fix it by starting the whole page on load.

Acceptance: Projects becomes readable by normal scrolling at 844×390; portrait, long sections and enlarged-text cases also work; sliver entry, pause/resume and no replay remain correct.

![Landscape Projects remains blank](/home/iris/Documents/projects/protfolio-me/docs/audits/rebuild-preview/design-review-2026-12-03/844-edge.png)

### Motion control on mobile: a confirmed gap

`app/globals.css:1672` exposes Finish only above 1024px with a fine hover pointer. The fallback still has an eight-second lifecycle. At 5.5 seconds, the mobile hero had active progress/phase animations and no visible control to finish them.

Offer a compact, reachable “Finish animation” or motion setting on touch too. Keep the existing desktop choreography; give mobile an intentional, lighter construction vocabulary instead of a long generic overlay with the workers removed. W3C guidance calls for a pause, stop or hide mechanism for qualifying automatic movement lasting more than five seconds alongside other content. [Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)

Reduced motion already reveals the sections. That is valuable, but an on-page choice is also useful for visitors who have not changed operating-system preferences.

## 3. The visual direction I recommend

### Editorial engineering studio

A personal portfolio with the precision of a design workspace: large type, measured edges, tangible project artifacts, red used deliberately, and construction integrated into the real page.

The transferable reference from Vercel is a consistent component, color and type system. I would keep Chivo and the current identity while borrowing that discipline. [Geist Design System](https://vercel.com/geist/introduction)

Linear is useful as a reference for presenting actual product interfaces and explaining what work happens inside them. Apply that attention to project evidence without importing its branding, marketing copy or agent-demo interface. [Linear](https://linear.app/)

The bundled Awesome Design MD references for Vercel, Linear and Cursor were reviewed as pattern references. They are design interpretations, not measurements of today's sites. The user's red/black palette, oversized name and multi-cursor concept take precedence.

| Direction                                      | Fit                                                                                 | Tradeoff                                                                                 |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Editorial engineering studio — recommended** | Preserves personality and the building metaphor; lets real work carry the portfolio | Requires carefully authored motion and stronger project evidence                         |
| Dense desktop workbench                        | Makes the PC-agent idea explicit                                                    | Easily becomes fake application chrome, tiny labels and controls with no visitor purpose |
| Minimal editorial gallery                      | Makes browsing straightforward and foregrounds screenshots                          | Would reduce the busy agentic character the user explicitly wants                        |

### Color and typography

Keep the established tokens: `#0A0A0A` canvas, `#151515` secondary surface, `#F5F5F5` text and `#FF4438` signal red. Use additional neutral surface separation only where it clarifies grouping. No new neon gradients are needed.

Red currently serves as identity, primary action, cursor color, a large About background and a full Contact headline. Establish a clearer hierarchy: primary action and active construction first; decorative red occupies less area. The Contact headline can remain a deliberate red editorial moment.

Calculated token contrast is healthy for the main combinations: red/black approximately 5.78:1, muted gray/black 9.44:1, inverse muted gray/light surface 6.63:1. Red on the light surface is approximately 3.14:1, so avoid extending it to small essential text there. These are token calculations, not an exhaustive composited-color audit.

Recommended scale to prototype, not a request to normalize every display size:

- Preserve the hero's deliberately oversized display scale.
- Keep desktop prose around 18–20px and mobile prose around 16–18px.
- Use 12–13px mono for useful metadata and 13–14px for mobile contact details.
- Keep 48px primary actions and current generous navigation hit areas.
- Use a small spacing vocabulary such as 8, 16, 24, 32, 48 and 64px; align frames, headings and buttons to the same columns.

The 44px comfort target should remain a product goal. WCAG 2.2's minimum target criterion is 24×24 CSS pixels with exceptions; it should not be misreported as an unconditional 44px requirement. [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

## 4. Section-by-section recommendations

### Hero

**Keep:** the name, role/company split, real introduction, primary action and technology strip.

**Improve:** the small web/mobile drawing currently feels like a generic symbol attached to the much stronger name treatment. Its captions are only 9–10px. Give this area an authored relationship to the name's frame and the site's responsive geometry: connected frame endpoints, a clearer scale hierarchy and fewer tiny captions. It must remain permanent structure, not a separate demo card.

The frame crosses the typography's bounds while the descender extends below it. That can be an intentional editorial treatment; decide and apply it consistently, instead of making it look like accidental clipping. Preserve the descender and reserved dimensions.

Keep one substantial resize of the name and one of the action. Make the action label readable while the visitor recognizes the control. The settled hero should remain calm after the construction completes.

The technology strip is recognizable and authentic, but a phone shows only a few items at a time. Offer an accessible full list or a compact static/wrapping treatment in a proposed mobile revision; preserve all technologies and review any change to the existing strip behavior before implementing it.

### Projects — the highest-value visual investment

The current stage is clear and the tabs work. Its weakness is that it tells visitors what each project is, but provides limited evidence of how Sanju thinks and builds.

- Retain the three titles, project statuses, exact descriptions and original assets.
- Add a concise details route or expandable section: problem, personal contribution, one important engineering decision, current state and evidence. New claims require verified project material or the owner's input.
- Give Aetherius a readable detail crop or image enlargement. On a phone, the complete screenshot at 335×209px communicates an application silhouette but its interface text is too small to inspect. Keep the existing public repository action separately available.
- Mara's diagram is clear but its bright cyan/pink/yellow blocks and heavy shadows form a different visual language. Preserve the original diagram; consider an additional restrained presentation diagram or authentic redacted input/output sample if material is available. Do not imply translation accuracy or outcomes without evidence.
- UP77 benefits from a short real gameplay clip, with poster image and playback controls, if an approved capture can be produced. Retain the original screenshot and private status.
- Private source should not end the visitor's journey. Public, factual project notes can explain a private project without publishing its repository or sensitive documents.
- Keep stable tab geometry, query-state links and keyboard navigation. An image viewer would need Escape, focus containment, focus return and a clear close control.

I would prototype a dark surrounding project stage with the actual image displayed on a contained light/neutral canvas. That would keep product contrast while making the transition from the hero less abrupt. This is a visual recommendation, not a correctness issue with the current white chapter.

### About

The cat supplies personality and should remain. Its 420px saturated disc currently pulls more attention than the short biography. Prototype a 280–320px companion treatment on desktop, with a subtler surface/frame and a clear pause control. Compare before/after visually rather than removing the animation.

The section has limited factual copy for a full-screen composition. Improve its proportion or add verified substance about current engineering interests or selected work. Do not fill the gap with invented career history, metrics or generic “passion” copy. Any content-driven height change should be proposed explicitly because the current one-chapter-per-screen rhythm is an established design choice.

### Contact and footer

The large red heading has energy. Keep the friendly original copy. Clarify the hierarchy between the circular email action, primary email button and email social row; three routes to the same action do not need equal prominence.

On mobile, switch the social grid to full-width rows so handles and addresses are easy to read. Add a copy-email action with a short accessible confirmation, while preserving `mailto:`. The résumé action should remain an honest email request until a genuine résumé asset is supplied.

The legal logo attribution can sit in a quiet footer treatment without competing with contact details. Keep proper SVG icons and all original social links.

### Navigation and status

Add `aria-current="location"` and a subtle visual marker for the chapter in view. Keep the existing large hit areas and skip link.

The assembly count answers a system question, but visitors also need orientation. A compact current-section label is more useful after the build finishes than a persistent “workspace ready” message. Preserve the unobtrusive header footprint and avoid a second floating status panel.

## 5. Motion: what would make it feel more intentional

### Keep fast local work; remove long transfers

The current 80ms travel cap applies to radically different distances. In the hero, the worker finishes the top horizontal rule on the right, then returns across the entire 1280px width to begin the left rule. Similar reuse occurs between heading/title positions in Projects and between distant icons in Contact.

Connect endpoints: a top-edge worker should continue down the adjacent right edge, or hand the left edge to a worker already there. Assign workers to a local region through the whole section. For longer unavoidable handoffs, introduce a new worker locally rather than dragging an existing one across finished copy. Do not globally slow down all cursors.

This is why smooth frame delivery alone does not guarantee convincing motion. The prior 60fps recording is useful performance evidence, but it does not prove that paths and task ownership look purposeful.

### Make early content readable while construction continues

`splitBuildCopy` currently emits at most two words per fragment. Preserve all original characters, but group semantic clauses or visually coherent lines. At the sampled 800ms hero frame, only “Building fast,” is fully visible; at 1800ms, several sections still end mid-sentence.

Proposed timing targets to validate with a moving prototype:

| Phase                               | Proposed purpose                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| First 0–1.5 seconds                 | Establish name/heading, role, useful copy and clearly labeled primary action   |
| Approximately 1.5–3 seconds         | Complete images, meaningful detail groups and deliberate component adjustments |
| Approximately 3–6 seconds           | Construct remaining permanent structure and settle local workers               |
| Up to 8 seconds only when justified | Additional real construction, without repeating or tracing completed work      |

These are proposals, not implemented timing changes. Keep the longer desktop experience the user requested and preserve content-first/background-second ordering. An extended scene needs sufficient real work; do not pad it with fake checks or idle cursors.

### Unify construction language across chapters

Hero now suppresses the old outer blueprint layer. Projects, About and Contact still use it, with phase text and progress that run on the older timing constants. Their actual recipe durations finish before the generic 6.8s resolve phase can begin. Derive chrome from the real task timeline, or remove duplicate progress decoration once component construction takes over.

Rename workers according to their actual local job. A worker called `media.03` assembling contact handles is technically doing real work, but its label weakens the story. The review's sampled frames had no worker-label-to-worker-label collisions; collision prevention should still account for readable content and edges, rather than using an arbitrary global worker count as the quality target.

## 6. Implementation sequence

| Batch                             | Work                                                                                                  | Completion evidence                                                                                      |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| A — reliable viewing              | Fix unattainable section entry; expose mobile motion control; unify lifecycle/progress                | Landscape, short viewport and enlarged-text regression checks; no premature starts; same-timeline resume |
| B — convincing construction       | Connect frame endpoints; extend local ownership to Projects/Contact; make copy groups readable sooner | One moving shot per section; no long screen-crossing 80ms jumps; each action leaves a real result        |
| C — stronger project presentation | Prototype contained project canvas, readable crops/enlargement and factual project details            | Desktop/mobile comparison; all original assets and URLs retained; private material stays private         |
| D — editorial polish              | Balance About, improve mobile contact rows, active navigation, small typography and footer            | Settled and mid-build screenshots at each breakpoint; keyboard/touch/reduced-motion checks               |

Do A and B first. Then compare one finished project presentation against the current version before applying the visual treatment more widely. The evidence-heavy additions depend on authentic screenshots, gameplay capture or approved project facts; these are content dependencies, not a reason to delay the confirmed behavior fixes.

## 7. Verification performed and limits

Used the existing production build at `http://127.0.0.1:34174`, Playwright CLI, source inspection, the bundled Web Interface Guidelines, TasteSkill principles and Awesome Design MD references.

Fresh review evidence covers:

- All four settled desktop sections at 1440×900, all three project selections and tab arrow-key navigation.
- Natural scroll-triggered assembly at 375×812; mobile state at 5.5 seconds; all settled mobile sections.
- Tablet settled screenshots at 768×1024 after using the existing Finish event. These are layout evidence, not proof of natural tablet assembly timing.
- Targeted edge checks at 844×390 and 320×568.
- Component animation snapshots at 800ms and 1800ms, plus measured Web Animations keyframe distances/durations.
- Reduced-motion immediate readability and token-level contrast calculations.

The motion snapshots deliberately seek component timelines. They are diagnostic screenshots, not natural-time recordings; the generic CSS overlay clock was not sought with them. Travel measurements come from scheduled keyframes, not a claim that a particular device dropped frames.

No complete browser/OS accessibility certification, real-phone testing, current Safari/Firefox sweep, new FPS benchmark, live-deployment validation or external-link availability audit was performed in this review. Existing unit/build/browser suites were not rerun because application code was unchanged. The prior standard viewport checks did not cover the newly reproduced landscape failure. No full TasteSkill gate pass is claimed.

Evidence: `docs/audits/rebuild-preview/design-review-2026-12-03/`. Reproduction scripts are retained as text alongside screenshots and JSON results. The 844px screenshot and `edge.json` document the unresolved visibility bug.

## 8. Source locations for the next implementation

- `app/lib/agentic-build/engine.mjs:129` — fixed target-area threshold becomes unattainable for tall sections.
- `app/globals.css:1672` — Finish control restricted to desktop hover/fine-pointer mode.
- `app/lib/agentic-build/component-build.mjs:164` — constant short travel interval regardless of distance.
- `app/lib/agentic-build/section-scenes.mjs:8` — hero frame ownership pairs opposite-edge endpoints.
- `app/lib/agentic-build/section-scenes.mjs:63` — Contact reuses workers across distant regions and mismatched role labels.
- `app/lib/agentic-build/construction-tasks.mjs:61` — two-word copy fragmentation.
- `app/globals.css:825` and `app/globals.css:850` — generic phase/progress timing independent of actual recipe completion.
- `app/page.tsx:405` — navigation lacks current-section state.
- `app/page.tsx:114` and `app/page.tsx:287` — project previews, descriptions and next actions.
- `app/globals.css:607` — highly dominant companion disc.
- `app/globals.css:703` and mobile overrides — small wrapping contact handles.
- `app/globals.css:1859` — hero drawing proportions and tiny captions.

The recommended next iteration preserves the recognizable portfolio and makes its construction more believable, its projects more informative and its mobile experience more reliable.
