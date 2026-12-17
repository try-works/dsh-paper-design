# 02 · Data-driven screen

**Use when** a screen is a projection of structured state: task boards, run views, queues, checklists,
dashboards. The 42-task WorkflowApp in the Component Lab is the proof (one instance; `view` switches
board → list → run without a component change).

**Read first:** `components/creating` then `components/using`.

## Contract

- Put the whole state in **one data prop** (or a small fixed set of arrays), plus a few **typed
  control props** for navigation.
- Derive everything inside the component with plain JS: counts, lanes, filtering, ordering, the next
  valid command, gate progress, stale links, duplicate ids. **No mirrored copies** — not counts in a
  separate prop, not per-column copies of the same array, not hand-edited text layers.
- The component never mutates. A command layer (your DSH tool or a human via the Props panel)
  validates and writes the next complete state with `paper_update_props`.
- No `onClick`. A tab "click" is `update_props {view:"list"}` from outside.
- Dates and ids are data. `Date.now()` / `Math.random()` are frozen inside components.

```json
{
  "state": {
    "meta": { "rev": 42, "updatedAt": "2026-12-18T06:00:00Z" },
    "tasks": [{ "id": "T-047", "title": "…", "state": "ready", "run": "43-paper-workflow" }],
    "runs": [{ "id": "43-paper-workflow", "state": "in_progress" }],
    "stageDocs": [{ "stage": "S1", "title": "Requirement & acceptance" }],
    "events": []
  },
  "view": "board",
  "query": "",
  "selectedTaskId": "T-047",
  "limit": 24,
  "showDiagnostics": true
}
```

## Skeleton

```tsx
export default function WorkflowApp({
  state = { tasks: [], runs: [], stageDocs: [] },
  view = "board",
  query = "",
  selectedTaskId = "",
  limit = 24,
}: {
  state?: { tasks: { id: string; title: string; state: string; run: string | null }[]; runs: { id: string; state: string }[]; stageDocs: { stage: string; title: string }[] };
  view?: "board" | "list" | "run";
  query?: string;
  selectedTaskId?: string;
  limit?: number;
}) {
  const tasks = state.tasks;
  const q = query.trim().toLowerCase();
  const visible = (q ? tasks.filter(t => (t.id + " " + t.title).toLowerCase().includes(q)) : tasks).slice(0, limit);
  const counts = tasks.reduce((acc, t) => ((acc[t.state] = (acc[t.state] ?? 0) + 1), acc), {} as Record<string, number>);
  const selected = tasks.find(t => t.id === selectedTaskId);
  // nextCommand(task), linked run, gates, duplicate ids — all pure functions of state, in this module
  return ( /* board / list / run branches over the SAME data; no state */ );
}
```

Rules of thumb for the render:

- Use `filter` / `map` / `reduce` / `sort` / `Set` / `JSON` and helper functions declared in the
  module; they are ordinary JS.
- Keep **one** element for a part across all `view` / enum values where possible (change styles and
  content, not a new branch) so overrides survive variant switches.
- Use `key={item.id}` for lists (stable keys keep overrides with the item).
- Empty states are real branches (query matches nothing, no linked run, no tasks).
- Use top-N views / `limit`: 42 tasks is trivial; a 20k-row data prop is accepted; 2,000 rendered
  rows is ≈8,000 nodes and ≈500 ms. Do not render everything.

## Steps

1. `paper_get_basic_info` → artboard id, existing components, tokens.
2. Build the JSON state outside the component from your source of truth. Keep it in a `.json`
   file you can re-read; it is your draft until written.
3. `paper_write_jsx_component` once (a component is one call).
4. `paper_write_jsx` a single `<WorkflowApp />` instance on the artboard (import from
   `paper:components/<id>`), then `paper_update_props` with the `state` value and control props.
5. Walk the control props (`view`, `query`, `selectedTaskId`) with `update_props` and screenshot
   each branch. Use `get_tree_summary` to confirm the derived counts/text changed.
6. When data changed: **read-modify-write the entire state prop** (top-level props replace, no deep
   merge), bump `meta.rev` and `meta.updatedAt` from your process, call `update_props`, then check
   the result's `errors` array and screenshot.

## Anti-patterns

- Copying tasks into per-column props or mirroring a count as a string/number prop. It drifts.
- Editing the rendered count/title text directly — that becomes an override winning over props.
- Putting state in slot placement or in separate display props.
- Expecting an `onClick` to change `view`.
- Leaving 2,000 rendered rows on an artboard instead of a top-N view.
- Re-deriving dates inside the component from `Date.now()`.
