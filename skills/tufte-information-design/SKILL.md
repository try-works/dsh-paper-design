---
name: tufte-information-design
description: >-
  An information-design discipline from Edward Tufte’s books: raise the data-ink ratio, remove chartjunk, protect graphical integrity, and use small multiples and sparklines to make evidence legible. Use when designing or reviewing charts, dashboards, tables, reports, or KPI cards where accuracy and comparison matter. Not for expressive brand visuals or art direction; pair with sbb-design-system for accessible component standards and hara-designing-design for emotional warmth.
---

> **Paper reference:** [The Canon at Work — Tufte exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa4/a4X6) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Evidence Before Decoration: Information Design After Edward Tufte

Edward Tufte’s books ask one blunt question of any chart, table, or dashboard: does this help someone see and reason about evidence? This skill turns their principles into concrete choices for analytical UI.

## When to use

- Designing or auditing charts, tables, dashboards, reports, KPI cards, sparklines, or small multiples.
- Choosing a chart type, stripping decoration, or checking whether an encoding exaggerates or hides change.
- Reviewing slide-like reporting or deciding how much evidence one view should carry.
- Not for brand illustration or general styling (`hara-designing-design`), nor as a replacement for accessibility or component standards (`sbb-design-system`). Adapt its print-era examples to mobile with judgment.

## The model

Information design is an instrument of thought: a graphic should help someone answer a question. Marks carrying no data and not aiding reading compete with those that do. Tufte calls this surplus chartjunk and proposes the data-ink ratio: the share of ink actually displaying data should be high. Clarity and credibility matter more than austerity for its own sake.
Integrity comes first. Encode quantities so visual effect matches real effect; Tufte’s lie factor compares the two through percentage change, with 1 meaning a faithful match. Density is a virtue while readable; small multiples hold axes and scales constant, and sparklines put a trend beside its number.
Later work widens evidence to words, images, diagrams, and data in one display. Templates forcing complex evidence into bullet hierarchies can weaken analysis; keep evidence persistent and annotated, not behind slide-like reveals.

## How to apply it

1. **State the question.** Write the decision or comparison the view supports before choosing chart or table form; skip gallery templates.
2. **Audit ink.** Gridlines, borders, fills, shadows, icons, gradients, and labels must encode data or clarify reading; remove or mute the rest. Keep scales, units, baselines, and uncertainty cues—they are data-bearing. Prefer direct labels and quiet guides to heavy grids.
3. **Check the encoding.** Start bars at zero, keep scales consistent, and encode quantities by position or length rather than area, angle, volume, or perspective. Ban 3D and decorative distortion; compare graphical with data effect and redraw if they diverge.
4. **Design for comparison.** Use small multiples with identical axes and scales; put sparklines beside exact figures in tables or KPI rows. Separate layers by spacing and weight before colour, skip ornamental gauges, and check greyscale.
5. **Present as evidence.** For complex material, prefer one persistent annotated chart with sources over a slide sequence; integrate text and graphics around data.
6. **Review for access.** Remove one more non-data element, then confirm type, axes, and targets work across viewports, dark mode, and zoom. Density never licenses tiny labels or low contrast.

## Patterns and values

Reference values:

- **Data-ink ratio** = ink displaying data ÷ total ink. Higher is generally better: cut any mark that can vanish without losing data or guidance.
- **Lie factor** = effect shown in graphic ÷ effect in data, using percentage changes. 1 is faithful; above 1 exaggerates change, below 1 hides it.
- **Chartjunk** — term coined in 1983 for useless or information-obscuring elements: heavy grids, needless text, frames, icons, ornamented axes, 3D, and out-of-scale depictions.
- **Sparklines** — term introduced in 2006 for small, high-resolution, word-sized graphics embedded in text or numbers; place beside the value they explain.
- **Small multiples** — similar charts sharing one scale and axes so differences stand out.

Illustrative pattern: replace a KPI card’s gradient donut, drop shadow, six gridlines, and decorative icon with a large value, a word-sized trend line, a short delta label, and a quiet baseline.

## Failure modes

- **Minimalism as caricature.** Data-ink is not anti-beauty; Tufte’s own books are richly designed. Applying the ratio to brand imagery is a category error; decoration can aid engagement.
- **Over-erasure.** Scales, units, baselines, uncertainty, labels, and sources are data-bearing. Axis-free sparklines show shape, not precise values; lookup needs labels or a table.
- **Formula abuse.** Lie factor is a sanity check, not a score to game; a guest post on Tufte’s site disputes its percentage-change calculation, and critics note minimalism is not neutral.
- **Density without legibility.** High density never licenses microscopic type, low contrast, or cramped targets on mobile or dark mode; translate print-era guidance for screens.

## Quick checklist

- [ ] View answers a named question; form follows data.
- [ ] Every mark earns its place; non-data ink muted or gone.
- [ ] Honest scales and encodings; bars start at zero; no 3D or area distortion; lie factor sanity-checked.
- [ ] Comparisons share axes and scales; small multiples align.
- [ ] Sparklines sit beside exact values, not as sole precise readout.
- [ ] Sources, units, period, and uncertainty visible.
- [ ] Complex claims use annotated evidence, not bullet slideware.
- [ ] Greyscale passes; density stays legible on small screens and in dark mode.

## Source and further reading

- Official page, *The Visual Display of Quantitative Information* (1983; 2nd ed. 2001): https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/
- Official page, *Beautiful Evidence* (2006): https://www.edwardtufte.com/book/beautiful-evidence/
- Official page, *The Cognitive Style of PowerPoint* (paid ebook; full text not read): https://www.edwardtufte.com/book/the-cognitive-style-of-powerpoint-pitching-out-corrupts-within-ebook/
- Wikipedia, “Misleading graph” (secondary; formulas): https://en.wikipedia.org/wiki/Misleading_graph

The full books were not directly accessible; publisher pages supplied bibliographic details and topics, and the paid PowerPoint ebook was not read. Definitions and formulas were cross-checked against Wikipedia and publisher descriptions. Independent synthesis, not affiliated with Edward Tufte or Graphics Press.
