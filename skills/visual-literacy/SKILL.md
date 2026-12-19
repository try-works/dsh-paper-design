---
name: visual-literacy
description: >-
  Donis A. Dondis's visual-literacy pass for screens: inventory visual elements, choose the right message mode, and let contrast and composition carry meaning. Use for flat, noisy, or ambiguous layouts, icon selection, and hierarchy reviews. Not for color interaction (albers-color), palette sourcing (wada-color), or grid and type structure (swiss-grids).
---

> **Paper reference:** [The Canon at Work — Visual Literacy exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa2/aBA2) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Make the Picture Argue Clearly: A Visual-Literacy Pass

A screen is read as an image before its words. This skill applies Dondis's primer to decide what the image should say, which means say it, and what to remove.

## When to use

- Shaping a new screen's visual argument from a written message.
- Reviewing work that feels flat, cluttered, or hard to scan.
- Choosing icon modes or explaining hierarchy choices.
- Not for color relationships (albers-color), palette sourcing (wada-color), or grid and type structure (swiss-grids); this pass governs message clarity.

## The model

**Literacy, not talent.** Dondis treats visual literacy like reading: a learnable system of components and rules for combining them, meant for ordinary viewers rather than only trained designers.

**Elements are stock; composition is grammar.** A 1978 ERIC paper quoting p. 39 lists dot, line, shape, direction, tone, texture, dimension, scale, and movement — nine elements, with color not named separately. Arranging them through techniques is what makes them mean something.

**Three kinds of claim.** The same paper cites p. 13 for three message kinds: symbols, representations, and abstracts. A camera glyph, a camera photograph, and a schematic camera ask different decoding.

**Contrast produces meaning.** A 1986 ERIC paper quotes Dondis asking how hot could be known without cold, and grounding vision in the presence or absence of light (pp. 85–86). Practical translation: get value right before hue.

## How to apply it

1. **Write the message brief.** Complete: "After seeing this, [audience] understands [one idea] and does [one action]." Cut design jargon.
2. **Pick a dominant mode.** Representation for real things, abstraction for relationships and processes, symbols for compact actions or status. Keep one mode per view or icon family.
3. **Inventory the elements.** Name what each point, line, shape, direction, tone, texture, depth, size step, and motion is doing. Anything with no job is a deletion candidate.
4. **Set tone before color.** Assign ground, body, and emphasis values, then check grayscale. Heuristic: at least three clearly different tonal levels.
5. **Commit to one main contrast** — light/dark, large/small, dense/open — and let the others support quietly.
6. **Compose the syntax.** Group with alignment and spacing, repeat shapes for shared roles, and steer reading order with direction. Hold icons and trailing actions on fixed lanes in repeated rows.
7. **Audit meaning.** Label unfamiliar symbols. Do not mix photographic, flat-abstract, and arbitrary glyphs in one action set unless the difference carries meaning.
8. **Prune and verify at a distance.** Remove ornament that does not change the reading; inspect a thumbnail and grayscale capture at real size. In Paper screenshot the artboard; in code screenshot the rendered component.

## Patterns and values

Element audit, with a typical UI lever:

- **Point** — where should attention land first? Status dots, bullets, focal markers.
- **Line** — what is joined or separated? Dividers, rules, connectors, underlines.
- **Shape and direction** — what does the silhouette promise, and where does the eye go? One radius family; reading order, arrows, leading lines.
- **Tone** — does it read in grayscale? Distinct ground, body, and emphasis levels.
- **Scale and dimension** — what leads by size? A short type scale, icon sizes, card hierarchy; depth only when meaningful.

Working heuristics — defaults, not figures from Dondis:

- **Tonal budget:** three levels minimum; most area stays at ground or body level.
- **Scale jump:** make the lead display element roughly twice body size or more; if closer, use weight and space instead.
- **Mode picks:** photo for "this is the thing," diagram for "how it works," glyph for "do this now." Label learned symbols.
- **Before → after, pricing card:** three shadows, four badges, and an icon per feature compete; after, one oversized price anchors the card, a tonal shift separates plan from features, a single accent badge marks the recommended plan, and icons remain only where they speed recognition.

## Failure modes

- **Checklist literalism.** Naming the elements does not make a layout good; quality lives in their relationships and the finished composition.
- **Color-only contrast.** Hue-only emphasis vanishes in grayscale, for color-blind readers, and in poor light.
- **Universal-symbol assumption.** Icon meanings are learned and culturally variable; test comprehension instead of trusting familiarity.
- **Intelligibility overreach.** Deliberately expressive work may want ambiguity; do not flatten it for public intelligibility.
- **Borrowed authority.** Do not invent a complete "Dondis technique list" or attribute every principle to her; verified material covers elements, message modes, contrast, and chapter structure through secondary quotations.

## Quick checklist

- [ ] One-sentence message and audience written down.
- [ ] One focal point and dominant contrast obvious in a thumbnail.
- [ ] Grayscale shows at least three tonal levels with clean figure–ground.
- [ ] Tone, scale, and direction chosen deliberately.
- [ ] Icons share one visual mode; unfamiliar symbols carry labels.
- [ ] Color enhances hierarchy; it is not the only carrier.
- [ ] Every remaining ornament earns its place.
- [ ] Direction and motion lead to the next action; reduced-motion respected.

## Source and further reading

- ERIC abstract ED082518, *A Primer of Visual Literacy* (1973): https://eric.ed.gov/?id=ED082518
- “Visual Communication: Its Process and Effects” (ERIC ED163551, 1978): https://files.eric.ed.gov/fulltext/ED163551.pdf
- “A Content-Driven Approach to Visual Literacy: Gestalt Rediscovered” (ERIC ED270776, 1986): https://files.eric.ed.gov/fulltext/ED270776.pdf
- Internet Archive record (borrow-only; metadata used, full text not accessed): https://archive.org/details/primerofvisualli0000dond

The book was not read in full. Details come from the ERIC abstract and two open ERIC papers quoting Dondis with page numbers. Independent synthesis for dsh-paper-design; not affiliated with the Dondis estate, MIT Press, or ERIC.
