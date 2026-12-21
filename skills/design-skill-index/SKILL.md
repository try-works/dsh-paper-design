---
name: design-skill-index
description: Start here to find and choose among all skills bundled with dsh-paper-design. A job-based map of every skill with when and why to use it, common task routes, and skill stacks for Paper design, UI craft, motion, copy, anti-slop audits, research, and design references. Use before picking skills, or whenever you are unsure which bundled workflow applies.
---

# dsh-paper-design — Skill Index

This is the map for every skill bundled with the plugin: **72 skills plus this index** (73 total at the time of writing). Use it to choose what to load, then **read the chosen skill’s `SKILL.md`** before acting. The summaries here are orientation only.

## How to choose

1. **Name the job**: Paper authoring or handoff, research, direction, craft, motion, copy, audit, polish, or a reference lens.
2. **Pick one primary skill** from the routes or tables below. Do not load the whole library.
3. **Add only adjacent skills** that fill a named gap (for example one canon lens plus the passive anti-slop gate).
4. **Respect invocation.** Five skills are user-invoked: `ask-emil`, `learn-taste`, `pick-ui-library`, `prototype`, and `review-animations`. They are not model-invocable: do not call the skill tool on them. If one fits, name it and ask the user to invoke it. `polish` already contains the review-animations step it needs.
5. **Load real instructions and resources** from the chosen skill. `<this-skill>` refers to that skill’s `resourceBase.path`.

> **Rule of thumb:** two or three focused skills usually beat eight. For a formal review, keep `audit-ai-design-slop` read-only unless the user asks for fixes.
>
> **Review without stealing focus:** never use computer use / GUI automation to review Paper designs — it takes over the user’s desktop and steals their attention. Use the Paper MCP (`paper_get_screenshot`, `paper_get_jsx`, `paper_get_computed_styles`, `paper_get_basic_info`, `get_node_info`) or programmatic pixel checks instead. For web UI, use a headless browser or background browser automation, not foreground GUI. Only use the foreground when the user explicitly asks, and warn that it will take focus first.

> **Paper references:** the canon, appendix, behavior skills, Transitions.dev, Make Interfaces Feel Better, and UX Writing open with a **Paper reference** link to their before/after exhibit in *The Canon at Work* (Paper file `01MA60STA2C4S5GWVG9T4MCFCS`, 7 sections). Open it with `paper_open_file` when you need to see the intended outcome, not just read the rule.

## Quick routes

