# 05 · Spec / handoff sheet

**Use when** a developer needs a readable spec for a component: its API, tokens, states and usage —
or the user asks "document this component".

**Read first:** `components/creating` (linking section) and `components/using`.

## Source of truth

- API: `paper_get_node_info(instance).instanceOf.props` (type signature) and the JSDoc comments in
  `paper_get_jsx_component` (the prop descriptions + `@option` labels).
- Values: `paper_get_computed_styles` for exact CSS, `paper_get_tokens` for tokens.
- Code: `paper_export_jsx_component` for the codebase-ready module `export_jsx_component` (adds
  `style`); `paper_get_jsx_component` is the editable source (has `$id`s) — don't hand the latter
  to a developer as the deliverable.
- If you verified a matching codebase export, `paper_set_component_link` records
  `exportName`, `filePath`, `repoUrl`, `commit` (or `importSource` + `version`). Only `exportName`
  is required; Paper does **not** check the path. Clear with `link: null`.

## Data contract

```json
{
  "name": "Button",
  "updatedAt": "2026-12-18",
  "props": [{ "name": "size", "type": "'sm' | 'md' | 'lg'", "default": "'md'", "notes": "…" }],
  "tokens": [{ "name": "--color-primary", "value": "#1F6FEB", "role": "primary fill" }],
  "states": ["default", "disabled", "loading"],
  "usage": "Primary action. Use one per view."
}
```

## Skeleton

```tsx
export default function ButtonSpec({
  name = "Button",
  updatedAt = "2026-12-18",
  props = [{ name: "size", type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", notes: "…" }],
  tokens = [{ name: "--color-primary", value: "#1F6FEB", role: "primary fill" }],
}: {
  name?: string;
  updatedAt?: string;
  props?: { name: string; type: string; defaultValue: string; notes: string }[];
  tokens?: { name: string; value: string; role: string }[];
}) {
  return ( /* header + prop table + token swatches (background: "var(--token)") + states + usage */ );
}
```

- For the table use fixed-width columns (`flexShrink: 0`); never CSS grid/tables in JSX.
- A token swatch's `backgroundColor` may be `"var(--color-primary)"` — it follows the file token.
- Keep a short `usage` field; a spec without when-to-use is not a handoff.
- The sheet is a **snapshot**: `updatedAt` is data; do not use `Date.now()` inside the component.

## Steps

1. Read the component source + instance info. Write the spec JSON into a local file.
2. Create `ButtonSpec` (or `SpecSheet`) with `paper_write_jsx_component`.
3. Place it on a new `Spec — Button` artboard with `paper_write_jsx`.
4. Set the data props with `paper_update_props` (complete value); screenshot and fix layout.
5. Optionally set a verified component link and mention the export in your summary.
6. `paper_finish_working_on_nodes`.

## Cautions

- If the spec is stale after a component change, regenerate it — the sheet does not read the
  component at render time (it only reads the data prop you give it).
- Don't call `set_component_link` without verifying the export and a call site; a link is a claim.
