# 07 · Quiver 2.5 editable SVG generation

**Use when** the user explicitly asks for a generated icon, vector illustration or SVG — Paper Desktop
0.5.20 added QuiverAI Arrow 2.5 models that output **editable SVG nodes**.

**Read first:** `paper_get_guide({topic:'image-generation'})` and the `paper-image-generation` skill (full model catalogue, costs, lifecycle). Generation spends the user's usage:
**only use `paper-gen://` when the user asked for generated imagery** (3 usage for quiver-arrow /
quiver-arrow-edit, 4 for the `-telos` variants). A call that authors more than 10 images, or costs
more than remaining usage, is declined as a whole.

## Models

| model_id | what |
|---|---|
| `quiver-arrow` | text-to-image · balanced SVG quality/speed · 3 usage |
| `quiver-arrow-telos` | text-to-image · detailed SVG, slower · 4 usage |
| `quiver-arrow-edit` | image-to-image · needs usable `reference_nodes` images · 3 usage |
| `quiver-arrow-edit-telos` | image-to-image · detailed · 4 usage |

## Generate

```tsx
<img
  src="paper-gen://quiver-arrow?prompt=optical%20pear%2C%20stained-glass%20color%20cells"
  style={{ width: 360 }}
  layer-name="Quiver pear"
/>
```

- **Only via `<img>` in `paper_write_jsx`** for SVG models — never `backgroundImage`.
- Omit `aspect_ratio` for SVG models (it is dropped with a warning); size with `style={{ width }} `
  — the SVG's own viewBox/aspect stays.
- `prompt` is URL-encoded. Optional `reference_nodes=<comma separated node ids>`; text in those nodes
  is prepended to the prompt.
- Do not call this in component code: `paper-gen://` renders missing inside components.

## The node is async

1. `write_jsx` returns immediately with `createdNodes: [{ id, name, component: 'SVGPlaceholder' }]`
   and the note *“1 image(s) are generating. Poll get_node_info to know when they complete.”*
2. Poll `paper_get_node_info` on the node: `imageGeneration: { status: 'processing', output: 'svg' }`
   until it becomes `{ status: 'ready', output: 'svg' }` and `component: 'SVG'`. In testing this
   took about **30 s** (quiver-arrow) and **32 s** (quiver-arrow-edit). Don't busy screenshot:
   `get_screenshot` / `export` do not wait and may show a placeholder.
3. When ready: `get_jsx` gives the SVG subtree (a 512×512 viewBox in our test: 45 paths, 2 rects,
   3 gradients; ~11 KB). `get_children` gives the child node ids. **`get_jsx` may not print id
   attributes on path children** — use `get_children` to target them.
4. Editing: `get_computed_styles` shows `fill`/`stroke`; `update_styles({nodeIds:[pathId],styles:{fill:'#FF00FF'}})`
   recolors that path (verified; screenshot pixels changed). Move/duplicate/delete nodes also work.
   There is **no MCP tool for path geometry** (`d` / pen points) — the pen tool is Paper UI only.
5. After adding generated nodes, set the artboard to `height: 'fit-content'` — otherwise a second
   generated node below the fold is clipped in screenshots (seen in testing).

## Iterate with reference_nodes

Create a **new** `<img>` node using an edit model and the original node id:

```tsx
<img
  src="paper-gen://quiver-arrow-edit?prompt=blue%20and%20teal%20palette&reference_nodes=a2A"
  style={{ width: 360 }}
  layer-name="Quiver pear edit"
/>
```

- `quiver-arrow-edit` accepted the generated SVG node as a usable reference and produced a new
  editable SVG in the new palette (verified). Do **not** reuse the original node; make a new one.
- Image-to-image ids fail without usable reference images. Text-to-image ids ignore references with a
  warning and still generate. `reference_nodes` that don't exist produce a warning and are skipped.

## Checklist

- [ ] user explicitly asked for generated SVG/illustration
- [ ] read `image-generation` guide
- [ ] `<img>` only, no aspect_ratio, width via style
- [ ] polled get_node_info until `imageGeneration.status === 'ready'`, output `svg`
- [ ] artboard height fit-content after adding nodes
- [ ] screenshot AFTER ready; recolor via update_styles if needed (no pen/geometry edit via MCP)
- [ ] iteration used a NEW node + reference_nodes (not the original)