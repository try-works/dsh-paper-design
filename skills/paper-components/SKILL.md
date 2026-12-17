---
name: paper-components
description: Use with paper-design when a Paper file has components or you are building reusable UI — authoring component code, props, slots, overrides, breaking changes, links, limits and data-driven patterns.
---

# Paper Components

Paper components are reusable definitions with instances. Always load the official guide for the operation you're about to do; this skill condenses the model, the tool contract and verified limits.

**Ready-made recipes:** load the `paper-component-patterns` skill for the six pattern walkthroughs (primitives, data-driven screen, variant gallery, design-system audit, spec sheet, shader decoration).

For enum/boolean variants, the local helper `paper_variant_gallery({componentId, fileId})` reads the component source and builds the labelled gallery artboard for you (dryRun first; explicit cases for custom JSON props; slots are still filled with `paper_write_jsx`).

## Load the official guide first

| Topic | Read before |
|-------|-------------|
| `components/using` | placing, changing or removing instances, or editing a design that has components |
| `components/creating` | writing or changing component code with `paper_write_jsx_component` (prop types, controls, slots, limits) |
| `components/extracting` | turning layers built by hand into components |
| `components/breaking-changes` | renaming or removing a prop, replacing/merging/splitting a component |
| `components/shaders` | built-in shaders (`paper:shaders/<Name>`); per-shader props at `components/shaders/<Name>` |

Call `paper_get_guide({ topic })`. Do not guess at details the guide covers.

## Mental model

- A **definition** is component code stored in the file (`paper_get_basic_info.components` lists `{id,name}` including definitions with no instances). An **instance** is a node whose `instanceOf` points at the definition.
- A definition runs as a **pure, deterministic function of its props** (compiled sandbox). Same props → same layers. No `useState` / `useEffect` / `useRef` / hooks / event handlers / DOM / fetch / timers / packages. Only single default imports from `'paper:'`.
- **Everything that changes is a prop.** For an app-like view, store ONE state document as a data prop, then derive every count, column, next command and warning inside the component. A command layer (your DSH tool) writes the next props with `paper_update_props`.
- Component ids and `paper:components/<id>` imports are **file-scoped**. A definition cannot be imported into another file ("... is not a component").
- Design tokens resolve through CSS variables (`var(--token)`) inside component styles too (verified: token edits flow to the component). `paper_get_computed_styles` returns the unresolved `var(--...)` text, not the hex — verify the color with a screenshot.
- Do not hand-edit rendered layers instead of props: that creates **overrides** that win over props/code (`Overrides` below).

## Inspect before changing

1. `paper_get_basic_info` → `components: [{ id, name }]`, pages, artboards, tokens.
2. `paper_get_jsx_component({ componentId, fileId })` → source with `$id`s, defaults, prop docs.
3. `paper_get_node_info({ nodeIds, fileId })` → on an instance: `instanceOf.props` is its type signature (e.g. `{ title?: string; tone?: 'warm' | 'cool'; children?: JSX.Element }`); a definition node reports `codeComponent`.
4. `paper_get_tree_summary` → instances are tagged `[instance of Ca1]`, overridden layers `[override]`.
5. `paper_find_nodes({ componentId, fileId })` → every use across pages; `instanceCount`, `total`; a result with `renderedBy` is rendered by another component's code (change that parent's code).
6. `paper_get_jsx({ nodeId, expandInstances? })` → instance props + slots as JSX; overrides are listed in a comment.
7. `paper_export_jsx_component({ componentId, fileId })` → clean code for the user's codebase (no node ids; adds a `style` prop spread to the root). Not for editing in Paper.

## Authoring: paper_write_jsx_component

Module: exactly one exported function component (named or default), plus optional helper components declared in the module (they render inline, not as instances).

```tsx
export default function Badge({
  label = 'Ready',
  tone = 'blue',
  icon,
}: {
  label?: string;
  tone?: 'blue' | 'amber' | 'green' | 'violet';
  icon?: JSX.Element;
}) { ... }
```

