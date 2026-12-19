---
name: swiss-grids
description: A field-based layout discipline from Josef Müller-Brockmann's Grid Systems in Graphic Design for editorial pages, dashboards and design systems needing repeatable alignment. Use when choosing column counts, deriving gutters from the baseline, placing mixed media or auditing alignment. Not for micro-typography (bringhurst-typography), relationship diagrams (vignelli-wayfinding) or expressive composition that rejects a grid (hara-designing-design).
---

> **Paper reference:** [The Canon at Work — Swiss Grids exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa2/aB44) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# The Grid Is a Tool, Not a Style: Müller-Brockmann's Swiss Grids

Josef Müller-Brockmann's *Grid Systems in Graphic Design* (Verlag Niggli, 1981) turns layout into an ordering problem. This skill converts that manual into concrete decisions for screens: field counts, gutters, shared edges for type and media, and when to stop.

## When to use

- Editorial pages, reports, landing pages, dashboards and design systems that mix many text and media sizes across screens.
- Choosing column counts, gutters, media spans or baseline alignment in Paper guides, layout tokens or CSS/JSX.
- Reviewing layouts that feel arbitrary: misaligned media, inconsistent gaps, starved columns or every slot filled.
- Not for micro-typography (bringhurst-typography), navigation diagrams (vignelli-wayfinding) or expressive compositions where a strict field fights the concept.

## The model

The grid is an instrument for organising content, not a guarantee of quality. The designer studies the material, sketches proportions and tests column counts; the grid then formalises those decisions so pages can be solved quickly and recognisably.

The system is relational. Column width affects type size; type size and column depth determine lines per field; gutters equal whole text lines. Media is restricted to a few formats sized by editorial importance.

Composition and judgment remain essential. Even a simple eight-field grid can look restless when picture sizes lack discipline. On screens the grid is a starting contract, not a substitute for visual decisions.

## How to apply it

1. Classify the content first. A simple headline, body block and image needs few fields; many small images, captions, tables and modules justify more. App shells with independent modules suit 12 columns (screen heuristic).
2. Set the baseline. Fix body size and leading, then choose how many lines a field holds. In product UI use body line-height as the baseline unit.
3. Construct fields and gutters together. Make each vertical gap one baseline line; subtract gaps from available lines and divide by field count; adjust the container until fields hold whole lines.
4. Define a small span palette—one to four fields wide is plenty (heuristic). Size assets by importance, never by arbitrary width.
5. Anchor type and media to field edges: first line flush to field top, last line on field bottom, media on column or field lines.
6. Match type size to column width. Narrow columns need smaller type or more width; if a line holds only a few words, fix the proportion, not tracking.
7. Limit families to one or compatible faces; build hierarchy from size, weight and space before colour or decoration.
8. Encode once: guides or layout components in Paper, tracks and gaps as tokens in CSS. Rebuild the grid at each breakpoint instead of compressing it.

## Patterns and values

| Decision | Grounded precedent | Screen heuristic |
| --- | --- | --- |
| Field count | 8, 20 and 32-field grids; the 32-field grid is four columns of eight | 4–8 fields for simple editorial; 12 columns for app shells; denser only when content demands |
| Gutter | One text line between grid fields | Vertical gap equals one baseline step; horizontal gutters on spacing tokens |
| Worked split | 57-line column, four fields, three one-line gaps: (57 − 3) ÷ 4 = 13.5 lines per field | Choose container heights where this arithmetic lands on whole lines |
| Media formats | Eight formats from eight fields; size pictures by subject importance | Three or four span presets |
| Type fit | Narrow columns need smaller type; oversized type in a narrow column tires the eye | Widen the measure or step type size down at narrow breakpoints |
| Reading distance | 30–35 cm for print | Points and centimetres are print facts, not screen units |

## Failure modes

- Grid as guarantee: neat, generic templates when hierarchy and emphasis go undecided.
- Print literalism: trim sizes, centimetres and baseline grids do not survive reflow on their own.
- Over-gridding: a fine mesh makes every placement a negotiation and pages restless.
- Starving text or filling every field: a large face in a narrow column, or zero quiet space, destroys the clarity sought.
- Overselling: the manual links ordered information to better understanding and retention; treat that as a hypothesis to test.
- Style costume: copying Helvetica, rules and white space while ignoring line length, leading, margins and alignment.

## Quick checklist

- Can I justify the field count from content rather than habit?
- Does every field hold a whole number of baseline lines?
- Do first and last lines sit on field boundaries?
- Do images use only the declared span palette?
- Is every text column wide enough for its type size?
- Is hierarchy carried mainly by size, weight and space?
- Is at least one field intentionally quiet?
- Does each breakpoint rebuild the grid instead of compressing it?

## Source and further reading

- [Internet Archive: Grid Systems in Graphic Design](https://archive.org/details/gridsystemsingra0000muml) — 1996 Niggli printing of the 1981 manual; borrow-only.
- [Wikipedia: Josef Müller-Brockmann](https://en.wikipedia.org/wiki/Josef_M%C3%BCller-Brockmann) — biography and publication data.
- [Wikipedia: Swiss Style (design)](https://en.wikipedia.org/wiki/Swiss_Style_(design)) — movement context: asymmetry, sans-serif type, active white space.

Access note: not consulted as a purchased or borrowed copy; rules were checked against OCR of a scanned copy, so wording and page details may contain OCR noise. The aid-not-guarantee maxim summarizes the argument rather than quoting it verbatim. Independent synthesis; not affiliated with or endorsed by the author's estate or publisher.
