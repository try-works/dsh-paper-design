---
name: ai-for-ui
description: A method for directing AI coding and design agents toward non-generic UI - encode taste as strict, reasoning-backed rules and skills, make the design system checkable, and run prototype-critique-review loops with concrete heuristics. Use when building or polishing UI with an agent, or authoring reusable design skills and agent rules. Not a motion-only technique.
---

> **Paper reference:** [The Canon at Work — AI for UI exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa5/aAYB) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Teach the Agent Your Taste

Emil Kowalski's AI for UI starts with a blunt observation: AI-built interfaces are recognizable — drifting spacing, cheap or excessive motion, a template look. The remedy is not cleverer prompts but transferred judgement: taste made explicit, strict, and checkable.

## When to use
- Directing an agent to build, polish, or review UI, especially when output feels generic or over-animated; authoring design skills, rules, tokens, and review loops; or deciding whether to keep prompting, take over, or build a tool for the decision.
- Not a replacement for craft skills in motion, typography, or accessibility; it is how you get an agent to apply them.

## The model
AI amplifies its operator's existing skill. Agents implement quickly but lack taste: they miss cramped spacing or an entrance from nothing. Strong users supply that judgement — steering toward their taste instead of model defaults, knowing what to delegate, and reviewing output like a designer.

The bridge is articulation. A taste decision helps an agent only when stated as a rule with a reason. Kowalski's example: an element should not enter from `scale(0)`, which reads as appearing from nowhere; a higher starting scale preserves a visible shape, like a deflated balloon. Rule plus why lets the agent generalise.

Encode rules as skills: focused, opinionated instructions for a named situation, arranged into workflows. His public library covers design engineering, motion, gestures, and reviewing UI; Build Something New runs prototype → animate → break-ui → review-animations → learn-taste, with “Learn Taste” turning corrections into rules for the next run. The design system enforces taste mechanically: two-layer tokens, metadata such as `whenNotToUse`, limits, and aliases, and a linter for raw hex values, one-off spacing, and duplicate primary buttons.

## How to apply it
1. **Review, then harvest rules.** Name concrete faults in real output — cramped gaps, `ease-in` entrances, identical cards, motion on shortcuts. Log fixes you make more than once and rewrite each as situation → rule → reason; if you cannot state the reason or a valid exception, ask the user first.
2. **Load rules deliberately.** Keep a small set of skills or project rules, one job per skill, and load relevant ones before generation. In Paper, use file tokens and components; in code, theme tokens and lint configs.
3. **Make compliance mechanical.** Define semantic tokens, flag forbidden or limited variants in component metadata, and run the linter every pass. Treat violations as failures, not suggestions.
4. **Diverge, then polish.** Produce several distinct directions first — the course describes prototyping five variations and a multi-model critique. Pick one, then refine spacing, easing, and copy.
5. **When prompting feels like a casino, stop.** Instead of requesting another variant, have the agent build a small interactive control surface for the decision, adjust it yourself, and port the winner back.
6. **Stress-test, then rule.** Test long names, unusual emails, long lists, empty and error states; check layout shift, interrupted animations, and 60fps performance. End with an approve-or-block verdict naming offenders, and write today's fixes into tomorrow's rules.

## Patterns and values
Motion defaults from “Agents with Taste” — starting points, not immutable physics:

- **Easing:** ease-out for enter/exit, ease-in-out for on-screen movement, ease for hover, linear for constant motion; default ease-out.
- **Duration:** 100–150ms micro-interactions, 150–250ms tooltips/dropdowns, 200–300ms modals/drawers; keep UI under 300ms, exits ~20% faster, larger or farther-moving elements longer.
- **Scale and origin:** enter from `scale(0.95)`, not `scale(0)`; use `transform: scale(0.97)` on `:active`; set a popover's `transform-origin` to its trigger.
- **Ergonomics:** give small targets at least a 44px hit area; skip tooltip delay and animation after the first in a group.
- **Typography:** cap body text near 65ch; use `tabular-nums` for price columns; truncate with `text-overflow: ellipsis`; loosen tracking on uppercase labels; match fallback fonts by x-height and weight.

## Failure modes
- **Rules without reasons.** Arbitrary dos and don'ts cannot be generalised or safely excepted; the agent obeys the letter and misses the situation.
- **One person's defaults as universal law.** These durations and easings are opinionated starting points, not controlled findings; validate with users, platform conventions, and reduced-motion handling.
- **Motion everywhere.** Over-applied animation guidance produces the “too many animations” smell the course criticises; audit what to remove before adding.
- **Prompt roulette and skipped verification.** Cycling prompts wastes time when a tool or human decision is needed; shipping the first plausible render ignores broken data, layout shift, interruption failures, and performance. Testimonials are not evidence.

## Quick checklist
- Can you name the specific fault instead of asking for “better design”?
- Does every rule carry its reason, and are relevant rules, tokens, and metadata loaded before generation?
- Is there an automated check for raw values, one-off spacing, and duplicate primary actions?
- Did you explore several real directions before polishing one?
- Do entrances, exits, pressed states, popovers, and hit areas follow the motion defaults?
- Has it survived long names, odd emails, long lists, empty and error states, layout shift, interruption, and a 60fps check?
- Did the review end approve-or-block with named offenders, and were fixes written back into the rules?

## Source and further reading
- [AI for UI course page](https://aiforui.dev/) — premise, curriculum, skills (paid course; lessons not reviewed).
- [Public skills index](https://aiforui.dev/skills) — skill names and sequences.
- [Agents with Taste](https://emilkowal.ski/ui/agents-with-taste) — rationale and concrete motion and typography rules.
- [emilkowalski/skills on GitHub](https://github.com/emilkowalski/skills) — open-source README and catalogue.

Independent synthesis for dsh-paper-design from Kowalski's public pages, essay, and README. Not affiliated with or endorsed by Emil Kowalski.