- Return **one root element on every path**. Wrap lists and slot results in an element.
- **Declare every prop optional** — `label: string` is a compile error: `Invalid JSX: ... "label" must be optional, e.g. label?: string`.
- Inline prop types only. Type aliases/interfaces are not allowed except `JSX.Element`, `Paper.Component`, `Array<T>` and style types; `style?: React.CSSProperties` and `className?: string` are hidden from the Props panel.
- Give main content meaningful defaults so the component is recognizable inserted with no props (the preview thumbnail uses defaults too).
- **Slots**: `children?: JSX.Element` (default JSX) and named slots like `icon?: JSX.Element`; `JSX.Element[]` for many. Slots are edited on the canvas, not through `paper_update_props`.
- **Prop kinds from the type**:
  - text `string` · number `number` · boolean `boolean` · enum union of literals (short list = toggles, longer = dropdown)
  - color: `string` with JSDoc `@control color` (token picker; code receives `var(--token)` — use it as-is); color lists `string[]`
  - image: `string` with `@control image` (URL)
  - component: `Paper.Component` (default must be a single default import from `'paper:'`); pass `{"$component":"<componentId>"}` in `paper_update_props`. Verified: the swap changes the rendered child and `get_jsx` prints `Badge={AltBadge}` + import; `resetProps` restores the default. An unknown id is accepted silently → a plain `Instance` placeholder frame (no `instanceOf`) — validate ids from `paper_get_basic_info.components` first.
  - data: other JSON types (arrays, objects) — no control in the Props panel
- JSDoc right before the prop's type (not its default): `@control color|image`, `@label`, `@option value Label` (repeat), `@placeholder`, `@min` `@max` `@step` (bare numbers), `@unit px|em|...`. Its text is the prop description.
- **Inline styles only** (style objects; numbers are px). No class names/stylesheets (except `<style>` inside an SVG).
- Imports: only single default imports — `import X from 'paper:components/<componentId>'`, shaders `'paper:shaders/<Name>'`. No named imports, re-exports, dynamic import, packages.
- **`$id` is assigned by Paper.** Never write it. On edits preserve every `$id` and the element it is on. List items share one `$id`; give stable `key` (e.g. `key={item.id}`) so overrides travel with the item.
- Use `layer-name="..."` to name parts designers look for (sentence case). `key` for lists. Recursion is allowed with a stop prop.
- Deterministic: `Date.now()` and `Math.random()` are frozen (same value every render/collaborator). Pass timestamps/ids in as props.
- Images in component code must be `https:` or `data:` URLs. `paper-asset://` and `paper-gen://` render as missing images in components (and in props/slots passed to instances).

### Update component code

1. `paper_get_jsx_component` → edit the source → `paper_write_jsx_component({ componentId, jsx, fileId })`. Same componentId keeps its id and instances.
2. Keep each element's `$id`: removing it drops the overrides under it (the response lists dropped ids).
3. Response `{updatedComponents:[...]}` + counts: direct placements, parent instances that may use it, affected artboards. Check with `paper_find_nodes(componentId)` and screenshots.
4. Read `components/breaking-changes` before any rename/removal/type change.

### Breaking prop change (three steps)

1. Add the new prop/component beside the old; new prop defaults to the old value.
2. Move uses: `paper_update_props` on placed instances; edit the code of parent components that pass the old prop.
3. Remove the old prop once nothing passes/imports it. Search first: `paper_find_nodes({componentId})`.
- Changing a type leaves old values falling back to the default.
- `paper_write_jsx` in replace mode on an instance creates a NEW id and loses its overrides.

## Instances: place, change, fill slots

### Place

```tsx
import Badge from 'paper:components/Ca9';

<Badge label="Ready" icon={<svg ... />}>...</Badge>
```

- `paper_write_jsx({ jsx, targetNodeId: <parent/artboard>, mode: 'insert-children', fileId })`; result `createdNodes` lists the new ids (including nested layers).
- Omit a prop → its default. Children between tags fill `children`; named slots are JSX props (`icon={...}`).
- To fill/replace a slot after placement: `paper_write_jsx({ targetNodeId: instanceId, slot: 'children' | '<name>', mode: 'replace' | 'insert-children', jsx, fileId })`. The instance id is kept; returns `createdNodes`.

### paper_update_props

```json
{"updates":[{"nodeIds":["a8"],"props":{"view":"list","query":""},"resetProps":["limit"]}],"fileId":"..."}
```

- Success: `{"updates":[{"nodeId":"a8"}]}`.
- **Validation errors return isError false** with `{"updates":[],"errors":[{"nodeId":"a8","error":"<WorkflowApp>'s \"view\" must be one of 'board', 'list', 'run'"}]}`. The previous value stays; fix and retry. (The bridge adds a warning block when it sees an `errors` array.)
- **Top-level replace, no deep merge.** `{meta:{label:'x'}}` drops the other `meta` keys. Read-modify-write the complete object/array. Other top-level props are untouched.
- Slot props are not settable here: `<SlotLab>'s "children" is a slot. Write into it with paper_write_jsx, ...`
- Component-valued prop: `{"$component":"<componentId>"}`. Colors: `#fff` or `var(--token)` (no `currentColor` / CSS-wide keywords). Image: URL. Invalid component ids are NOT validated (success, placeholder); check the id in `paper_get_basic_info.components`.
- `resetProps: ["name"]` returns the prop to the component default.
- Also targets component definition nodes and shaders (props documented in `components/shaders/<Name>`).
- Prop types are enforced: an invalid enum leaves the old value and appears in `errors`.