| If the task is… | Start with | Add | Why this route |
|---|---|---|---|
| Designing or editing in Paper | `paper-design` | Relevant canon or craft lens, `no-ai-design-slop`, `antislop-copywriting` | Paper has its own tools and JSX limits, so start there. Add one lens for direction, then run the quality gates. Add `paper-components` if reusable UI is involved. |
| Building Paper from code, or code from Paper | `code-to-design` / `design-to-code` | `paper-design`, `paper-components`, `emil-design-eng` or `apple-design` | These routes use real tokens, components, and exact export values instead of guessing from a screenshot. |
| Researching a pattern before building | `ui-research` | `pick-ui-library` or `prototype` (user-invoked), then the relevant craft skill | Starts from real products and measured behavior, ending in one recommendation. The user invokes the library or prototype skills. |
| Choosing a visual direction | `visual-literacy`, `rand-form-function`, or `hara-designing-design` | `swiss-grids` or `bringhurst-typography` for execution; `prototype` (user-invoked) if comparing options | Pick one thesis-setting lens instead of stacking an entire canon. Add a craft skill only for the gap it fixes. |
| Tightening layout and type hierarchy | `swiss-grids` or `bringhurst-typography` | `refactoring-ui`, `visual-literacy`, `no-ai-design-slop` | Grids fix alignment, Bringhurst fixes reading, and Refactoring UI fixes noise and competing emphasis. |
| Choosing or auditing color | `albers-color` or `wada-color` | `sbb-design-system` for themeable semantic roles; `albers-color` to validate any palette | Wada supplies a starting combination; Albers tests each color against its ground and mode. |
| Dense expert product UI | `bloomberg-density` | `linear-keyboard-ui`, `tufte-information-design`, `teenage-engineering` for instrument-like controls | Bloomberg keeps decision data co-visible, Linear improves command paths, Tufte protects chart integrity, and TE adds tactile identity where it fits. |
| Adding or fixing motion | `animate`, `choreograph`, or `gestures` on the web; `animate-expo` on React Native / Expo; `transitions-dev` for a named, ready-made CSS transition | `apple-design` or `fluid-interfaces` for feel; verify with `animation-performance` and `interrupt-ui` | Name the motion problem first: one animation, coordinated sequence, direct manipulation, mobile implementation, or a standard UI moment (menus/dropdowns, modals, toasts, lists, buttons, tabs) that `transitions-dev` already ships as tuned `t-*` CSS. |
| Building interactive UI behavior in code | `interaction-states` plus the matching runtime below | `table-behaviors`, `hover-intent`, `drag-physics`, `toast-stack`, `list-motion`, `surface-morph`, `perceived-speed`, or `text-motion` | Each behavior skill ships a zero-dependency runtime and checker for one exact interaction. Start with the matching behavior, then use `interaction-states` for the control-level feedback. |
| Drawing spot illustrations for cards or empty states | `line-illustrations` | `visual-literacy` or `rand-form-function` for art direction | Linear-style monochrome isometric line art from bounded JSON geometry to clean light/dark SVG. For rendered 3D sets use `dimensional-icons`; for tiny UI symbols use `kare-icons`. |
| Writing or editing interface copy | `ux-writing` | `antislop-copywriting` for headlines, CTAs, and prose; `ui-casing` for letter-case consistency; `no-ai-design-slop` | `ux-writing` sets the words for each moment (buttons, errors, confirmations, toasts, empty states) with budgets, voice, and glossary, and ships a copy linter/builder; `antislop-copywriting` removes AI-writing tells and invented claims; `ui-casing` keeps buttons, titles, tabs, and labels in one found-and-written casing convention; the no-ai gate checks the copy in visible context. |
| Reviewing or auditing a design | `audit-ai-design-slop` (read-only) | `no-ai-design-slop` only if fixing; one canon lens; `antislop-copywriting` for copy | The audit produces evidence and priorities without redesigning. Keep it read-only unless the user asks for fixes. Review via Paper MCP screenshots or a headless/background browser — never computer use. |
| Polishing or hardening before ship | `polish` | `break-ui`, `fix-layout-shift`, `mobile-native`, `emil-design-eng`; `make-interfaces-feel-better` for a detail-focused review or polish pass | `polish` runs its five steps in order and includes the review-animations guidance it needs. Use `make-interfaces-feel-better` when the interface feels off at the detail level: it makes the smallest change per symptom or runs an evidence-backed quick/full review across interactions, feedback, animations, surfaces, typography, icons, and performance. |
| Building AI or agent-facing UI | `ai-for-ui` | `inventing-on-principle`, `no-ai-design-slop`, `antislop-copywriting` | AI for UI turns taste into checkable rules; Inventing on Principle tightens the act-render-inspect loop; the gates keep the output specific. |
| Choosing an icon approach | `kare-icons` for pixel/vector UI art; `dimensional-icons` for rendered 3D sets | `visual-literacy` with Kare; `no-ai-design-slop` with either | Kare is for one tiny symbol that must read at a glance. Dimensional icons is for a coherent set of small 3D product models with real motion. |

## All bundled skills

`(user-invoked)` marks the five skills the user must call directly; they are not in the model catalog.

### Paper workspace and handoff (6 skills)

Read `paper-design` before calling any `paper_*` tool. Add the others only when the task matches.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `paper-design` | Any design work in Paper through the `paper_*` bridge: choosing tools, writing JSX, finding guides, editing or reviewing artboards. | Gives the Paper tool map, JSX workflow rules, guide index, and bridge limits so calls succeed and designs follow Paper conventions. | `paper-components`, `no-ai-design-slop`, one craft or canon skill. |
| `paper-components` | The Paper file has components, or the task needs reusable UI: props, slots, overrides, component edits, links, or breaking changes. | Explains the component model and editing levels so one change lands in the right place and instance overrides are not lost. | `paper-design`, `paper-component-patterns`. |
| `paper-component-patterns` | You need a proven Paper recipe: reusable primitives, data-driven screen, variant gallery, design-system audit, spec sheet, shader decoration, or Quiver SVG. | Starts from validated Paper structures instead of re-deriving layer recipes for each task. | `paper-design`, `paper-components`. |
| `paper-image-generation` | The user explicitly asked for AI raster generation or edits, GIFs, or Quiver 2.5 SVG via `paper-gen://`. | Covers the model catalogue, costs, URL contract, polling lifecycle, validation, and gotchas so generation is not guessed. | `paper-design`; use only when generation is actually requested. |
| `code-to-design` | Creating a Paper design from the project codebase using its tokens, styles, and components as context. | Keeps the design grounded in the real product system instead of inventing a parallel style. | `paper-design`, `paper-components`. |
| `design-to-code` | Turning a Paper design into production code using the project conventions. | Uses Paper export values and existing codebase patterns, avoiding screenshot-based pixel guessing. | `emil-design-eng` or `apple-design`, `no-ai-design-slop`. |

