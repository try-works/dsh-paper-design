---
name: linear-keyboard-ui
description: Keyboard-first interface design in the spirit of Linear for dense desktop tools - a context-ranked command menu, single-key shortcuts with visible discovery, and menus that serve pointer and keys alike. Use when designing or reviewing command palettes, shortcut maps, keyboard navigation, or contextual menus. Not for accessibility audits or visual styling.
---

> **Paper reference:** [The Canon at Work — Linear Keyboard exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa5/aANM) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Keyboard as the Primary Instrument

Linear's keyboard-first stance: in repeat-use software, the shortest path from intention to action should not require leaving the keys. Use this skill to design command surfaces that reward expertise without hiding the way in.

## When to use
- Dense, repeat-use desktop or web tools: issue trackers, editors, admin consoles, CRMs, dashboards.
- Command palettes, shortcut maps, keyboard navigation models, right-click menus, and speed reviews looking for confirmations, pointer trips, or mouse-only actions.
- Not for simple touch-first flows, accessibility compliance, or visual styling; those are adjacent concerns, not substitutes.

## The model
Three layers cooperate:
- **Universal:** one global shortcut opens a searchable menu covering every action. Linear's command menu is a core component that runs any command in a few keystrokes, with hundreds of actions.
- **Direct:** frequent verbs get their own keys or chords — `C` creates an issue, `Cmd/Ctrl+K` opens the menu — turning routine work into muscle memory.
- **Visible:** controls and help expose what exists and its key. Linear's right-click menus perform an action or reveal its shortcut; its shortcut help is searchable.

Context decides order. Linear groups commands by purpose and floats groups tied to the current view or focus — cycle commands first while viewing cycles — with icons aiding recall. The menu also opens beside the control that invoked it, like a dropdown that keeps search and keyboard control.

Small delays matter. Linear's contextual-menu post describes losing a second or two tracing the pointer around submenus; its fix was a triangular “safe area” so diagonal movement from parent to child does not close the panel.

## How to apply it
1. **Inventory by frequency and context.** List daily verbs — create, assign, change status, navigate, search, settings — and mark each global or selection-only.
2. **Design the command menu first.** Give it a global trigger (`Cmd/Ctrl+K` in Linear) and index every command, not just pages. Pre-typing order: context groups first, other groups next, then search matches.
3. **Assign keys by tier.** Single keys for the few most frequent verbs, modifier chords for secondary ones, palette-only for the long tail. Leave OS, browser, and text-editing keys alone.
4. **Specify all menu states.** Empty query (suggestions or recents), typed query (grouped, highlighted matches), no results (related commands), disabled commands (say why), nested pages (breadcrumb back). Enter runs; Esc dismisses.
5. **Put shortcuts where eyes are.** Key badges on command rows, shortcuts mirrored in right-click menus and tooltips, and a searchable `?` sheet. Every shortcut needs a pointer or touch equivalent.
6. **Protect the diagonal.** With submenus, keep the panel open while the pointer travels from parent row toward child item; implement the corridor or safe triangle as hit-testing, not a visual gap.
7. **Guard modes, then review.** Suspend single-letter shortcuts in text fields, IME composition, and modals; support remapping. Shadow a repetitive task, count keystrokes and pointer trips, then cut confirmations and delays from daily loops.

## Patterns and values
Bindings reported in Linear's posts; examples, not a guaranteed current map.

| Keys | Action |
| --- | --- |
| `Cmd/Ctrl+K` | Open the command menu |
| `C` | Create an issue |
| `?` | Open shortcut help |
| `Cmd/Ctrl+Shift+M` | Move an issue between teams |
| `Cmd/Ctrl+,` | Open preferences |
| `Shift+Cmd/Ctrl+H` | Go to home view |

- **Key hierarchy (heuristic):** single keys for the top verbs, chords for the next tier, palette-only for the rest; keep the direct layer memorable.
- **Latency (heuristic):** palette open and first results should feel immediate; never block input with a decorative animation after a key command.
- **Discovery ladder:** mouse menus teach shortcuts in context, `?` is the searchable reference, and the palette recalls forgotten bindings.
- **Safe triangle:** test the diagonal arc from parent row to child item, not just straight-down movement.

## Failure modes
- **Shortcut theatre.** Many undocumented single keys that only experts know; without badges, searchable help, and mouse paths, recall collapses.
- **Palette as page search.** Finds documents only, forcing users back to the mouse to act.
- **Context tunnel vision.** Ranking hides valid actions; always keep complete search.
- **Input hijacking.** Single-letter keys firing during typing or IME composition, corrupting input.
- **Fragile geometry or bolted-on keys.** Diagonal travel closes a submenu, or shortcuts sit atop a mouse-only action model.

## Quick checklist
- Does a familiar shortcut open a global menu from anywhere, with focus in its input?
- Are all important actions indexed, grouped by purpose, ranked by context, and searchable?
- Do rows show bindings, and does every shortcut have a pointer or touch path?
- Are top verbs on single keys or easy chords that never collide with typing?
- Can users reach shortcut help from `?` and learn shortcuts in mouse menus?
- Do submenus survive diagonal travel from parent row to child item?
- Are single-letter shortcuts inactive during text entry, IME composition, and modal states?
- Did you time a frequent loop and remove needless delays, confirmations, or pointer trips?

## Source and further reading
- [Invisible details](https://linear.app/now/invisible-details) — contextual menus, keyboard shortcuts, and submenu safe areas.
- [New command menu](https://linear.app/changelog/2019-12-18-new-command-menu) — grouping, contextual prioritisation, and icons.
- [Contextual command menu](https://linear.app/changelog/2019-10-07-contextual-command-menu) — anchoring to the trigger while keeping search and keyboard control.
- [Keyboard shortcuts help](https://linear.app/changelog/2021-03-25-keyboard-shortcuts-help) — searchable help opened with `?`.

Independent synthesis for dsh-paper-design. Linear's posts are self-published; current bindings may differ.