### Slots — details

- A slot is **layers**, not a JSON value. `paper_write_jsx` with `slot` replaces or appends layers; the returned `createdNodes` ids can then be edited with `paper_set_text_content` / `paper_update_styles`.
- Slot content survives `paper_update_props`, `resetProps` and component source updates.
- `paper_get_jsx(instance)` prints actual slot content as JSX children/prop values (round-trips through `paper_write_jsx`).
- **Slots pass through nested components**: a parent component can accept a slot prop and pass it to a child (`<Child icon={icon}>{children}</Child>`). Verified with SlotHost → SlotLab.
- Slots cannot be unions/tuples/nested lists. Only colors and slots can be list types.

## Overrides

- Editing a layer the component renders — `paper_update_styles`, `paper_set_text_content`, `delete_nodes` — stores an **override** on that one instance. It wins over the props and the component code there.
- Marks: tree summary `[override]`; `paper_get_jsx` comment (`/* Overrides on what it renders ... * /`); `paper_update_styles` result `override:"stored"`; `paper_update_props` lists `overriddenLayerIds`.
- Remove: `paper_reset_overrides({ nodeIds: [instanceOrLayer], fileId })` → `override:"cleared"` if there was one. Resetting an instance clears everything inside; resetting a layer resets its subtree and keeps the instance's other overrides. Reset keeps the instance's props, slot layers, position and name.
- Overrides survive component source updates that keep the `$id`. Verified.
- Use overrides only for a deliberate one-off; otherwise change the prop or the component. Writing JSX from `paper_get_jsx` back does NOT keep overrides.

## Links and code export

- `paper_export_jsx` / `paper_export_jsx_component` produce clean code for the user's codebase (no node ids; includes used components as functions). `paper_export_jsx_component` adds a `style` prop spread to the root.
- `paper_set_component_link({ componentId, link, fileId })`: verified reusable export — `exportName` (or `"default"`), `filePath` + `repoUrl` (and `commit`) for repo code, or `importSource` + `version` for a package. `link: null` clears. Paper can't inspect your checkout: verify the export and a call site first, and cite it in your summary.
- Sync only when the user asks. Paper → codebase: edit the real implementation in repo conventions. Report any drift.
- Round-trip verified: `set_component_link` stored `{exportName, filePath, repoUrl, commit}`; `paper_get_jsx_component` then began with the link JSON block; `link: null` cleared it. Only `exportName` is required, and Paper does not check that the path exists.
- `paper_find_nodes(componentId)` shows `renderedBy` when another component's code renders the instance → change that parent component's code.

## Limits — verified facts and official constraints

