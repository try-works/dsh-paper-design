---
name: wada-color
description: >-
  Sanzo Wada's historical color combinations as a palette-discovery method: pick a named two-to-four-color set, assign roles and proportions, and validate it for digital UI. Use for distinctive palettes or brand color direction. Not for contextual testing (albers-color) or hierarchy (visual-literacy).
---

> **Paper reference:** [The Canon at Work — Wada exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa2/aBI3) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Borrow a Palette, Not a Formula: Wada's Color Combinations for UI

A Wada set is a casting list, not a finished system: a few named colors with built-in family resemblance and no instructions. This skill casts them into screen roles.

## When to use

- Early palette discovery, moodboards, or brand directions needing warmth, character, or editorial distinction.
- Escaping a generic accent-on-white default; exploring several directions quickly.
- Checking whether a palette has a dark anchor and family resemblance.
- Not for contextual pairing tests (albers-color), hierarchy (visual-literacy), or accessibility sign-off.

## The model

**Curated sets, not single hues.** Sanzo Wada (1883–1967), painter, costume designer, and design professor, produced Japan's first comprehensive standard color chart in 1951 (Wikipedia). His six-volume *Haishoku Sōkan* (1933–34) recorded more than a thousand combinations meant to capture the subtle shades of traditional Japanese color sensibility. Seigensha's 2011 *A Dictionary of Color Combinations* presents 348 of them; a second volume followed in 2020. The 348 belongs to the modern selection, not the full original corpus.

**What the digital translation offers.** A community project (dblodorn/sanzo-wada) digitizes the dictionary. Its data file names 157 colors across 348 numbered combinations, mostly pairs through four-color sets; Black is reused most (23 sets), then Raw Sienna and Pale Lemon Yellow (19 each). Names are evocative (Hermosa Pink, Ivory Buff), but membership is uneven: some colors appear once, one appears nowhere, and several names are misspelled. These counts come from an unofficial dataset, not verified print facts.

**What the set leaves to you.** A combination supplies hues and a name, not semantics, area ratios, or contrast guarantees. Treat it as raw material: cast the members, set proportions, then test.

## How to apply it

1. **Name the character.** Describe the direction in temperature and energy — quiet editorial, warm botanical, festive. Choose two or three candidate sets with different temperaments. For dense UI, favor sets with a deep member and a quiet tone; save pastels for surfaces or campaigns.
2. **Cast each member.** Assign explicit jobs — ground, ink, primary accent, supporting tone — before touching hex values. A two-color set rarely fills all four; add a deep neutral ink or tinted ground. Never cast pale yellow as body text.
3. **Set area proportions.** A 60/30/10 split — dominant ground, secondary structure and surfaces, small accent — is a working heuristic. Wada lists members, not ratios.
4. **Normalize the hex values.** Treat digitized values as leads; preview on the target display with real type. If a pair fails contrast, keep the relationship as highlight, border, illustration, or surface, and derive a deeper ink in the same hue family.
5. **Validate against floors.** WCAG AA asks 4.5:1 for normal body text and 3:1 for large text and UI components; these are engineering standards, not Wada's criteria. Test every text pair and interactive state.
6. **Compare on real screens.** Mock each candidate with real content at real sizes, not chip strips. Pick the one that supports hierarchy and mood, not the prettiest chips.
7. **Hand off as roles.** Name tokens semantically (`surface`, `ink`, `accent`, `accent-quiet`), record the source combination ID and member names, and derive tints and shades from the core. Then run albers-color checks.

## Patterns and values

Dataset profile from the community `colors.json` (unofficial; not checked against print):

- **Named colors:** 157.
- **Numbered combinations:** 348, averaging about 2.9 colors each.
- **Set sizes:** 124 pairs, 112 triples, 99 four-color sets, 3 five-color sets, 10 single-color entries (possible data artifacts).
- **Heaviest reuse:** Black in 23 sets; Raw Sienna and Pale Lemon Yellow in 19 each.

Casting heuristics:

- **Role cues (verify by contrast):** darkest member → ink or strong accent; saturated mid-tone → primary accent or illustration; pale member → surface or highlight; muted low-chroma member → support.
- **Worked example:** combination 3 pairs Raw Sienna (#b85e00) with Pale Lemon Yellow (#fff59e). Cast Raw Sienna as accent or illustration and Pale Lemon Yellow as highlight or badge surface; add deep warm neutral ink and a warm off-white ground. Never set body text in the pale yellow on white.

## Failure modes

- **Dataset worship.** The repository is unofficial: converted hex/RGB, spelling errors, odd singletons, an unused color. Do not treat it as print scholarship.
- **Hex copying without roles.** Historical combos were not built for screens; using every member at equal weight, mixing sets, or adding arbitrary accents yields noise and dissolves family resemblance.
- **Timeless-Japan myth.** Avoid flattening “Japanese color” into a timeless essence: these are one designer's era-bound systematization, later editorially selected.
- **Palette as style.** Color is not a whole design; typography, spacing, imagery, and proportions still decide whether it lives.

## Quick checklist

- [ ] Two or three candidate sets compared on real content.
- [ ] Every selected member has an explicit role.
- [ ] Body ink is deep; pale members never carry body text.
- [ ] Area follows a deliberate dominant/secondary/accent split.
- [ ] Every text and UI pairing meets 4.5:1 or 3:1 as applicable.
- [ ] Core stays within the chosen set plus derived tints and neutrals.
- [ ] Tokens named by role; source combination recorded.

## Source and further reading

- Wikipedia, “Sanzo Wada” (tertiary; historical facts): https://en.wikipedia.org/wiki/Sanzo_Wada
- Community digital translation, dblodorn/sanzo-wada: https://github.com/dblodorn/sanzo-wada
- Dataset counted for the statistics above: https://raw.githubusercontent.com/dblodorn/sanzo-wada/master/apps/sanzo-wada-alpha/assets/colors.json
- https://sanzo-wada.dmbk.io/ — unavailable during research (Vercel checkpoint); not used for content.

The original 1933–34 volumes and the Seigensha edition were not examined; historical claims rest on Wikipedia, and dataset statistics are my own counts from the unofficial GitHub repository. Independent synthesis for dsh-paper-design; not affiliated with or endorsed by the Wada estate, Seigensha, or the dataset maintainer.
