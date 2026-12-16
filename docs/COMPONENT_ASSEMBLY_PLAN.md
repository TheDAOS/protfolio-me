# Software portfolio — component assembly plan

Status: the user approved the project-card pilot at `2e5ef00` and requested continuation. All four sections now use component construction on `feat/agentic-build-ui`; see `docs/audits/full-component-build.md` for page-wide verification.

## Problem and acceptance target

The current three-worker engine repeats a rectangle draw and a horizontal wipe. Synchronizing its cursor with a mask does not create the impression that components are being constructed. Longer duration compounds the repetition. The next version must show distinct operations on the actual page, with visible dependencies between workers.

A viewer should distinguish layout placement, media placement, text composition, and control assembly with the cursor labels hidden. The acceptance target is visible cause and effect, not merely frame rate or cursor-to-mask precision.

## Constraints

- Keep the red/black design, all original copy/projects/assets/links/SEO/integrations, Next.js stack and existing page geometry.
- Keep final DOM and dimensions reserved upfront; no layout shift, artificial loading screen, chat box or isolated demo.
- Use transform and opacity for construction; remove the generic swipe from components migrated to the new engine.
- Keep the single section observer, cancellation, fast-scroll/focus bypasses, reduced motion, mobile fallbacks and Finish animation control.
- Use native Web Animations. Measure geometry once. No frame-by-frame React updates or animation dependency.
- Keep accessibility semantics intact. Decorative workers never intercept input; selection/navigation is immediate.
- Keep current branch; local commits only unless the user authorizes another push.

## 1. Representative project-card implementation

Use the real active project panel, initially Aetherius, as the representative shot. The same recipe must also work with Mara and UP77 and their private-source semantics.

| Operation               | Visible result                                                                                         | Worker/dependency                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| Establish structure     | Horizontal/vertical rails draw independently, a real preview surface expands into its reserved slot    | Layout starts first                        |
| Place the image         | The existing screenshot arrives as a complete object, is dragged into the slot and settles at 1:1 size | Media waits for preview slot               |
| Compose copy            | Title, description and metadata appear as separate placed text blocks; no horizontal mask              | Type waits for copy column                 |
| Attach technology chips | Each original technology tag snaps individually onto its baseline                                      | Layout continues after rails               |
| Assemble source action  | Link surface/underline and label settle in sequence; private projects keep their real private label    | Layout waits for copy and image completion |
| Finish                  | Alignment guides briefly connect finished parts, workers stop at their completed tasks and recede      | Waits for all required jobs                |

Workers overlap after their dependencies resolve. Their paths follow the actual object being manipulated. Each worker pauses for an observable action; moving a pointer without changing an object is travel, not work.

## 2. Reusable construction engine

- Add a deterministic task scheduler with explicit task IDs, worker ownership, dependencies and operation types.
- Serialize tasks per worker; parallelize unrelated tasks. Reject missing dependencies and cycles.
- Define operation recipes for rails/surface, whole-object media placement, text-block placement, individual chips and composed actions.
- Keep timeline data separate from DOM measurement/rendering. Start all animations from one document-timeline origin.
- Route the project section through this engine; retain the existing engine as a temporary fallback elsewhere until the representative shot is inspected.
- Cancel every content and overlay animation together on finish, resize, focus, fast scroll, reduced motion, rapid selection or unmount. Cancellation restores the complete original DOM.
- Use a shorter feedback recipe for tab changes without hiding selected content or delaying the user action.

## 3. Visual review before expansion

Record the real project entrance at 60fps and inspect beginning, overlapping work, handoff, and completed states. Review at full speed and with worker labels hidden. Reject the shot if it still reads as a single wipe, if a pointer fails to follow the object it places, if components appear before their prerequisite, or if overlays obscure the finished work.

Technical checks are separate: scheduler correctness, interruption cleanup, unchanged content/assets/links, zero CLS, frame cadence and responsive/accessibility behavior. Passing those is not visual approval.

## 4. Page-wide expansion

After the representative shot passes inspection, map the proven operations to the hero (name/role, individual actions and technologies), About (separate text blocks and companion placement), and Contact (heading, individual social rows and email action). Avoid applying a single generic recipe to every section. Remove the old swipe planner only after all migrated sections are verified.

## 5. Verification and handoff

- Deterministic tests: dependency order, real overlap, worker serialization, missing/cyclic task handling and timeline bounds.
- Production browser: real object transforms, separately staged child elements, no horizontal clip wipe in the new recipe, full cancellation, rapid tabs, keyboard/reduced motion, 375/768/1024/1440px and CLS.
- Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `./scripts/smoke.sh`, `./scripts/lint-architecture.sh`, `npm run test:browser` and motion checks.
- Save a new preview and report exactly which portions are migrated, which remain, and any limits. Keep the prior rejected recordings as history.

## Progress

- [x] Write plan and identify the concrete failure of the previous implementation.
- [x] Implement and test task scheduling and component operations.
- [x] Integrate the representative real project panel.
- [x] Record normal and label-hidden sequences, inspect intermediate frames, and verify technical guardrails.
- [x] Expand the proven operations to the other sections.
- [x] Finish regression checks and record the first milestone handoff.
- [x] Repeat visual and regression checks after the page-wide rollout.

## First milestone evidence

See `docs/audits/component-build.md`. The new project recipe has no clip-path masks; its surface and whole-image grip stay aligned with their worker, while individual copy fragments and chips compose independently. All 22 unit tests, production build, lint/type checks, existing browser/motion checks and new component checks passed. CLS is zero at all four target sizes. The recording is `/home/iris/Videos/Portfolio/component-assembly-project-preview-60fps.mp4`. Labels-hidden keyframe inspection shows distinct construction stages; this is a reviewable first milestone, not a claim of user visual approval or completed page-wide migration.

## Page-wide continuation

The user’s “Yes looks good continue” approves the project pilot and authorizes expansion. The shared renderer preserves its operations. Hero now constructs text, button surfaces/labels/icons and individual technology items; About places its original companion after its surface; Contact builds social rows, names/handles, email and footer separately. The old mask planner and unused styles/tokens are removed. Current source map and tuning are in `docs/AGENTIC_BUILD.md`.

## Revision: viewport ownership and busier construction

The user reports that scroll velocity finishes builds and that entry happens too early. The original fast-scroll bypass is superseded by this correction. The revision starts sections at 35% intersection, keeps in-view work running at any scroll speed, and preserves offscreen work for exact resume. Eight roles replace three; faster cursor travel and separate text phrases, tab parts, icons, controls and baseline attachments provide more visible work. Existing content, palette, accessibility and Finish animation remain.

Acceptance: reproduce a sliver entering without starting; scroll rapidly during a build without losing it; leave and return to the same timeline; keep unseen later chapters untouched. Verify at least six genuinely overlapping workers in recipes, cursor/media contact, original content and zero CLS. Record a fresh walkthrough with ordinary scroll speed and a leave/return sequence. See `docs/audits/viewport-busy-build.md`.
