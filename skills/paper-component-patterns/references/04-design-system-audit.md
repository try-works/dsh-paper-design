# 04 · Design-system audit / inventory

**Use when** the user asks what is inconsistent, missing, under-documented or unused in a Paper file
— tokens, components, variants, misaligned rows — and wants a board they can read.

**Read first:** `components/using`; use the main guide's review / tokens sections.

## Gather evidence with the read tools (don't invent findings)

| Question | Tool |
|---|---|
| tokens, artboards, components | `paper_get_basic_info` → `paper_get_tokens` |
| which nodes use a token or style | `paper_find_nodes` (`filters` with styleName/styleValue, or textValue) |
| instances of a component / renderedBy | `paper_find_nodes({componentId})` → `instanceCount`, `renderedBy` |
| which layers have overrides | `paper_get_tree_summary` → `[override]` |
| structure / text / sizes | `paper_get_tree_summary`, `paper_get_node_info`, `paper_get_computed_styles` |
| a component's API | `paper_get_jsx_component`, `paper_get_node_info(instance).instanceOf.props` |

Cast a wide net first: `find_nodes` with no pageId searches the whole file. Counts should come from
the JSON returned by the tools, not from a screenshot.

## Data contract

```json
{
  "title": "Design system audit",
  "findings": [
    { "id": "F-01", "area": "Color", "kind": "unused token", "target": "--accent-500", "detail": "0 nodes use it; 14 existing usages are literals.", "severity": "medium" },
    { "id": "F-02", "area": "Components", "kind": "duplicate", "target": "Button", "detail": "Two similar definitions…", "severity": "high" }
  ]
}
```

- `severity`: enum `"high" | "medium" | "low"`; `area`: an enum (Color / Type / Components / Layout / Docs).
- Keep evidence in the finding's detail (counts, node ids are fine in data, not in user-facing prose).
- The board computes counts/grouping/coverage from the findings array — do not hard-code the totals.

## Skeleton

```tsx
export default function AuditBoard({
  title = "Design system audit",
  findings = [{ id: "F-01", area: "Color", kind: "unused token", detail: "…", severity: "low" }],
}: { title?: string; findings?: { id: string; area: string; kind: string; detail: string; severity: "high" | "medium" | "low" }[] }) {
  const bySeverity = findings.reduce((a, f) => ((a[f.severity] = (a[f.severity] ?? 0) + 1), a), {} as Record<string, number>);
  const rows = findings.slice().sort((a, b) => a.severity.localeCompare(b.severity));
  return ( /* header with counts, then one row per finding with a fixed-width severity cell */ );
}
```

## Steps

1. `paper_get_basic_info` → pages/artboards/tokens/components.
2. Read facts (`get_tokens`, `find_nodes`, `get_tree_summary`, `get_node_info`) and assemble the
   findings JSON in a local file. Each finding must cite a tool-observed fact.
3. Write one `AuditBoard` component (or place a simple text/row board if you don't need derived
   views) with the findings as a **data prop**.
4. Place one instance on a fresh artboard, then `paper_update_props` the findings array. Check
   `errors` in the response and screenshot.
5. When the file changes later, regenerate the findings and pass the complete new array; bump a
   `rev` / `updatedAt` field if you include one.
6. `paper_finish_working_on_nodes`.

## Cautions

- Do not claim a token is unused without a `find_nodes`/style search across pages (omit pageId).
- Counts in the board must be derived; a hard-coded count is a future lie.
- Do not "fix" findings in the same pass unless asked; an audit board is evidence, not a rewrite.
- Don't create throwaway components you don't need: definitions cannot be deleted with these tools.