### Anti-slop quality gates (3 skills)

These are core quality skills, not decoration. Run the passive gate during UI work and the copy pass on visible interface text; use the audit read-only for formal reviews.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `no-ai-design-slop` | Passively during any UI design, build, edit, or review; explicitly when the user asks for an anti-slop cleanup. | Catches reflex defaults, incoherent choices, and established UI defects with a removal-first test while preserving the chosen art direction. | `antislop-copywriting`; `audit-ai-design-slop` when a formal review is requested. |
| `audit-ai-design-slop` | The user wants evidence-backed design feedback, an anti-slop review, or a removal-first cleanup plan without a speculative redesign. | Produces prioritized, evidence-backed findings and explicit unknowns without editing the artifact or forcing a new art direction. | Follow with `no-ai-design-slop` only if the user asks for fixes; add one canon lens for craft judgment. |
| `antislop-copywriting` | Writing or editing interface prose: headings, labels, CTAs, tone, value propositions, errors, empty states, onboarding copy. | Removes AI-writing patterns and empty claims, keeps facts honest, and sharpens CTAs. Read its bundled `<this-skill>/antislop.md` core before applying the checklist. | `no-ai-design-slop`; add the relevant domain skill (e.g. `stripe-docs-checkout`) for terminology and flow. |

### UX writing and content design (1 skill)

Moment-by-moment interface copy, terminology, and voice. Use it when the words are the interface: labels, errors, confirmations, empty states, toasts, onboarding, and locale files.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `ux-writing` | Any interface copy: buttons and CTAs, errors and validation, confirmations and destructive dialogs, toasts, empty states, onboarding, menus, labels, placeholders, tooltips, glossaries and locale files; or when copy feels off, confusing, or robotic. | Rules and budgets per moment, Sentence case and voice/tone guidance, a zero-dependency builder (`button`, `confirm`, `error`, `empty`, `toast`, `plural`, `lint`, `scan`, `overlay`), a checker (`check-ux-writing.mjs`) for JSX/TSX, Vue, Svelte, Astro, HTML, and locale files, plus glossary and voice. | `ui-casing`, `antislop-copywriting`; `stripe-docs-checkout` or `refactoring-ui` when relevant. |

### Research, choices, and validation (6 skills)

Use these when the missing ingredient is evidence, a decision, or a stress test rather than direct implementation.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `ui-research` | The user asks how the best products solve a pattern, or prior art is needed before building. | Opens real products, components, and docs, measures states, keyboard, motion, and copy, and turns findings into one recommendation with exact values. | `pick-ui-library` or `prototype` (user-invoked); then the craft skill for the chosen direction. |
| `ask-emil` *(user-invoked)* | The user wants help choosing an Emil skill or flow, or does not know where to start. | A short router over the Emil skill set that recommends one skill or short sequence and a next step. Not model-invocable. | `design-skill-index` for the full plugin library. |
| `pick-ui-library` *(user-invoked)* | A frontend task needs a dependency: primitives, toasts, drawers, command menus, OTP, numbers, charts, virtualization, drag and drop, state, or styling. | Picks from a curated list for the job instead of hand-rolling a primitive or leaving the choice to chance. Not model-invocable. | `ui-research`, then the implementation skill. |
| `prototype` *(user-invoked)* | A design question is hard to settle in words and the user wants several genuinely different versions to compare. | Builds varied versions behind a live visual picker and promotes the chosen one into the real code. | `ui-research`, then `emil-design-eng` or the relevant domain skill. |
| `learn-taste` *(user-invoked)* | At the end of a session where design corrections were made, to prevent repeats. | Turns each correction and its why into a durable rule in DESIGN.md, a project skill, or a lint check. Not model-invocable. | Any prior design or motion skill; run before clearing the session. |
| `break-ui` | Before calling a UI done, or when the user asks to stress-test it with worst-case data. | Feeds long names, empty lists, huge counts, emoji, and non-Latin text behind a Demo data / Worst case toggle, then reports breakages with fixes. | `polish`, `emil-design-eng`, `mobile-native`. |

