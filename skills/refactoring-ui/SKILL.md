---
name: refactoring-ui
description: When a web or mobile screen feels noisy, flat, or unfinished, apply Adam Wathan and Steve Schoger's Refactoring UI as a concrete craft pass that ranks hierarchy with colour and weight, constrains palettes, and removes needless borders, labels, and competing actions. Not for expert density (bloomberg-density), tactile hardware character (teenage-engineering), or charts (tufte-information-design).
---

> **Paper reference:** [The Canon at Work — Refactoring UI exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa5/aAJT) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Tactics Over Talent: Refactoring UI in Practice

Amateur-looking interfaces are rarely short on imagination; they are stacks of unresolved defaults where everything is bold, bordered, and equally loud. This skill turns Refactoring UI into an inspect-then-fix pass for hierarchy, colour, depth, and finish.

## When to use

- A working web, mobile, or marketing screen feels busy, flat, or hard to scan and needs targeted fixes, not a new concept.
- You are polishing before handoff or reviewing a screenshot without a designer on call.
- You want a small type and colour vocabulary before components multiply.
- Not for expert consoles (bloomberg-density), tactile hardware identity (teenage-engineering), or charts (tufte-information-design); not an accessibility audit.

## The model

**Diagnosis over mystique.** Visual skill is recognizing patterns and applying repeatable corrections. When a screen looks wrong, name the defect—too many loud elements, arbitrary shades—then match the tactic.

**Hierarchy is relative emphasis.** If lead value, primary action, and fine print carry equal weight, nothing guides the eye. Colour, weight, space, and contrast can rank emphasis; enlarging everything is the bluntest lever.

**Constraints produce consistency.** Choose a small vocabulary of tones, weights, palette steps, and spacing before styling screens. Begin with one real feature, settle structure in greyscale, then add detail and personality.

## How to apply it

1. **Frame the moment.** Name one task, its primary action, and the key datum; rank emphasis against them.
2. **Squint in greyscale.** If lead, support, and metadata read as one texture, fix size, weight, spacing, and value contrast before hue.
3. **Budget hierarchy.** Use two or three text colours and two weights per view: normal 400–500, emphasis 600–700, never under 400. De-emphasize secondary content instead of enlarging the lead.
4. **Handle coloured surfaces.** Grey captions often clash on colour; lower white opacity or choose a tint nearer the surface hue, then verify legibility.
5. **Define tokens first.** Fix neutral and colour shade ladders before pixel-pushing. Missing a step means adjusting the scale, not adding a one-off.
6. **Remove structural noise.** Before another divider, try space, a contrasting surface, or a subtle downward-offset shadow. Spend accent edges sparingly.
7. **Rewrite data labels.** Delete labels that format or context explains; fold the rest into phrases. Keep necessary labels quieter than values unless users scan labels on a spec page.
8. **Rank actions and respect icons.** One solid high-contrast primary per view, quieter secondaries, link-like tertiaries; red only for a primary destructive step. Render small icons near their 16–24px design size in a coloured container, never enlarged three or four times.
9. **Re-render and re-squint.** Inspect the screenshot, not the code; map choices to tokens so the vocabulary survives implementation.

## Patterns and values

- **Hierarchy defaults:** dark-but-not-black primary text, mid grey secondary, lighter grey ancillary; two or three tones total. Normal weights 400–500, emphasis 600–700.
- **Palette counts:** 8–10 greys and typically 5–10 shades per primary colour; complex UIs may reach ten colours. Nine shades work well: 900 darkest, 500 base, 100 lightest; choose 700 and 300, then fill 800, 600, 400, 200. Tune by eye; avoid casual additions.
- **Shadows:** a vertical offset reads as overhead light better than huge blur or spread.
- **Before → after:** border-heavy card grid → spacing plus a value shift, with shadow only if elevation is needed. Grey caption on a blue hero → tuned blue-grey or translucent white. “Label: value” rows → phrases like “18 seats left.” Three filled buttons → one solid primary, one outline, one text-like action. A 20px icon shown at 80px → native-size icon inside a coloured badge.

Numeric values above come from the official previews or article; applying them everywhere is heuristic.

## Failure modes

- **Contrast theatre.** Faint grey captions buy hierarchy by destroying legibility; check every tint against its actual surface.
- **Density literalism.** Fewer borders and labels suits airy web UI but can wreck dense tables, regulated forms, or unfamiliar icon-only navigation where structure carries meaning.
- **Formula sameness.** Applied mechanically, the recipe yields a generic framework-era look; personality, type choice, spacing rhythm, and exceptions are part of the method.
- **Elevation dogma.** Downward shadows are convention, not law; flat systems may reject them. These tactics cover visual craft, not flow, motion, or formal WCAG compliance.

## Quick checklist

- [ ] A greyscale squint reveals the lead element within a second.
- [ ] At most three text colours and two weights; none below 400.
- [ ] Secondary text on colour is tinted or translucent and still readable.
- [ ] Palette shades are predefined tokens, not one-off variants.
- [ ] Every border earns its place against spacing, surface, or offset shadow.
- [ ] Self-evident labels are gone; remaining labels stay subordinate unless they are the lookup target.
- [ ] One primary action leads; red marks only a destructive primary step.
- [ ] Icons sit near native size in suitable containers; the screen shows deliberate personality.

## Source and further reading

- Official site and full chapter list: https://refactoringui.com/
- Official free preview, “Building Your Color Palette”: https://refactoringui.com/previews/building-your-color-palette/
- Official free preview, “Labels are a last resort”: https://refactoringui.com/previews/labels-are-a-last-resort/
- Adam Wathan and Steve Schoger, “7 Practical Tips for Cheating at Design” (February 20, 2018): https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886

The paid book was not accessible; this synthesis rests on the official site, two free previews, and the authors' article (read via r.jina.ai because Medium returned HTTP 403). Translations and failure modes beyond those sources are independent judgment, not endorsed by the authors.
