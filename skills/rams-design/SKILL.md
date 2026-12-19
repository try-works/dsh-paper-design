---
name: rams-design
description: Dieter Rams's Braun practice and ten principles, recast as a reduction-and-craft method for product UI — prune non-essentials, make structure self-explanatory, keep colour functional, and build durable tokenized families. Use on cluttered utility interfaces and when setting restrained defaults for tokens and components. Not for expressive campaigns or hero work; use rand-form-function for composition and ibm-design-guide for standards at scale.
---

> **Paper reference:** [The Canon at Work — Rams exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa3/aBTP) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Less, but Better: Rams's Discipline of Usefulness

Dieter Rams's Braun work treats a product as a tool first: form follows what it does, how clearly it explains itself, and how long it stays useful. This skill applies that ethic to screens, component libraries, and design reviews.

## When to use

- Utility surfaces such as settings, dashboards, device controls, forms, checkout, and productivity tools, or design-system foundations.
- Simplification passes on a screen that feels cluttered or over-decorated, or when a tool needs a sensible default direction.
- Not for brand campaigns or expressive hero pages. For one memorable composition use rand-form-function; for shared rules across many teams use ibm-design-guide.

## The model

**A tool first.** Rams's Braun products—radios, audio systems, household devices—were shaped around use, clarity, and longevity. The 1956 SK 4 radiogram, developed with Hans Gugelot, is remembered for its clear lid. The 606 shelving system, designed in 1960 and still sold by Vitsœ, is a kit of parts that adapts to new rooms.

**Ten principles.** Concerned by what Vitsœ calls “an impenetrable confusion of forms, colours and noises,” Rams asked in the late 1970s whether his own work was good design. His ten principles range from usefulness and understandability to honesty, longevity, environmental care, and as little design as possible. “Less, but better” summarizes them: concentration on essentials, not austerity.

**Quiet is not empty.** A tool should explain its own structure without instructions, then step back so the user's task leads. Neutrality never excuses hidden affordances; usefulness, clarity, and honesty are the tests.

**Restraint is systemic.** Braun housings were white and grey; colour-coded switches and dials supplied the only splashes of colour (Design Museum). Vitsœ's 606 range holds at six colour combinations and four colours: off-white, black, silver, and beech. Limits at system level keep screens calm.

## How to apply it

1. **State the job in one sentence:** user, task, and state. Every element must serve that job, understanding, or honesty.
2. **Inventory separately:** content, controls, chrome, decoration. Delete ornament that does not aid the job—decorative gradients, extra badges, shadow stacks.
3. **Strip to structure.** Group related controls and build hierarchy with spacing, alignment, and type before adding boxes, borders, or colour. One primary action per view; remove redundant containers.
4. **Make it explain itself.** Use plain verb labels, visible field labels, clear selection state, explicit units, and one obvious next step. Empty, loading, error, and disabled states need plain language too.
5. **Spend colour on operation.** Use neutral surfaces and text, one restrained accent hue for controls, selection, and focus, plus a small semantic set for success, warning, and danger. No decorative accent washes.
6. **Tokenize.** Define spacing, type, radius, and colour roles once; compose screens from those parts instead of making fresh decisions.
7. **Be honest.** No fake urgency, hidden fees, pre-checked consent, or inflated claims. A disabled control says what is missing; an error says what to do next.
8. **Remove one more thing before review.** Restore it only if removal hurts the task or clarity.

## Patterns and values

| Decision | Grounded anchor | Working rule |
| --- | --- | --- |
| Palette | Braun housings stayed white or grey; colour-coded controls were the only splashes of colour | Neutral surfaces and text; one accent for controls, selection, and focus; semantic hues only for status. |
| System size | 606 offers six colour combinations and four individual colours | Keep tokens and variants few; add one only for a real user need. |
| Longevity | 606 launched in 1960, still sells, and keeps colours for add-ons | Prefer stable tokens and additive component APIs over trend effects and visual resets. |
| Understanding | Rams's principles ask a product to clarify its own structure | One clear action per view; visible state; plain labels; no tooltip-only meaning. |
| Detail | Good design is thorough down to the last detail | No arbitrary values; check truncation, focus, contrast, and edge states. |

*Working rules are UI heuristics unless tied to a cited fact; they are not Rams quotes.*

## Failure modes

- **Minimal as a look.** Removing labels, contrast, or feedback for a sparse aesthetic breaks usefulness and understanding.
- **Braun costume.** Grey boxes, round dials, and a retro sans-serif imitate surfaces without the system.
- **Token sprawl.** Preaching “less” while shipping dozens of one-off spacings and colours defeats it.
- **Treating principles as proof.** They are a designer's values, not validated UX research; pair them with accessibility standards and user testing.

## Quick checklist

- Does every visible element serve the task, understanding, or honesty?
- Could a first-time user tell what the primary action does without a tooltip?
- Is accent colour reserved for controls, selection, status, and focus?
- Do spacing, type, radii, and colour come from named tokens?
- Do loading, empty, error, and disabled states tell the plain truth?
- Is any copy using fake urgency or hidden costs?
- Can a new feature ship by composing existing parts rather than inventing variants?
- Is anything arbitrary, misaligned, low-contrast, or truncated?

## Source and further reading

- [Vitsœ: Ten principles for good design](https://www.vitsoe.com/us/about/good-design)
- [Vitsœ: Dieter Rams biography](https://www.vitsoe.com/us/about/dieter-rams)
- [Vitsœ: 606 Universal Shelving System](https://www.vitsoe.com/us/606)
- [Design Museum: Dieter Rams](https://designmuseum.org/designers/dieter-rams)

Access note: these pages were read directly in December 2026. Vitsœ is Rams's furniture licensee, so its presentation is authorized but not independent. UI rules are original synthesis. Not affiliated with or endorsed by Dieter Rams, Vitsœ, Braun, or the Design Museum.
