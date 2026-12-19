---
name: apple-hig
description: >-
  The original 1987 Apple Desktop Interface guidelines as a practical usability lens for web, mobile, and design-tool decisions. Use when designing or auditing visible actions, recognition over recall, consistency, user control, forgiveness, truthful previews, or early user testing. Not a current Apple compliance checklist or motion guide: use fluid-interfaces for motion, apple-design for current Apple craft, and inventing-on-principle for creator tooling.
---

> **Paper reference:** [The Canon at Work — Apple HIG exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa4/a62R) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# The Interface as a Promise: Apple's Original HIG

A 1987 Macintosh manual still poses the sharpest usability test: can people see what they can do, predict what will happen, and recover when they guess wrong? This skill turns its principles into design and review decisions for today's interfaces.

## When to use
- Auditing or shaping productivity, settings, and form-heavy UI where predictability matters more than spectacle.
- Writing rules or copy for disabled states, destructive actions, shortcuts, modes, previews, and onboarding.
- Not for motion or gesture feel (fluid-interfaces), current Apple visuals (apple-design), or creator tooling (inventing-on-principle); not evidence of current Apple policy.

## The model
The manual assumes people are task-directed, curious, and learn by trying. They want to finish something, not operate a computer. A trustworthy interface therefore keeps three promises: available moves are visible, results are legible, and mistakes are not catastrophic.
Its ten principles are real-world metaphors, direct manipulation, see-and-point rather than remember-and-type, consistency, WYSIWYG, user control, feedback and dialog, forgiveness, perceived stability, and aesthetic integrity. Treat them as one argument: metaphors give newcomers a foothold, visible choices spare memory, stable placement and honest previews build confidence, and forgiveness makes exploration rational.
It also prefers modelessness: the same gesture should usually mean the same thing, and any valid action should be accepted at any moment. Modes are allowed but borrow control, so they must repay it with visibility and an easy exit.

## How to apply it
1. **Start from the job.** Name what the person is finishing before features; organize the screen around that job's objects and verbs.
2. **Expose every move.** Put actions on screen as labelled controls. Shortcuts and gestures accelerate visible controls; they never replace them.
3. **Audit every state.** Cover default, hover, focus, pressed, selected, loading, empty, error, and disabled. Temporarily unavailable actions usually stay in place, dimmed, so layout and memory remain stable.
4. **Default to convention.** Match platform and product patterns. Invent only when the familiar pattern blocks the task, then apply the new one consistently.
5. **Grade risk.** Routine actions need an undo path. Risky ones need a warning with cancel and confirm. Irreversible ones state permanence before acting.
6. **Remove needless modes.** Ask whether the same click or key means different things in different states. If a mode is justified, indicate it beside the object it affects, make exit obvious, and never block save or quit.
7. **Keep output honest.** Previews, canvas layouts, exports, and final renders must agree; avoid controls whose real effect appears only later.
8. **Test before polishing.** Try a rough prototype or storyboard with a few people who know the task but not the tool. Ask them to think aloud, fix the biggest confusion, repeat.

## Patterns and values
- **Recognition over recall.** Visible menus and pickers outperform memorized commands; shortcuts only accelerate a visible control.
- **Consistency beats cleverness.** A slightly less elegant, widely understood solution often beats an idiosyncratic one; shared patterns let skill transfer across screens and apps.
- **Risk ladder.** Routine: act immediately, offer undo. Risky: warn, allow cancel or explicit confirmation. Irreversible: state permanence, require deliberate confirmation, and keep a way back where possible. This ladder is our synthesis.
- **Alert budget.** Frequent warnings usually signal a fragile or ambiguous flow; redesign the flow before adding another dialog.
- **Acceptable modes.** The manual tolerates long-running app contexts, spring-loaded modes (holding a modifier), alerts, familiar tool palettes, and attribute toggles, provided each has a nearby indicator and easy exit.
- **Messes belong to users.** User choices may clutter a workspace; product chrome should not. Distinct things should look distinct, and visual quality is part of effectiveness.
- **Edition note.** This is the 1987 list. Apple's current Design principles page names Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, and Delight.

## Failure modes
- **Metaphor literalism.** Skeuomorphic textures that do not clarify behaviour. The manual itself admits scroll bars and pull-down menus barely resemble physical objects.
- **Weaponized control.** Letting people do anything with no warnings transfers avoidable harm; real control includes informed consent and repair.
- **Consistency as stagnation.** Repeating a poor pattern everywhere compounds it; keep stable meaning while fixing the pattern deliberately.
- **Hidden exits.** A mode you can leave only by shortcut, right-click, or saving later is a trap.
- **Anachronism.** Importing 1987 control sizes, mouse assumptions, or monochrome rules as modern standards. Borrow reasoning, not pixels.

## Quick checklist
- Can someone discover every core action without prior training?
- Do shortcuts and gestures duplicate visible controls rather than replace them?
- Are focus, selection, loading, error, and disabled states distinct, with unavailable options still understandable?
- Does each label, icon, and gesture mean the same thing across the product?
- Are ordinary mistakes undoable, and are risky versus irreversible actions clearly distinguished?
- Is every mode indicated near its target, easy to leave, and unable to block save or quit?
- Do previews and exports match the final result?
- Did target users attempt the main tasks on a rough prototype, with findings changing the design?

## Source and further reading
- [Human Interface Guidelines: The Apple Desktop Interface (1987), Internet Archive scan and OCR](https://archive.org/details/apple-human-interface-guidelines-the-apple-desktop-interface) — primary source, read in full.
- [Internet Archive lending copy](https://archive.org/details/applehumaninterf00appl) — borrow-only; metadata consulted.
- [Apple's current HIG Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles) — consulted to contrast modern guidance.

Independent synthesis for dsh-paper-design; not affiliated with or endorsed by Apple.
