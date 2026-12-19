---
name: teenage-engineering
description: Teenage Engineering's hardware discipline for screens — give controls stable colour-and-shape identities, group them legibly, layer advanced modes under a calm surface, and balance function with playful warmth. Use for device companions, music or creative tools, and compact instrument-like UIs; not dense expert workspaces (bloomberg-density) or general polish (refactoring-ui).
---

> **Paper reference:** [The Canon at Work — Teenage Engineering exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa3/aCKA) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Built Like an Instrument: Teenage Engineering's Tactile Interface Discipline

Teenage Engineering makes audio hardware feel rigorous and mischievous at once: a precision tool you want to play with. This skill turns its control logic—functional colour, grouped gestures, a constrained voice—into screen decisions.

## When to use

- Device companion apps, music or audio tools, creative editors, controllers, or compact tactile utilities.
- When a product feels sterile or over-decorated and needs a clear link among controls, colour, shape, and feedback—or when defining modes, icon vocabulary, control legends, or microcopy voice.
- Not for dense analytics or regulated forms where hidden layers exclude occasional users (bloomberg-density), nor general polish (refactoring-ui).

## The model

**Tool and toy.** Jesper Kouthoofd, founder and head of design, likens a product to a film: it can entertain while doing serious work. Playfulness belongs in the brief, not added later.

**Rules make the family.** Kouthoofd chose RAL, a 40-colour standard, over vaster Pantone because fewer options speed choosing. He ties orange and red to recording and pairs shapes with hues: yellow triangle, blue square, red circle. Lowercase-only writing is another rule. He treats these meanings as universal; that is his conviction, not tested law. The transferable idea is a bounded, repeated code.

**Controls are addressed.** OP-1's four colour-coded encoders match coloured display cues: green on screen points to the green encoder. OP-Z uses green, blue, yellow, red dials. Colour locates the control.

## How to apply it

1. **Write the handle contract.** For each frequent parameter or action, record its control, persistent handle (hue, shade, shape, position), and affected value. Assign hue and shape only to state families; if adopting the TE legend, reserve orange or red for capture or live states. Reuse every handle as a token or component variant, never decoration.
2. **Group by task; expose hierarchy.** Arrange controls in named clusters. When the domain nests, show levels in navigation and labels, as OP-Z frames projects, patterns, tracks, steps.
3. **Layer without hiding.** Keep core actions visible. Put advanced functions behind a held modifier, long-press, or secondary panel only if the active mode, scope, and exit are obvious, and novices get visible menus.
4. **Use tactile metaphors for real state.** Knobs, faders, transport buttons, reels, or scrubbable dials earn their place when drag maps continuously to a value or playback position. Give readouts and keyboard, pointer, and assistive alternatives; avoid tiny targets.
5. **Budget icons like a faceplate.** One clear symbol per concept, reused consistently, with accessible names and visible labels on consequential actions. EP-133's 66-icon display shows a compact vocabulary works; it is not a quota.
6. **Pick one voice mannerism.** Lowercase copy, a named colour, or a signature sound cue can carry warmth. Apply it to prompts and empty states while keeping errors, prices, legal text, and destructive confirmations plainly legible.

## Patterns and values

- **Verified in TE products:** OP-1's four colour-coded encoders map to coloured display cues and its grouped layout supports intuitive workflow; OP-Z has four colour dials, held index-button contexts, and nested projects, patterns, tracks, steps; EP-133 K.O. II's custom display uses 66 unique icons.
- **Heuristic — small handle set:** keep primary continuous controls few enough to memorise, like the four-encoder families above; add another only for a genuinely new function.
- **Heuristic — double-code:** pair every hue with shape, icon, label, or fixed position so greyscale and colour-blind users keep the mapping.
- **Before → after:** four identical blue sliders become four persistent handles echoed on labels and readouts. An always-open advanced panel becomes a labelled temporary layer with a mode badge and clear exit. Gradient pictograms become a small named icon set.

## Failure modes

- **Hardware cosplay and gimmickry.** Fake knobs, textures, or motorised reels without real state mapping are costume; they shrink targets, slow input, and can feel flippant in health, finance, or safety-critical flows.
- **Colour as the only language.** Hue-only coding fails colour-vision deficiency and greyscale; Kouthoofd's pairings are conviction, not established science. Duplicate meaning with shape, label, or position. Lowercase styling can hurt names and acronyms; reserve it for brand moments.
- **Hidden modes.** Hold gestures and modifier layers turn expert toys into memory tests; critical or rare functions belong in visible menus.
- **Borrowed scale.** A 40-colour palette or 66-icon set suits a single-purpose device; multi-domain software needs more state tokens. Minimalism never justifies cramped targets or unreadable type.

## Quick checklist

- [ ] Each main control has a persistent handle echoed on the value it affects.
- [ ] Colour and shape semantics are documented, limited, never decorative.
- [ ] Meaning survives greyscale and colour-vision deficiency via shape, label, or position.
- [ ] Controls are grouped by task and hierarchy is explicit in navigation.
- [ ] Advanced modes announce themselves, have visible exits, and leave a newcomer path.
- [ ] Tactile controls map to real state and offer keyboard, pointer, and assistive alternatives.
- [ ] Icons are distinct, reused, and named for assistive technology.
- [ ] Brand voice is consistent without obscuring errors, prices, or destructive actions.

## Source and further reading

- Cristina Chan, “Stay Curious, Stay Naïve: An Interview with teenage engineering's Jesper Kouthoofd,” SFMOMA, February 2024: https://www.sfmoma.org/read/stay-curious-stay-naive-an-interview-with-teenage-engineering-jesper-kouthoofd/
- Official OP-1 guide, “Layout”: https://teenage.engineering/guides/op-1/original/layout
- Official OP-Z guide, “Interface overview”: https://teenage.engineering/guides/op-z/interface-overview
- Official EP-133 K.O. II guide, “Screen”: https://teenage.engineering/guides/ep-133/screen

The interview and official guide pages were read directly. Interface observations are sourced; software translations, budgets, and caveats are independent synthesis, not endorsed by Teenage Engineering. The sources record intended operation and design philosophy, not measured usability or independent perception research.
