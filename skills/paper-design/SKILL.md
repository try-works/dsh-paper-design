---
name: paper-design
description: Use when designing in Paper via paper_* tools. Tool reference, JSX workflow rules, and guide index — including Paper components.
---

# Paper Design (MCP)

Use this skill for the tool reference and workflow when working with Paper through the DSH bridge. All tools are prefixed `paper_`; Paper Desktop must be running with a file open. For component depth see the `paper-components` skill.

Not sure which bundled skill applies? Load the **`design-skill-index`** first. It maps every skill by job, trigger, and reason, with quick routes and stacks.

> **Review rule — do not use computer use on Paper designs.** Never use computer use / CUA / desktop automation to click, type, or capture windows for reviewing Paper work: it steals the user’s attention and control of their desktop. Use the Paper MCP instead — `paper_get_screenshot` for rendered views, plus `paper_get_jsx`, `paper_get_computed_styles`, `paper_get_basic_info`, `get_node_info`, and programmatic pixel checks. For web UI, use a headless browser or background browser automation, not foreground GUI. Only use the foreground GUI when the user explicitly asks, and warn that it will take focus first.

Before shipping any UI work, apply the **`no-ai-design-slop`** quality gates and run **`antislop-copywriting`** over visible interface copy; for a formal review use **`audit-ai-design-slop`** (read-only) and report evidence first.

## Guidance sources (do not duplicate)

