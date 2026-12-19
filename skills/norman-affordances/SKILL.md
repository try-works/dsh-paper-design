---
name: norman-affordances
description: Applies Don Norman's framework of affordances, signifiers, constraints, conventions, feedback, and conceptual models to UI design and critique. Use when users cannot discover or interpret available actions, or when choosing cues for controls and gestures; distinct from krug-usability's page scanning and kare-icons' symbol craft.
---

> **Paper reference:** [The Canon at Work — Norman exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa4/a5GF) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Make the Possible Visible

An interface fails not only when an action is impossible, but when it is possible and nobody can tell. Norman's vocabulary helps locate that failure and fix the right layer.

## When to use
- Auditing screens where people say "I didn't know I could do that," miss a control, or trigger the wrong one.
- Designing buttons, links, cards, form controls, gestures, selection states, or disabled states.
- Writing critique that names exactly which cue is missing.
- Not for page hierarchy and copy trimming (`krug-usability`) or icon drawing (`kare-icons`). It concerns how a single action is offered, signalled, and confirmed.

## The model
**Affordance.** Following Gibson, Norman treats an affordance as a relationship between what an object offers and what an agent can do. A step affords climbing to an adult, not an infant: it is about possibility, noticed or not.

**Perceived affordance and signifier.** Norman brought the term into design in 1988, later clarifying he meant what users perceive. By 2013 he drew the priority sharply: affordances define possible actions; signifiers show that those actions exist and how to find them. A signifier is any perceptible cue carrying meaning — a button border, underlined word, dropdown caret, scrollbar thumb, or a queue on a train platform.

**Convention, constraint, feedback, model.** A system can register a click almost anywhere; what makes a region feel clickable is mostly learned convention. Constraints — physical, logical, cultural — narrow what can or appears possible. Feedback reports what happened after an action. A coherent conceptual model keeps the system predictable. These are separate tools; one cannot compensate for another's absence.

## How to apply it
1. **List the real actions.** For each main task, note the goal, every supported action, and the system response. Flag anything hidden behind hover, long-press, drag, or gesture.
2. **Trace the discovery chain.** Is the action possible? Is a signifier visible beforehand? Does it follow a convention the audience knows? Is feedback perceivable afterward? Name the weakest link.
3. **Make core actions visible at rest.** Labels, button shapes, borders, icons, and placement must announce interactivity without a pointer. Hover and focus styles enhance; touch has no hover.
4. **Pair words with form.** Give primary, unfamiliar, and destructive controls a verb label beside any icon or shape. Norman notes words are generally understood faster than graphics, and both together are clearer still.
5. **Follow conventions by default; document intentional breaks.** Standard button, link, tab, menu, and field patterns cut learning cost. If you diverge for brand or speed, add compensating signifiers and test outsiders.
6. **Use constraints honestly.** Disable or remove impossible options and say why; keep one selected state per group. Never fake interactivity: what looks clickable must respond, and what responds must look interactive.
7. **Close the loop with feedback.** Show a perceptible result after each action: pressed or selected state, progress, confirmation, inline error, or undo. Signifiers precede; feedback follows.
8. **Watch real users on real tasks.** Norman endorses observing three to five representative people doing real activities (citing Jakob Nielsen). Note hesitation, misclicks, and "what does this do?" moments; repair the cue, not the user.

## Patterns and values

| What you see | Likely diagnosis | Fix |
|---|---|---|
| Icon-only toolbar action is missed | Weak signifier; convention-dependent | Add text, or icon plus label for primary actions |
| Static card looks tappable | Accidental signifier (elevation, accent, chevron) | Make it interactive or strip the cue |
| Hover reveals the only menu trigger | Signifier exists for one input mode only | Persistent trigger; support touch and keyboard focus |
| Disabled submit, no explanation | Constraint without a cause signifier | State the unmet requirement beside the field |
| "Swipe left to delete" | Low-discoverability gesture | Provide a visible delete control; teach the gesture; offer undo |

## Failure modes
- **Buzzword diagnosis.** Prescribing "more affordance" when the defect is a missing signifier, weak convention, or absent feedback.
- **Signifier without function.** A bright raised box that does nothing destroys trust faster than a plain working link.
- **Hover-only design.** Pointer-only cues are never received by touch or keyboard users.
- **Convention blindness.** Treating your team's familiar pattern as universal across cultures, ages, and abilities.
- **Accidental signals and noise.** Spacing, emphasis, colour, and absence communicate too; styling every surface loudly leaves the important cue nowhere to stand out.

## Quick checklist
- [ ] Each main task shows its available actions before interaction starts.
- [ ] Primary, unfamiliar, and destructive actions carry verb labels plus visuals.
- [ ] Each state has one obvious selected or active treatment.
- [ ] Touch and keyboard paths exist wherever a hover cue was used.
- [ ] Disabled or unavailable items explain why.
- [ ] Nothing looks interactive unless it works, and nothing essential works without looking interactive.
- [ ] Feedback follows each action and states what changed.
- [ ] Real users were observed attempting tasks; fixes targeted the failing cue.

## Source and further reading
- Don Norman, "Affordances and Design," jnd.org: https://jnd.org/affordances-and-design/
- Don Norman, "Signifiers, not affordances," jnd.org; author's version of ACM Interactions 15(6), 2008: https://jnd.org/signifiers-not-affordances/
- Don Norman, "Affordance, Conventions and Design (Part 2)," jnd.org; originally Interactions, May 1999: https://jnd.org/affordance-conventions-and-design-part-2/
- Don Norman, preface to The Design of Everyday Things, Revised and Expanded Edition (2013): https://jnd.org/preface-design-of-everyday-things-revised-edition/

Independent synthesis for dsh-paper-design; not affiliated with or endorsed by Don Norman or the publishers. His books were not directly accessed; claims draw on his jnd.org essays and revised-edition preface.
