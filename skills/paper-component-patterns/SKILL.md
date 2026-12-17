---
name: paper-component-patterns
description: Recipe index for building the proven Paper component patterns — reusable primitives, data-driven screens, variant galleries, design-system audits, spec sheets, and shader-backed decoration.
---

# Paper component patterns

Seven patterns that work with Paper 0.5.19–0.5.20. They are **recipes**, not new tools: every step
uses the existing `paper_*` tools and the official component guides.

## Pick a recipe

| The ask is… | Read |
|---|---|
| build a Button / Badge / Card / Field used on several screens, or mirror a codebase component | [01-reusable-primitives.md](./references/01-reusable-primitives.md) |
| an app-like board / list / run view driven by task/run data | [02-data-driven-screen.md](./references/02-data-driven-screen.md) |
| show every state or variant of a component for review | [03-variant-gallery.md](./references/03-variant-gallery.md) |
| audit tokens, component usage, docs or consistency in a file | [04-design-system-audit.md](./references/04-design-system-audit.md) |
| make a handoff spec sheet / props table for a developer | [05-spec-sheet.md](./references/05-spec-sheet.md) |
| add a gradient / texture / animated background | [06-shader-decoration.md](./references/06-shader-decoration.md) |
| generate an editable SVG illustration/icon (Quiver 2.5, user asked) | [07-quiver-svg-generation.md](./references/07-quiver-svg-generation.md) |

Open the named file before starting. The files sit beside this skill (the skill result's
`resourceBase` is a directory you can read from).

## Rules that apply to every recipe

- Read the relevant official guide with `paper_get_guide` before mutating: `components/creating`
  before component code, `components/using` before instances, `components/breaking-changes` before
  renaming props.
- A component is a **pure, deterministic function of props**: no state, hooks, events, DOM, fetch,
  timers, or package imports. Everything that changes is a prop; the command layer writes props with
  `paper_update_props`.
- Build with existing components in a file that has them. Compose through `children` / named slots;
  use typed props for settings. Don't hand-edit rendered layers — that is an override.
- Change one instance → `paper_update_props`. Change all → `paper_write_jsx_component` with the
  same `componentId`, keeping every `$id`. Fill slots with `paper_write_jsx` + `slot`.
- IDs are global-ish strings but **component ids are file-scoped**: `paper:components/<id>` only
  resolves in that file. Component definitions can’t be deleted with these tools.
- Verify with a screenshot and read the response: errors can be in-band (`errors: [...]` with
  `isError` false). Call `paper_finish_working_on_nodes` when done.