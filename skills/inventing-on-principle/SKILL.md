---
name: inventing-on-principle
description: >-
  Bret Victor's Inventing on Principle (CUSEC 2012) as practical rules for tools that reveal every change's consequence. Use for creator tools, editors, live previews, parameter controls, time scrubbers, or an AI agent's act–render–inspect loop. Not general usability or motion guidance: use apple-hig for usability, fluid-interfaces for motion, or gestures/interrupt-ui for implementation.
---

> **Paper reference:** [The Canon at Work — Inventing on Principle exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa5/aADU) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Invent on Principle: Tools That Show the Consequence

Bret Victor's 2012 CUSEC talk asks one blunt question of any creative tool: after a change, how long until the maker sees what happened? This skill turns that into choices for creator tools and for an AI agent's own loop.

## When to use
- Designing or auditing maker tools: editors, design canvases and JSX workflows, animation tools, data or algorithm explainers.
- Tightening a human or agent iteration loop so decisions rest on rendered evidence, not imagined results.
- When users must tune values by feel, follow behaviour over time, or understand a process rather than only its output.
- Not for general usability (apple-hig), motion or gesture design (fluid-interfaces), or gesture implementation (gestures, interrupt-ui).

## The model
Victor's principle is that makers need an immediate connection to what they are making: an edit or decision should show its result at once, nothing deferred or concealed. Speed matters, but the deeper idea is coupling—the thing changed and the thing seen act as one surface.
Contrast a programmer who edits, compiles, runs, and only then learns what happened, or a motion designer nudging keyframes while imagining the in-between. Each performs mental simulation the tool could perform instead.
A principle here is a decision instrument. Vague values like "simple" or "delightful" rarely settle a trade-off; a sharp rule like "an edit's effect appears immediately" answers yes or no for any feature. Larry Tesler's rule against trapping people in modes likewise generated concrete tools.

## How to apply it
1. **Map the feedback path.** For each frequent edit, mark the change and the first visible result; list every step between—save, compile, refresh, export, preview. Delete or automate steps, starting with the most frequent.
2. **Keep controls beside the result.** Re-render automatically after any change. In Paper, write the JSX, then read the screenshot and rendered structure before judging; never grade code you have not rendered.
3. **Wire cause and effect both ways.** Selecting a line, token, or prop should highlight its visual effect; selecting a visual should expose its source. Where mapping is indirect, offer an inspect view of the chain.
4. **Use real examples.** Populate templates, components, and algorithms with representative inputs and expose intermediate values, not just the answer. Bounds moving on a real array teach more than fake numbers in a diagram.
5. **Make time navigable.** Record process inputs; let people pause, scrub back, change a parameter, and replay from the same start. Show where it is heading—trail, path, ghost—so edits visibly bend the future.
6. **Show data and comparisons.** Surface actual readings over time and against a baseline; replace opaque summaries with the underlying values.
7. **Make tuning direct.** Turn important numbers—spacing, radius, duration, gravity, thresholds—into draggable handles beside their result; show side-by-side variants for choices.
8. **Write the test.** State one binary principle for the task, such as "every visual edit appears without pressing Refresh," check each choice against it, and report conflicts.

## Patterns and values
| Weak pattern | Stronger move |
| --- | --- |
| Static mock plus prose spec | Running prototype beside its controls |
| Separate Preview for visual edits | Live update while dragging; explicit Save or Revert |
| Only final algorithm output | Steps with concrete inputs, interpreter values, failing case |
| Pressing Play repeatedly to judge timing | Scrub, replay recorded inputs, trajectory preview |
| Opaque component or summary | Actual signal plotted; before and after together |
| Magic number hidden in source | Scrubbable handle or token control with instant feedback |
| "Make it delightful" | A yes/no principle specific enough to fail |

Our translations of the talk's demos, not product prescriptions.

## Failure modes
- **Illusion of immediacy.** A fast but inaccurate preview misleads; the visible result must match what ships.
- **Simplicity by subtraction.** Hiding source mappings, values, or intermediate states makes a tool look cleaner while leaving makers less informed.
- **Instrumentation sprawl.** Live-tweaking every constant clutters the canvas; pin the few parameters that matter to the current decision.
- **Dogmatic zero latency.** Network calls, safety checks, collaboration, and print legitimately need waits; shorten and disclose them rather than pretending otherwise.
- **Demo copying.** Not every product can ship a live compiler or time-travel debugger; remove the largest feedback gap the platform allows.

## Quick checklist
- Does each common edit show its result without a separate build, preview, or export command?
- Can you trace both ways between source or token and visible effect?
- Are examples concrete, with intermediate state visible?
- Can time-based behaviour be paused, rewound, and replayed with identical inputs after a change?
- Are real data and comparisons visible instead of summaries?
- Can key numbers be adjusted directly where their effect is seen?
- Is there a binary principle for this task, and does each major choice pass it?
- Did your last judgement come from rendered output rather than assumption?

## Source and further reading
- [Inventing on Principle, official talk page](https://worrydream.com/InventingOnPrinciple/) — metadata confirms CUSEC, January 20, 2012. Its embedded video hit a human-verification check when consulted; the talk was not watched.
- [Community transcript by Edward Z. Yang, An Yu, and Tal Benisty](https://github.com/ezyang/cusec2012-victor/blob/master/transcript.md) — header states original content is CC-BY; read in full.
- [Raw transcript text](https://raw.githubusercontent.com/ezyang/cusec2012-victor/master/transcript.md) — plain-text copy used for close reading.

Independent synthesis for dsh-paper-design; not affiliated with or endorsed by Bret Victor. Demo details rest on the community transcript.