### UI craft, components, and polish (8 skills)

Craft skills for shipped interfaces. Load one primary craft skill, not all of them; `polish` sequences the finishing passes when the user asks for a full hardening.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `emil-design-eng` | Polishing a UI component or interactions: press and hover states, popover origin, tooltip timing, transitions versus keyframes, clip-path, drag details. | The fallback high-craft lens for when no narrower skill fits; treats invisible details as the product experience. | `polish`, `no-ai-design-slop`, `antislop-copywriting`. |
| `make-interfaces-feel-better` | An interface feels off, jumps between states, looks uneven, or responds awkwardly; you want a quick or full UI polish pass over interactions, feedback, animations, surfaces, typography, icons, and performance. | Jakub Krehel's official MIT skill: 8 core principles, symptom-based references for each category, smallest-change fixes verified at real speed, and an evidence-backed review format with `quick` (primary path, up to 5 high/medium findings) and default `full` (requested scope, up to 15 findings) modes. | `polish`, `emil-design-eng`, `interaction-states`, `no-ai-design-slop`. |
| `apple-design` | Building or reviewing gesture-driven UI, springs, drag/swipe/sheets, momentum, translucency and depth, optical typography, or reduced-motion behavior. | Current Apple craft principles translated for the web, covering feedback, spatial consistency, and restraint. | `gestures`, `fluid-interfaces`, `polish`. |
| `polish` | The user asks to polish a whole app or screen, or harden it before shipping. | Runs the sequence break-ui → fix-layout-shift → mobile-native → review-animations → emil-design-eng, applying each step fixes before the next. | `no-ai-design-slop`, `antislop-copywriting`. |
| `mobile-native` | A web app feels like a website rather than an installed app on a phone. | Fixes sticky hover, tap highlight flashes, 100vh, inputs that zoom, laggy taps, pull-to-refresh, safe areas, long-press selection, and mismatched status bars; test on real hardware. | `polish`, `break-ui`. |
| `fix-layout-shift` | Content jumps while loading or after an interaction: late fonts, images, data, banners, or a button that moves just before the click. | Loads pages on a slow connection with cold cache at mobile and desktop, records every shift with its cause, fixes the cause, and records before/after video. | `polish`, `animation-performance`. |
| `ask-sonner` | Using or troubleshooting Sonner: installing the Toaster, choosing toast() calls, promise/loading toasts, styling, theming, positioning, or duplicate and missing toasts. | Library-specific patterns and pitfalls so toasts are consistent and accessible instead of hand-rolled. | `emil-design-eng`. |
| `write-swift` | Writing modern Swift or native iOS code: Swift 6 data-race safety, approachable concurrency, macros, Swift Testing. | Platform-specific Swift craft, including concurrency and testing patterns that do not apply to web work. | None needed; off the web flow. |

### Interaction behaviors and interface mechanics (11 skills)