| Source | Role |
|--------|------|
| System prompt injection | Standing rules every turn; the full `paper-mcp-instructions` guide for the first turns after connect/reconnect |
| `paper_get_guide` | Load the full guide body for any topic (list below) |
| This skill | Tool tables, JSX rules, guide index |
| `design-skill-index` skill | Start here when choosing among the plugin’s skills: quick routes and when/why for every bundled skill |
| `paper-components` skill | Component model, props/slots/overrides, limits |
| `paper-component-patterns` skill | Seven recipe references: primitives, data-driven screens, variant galleries, audits, spec sheets, shaders, Quiver SVG |
| `paper-image-generation` skill | Model catalogue, costs, URL contract, polling, results and validation for `paper-gen://` generation |
| `ui-research` skill | Before building a UI pattern: research 4–6 references into one recommendation (can write the board to Paper's Scratchpad) |
| `no-ai-design-slop` skill | Core passive quality gate: catch generic defaults, incoherent choices, and UI defects while building or reviewing any design |
| `audit-ai-design-slop` skill | Core read-only audit: evidence-backed, removal-first findings on a rendered screen or Paper artboard |
| `antislop-copywriting` skill | Core copy pass: headlines, labels, CTAs, errors, empty states, tone and value props; read with its bundled `antislop.md` core rules |

## Guide topics — paper_get_guide({ topic })

| Topic | Read when |
|-------|-----------|
| `paper-mcp-instructions` | full design-quality + workflow guide (main) |
| `components/using` | before placing, changing or removing instances, or editing a design with components |
| `components/creating` | before writing or changing component code with `paper_write_jsx_component` (types, props, slots, limits) |
| `components/extracting` | before turning hand-built layers into components |
| `components/breaking-changes` | before renaming/removing a prop or retiring a component |
| `components/shaders` | built-in shader components (`paper:shaders/<Name>`) and their props |
| `mobile-status-bar` | paste-ready mobile status bar markup |
| `figma-import` | Figma → Paper import workflow |
| `image-generation` | before using `paper-gen://` AI image generation — includes Quiver 2.5 SVG models |

## Current workflow facts

- **`paper_write_jsx` is the writer.** `paper_write_html` exists but is deprecated — don't use it for new work.
- A Paper file is layers on artboards. Two things are shared across it: **design tokens** and **components**.
- `paper_get_basic_info` returns pages, artboards, fonts, tokens, and `components: [{ id, name }]`.
- Call `paper_get_basic_info` first. Pass an explicit `fileId` when working beyond the file the user is viewing.
- Pages: a file has several pages; `isActive` is what the user is viewing. Pass `pageId` to work on another page without switching theirs (you cannot switch it). `paper_find_nodes` searches all pages by default.
- Every file-scoped result carries `file` and `contentHash` — check the file id is the intended one.
- Before new design work: post the design brief in chat (mood → palette → type → direction); no mutation tools before that.

## Tool reference (Paper Desktop 0.5.19 — 49 tools)

### Files, folders, pages

| Tool | Notes |
|------|-------|
| `paper_list_resources` | files/folders; `limit`; `includeArchived`; `open` = desktop tab, `active` = user's current tab |
| `paper_open_file` | `fileId` required, optional `pageId` (initial open only) |
| `paper_create_file` | optional `name`, `cloneFileId` |
| `paper_create_folder`, `paper_rename_resource`, `paper_archive_resources`, `paper_unarchive_resources`, `paper_move_resources` | file-browser management |
| `paper_create_page` | optional `name`, `icon` |
| `paper_update_pages`, `paper_arrange_pages` | rename/icon pages; reorder / insert dividers |

### Reading

| Tool | Notes |
|------|-------|
| `paper_get_basic_info` | call first — pages, artboards, fonts, tokens, components |
| `paper_get_selection` | user's selected nodes |
| `paper_get_node_info` | `nodeIds`; text; `instanceOf.props` type signature on instances |
| `paper_get_children` | `nodeIds` — direct children |
| `paper_get_tree_summary` | `nodeIds`, `depth` (≤10); `[instance of Ca1]`, `[override]` |
| `paper_get_screenshot` | `nodeId`; image result; `scale` 1/2; `region` |
| `paper_get_jsx` | `nodeId`; reading/editing JSX; instances print with props; overrides in a comment |
| `paper_get_jsx_component` | `componentId`; component source incl. `$id`s and prop docs |
| `paper_export_jsx`, `paper_export_jsx_component` | clean code for the user's codebase (no node ids) |
| `paper_get_computed_styles` | `nodeIds`; exact CSS values |
| `paper_get_fill_image` | original-resolution fill image |
| `paper_find_nodes` | by text/style; `componentId` finds instances and `instanceCount` |
| `paper_get_font_family_info` | MUST call before first typographic styling |
| `paper_get_guide` | `topic` — see table above |

### Writing and editing

| Tool | Notes |
|------|-------|
| `paper_write_jsx` | `jsx`, `targetNodeId`, `mode`: `insert-children` or `replace`; optional `slot`; fileId |
| `paper_write_jsx_component` | component module `jsx`; optional `componentId` to update in place |
| `paper_create_artboard` | `name`, `styles` with `width` + `height`; optional `pageId` |
| `paper_update_props` | instance settings: `updates: [{ nodeIds, props?, resetProps? }]` |
| `paper_reset_overrides` | `nodeIds` — clear overrides on instances or rendered layers |
| `paper_set_component_link` | `componentId`, `link` (or `null`) — verified repo/package export |
| `paper_update_styles` | `updates: [{ nodeIds, styles }]` — CSS updates; override on rendered layers |
| `paper_set_text_content` | `updates: [{ nodeId, html }]` |
| `paper_rename_nodes`, `paper_delete_nodes`, `paper_duplicate_nodes`, `paper_move_nodes` | layer editing; `move_nodes` preserves ids |
| `paper_finish_working_on_nodes` | MANDATORY when done |
| `paper_write_html` | **deprecated** — use `paper_write_jsx` |

### Tokens, comments, export

- Tokens: `paper_get_tokens`, `paper_create_tokens`, `paper_set_tokens`.
- Comments: `paper_list_comment_threads`, `paper_get_comment_thread`, `paper_list_comment_thread_authors`, `paper_set_comment_thread_status`.
- Export: `paper_export` (nodes), `paper_export_combined_pdf` (nodeIds), `paper_export_jsx` / `paper_export_jsx_component`.

### Local bridge helper (not a Paper MCP tool)

- `paper_variant_gallery` — derive enum/boolean prop cases from a component's source and write a labelled gallery artboard. Input: `{componentId, fileId, pageId?, title?, cases?: [{label, props}], maxCases?, dryRun?}`. Returns `artboardId` and case node ids. Slots are not JSON — fill them with `paper_write_jsx` + `slot`.

## JSX rules for paper_write_jsx

- JSX as the last statement writes nodes; wrap several roots in a fragment.
- Import components by id: `import Button from 'paper:components/<componentId>';` then `<Button label="Buy" />`. Shaders: `import MeshGradient from 'paper:shaders/MeshGradient';`.
- Inline style objects only. Tokens as CSS variables: `color: 'var(--color-primary)'`.
- Flex + padding + gap (not margin); no `display: grid`, `display: inline`, or tables. `display: block` only for simple elements.
- Name layers: `layer-name="Hero"`.
- Format inline text with `<span style={{ ... }}>`.
- No emoji icons — use SVG or images.
- Images: local `paper-asset:///absolute/path`; AI `paper-gen://` only when the user asked (read `image-generation` guide).
- Inside **component code**, `paper-asset://` and `paper-gen://` render as missing images — use `https:` or `data:` there.
- Write incrementally: one visual group per `paper_write_jsx` call (~≤15 lines); a component definition is one `paper_write_jsx_component` call.
- Prefer `paper_duplicate_nodes` + `paper_update_styles` + `paper_set_text_content` when cheaper than rewriting JSX.
- Screenshot + review after meaningful changes. If content clips, set artboard `height: "fit-content"` via `paper_update_styles`.

## Generated SVG — Quiver 2.5 (Paper 0.5.20)

- Models: `quiver-arrow` (3 usage), `quiver-arrow-telos` (4, slower/more detailed), and the image-to-image pair `quiver-arrow-edit` / `quiver-arrow-edit-telos` (with `reference_nodes`). Read `paper_get_guide({ topic: "image-generation" })` for costs and model details.
- **Use only when the user explicitly asked** — generation spends usage. A call over 10 images or over remaining usage is declined as a whole.
- `<img src="paper-gen://quiver-arrow?prompt=..." style={{ width: 360 }} />` in `paper_write_jsx` — SVG models work ONLY via `<img>`, never background-image. Omit `aspect_ratio` (dropped for SVG models); size with `style`.
- `write_jsx` returns an `SVGPlaceholder` node with `imageGeneration: {status:'processing', output:'svg'}`. **Poll `paper_get_node_info`** until `imageGeneration.status === 'ready'` (~30 s in testing); `get_screenshot` / `export` do not wait.
- When ready: `get_jsx` gives the editable SVG subtree (512×512 viewBox in our test — 45 paths, rects, gradients); `get_children` gives the child ids (get_jsx may not print id attributes on path children). Recolor a path via `update_styles` (`fill`/`stroke`); MCP has no pen / path-geometry edit.
- Iterate with a **new** img node and `reference_nodes=<original id>`, e.g. `paper-gen://quiver-arrow-edit?prompt=...&reference_nodes=a2A`.
- After adding generated nodes set the artboard `height: 'fit-content'` — otherwise nodes below the fold are clipped in screenshots.
- Recipe: `paper-component-patterns` → `references/07-quiver-svg-generation.md`.

## Components — the short version

- Definitions live in the file; instances are nodes marked `instanceOf`. Component ids are file-scoped (`paper:components/<id>` resolves only in that file).
- In a file that has components: build with instances, don't redraw what a component already does. Compose through `children` and named slots.
- Inspect: `paper_get_basic_info` (components list) → `paper_get_jsx_component` (source) → `paper_get_node_info(instance).instanceOf.props`.
- Change one instance: `paper_update_props`. Fill a slot: `paper_write_jsx` with `targetNodeId` = the instance and `slot: "children"` (or a named slot), `mode` replace/insert-children.
- Change every instance: `paper_write_jsx_component` with the same `componentId`; keep every `$id` and unrelated defaults; response lists affected instances / artboards.
- Direct edit of a rendered layer = override on that instance; it wins over props and code. Use only for deliberate one-offs; clear with `paper_reset_overrides`.
- Components are deterministic sandboxed pure functions of their props: no hooks/state/events/DOM/fetch/timers, no arbitrary imports, inline styles only; `Date.now()` and `Math.random()` are fixed. Everything that changes is a prop. Keep state in one data prop and derive views in the component.
- Files without components: don't add components unasked. When extracting repeats, read `components/extracting`.

**Deep reference:** load the `paper-components` skill; before real component work call `paper_get_guide` for `components/using` / `components/creating`.

## Indexed paper-mcp-instructions sections

1. Review Checkpoints — MANDATORY: screenshot after each section → spacing / typography / contrast / alignment / artboard fit / repetition verdict.
2. How a Paper file is built — tokens + components; change at the right level (token / component / instance prop / override).
3. Design Quality — minimalism, warm human touch, spacing rhythm, asymmetry, hierarchy, playful register, default light mode, mood word, color pairings.
4. Placeholder content — realistic; design-app mentions must be Paper, never Figma/Sketch.
5. Vertical lane alignment — fixed-width cells + `flexShrink: 0`; verify after 3+ rows.
6. Before Creating New Designs — post the brief in chat first.
7. Workflow Tips — write small, write often; screenshot often; contentHash checks.
8. Working with text — prefer file fonts; MUST `get_font_family_info` before first typographic styling; px font sizes, em letter-spacing, px line-height; inline formatting via spans.
9. Importing from Figma — `paper_get_guide({ topic: "figma-import" })`.
10. Generating Images — `paper_get_guide({ topic: "image-generation" })` (includes Quiver 2.5 editable SVG models).

## Connection

Paper Desktop with a file open. `/paper-reconnect` re-initialises the MCP session, refreshes the guide cache, and resets the early-turn injection budget. Paper exposes the component tools only while a file is open in the app: if they are missing, open the file in Paper then run `/paper-reconnect`.