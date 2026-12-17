# 06 · Shader-backed decoration

**Use when** a section needs a live gradient / texture / glow — a hero background, an empty-state
canvas, a card accent. Shaders are built-in components; don't hand-build one with layered blobs.

**Read first:** `paper_get_guide({topic:'components/shaders'})`, then
`paper_get_guide({topic:'components/shaders/<Name>'})` for the exact prop ranges and defaults
(e.g. `components/shaders/MeshGradient`).

## Minimal MeshGradient

```tsx
import MeshGradient from 'paper:shaders/MeshGradient';

<MeshGradient
  style={{ width: 480, height: 320, borderRadius: 16 }}
  colors={['#E5484D', '#FFB224', '#0090FF']}
  speed={0.4}
/>
```

- Shaders have **no size of their own**: set width/height or use `position:'absolute', inset:0` in a
  positioned parent.
- They take **no children**. Put content in an absolute sibling above them.
- Every prop is optional. Colors are CSS colors; number ranges are in the per-shader guide.
- `speed={0}` stops the animation (a still), `frame` sets the time in ms. Change props with
  `paper_update_props` (shaders support it).
- The import inside a component is the same single default import from `paper:shaders/<Name>`.
- `get_node_info` reports the node as `component: "ShaderMeshGradient"` (no `instanceOf.props`);
  `get_jsx` prints an `@paper-design/shaders-react` import. Keep writing
  `import MeshGradient from 'paper:shaders/MeshGradient';` in `write_jsx` — don't paste the JSX
  import back.

## Background behind content

```tsx
<div style={{ position: "relative", width: 1200, height: 520, borderRadius: 24, overflow: "hidden" }}>
  <MeshGradient style={{ position: "absolute", inset: 0 }} colors={['#0B3D91', '#1F6FEB', '#9AC5FF']} speed={0.2} />
  <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 12, padding: 48 }}>
    <span style={{ fontSize: 56, fontWeight: 800, color: "#ffffff" }}>Run 43 — end to end</span>
    <span style={{ fontSize: 16, color: "#DCE9FF" }}>Readable content over the shader</span>
  </div>
</div>
```

- Check text contrast over the busiest part of the shader with a screenshot; add a scrim
  (`background: 'rgba(0,0,0,.35)'`) or choose calmer colors if it fails.
- Don't cover the whole artboard with an absolutely positioned shader — it blocks the cursor per the
  main guide; put it in a bounded container.
- A screenshot is the only reliable check that it rendered; `get_computed_styles` won't tell you the
  shader looks good.

## Steps

1. Read both shader guides; pick a shader and colors from the scene/mood.
2. `paper_write_jsx` the shader instance inside the target container (or its own artboard for a test).
3. Screenshot; adjust colors/speed with `paper_update_props` (complete values).
4. Add the content sibling above; screenshot and check contrast + alignment.
5. `paper_finish_working_on_nodes`.

## Cautions

- Shaders are decoration, not data display. Don't use them behind small text without contrast.
- `paper-gen://` AI images are unrelated (and cost usage; only when explicitly asked).
- A shader node has no children – nest content as a sibling.