Runtime-plus-checker skills for production UI. Reach for one when the task is a specific interaction or interface behavior; pair with the general craft and motion skills rather than replacing them.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `table-behaviors` | Data tables that sort, select, resize, reorder, pin columns, expand rows, change density, or show loading, empty, and error states without shifting columns; keyboard grid navigation in one tab stop. | Table CSS+JS and checker: opaque sticky header and pinned column stack, 280 ms row glide on sort, aria-sort cycling, in-place editing, density changes, skeleton/empty/error rows. | `bloomberg-density` or `tufte-information-design` for information design; `interaction-states`. |
| `hover-intent` | Menus, submenus, mega menus, tooltips, hover cards, and link prefetch where pointer intent matters; replacing fixed open delays and accidental hover states. | Pointer-intent runtime with safe-triangle hold, slowdown detection, grace close, grouped tooltip timing, touch/keyboard parity, zero-dependency CSS+JS and a checker. | `surface-morph` for origin and scale, `interaction-states` for visual states. |
| `drag-physics` | Bottom sheets or drawers with snap points, swipe-to-dismiss cards and toasts, swipe-action rows, pull-to-refresh, or thrown PiP cards and chat heads. | 1:1 pointer-following runtime with velocity projection, critically damped springs, rubber-band limits, interruptible catches, touch-action guidance, and a checker. | `gestures` for broader gesture design, `fluid-interfaces` for feel, `surface-morph` for open/close presentation. |
| `toast-stack` | Notifications and toasts: stacked arrivals, fan-out on hover or focus, timers that scale with reading time, promise morphing, Undo, dedupe, and swipe dismissal. | Calm stack runtime, CSS, and checker: at most three visible, pausable timers, critical spring, readable text-driven durations, no page movement, pointer and keyboard parity. | `ask-sonner` if the project already uses Sonner, `emil-design-eng`, `perceived-speed` for optimistic states. |
| `list-motion` | Lists and grids that add, remove, check off, sort, filter, reorder, drag to reorder, or receive live inserts while the reader is scrolled down. | FLIP runtime and checker: row identity first, fade-then-close-gap exits, staggered entrances, drag-to-reorder, keep-scroll with a “new” pill, reduced-motion handling. | `choreograph`, `gestures`; `table-behaviors` for table-only row glide. |
| `interaction-states` | Any control that needs hover, press, focus-visible, disabled, loading, success, and error states to feel intentional and accessible. | State runtime, CSS, and checker: hover only where a pointer can hover, 100 ms press spring, focus ring that follows the radius, aria-disabled reasons, width-preserving loading, touch and keyboard correctness. | `emil-design-eng`, `apple-hig`, `norman-affordances`, `polish`. |
| `surface-morph` | Menus, popovers, tooltips, selects, context menus, dialogs, sheets, drawers, expanding cards, and composers that should open from and close back to where they came from. | Origin-and-return runtime with computed transform-origin, shared-element morphs, focus return, and a checker. | `hover-intent`, `fluid-interfaces`, `interaction-states`. |
| `perceived-speed` | Skeletons, spinners, optimistic likes, sends, toggles, renames, and loading or empty states; auditing CLS and LCP on a live URL. | Runtime and checker: exact-shape skeletons with one soft sheen and line-by-line handoff, spinner delay and minimum display, optimistic rollback, plus headless-Chrome CLS/LCP auditing. | `fix-layout-shift`, `animation-performance`, `toast-stack`. |
| `text-motion` | Changing text: odometer counters, price and stat updates, hero word swaps, streamed AI replies, and IDs that decode. | Runtime and checker: only changed digits roll with tabular figures, direction cues, no width jitter or backwards reflow, and word-by-word streaming reveal. | `animate`, `antislop-copywriting`; use `ui-casing` for case consistency. |
| `line-illustrations` | Small Linear-style monochrome isometric spot illustrations for cards, empty states, catalog tiles, and onboarding steps. | Bounded JSON path geometry and a renderer that produces clean light/dark SVG: one recognizable object per item, 2:1 isometric view, fine strokes, 8-unit radii, optional self-drawing. | `visual-literacy` or `rand-form-function` for art direction; `dimensional-icons` for rendered 3D sets; `kare-icons` for tiny UI symbols. |
| `ui-casing` | Writing, editing, or reviewing user-facing strings: buttons, CTAs, page titles, tabs, menu items, labels, placeholders, badges, toasts. | Finds and writes the project’s casing convention, then scans and fixes strings that break it (Sentence case, Title Case, UPPERCASE, lowercase) and keeps future changes aligned. | `antislop-copywriting`; `paper-design` when editing Paper text. |
### Motion (12 skills)

