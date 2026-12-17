---
name: paper-image-generation
description: Use when a Paper task involves paper-gen:// generation — AI raster images, image edits with reference_nodes, GIF models, or Quiver 2.5 editable SVG. Covers the model catalogue, costs, URL contract, polling lifecycle, reading results, validation, and gotchas.
---

# Paper image generation (paper-gen://)

**Read the live guide first:** `paper_get_guide({ topic: "image-generation" })`. This skill is the
condensed, test-backed reference; the guide remains authoritative for the latest model list.

## Permission and cost — IMPORTANT

- Use `paper-gen://` **only when the user explicitly asked** for generated imagery (or an SVG).
  Never generate spontaneously to fill a design — use plain shapes, or an image-filled prop.
- Generation spends the user's **usage**. Per-call costs are in the model table below.
- A call that authors **more than 10 images**, or costs more than remaining usage, is declined **as a
  whole**: nothing generates, every image shows an error visual, the result explains why.
- There is no usage-balance read in the 49 Paper MCP tools; rely on the cost table and don't batch.

## URL contract

`paper-gen://{model_id}?prompt=...&aspect_ratio=...&reference_nodes=...`

- `model_id` (host) — required, one of the models below.
- `prompt` — required; URL-encoded (spaces as %20).
- `aspect_ratio` — optional, default 1:1. Must be one the model supports (unsupported → falls back with a
  warning). **SVG models do not support it** (dropped with a warning) — size the node with style.
  Ignored with a warning when reference_nodes resolve images.
- `reference_nodes` — optional comma-separated node ids. Any text found in them is prepended to the
  prompt; images are used as references by **image-to-image** models. Missing ids warn and are skipped.
  A text-to-image model ignores references with a warning and still generates.

## Where a paper-gen URL works

- `<img src="paper-gen://…" />` in `paper_write_jsx` — the required form for Quiver SVG models.
- `backgroundImage: 'url("paper-gen://…")'` in `paper_write_jsx`, `paper_update_styles`, or
  `paper_create_artboard` styles (artboard background). **Not for SVG models.**
- **NOT in component code**, and not in props/slots passed to instances — it renders as a missing image.
  Generate in the design, or use an image prop the user can fill.

## Model catalogue (Paper Desktop 0.5.20)

### Text-to-image

| Cost | Models |
|---:|---|
| 1 | `google-nano-banana-3` · `flux-2-pro` · `grok-imagine-quality` · `recraft-v4-1` · `seedream-4-5` · `openai-gpt-image-2-6` |
| 2 | `openai-gpt-image-2-6-big` · `ideogram-4-6` |
| 3 | `quiver-arrow` (editable SVG) |
| 4 | `openai-gpt-image-2-6-gif` (short looping GIF) · `nano-banana-pro` (2K) · `quiver-arrow-telos` (editable SVG, detailed) |

### Image-to-image (needs at least one usable reference image)

| Cost | Models |
|---:|---|
| 1 | `google-nano-banana-3` · `flux-2-pro-edit` |
| 2 | `openai-gpt-image-edit-2-6` · `grok-imagine-quality-edit` |
| 3 | `openai-gpt-image-edit-2-6-big` · `quiver-arrow-edit` (SVG) |
| 4 | `nano-banana-pro-edit` · `quiver-arrow-edit-telos` (SVG) |

**Picking:** `google-nano-banana-3` is the default for general imagery. For text in the image prefer
`openai-gpt-image-2-6`, `recraft-v4-1` or `seedream-4-5`. For icons/vector illustrations use
`quiver-arrow` / `quiver-arrow-telos` — they output **editable SVG nodes** (see the quiver recipe:
`paper-component-patterns` → `references/07-quiver-svg-generation.md`). `big`/`telos` take longer
for more detail. Get exact aspect-ratio lists from the live guide (all SVG models support none).

Image-to-image ids **fail without usable reference images**; text-to-image ids ignore references with
a warning and still generate. Switch id to include a reference.

## Lifecycle — it is asynchronous

1. `write_jsx` returns **immediately** with a note:
   “1 image(s) are generating. Poll get_node_info to know when they complete.”
   For a raster it creates a `Rectangle`; for Quiver an `SVGPlaceholder` (becomes `SVG`).
2. Poll `paper_get_node_info` on the node: `imageGeneration: { status: "processing", output: "raster" | "svg" }`
   → then `status: "ready"` (or `"error"`).
   Times observed: nano-banana-3 ≈12 s, flux-2-pro-edit ≈12 s, quiver-arrow ≈30 s, quiver-arrow-edit ≈32 s.
3. **`get_screenshot` / `export` do NOT wait** — early screenshots show the placeholder.
   Poll first; screenshot after ready.
4. Reading when ready:
   - `output: "raster"` → `get_fill_image` returns the original (test: 1344×756 JPEG from a 16:9
     request; its text lists originalUrl, mimeType, width, height). `get_jsx` shows the node as an
     `<img>` with a `backgroundImage: url(…file-assets/…png)`, computed aspect ratio and width.
   - `output: "svg"` → `get_jsx` returns the editable SVG subtree; `get_children` gives child ids
     (get_jsx does not print id attributes on path children). Recolor a path with
     `update_styles({nodeIds:[pathId], styles:{fill:"#..."}})`. No MCP tool edits path geometry.
5. After adding generated nodes **set the artboard `height: "fit-content"`** — a second generated
   node below a fixed-height artboard is clipped in screenshots (verified).

## Variants / iterating

Create a **new** generation node and pass the original as `reference_nodes`; do not reuse the
original node. Use an image-to-image model: e.g.
`<img src="paper-gen://flux-2-pro-edit?prompt=…&reference_nodes=a51" style={{width:480}} />` (verified:
changed the lighting of the generated desk photo) or `quiver-arrow-edit` for the SVG path
(verified: accepted the generated SVG as reference and recolored the pear).

## Validation and errors

Validation issues **do NOT fail the tool call** — the node is still created (missing-image visual)
and the result carries a note. Read notes like a result, not just `isError`.

- Unknown model: write_jsx succeeds; result note:
  `Unknown image model "not-a-model". Available text-to-image models: … Available image-to-image models: …`;
  the node has `imageGeneration: {status:"error", output:"raster"}` and a malformed image URL.
  Fix the URL and rewrite (write_jsx replace, or update_styles for background-image fills), or
  `delete_nodes` the bad node.
- An unsupported `aspect_ratio` falls back to default (warning); SVG models drop it with a warning.
- Overspending or >10 images → whole call declined (error visual, no partial success).
- `get_node_info.imageGeneration` persists after ready; poll it before screenshotting.

## Checklist

- [ ] user explicitly asked for generated imagery/SVG
- [ ] read `image-generation` guide for the exact model/ratios/cost
- [ ] correct model for text-to-image vs image-to-image; prompt URL-encoded
- [ ] Quiver SVG: <img> only, no aspect_ratio (style width), poll until imageGeneration.status === ready
- [ ] regenerate via a NEW node + reference_nodes (never reuse the original)
- [ ] screenshot only after ready; set artboard height fit-content after adding nodes
- [ ] read result notes (validation issues do not set isError)

## Adjacent generation-like features

- **Shaders** are built-in procedural components, not AI generation: `get_guide({topic:"components/shaders"})`;
  recipe `paper-component-patterns/references/06-shader-decoration.md`.
- **Quiver 2.5 editable SVG** is covered above and in
  `paper-component-patterns/references/07-quiver-svg-generation.md`.
- **Generating new design tokens** is a main-guide template convention (Tailwind v4 namespaces),
  not an AI generator — see the "Generating new design tokens" section via `paper_get_guide`.
