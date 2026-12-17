# 03 · Variant gallery (state matrix)

**Use when** a component has several variants or states and you want to review all of them without
waiting on the user to set props one by one.

**Read first:** `components/using`; the primitive recipe (01) if the component does not exist yet.

**Shortcut (DSH bridge):** `paper_variant_gallery` is a local helper tool registered by dsh-paper-design (not one of Paper's 49 MCP tools). Call it with `{componentId, fileId}`: it reads `get_jsx_component`, extracts enum and boolean props, and — unless `dryRun:true` — creates a labelled artboard with one instance per case (`Default (no props)` plus one knob at a time), then calls `finish_working_on_nodes`. Use `maxCases` to cap auto cases (default 16), or `cases: [{label, props}]` for explicit JSON prop values. It returns `artboardId` and case node ids; screenshot them. It does not fill slots (use write_jsx), and cannot infer colors, plain strings, or slots.

## How to build it

- Create a scratch artboard, e.g. `Gallery — Button (QA)`, typically 1000–1200 wide.
- Put a small caption over each example (`Text` nodes) and place one **instance** per variant with
  `paper_write_jsx`. Write a group at a time; screenshot as you go.
- Walk enum options × size × important booleans and these content cases:
  - shortest and longest label
  - empty content / no icon
  - loading / disabled / selected / danger
  - nested slot content supplied vs default
- For repeated same-shaped rows, a data array + component (`variants.map`) is fine. For arbitrary
  component prop combinations, write explicit instances:

```tsx
import Button from 'paper:components/Ca12';

<div style={{ display: "flex", flexDirection: "column", gap: 16, padding: 24, width: 420 }}>
  <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em" }}>SIZE · SM</span>
  <Button size="sm" tone="primary">Save changes</Button>
  <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em" }}>SIZE · LG · DANGER</span>
  <Button size="lg" tone="danger" icon={<svg width={16} height={16} viewBox="0 0 16 16"><circle cx={8} cy={8} r={7} fill="currentColor" /></svg>}>Delete workspace</Button>
</div>
```

- Use `update_props` to try a value on an existing instance before adding another row. If a value is
  missing (e.g. a new enum option), extend the component via `paper_write_jsx_component` (keep `$id`s
  and defaults) — a gallery only shows the API the component has.
- Take one `paper_get_screenshot` of the artboard (scale 1 is fine; 2 for fine text) and check each
  cell against the review checklist (spacing, contrast, alignment, line wrapping).
- Record what is deliberately absent in your summary; delete the scratch artboard when accepted
  (or clearly mark it QA scratch). Do not leave it as a shipped screen.

## Checklist

- [ ] every enum value and every boolean branch is on the board
- [ ] longest label / empty content / missing icon shown
- [ ] nested slot content tested (supplied vs default)
- [ ] `get_node_info` or screenshot confirms state differences, not just labels
- [ ] no overrides were created while setting variants (use `update_props`, not direct edits)
- [ ] finish_working_on_nodes called

## Notes & limits

- There is no hover/click; "hover" and "pressed" states are explicit style/state props.
- The cards are **instances of the same component** — if you find yourself drawing freehand copies,
  you are not testing the component any more.
- The gallery itself can be a component when it is reused; for a one-off QA board, plain instances
  are simpler.