Name the motion problem first: one animation, coordinated sequence, direct manipulation, missing motion, too much motion, or motion quality.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `animate` | The user asks to animate something, add motion, build a transition, or make a component feel alive on the web. | Makes decisions in the right order: should it animate, purpose, tool, properties, curve, duration, interruption, exit. | `apple-design`, `animation-performance`, `interrupt-ui`. |
| `animate-expo` | Animating anything in React Native or Expo. | Chooses native-thread versus JS animation, springs, gestures, routing, and haptics with Reanimated and Gesture Handler. | `gestures`, `animation-performance`. |
| `animation-performance` | Animation is janky, choppy, or drops frames; choosing properties; deciding CSS versus JS animation; reaching for `will-change` or GPU layers. | Keeps animation inside the frame budget, finds bottlenecks, and guides composite-only properties and main-thread work. | `animate`, `choreograph`, `review-animations` (user-invoked). |
| `animation-vocabulary` | The user asks what a motion effect is called or describes it vaguely without knowing the term. | Reverse-lookup glossary that turns vague descriptions into exact motion terms for prompting, implementing, or reviewing. | `animate`, `choreograph`. |
| `choreograph` | Several elements animate together: staggered lists, hero entrances, view swaps, an item leaving while siblings close the gap, or a morph between rich states. | Decides what moves, in what order, how much they overlap, and what stays still so a group reads as one intentional motion. | `animate`, `apple-design`. |
| `gestures` | The user finger drives the interface: drag, swipe, sheets, drawers, fling, swipe-to-dismiss, drag-to-reorder, pull-to-refresh, hold-to-confirm. | Tracks the finger 1:1, projects momentum, and keeps every gesture interruptible and catchable mid-animation. | `apple-design`, `fluid-interfaces`. |
| `find-animation-opportunities` | The app feels static, or the user asks what could animate here. Read-only on source. | Proposes missing motion with exact values and rejects motion that has no purpose. | Then `animate`, `choreograph`, or `gestures` to build accepted ideas. |
| `improve-animations` | The user asks to improve animations or audit motion across a codebase. Read-only on source. | Surveys the animation code as a senior motion advisor and returns prioritized, self-contained implementation plans. | `animate`, `choreograph`, `review-animations` (user-invoked). |
| `interrupt-ui` | Animations jump or restart when triggered quickly, a dialog/menu/drawer cannot close while opening, or clicks are ignored until motion finishes. | Interrupts every animation halfway, finds discontinuities and blockers, and makes interaction states stable and responsive. | `animate`, `emil-design-eng`. |
| `remove-animations` | The app feels slow or over-animated, or the user wants motion toned down. Edits by subtraction only. | Finds motion on keyboard actions, high-frequency surfaces, functional data, and decoration, then removes it and cleans up. | `animation-performance`, `polish`. |
| `review-animations` *(user-invoked)* | The user wants a strict review of animation/motion code or a motion diff against a high craft bar. | A default-to-flagging senior motion review where approval is earned. Not model-invocable; `polish` already embeds the review it needs. | `improve-animations`, `animation-performance`. |
| `transitions-dev` | Implementing or choosing a standard UI transition in CSS: menus and dropdowns, modals, toasts, lists, buttons, tabs, tooltips, skeletons, and other common interface moments. | 51 named `t-*` transitions with semantic motion tokens (`--duration-*`, `--ease-*`, …), `prefers-reduced-motion` guards, and the `transitions reveal` / `review` / `apply` / `refine` commands. Bundled under the Transitions.dev License (not MIT). | `choreograph` or `animate` for bespoke multi-element sequences; `no-ai-design-slop` or `interaction-states` as relevant. |

### Design canon — Form and Perception (6 skills)

Use one of these when the missing ingredient is a way of seeing layout, type, color, or symbols. Do not stack conflicting lenses in one pass.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `swiss-grids` | Choosing column counts and gutters for editorial pages, dashboards, or design systems; auditing alignment and shared edges. | A field-based grid makes layout repeatable and musical. Not for micro-typography, maps, or anti-grid expression. | `bringhurst-typography`, `refactoring-ui`. |
| `bringhurst-typography` | Tuning long-form reading, measure, leading, type scales, hierarchy, or reviewing text-heavy screens for legibility. | Reading-first typographic craft that outranks decorative display trends. Not for macro grids or dense control chrome. | `swiss-grids`, `apple-design`. |
| `visual-literacy` | A screen feels flat, noisy, or ambiguous; choosing one dominant contrast; pruning marks; reviewing hierarchy or icon choice. | Inventories visual elements and lets contrast and composition carry meaning instead of decorative labels. Not for palette sourcing. | `refactoring-ui`, `albers-color`, `kare-icons`. |
| `albers-color` | Defining or auditing color tokens, dark mode, or fixing muddy, garish, or unstable palettes. | Relational color method: judge each color against its ground and tune every theme on its own terms. | `wada-color`, `sbb-design-system`, `no-ai-design-slop`. |
| `wada-color` | The project needs distinctive palette or brand color direction, or a historical combination to start from. | Sanzo Wada color combinations provide harmonic starting points. Validate them in context with Albers and accessibility checks. | `albers-color`, `visual-literacy`. |
| `kare-icons` | A small icon, empty state, error, or onboarding mark must read at a glance or feel more human. | Susan Kare craft: pixel grids, everyday-object metaphors, sketch-first iteration, actual-size proofing, purposeful warmth. | `visual-literacy`; use `dimensional-icons` instead for rendered 3D sets. |