- No hooks/state/events/DOM/fetch/timers/process/`URL`/`structuredClone` etc. A probe writing `typeof window` fails at compile time with `Invalid JSX: ... "window" isn't available in components`. It is a static whitelist, not a runtime guard.
- Standard data JS works: `Math`, `JSON`, `Date` (fixed), `Intl`, `Set`, `Map`, spread/map/filter/sort/reduce, regex literals, `encodeURIComponent`, etc.
- `Date.now()`, `new Date()` and `Math.random()` are deterministic: identical on every render and for every collaborator. Do not use them for freshness — pass the timestamp/id in a prop.
- Styles inline only. **Numeric `lineHeight` is a CSS multiplier** — `fontSize: 46, lineHeight: 50` became `5000%` and blew up the layout. Use `lineHeight: "50px"`.
- **Artboards clip.** Set `height: "fit-content"` via `paper_update_styles` (or enlarge) when the rendered tree is taller than the artboard.
- Images in component code: only `https:` / `data:`.
- Props must be optional. Slots can't be union/tuple/nested list. No cross-file component ids.
- Component tool surface is **state-dependent**: with Paper at the Dashboard (no file open), tools/list has 41 tools and omits the component set (paper_write_jsx, paper_write_jsx_component, paper_get_jsx_component, paper_export_jsx, paper_export_jsx_component, paper_update_props, paper_reset_overrides, paper_set_component_link). With a file open it has 49. Open the file in Paper, then `/paper-reconnect` (or wait for the bridge's tool refresh).
- Scale measured: 42-task arrays (~6.6 KB) comfortable; a 20,000-row data prop (~1.8 MB JSON) accepted; collapsed rendering keeps nodes small; 2,000 rendered rows ≈ 8,111 nodes ≈ 494 ms. Use top-N in views. No hard limit reached experimentally.
- Data props have no Props-panel control; change them with `paper_update_props` (whole value).
- A component definition is updated in place only by `paper_write_jsx_component` with `componentId`; it reaches every instance.
- **Component definitions cannot be deleted with these tools:** `delete_nodes` / `get_node_info` with a component id say `... is the ID of the X component, not of a node.` and `Components can't be deleted with these tools yet.` Deleting the last instance leaves the definition in `get_basic_info.components`. Mention unused components in your summary.
- `paper_find_nodes(componentId)`'s `renderedBy` is confirmed for nested instances (SlotLab inside SlotHost): `get_node_info` on the nested instance still reports `instanceOf` — change the parent component's code, not the nested instance.
- Size samples: 200 optional props (5.7 KB source) accepted in 264 ms; a 200 KB source in 262 ms; a 1 MB source in 277 ms. No boundary/limit found (guide states none).

## Error shapes observed (Paper Desktop 0.5.19)

| Situation | Shape |
|---|---|
| `window` / blocked global in component | isError true: `Invalid JSX: 1:53 "window" isn't available in components` |
| required prop (not optional) | isError true: `Invalid JSX: 1:43 "label" must be optional, e.g. label?: string` |
| import unknown / foreign component | isError true: `Invalid JSX: 2:1 "paper:components/Ca9" is not a component` |
| `paper_get_jsx_component` foreign id | isError true: `Component not found: Ca9. ...` |
| invalid enum in `paper_update_props` | **isError false** `{updates:[],errors:[{nodeId,error}]}` |
| slot value via `paper_update_props` | **isError false** errors: `<SlotLab>'s "children" is a slot. ...` |
| valid paper_write_jsx_component | `{createdComponents:[{id,name}], updatedComponents:[]}` or `{updatedComponents:[...]}` |

## Use cases (proven patterns)

1. **Reusable UI primitives** — Button / Badge / Card / Chip: enum variants + slots; one definition across screens; change once → all instances.
2. **Data-driven screen / app prototype** — one `WorkflowApp` instance with `tasks[]`, `runs[]`, `stageDocs[]`, `view`, `query`, `selectedTaskId`, `limit`, `showDiagnostics`. Counts, lanes, next commands, gate progress, stale links and duplicates all derive inside the component. 42 real tasks × 3 views works.
3. **State / variant gallery (QA matrix)** — an array of variants maps to instances; screenshot every state on one artboard before shipping a component.
4. **Design-system audit / inventory** — arrays → coverage, token usage, missing docs; one state, derived counts.
5. **Spec / handoff table** — typed data arrays rendered as boards/tables; pair with `paper_export_jsx_component`.
6. **Shader-backed decoration** — import a built-in shader inside a component (`paper:shaders/<Name>`); list in `components/shaders`, props via `components/shaders/<Name>`. Give the shader a size or absolute inset:0; no children.

## Extracting — verified mini flow

`paper_find_nodes({textValue:'*Extract me*'})` found the 2 hand-built copies. After `paper_write_jsx_component` created a ListRow from that shape, `paper_write_jsx({mode:'replace', targetNodeId: eachRoot, jsx:'<ListRow ... />'})` replaced both roots. `paper_find_nodes(componentId)` then returned `instanceCount: 2`. Read `components/extracting` for the full multi-screen workflow.

## Verification recipe

1. Insert the component alone (no props): it must be recognizable / non-blank.
2. `paper_get_node_info` / `paper_get_computed_styles` for measurements; screenshot.
3. For every enum variant or branch: `paper_update_props` then screenshot.
4. Confirm no accidental override: tree summary `[override]`, `paper_get_jsx` comment.
5. After a component code update, check the response's affected artboards and `paper_find_nodes(componentId).instanceCount`.
6. `paper_finish_working_on_nodes` when done; clean up temporary test instances.

## Shaders quick notes

- Built-in components imported from `'paper:shaders/<Name>'` (e.g. MeshGradient, DotGrid, DotOrbit, GodRays, Waves, Warp, GrainGradient…; full list in `components/shaders`). `paper_get_guide({topic:'components/shaders/<Name>'})` for one shader's props.
- No size of their own — give width/height or `position:'absolute', inset:0`. No children (put content as an absolute sibling above it).
- Props are optional; colors are CSS colors; numbers are plain units; `speed={0}` stops the animation; `frame` sets the still time in ms. Change props with `paper_update_props`.
- Shaders render and `paper_update_props` works (MeshGradient screenshot verified). `paper_get_node_info` reports `component: "ShaderMeshGradient"` but has no `instanceOf.props` signature — read `components/shaders/<Name>` for ranges/defaults. `paper_get_jsx` prints the shader as an `@paper-design/shaders-react` import (not a `paper:` import); keep using `paper:shaders/<Name>` in `paper_write_jsx`.