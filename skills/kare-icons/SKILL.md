---
name: kare-icons
description: Applies Susan Kare's Macintosh icon craft — pixel grids, everyday-object metaphors, sketch-first iteration, actual-size proofing, and purposeful warmth — to modern UI icons, empty states, and error or onboarding art. Use when a small symbol must read at a glance or feel more human; not for detailed illustration or usability audits.
---

> **Paper reference:** [The Canon at Work — Kare exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa2/aBN8) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Draw Less, Mean More

Susan Kare made a new computer feel intelligible and welcoming with pictures only 32 by 32 black-or-white pixels. The lesson is not pixel nostalgia: constraint, chosen metaphors, and warmth produce symbols that work harder than ornate ones.

## When to use
- Designing or revising an icon family, toolbar glyphs, favicons, or empty-state and welcome art.
- Reviewing a UI that is correct but cold, generic, or unreadable at small sizes.
- Not for editorial illustration, data visualization, or logo systems. Use `norman-affordances` to diagnose whether controls read as clickable, and `krug-usability` for page-level scanning and copy.

## The model
A tiny icon has room for one idea. Kare found an ordinary object or action that already carried the meaning, then shaped it until it survived the grid. Her Macintosh set turned saving, deleting, and documents into disks, trash cans, and dog-eared pages; the startup smile and error bomb gave the machine a hospitable personality.

She sketched by hand on graph paper, treating each cell as a decision, then worked in Andy Hertzfeld's pixel editor, which showed each glyph enlarged and at actual size at once. Her mosaic, needlepoint, and knitting background let her experience a coarse grid as familiar material rather than a limitation.

Warmth is a design material, not frosting. It helps most when someone is new, uncertain, or has just hit a problem. Kare's interview advice was to aim for good rather than original: usefulness first, personality second.

## How to apply it
1. **State the function plainly.** Write the concept in words ("remove item," "no results yet"), rendering sizes, mood, and colour allowance. If it needs a paragraph, it is not yet an icon.
2. **Generate three or four concrete metaphors** from objects or actions target users know. Favour the most distinct outline; reject abstract marks needing a caption.
3. **Set the grid before drawing.** For tiny monochrome work start at 32 × 32 cells; Kare found 16 × 16 comfortable given a clear concept. For modern vector sets, use one master grid and shared optical rules (team heuristic).
4. **Block the silhouette in cells first**, on squared paper or a low-resolution grid layer. Settle solid areas and gaps before curves or gradients.
5. **Judge at two scales.** Use an enlarged view for control and an actual-size preview for decisions. Delete detail until the outline alone carries the meaning.
6. **Test recognition without a label.** Show the glyph at real size to a few outsiders and ask what it does. If they hesitate or guess wrong, change the metaphor or silhouette rather than adding decoration.
7. **Add tone last.** A friendly face, gentle tilt, or softened shape belongs on welcome screens, empty states, and recoverable errors; keep it consistent across the family.
8. **Review in context.** Render the set inside real toolbars and screens at every shipping size. In Paper or JSX, check stroke weight, corners, optical size, and alignment beside live content.

## Patterns and values
- **Reference point:** Kare's Macintosh icons were 32 × 32 pixels in two tones, 1,024 dots each; Hertzfeld's early-1983 editor displayed pixels at eight times life size beside a life-size preview.
- **Everyday metonymy:** an object stands for an action — trash can for discard, disk for save, page for document, scissors for cut. A floppy disk signals "save" only to those who learned it; check the metaphor belongs to your users.
- **Warmth map (heuristic):** high on welcome, first-run, empty, and recoverable-error surfaces; muted on destructive confirmations, billing, and security, where clarity reassures.

| Symptom | Kare-style move |
|---|---|
| Detailed but unreadable at 16–24 px | Remove interior lines; enlarge the dominant shape; let negative space work. |
| New feature lacks a metaphor | Pick a concrete user action as carrier, or pair a simple symbol with visible text. |
| Family looks assembled from mixed sources | Rebuild on one grid with shared stroke mass, corners, and visual weight. |

## Failure modes
- **Pixel costume.** Copying 1984 bitmap styling without its constraint; retro pixels can blur on dense screens and obscure meaning.
- **Metaphor decay.** Assuming a computing symbol still reads across cultures and generations.
- **Mascot creep.** Putting a face or joke on everything until the UI feels noisy or trivializes serious tasks.
- **Shrink-and-hope.** Drawing rich art large and shrinking it until detail turns to mush.
- **Label replacement.** Leaving a primary or destructive action to an ambiguous glyph alone. The icons came from a collaborative team refining earlier desktop ideas, not one isolated genius.

## Quick checklist
- [ ] Every glyph names its function at actual size without a caption.
- [ ] Several metaphor candidates were compared.
- [ ] One grid and consistent visual weight hold the family together.
- [ ] Detail was removed, not added, for small sizes.
- [ ] Outsiders recognized the metaphor unaided.
- [ ] Primary and destructive actions retain clear text labels.
- [ ] Warmth is present where users feel uncertain and muted on high-stakes screens.
- [ ] Icons were checked inside the real UI (Paper artboard or running app), not only zoomed in.

## Source and further reading
- Andy Hertzfeld, "Steve Icon," Folklore.org, February 1983: https://www.folklore.org/Steve,_Icon.html
- David Kindy, Smithsonian Magazine, October 9, 2019: https://www.smithsonianmag.com/innovation/how-susan-kare-designed-user-friendly-icons-for-first-macintosh-180973286/ (read via Wayback snapshot; live page blocks automated access)
- Andy Butler, Designboom interview, October 21, 2014: https://www.designboom.com/design/interview-with-graphic-designer-susan-kare-10-21-2014/
- MoMA collection record, "Apple Macintosh OS icon sketchbook," 1982: https://www.moma.org/collection/works/188382 (read via Wayback snapshot)

Independent synthesis for dsh-paper-design; not affiliated with or endorsed by Susan Kare or the sources above. Vector-grid and warmth-map practices are modern adaptations.