### Design canon — Objects and Systems (6 skills)

For product identity, design-system governance, wayfinding, and tactile character.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `rams-design` | A cluttered utility interface, or setting restrained defaults for tokens and components. | Prunes non-essentials, makes structure self-explanatory, and keeps color functional. Not for expressive campaigns or hero work. | `bloomberg-density`, `sbb-design-system`. |
| `rand-form-function` | An identity, poster, campaign, hero layout, or a surface that looks decorated but purposeless. | Fuses form and content so material shapes the grid and the mark reduces to one memorable idea; test readability on non-designers. | `visual-literacy`, `swiss-grids`. |
| `ibm-design-guide` | A brand or product family must stay coherent across many screens, teams, formats, or vendors. | Power-of-two grids, an 8px base unit, locked logos, disciplined typography, and versioned tokens with governance. | `sbb-design-system`, `swiss-grids`. |
| `vignelli-wayfinding` | Transit maps, IA diagrams, flowcharts, network graphs, or legends. | Topological diagrams, compact geometry and symbol grammar, layered detail, and an orientation bridge. Not for page layout or quantitative charts. | `tufte-information-design`, `swiss-grids`. |
| `sbb-design-system` | Enterprise, public-sector, or transport interfaces needing a themeable accessible system and semantic color roles. | SBB Lyne method: semantic color roles, light/dark and standard/off-brand/safety themes, numeric accessibility floors, and token consistency. | `albers-color`, `ibm-design-guide`. |
| `teenage-engineering` | A device companion, music or creative tool, or compact instrument-like UI that should feel tactile and playful. | Stable color-and-shape control identities, legible grouping, advanced modes under a calm surface, and playful warmth. Not for dense expert workspaces. | `bloomberg-density` (contrast case), `apple-design`. |

### Design canon — Information and Usability (6 skills)

For charts, dense data, clarity, wayfinding, and removing friction.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `tufte-information-design` | Charts, dashboards, tables, reports, or KPI cards where accuracy and comparison matter. | Raises data-ink ratio, protects graphical integrity, and uses small multiples and sparklines to make evidence legible. Not for expressive brand visuals. | `bloomberg-density`, `hara-designing-design`. |
| `hara-designing-design` | A brief needs restraint, warmth, or a fresh view of an everyday product, or the screen feels cluttered and over-explained. | Treats white and emptiness as active communication, re-designs the familiar, and designs for the senses. Not a minimal skin or accessibility waiver. | `tufte-information-design`, `visual-literacy`. |
| `norman-affordances` | Users cannot discover or interpret controls, or you are choosing cues for a control or gesture. | Don Norman framework: affordances, signifiers, constraints, conventions, feedback, and conceptual models; distinct from scanning and icon craft. | `krug-usability`, `apple-hig`. |
| `krug-usability` | Clutter or ambiguity slows task completion; reviewing a homepage, onboarding, navigation, or scan-heavy screen. | Steve Krug approach: scan-first hierarchy, self-evident choices, cut needless copy, and test with a few real users early. | `norman-affordances`, `refactoring-ui`. |
| `apple-hig` | Auditing visible actions, recognition over recall, consistency, user control, forgiveness, or truthful previews. | The original 1987 Apple Desktop Interface usability lens. Not current Apple compliance or motion guidance; use `apple-design` for current craft. | `norman-affordances`, `apple-design`. |
| `bloomberg-density` | Expert high-frequency tools: trading, monitoring, operations, dispatch, or analytics consoles. | Maximizes co-visible decision data with persistent panes, compact command paths, semantic color, and table-first hierarchy while protecting trust. Not for consumer flows. | `tufte-information-design`, `linear-keyboard-ui`; contrast with `rams-design`. |

