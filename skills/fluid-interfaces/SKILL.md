---
name: fluid-interfaces
description: >-
  Apple's WWDC 2018 Designing Fluid Interfaces session as practical rules for touch response, interruptible motion, spring tuning, momentum projection, and learnable gestures. Use when designing or reviewing taps, drags, flicks, sheets, or transitions, especially if a prototype feels laggy, stiff, or disconnected. Not general usability (apple-hig), creator loops (inventing-on-principle), or implementation hardening (gestures, interrupt-ui).
---

> **Paper reference:** [The Canon at Work — Fluid Interfaces exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa5/aA9V) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Fluid Interfaces: An Extension of the Hand

Apple's WWDC 2018 session treats fluidity as behaviour: software answers touch at once, accepts changed minds, and moves with momentum and mass. This skill turns its principles and numbers into decisions for designing and reviewing touch interaction and motion.

## When to use
- Designing or critiquing taps, drags, flicks, sheets, drawers, carousels, swipe actions, or transitions.
- Writing motion specs or tokens—spring damping and response, gesture thresholds—or deciding whether a transition should bounce.
- Diagnosing a prototype that feels laggy, twitchy, stiff, or detached during gestures.
- Not for usability or content hierarchy (apple-hig), creator feedback loops (inventing-on-principle), or code-level implementation audits (gestures, interrupt-ui).

## The model
People's attention and posture shift constantly, so interfaces should stay responsive to change. The session aligns software with that through instant response, constant redirection, symmetric space, directional hints, amplified light touch, soft boundaries, smooth sampled motion, and behaviour rather than fixed animation. Fluidity feels like an extension of the body, not a frame-rate score.
Motion is a continuous conversation. A timed curve borrows control from the hand, plays, and returns it; if the person redirects halfway, the curve must be cut short or restarted. A spring instead always pulls a current value toward a target and can be retargeted at any instant, so interruption is natural.
Restraint matters. Motion can carry character—squish, elastic stretch—but only where it serves the gesture or teaches. Default to calm, seamless movement; add bounce when the interaction earns it.

## How to apply it
1. **Respond on touch-down.** Highlight immediately, confirm taps on lift, cancel when the finger leaves, re-arm when it returns, and add forgiving hit margins. Audit timers that delay feedback.
2. **Define the gesture contract.** Wait for hysteresis before declaring a swipe—about 10 points on iOS—then lock direction and track finger and content one-to-one from the grab point. Prefer full touch data over end-only recognizers.
3. **Retarget on interruption.** When input reverses or another gesture wins, continue from current position and velocity; never freeze input or restart from zero. Recognize competing gestures together and cancel losers once intent is clear.
4. **Tune springs, not durations.** Set damping (100%: no overshoot; 0%: oscillates indefinitely) and response (speed toward target). Start at 100% damping; allow overshoot only when the driving gesture carries momentum.
5. **Project the throw.** Combine release velocity with a scroll-like deceleration rate to estimate where content would coast, then choose the destination nearest that virtual point—not nearest the release point. Works for position, scale, and rotation.
6. **Explain motion spatially.** Exits should reverse as entrances; grow surfaces toward the gesture's destination. Rubber-band softly at limits and keep tracking through handoffs rather than stopping dead.
7. **Inspect frames at speed.** Fast travel can strobe even at acceptable frame rates. Reduce per-frame jumps; consider motion blur or stretching—the iPhone X app icon stretches as it opens—and review slow-motion replays.
8. **Teach through the interface.** Use clipped content, page indicators, grabbers, raised controls, and gesture-aligned animation. Build a working prototype early and play; static mockups cannot judge a throw or bounce.

## Patterns and values
| Situation | Starting point |
| --- | --- |
| Button press | Highlight on touch-down; confirm on lift; cancel on drag-off; generous hit area |
| Swipe onset (iOS) | About 10 points of hysteresis; then lock axis and track 1:1 |
| Swipe-dismiss carrying momentum | Lower damping for playful squish: Music used 80%, versus 100% for tap-open |
| Flick to a destination | Project with velocity and deceleration rate; snap to nearest endpoint |
| Dragging past an edge | Rubber-band during drag; settle elastically on release |

Damping and response are Apple's designer terms for damping ratio and frequency response. Percentages are examples, not universal constants; port carefully to web and mouse input.

## Failure modes
- **Bounce everywhere.** Overshoot on taps or non-momentum reveals feels gimmicky and slows routine work; add springiness only for momentum or a useful hint.
- **Position-only snapping.** Snapping to the endpoint nearest release ignores fling energy; project first.
- **Restart on interrupt.** A timed transition that jumps to its start when redirected destroys direct control.
- **Gesture-only dependence.** Hidden gestures are not self-evident; add visible cues and conventional controls, and offer non-motion alternatives for reduced-motion users.
- **Frame-rate or platform worship.** Smooth frames and iOS constants (10 points, 80%) are not universal guarantees; web spring libraries differ, so translate intent rather than hard-coding figures.

## Quick checklist
- Does touch-down give visible feedback before release or timeout?
- Can a tap be cancelled by dragging away and re-armed by dragging back?
- Once recognized, does content track the finger one-to-one with grab offset preserved?
- On interruption, does motion continue from current position and velocity without locking or jumping?
- Do gesture-driven springs start at 100% damping, with overshoot only for momentum?
- Do flicks land near their projected coasting point rather than the release point?
- Are exits symmetric, boundaries rubber-banded, and handoffs gap-free?
- Did you test at speed, in slow motion, with interruptions and a reduced-motion alternative?

## Source and further reading
- [Designing Fluid Interfaces, WWDC18 session 803](https://developer.apple.com/videos/play/wwdc2018/803/) — official Apple Developer session page; full transcript read. Primary source.
- [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md) — current guidance consulted briefly for continuity; not part of the talk.

Independent synthesis for dsh-paper-design; not affiliated with or endorsed by Apple. Product names are normalized, and cross-platform recommendations are ours.