### Design canon — Interaction and Modern Product (6 skills)

For gesture feel, creator tools, task-focused product UI, keyboard-first desktop, developer docs, and AI-era design.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `fluid-interfaces` | Touch gestures, drag/swipe/sheets, momentum, spring tuning, or interruptible transitions. | Apple WWDC 2018 principles: 1:1 response, velocity projection, spring retargeting, interruptibility, and reduced-motion. Not general usability or motion review. | `gestures`, `animate`, `apple-design`. |
| `inventing-on-principle` | Creator tools, editors, live previews, parameter controls, time scrubbers, or an AI act-render-inspect loop. | Bret Victor principle: reveal each change’s consequence immediately and shorten every step between edit and result. Not general usability or motion guidance. | `ai-for-ui`, `paper-design` (for live Paper loops). |
| `refactoring-ui` | A screen feels noisy, flat, or unfinished; doing a concrete hierarchy and polish pass on spacing, type, color, borders, and competing actions. | Ranks emphasis with color, weight, and space; removes unresolved defaults and needless borders. Not for expert density or tactile hardware character. | `visual-literacy`, `no-ai-design-slop`, `polish`. |
| `linear-keyboard-ui` | Command palettes, shortcut maps, keyboard navigation, contextual menus, and dense desktop tools serving pointer and keys. | Linear’s context-ranked command menu, single-key shortcut discovery, and legible keyboard hints. Not an accessibility audit or general visual styling. | `bloomberg-density`, `apple-design`. |
| `stripe-docs-checkout` | API documentation, quickstarts, technical onboarding, checkout, or billing forms. | Task-first docs with runnable multi-stack examples and machine-readable companions, plus a deliberately narrow high-trust checkout page. | `antislop-copywriting`, `refactoring-ui`. |
| `ai-for-ui` | Building or polishing UI with an AI coding or design agent, or authoring reusable design skills and agent rules. | Encodes taste as strict reasoning-backed rules, makes the design system checkable, and runs prototype-critique-review loops with concrete heuristics. Not motion-only. | `inventing-on-principle`, `no-ai-design-slop`, `antislop-copywriting`. |

### Dimensional icons (1 skill)

Rendered 3D icon sets with one consistent camera, finish, and motion language.

| Skill | Use it when | Why / what it gives you | Pair with |
|---|---|---|---|
| `dimensional-icons` | You need a consistent set of rendered 3D icons in the Airbnb 2024–25 style, white-to-alpha cutouts, or a `<dim-icon>` web component with press/select motion. | One prompt template and approved style anchor, a zero-dependency cutout workflow, and measured icon motion; requires its own OpenAI or Gemini key, and ffmpeg for clip cutting. Not for simple vector or pixel icons. | `kare-icons` (contrast for simple icons), `no-ai-design-slop`. |

## Guardrails that save a pass

- Load `paper-design` before calling any Paper tool; its JSX and bridge rules are not in the index.
- Use one direction-setting canon lens, not several. Adjacent skills should fill different gaps: layout, reading, color, hierarchy, interaction.
- Run `audit-ai-design-slop` without edits. Apply fixes with `no-ai-design-slop` only after the audit is delivered and the user asks for changes.
- Pair `antislop-copywriting` with its bundled `<this-skill>/antislop.md` core. Do not run that core file’s first-run wizard or fetch other antislop skills.
- Only load `paper-image-generation` when the user has explicitly asked for AI image generation or Quiver SVG.
- User-only skills are never auto-invoked by this index; tell the user which one fits and why.
- **Never use computer use / GUI automation to review Paper designs or web UI.** It steals the user’s attention and desktop control. Use the Paper MCP (`paper_get_screenshot`, `paper_get_jsx`, `paper_get_computed_styles`, `get_node_info`) or a headless/background browser instead; only use the foreground when the user explicitly asks, after warning them.
- Behavior runtimes (`table-behaviors`, `hover-intent`, `drag-physics`, `toast-stack`, `list-motion`, `interaction-states`, `surface-morph`, `perceived-speed`, `text-motion`) are for production code. For Paper specs, use the relevant design-canon or craft skill to decide the behavior, then implement it with the runtime in code.
