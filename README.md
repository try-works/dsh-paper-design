# dsh-paper-design

Paper Design MCP bridge as a [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) bundle.

**Agents: start with the `design-skill-index` skill.** It maps every bundled skill by job, trigger, and reason, with quick routes and stacks.

Connects to the **Paper Desktop** MCP server (`http://127.0.0.1:29979/mcp`), registers every Paper tool as a native `paper_*` tool with image screenshot support, injects JSX/component-aware design guidance, registers the bundled Paper and UI skills, and exposes reconnect + OAuth auth commands.

## What it provides

- **`paper_*` tools** — every tool advertised by Paper Desktop MCP (`get_basic_info`, `get_screenshot`, `write_jsx`, `write_jsx_component`, `update_props`, `update_styles`, …), registered natively on `ctx.tools`. Raw MCP `inputSchema`s are normalized to the enforced DSH JSON-Schema subset by an allowlist: unknown keywords (`$schema`, `format`, `pattern`, `propertyNames`, `min*`/`max*`, `exclusiveMinimum`, `$defs`, `$ref`, …) are dropped and `anyOf`→`oneOf`.
- **Component support (Paper 0.5.19)** — Paper moved from `write_html` (now deprecated) to `write_jsx` and added components: `write_jsx_component`, `get_jsx_component`, `export_jsx`, `export_jsx_component`, `update_props`, `reset_overrides`, `set_component_link`. The standing rules and the `paper-design` skill now cover the JSX workflow, and a new **`paper-components`** skill condenses the component model, props, slots, overrides, breaking changes, limits and data-driven recipes.
- **Dynamic tool surface** — Paper exposes the component tools only while a file is open in the app (41 tools at the Dashboard vs 49 with a file open). The bridge re-lists tools every `refreshMs` (default 5000 ms; 0 disables) and when a turn starts, re-registering the `paper_*` set when it changes. `/paper-reconnect` also forces a fresh list.
- **Quiver 2.5 SVG guidance (Paper 0.5.20)** — the `image-generation` guide now includes `quiver-arrow`, `quiver-arrow-telos` and the `-edit` models that output editable SVG nodes. The `paper-design` skill, standing rules and a new `07-quiver-svg-generation.md` recipe cover the `<img>`-only URL, the `SVGPlaceholder` → `imageGeneration.status` polling, per-path `get_children` ids, `reference_nodes` iteration, and the artboard fit-content gotcha.
- **Variant gallery helper** — a local `paper_variant_gallery` tool (not from Paper) reads a component's source/type, derives enum and boolean prop cases, and writes a labelled QA artboard of instances. Supports `dryRun`, explicit `cases`, and `maxCases`; returns `artboardId` + case node ids.
- **In-band field errors** — some Paper tools reject a prop or style with `isError` unset and an `errors: [{ nodeId, error }]` array in the payload (e.g. an invalid enum in `update_props`). The bridge prepends a ⚠ warning block to the tool result and still includes the real message when `isError` is set (e.g. `Invalid JSX: ...` compile errors in `write_jsx_component`).
- **Image screenshot forwarding** — `get_screenshot` image blocks are decoded and durably committed through `ctx.attachments` (`saveImage`), then emitted as attachment-backed image blocks (and deferred as plugin-sourced context for nested `run_code` dispatches), so screenshots reach image-capable models.
- **Review without stealing focus** — standing rules and skills forbid computer use / GUI automation for reviewing Paper designs. Agents use Paper MCP screenshots and structure (`paper_get_screenshot`, `paper_get_jsx`, `paper_get_computed_styles`, `get_node_info`) or programmatic pixel checks, and headless / background browser automation for web UI. Foreground GUI only when the user explicitly asks, after a warning.
- **Cursor-parity guidance** — standing rules injected as a system-prompt section (order 150), plus the full `paper-mcp-instructions` guide injected for the first 2 agent turns after connect/reconnect. The bridge prefetches the guide at connect; `paper_get_guide` also caches it. This early-turn full guide is separate from the unbudgeted every-turn skill-awareness hook below.
- **Every-turn skill-awareness hook** — while the plugin is loaded, a global `agent/pre-step` waterfall listener injects one compact user-role context message (source kind `paper-skills`, heading marker `## dsh-paper-design — skill reminder (injected every turn)`) at step 1 of **every new turn** — all agents including subagents and later sessions, not just the first two turns. It is registered up front on the plugin context and has **no Paper-connection requirement**, so frontend/UI work done without Paper open gets it as well; it is independent of the 2-turn full-guide budget and is not reset or decremented by `/paper-reconnect`. The reminder tells the model to load the relevant bundled skills via the `skill` tool and follow them before any design, frontend/UI, or Paper work, routes unsure cases through `design-skill-index`, points to the right skills by job (Paper: `paper-design`, `paper-components`, `paper-component-patterns`, `paper-image-generation`; frontend: `code-to-design`/`design-to-code`, `ui-research`, craft/direction lenses, motion skills, and the anti-slop quality gates), reserves the five user-invoked skills for the user, and caps loading at the 1–3 most relevant skills — without dumping the 73-skill catalog. Insertion is idempotent (by source kind or marker), goes after admitted input and before the first context snapshot, preserves reject/aborted decisions, and the listener is removed when the plugin disposes.
- **Skills (73 bundled)** — Paper skills: `code-to-design`, `design-to-code`, `paper-design` (tool reference + JSX workflow + guide index), `paper-components` (component model, slots, overrides, limits), `paper-component-patterns` (seven recipe references: reusable primitives, data-driven screens, variant galleries, design-system audits, spec sheets, shader decoration, Quiver SVG), `paper-image-generation` (the full `paper-gen://` model catalogue, costs, URL contract, polling lifecycle, results and validation). General UI & motion skills from Emil Kowalski's `emilkowalski/skills` (MIT, see License): `ui-research`, `emil-design-eng`, `animate`, `animate-expo`, `choreograph`, `gestures`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations`, `animation-performance`, `animation-vocabulary`, `apple-design`, `pick-ui-library`, `prototype`, `mobile-native`, `break-ui`, `fix-layout-shift`, `interrupt-ui`, `learn-taste`, `ask-emil`, `ask-sonner`, `write-swift`. Bodies are read from `skills/*/SKILL.md` at load; descriptions and `disable-model-invocation` flags come from each file's frontmatter, and each skill exposes its directory as `resourceBase` for reference files.
- **Skill index (`design-skill-index`)** — model-invocable entry point that maps all 73 bundled skills by job, trigger, and reason, with quick task routes and stacks for Paper work, UI craft, motion, copy, anti-slop audits, research, and the 24 design-canon references plus 11 interface-behavior skills, the Transitions.dev motion skill, Make Interfaces Feel Better, and UX writing.
- **Polish workflow (`polish`)** — Emil Kowalski's five-step "Polish Your Product" workflow: `break-ui` → `fix-layout-shift` → `mobile-native` → `review-animations` → `emil-design-eng`, applying each step's fixes before the next. Model-invocable; it reads the user-only `review-animations` instructions directly from its bundled sibling folder and links from `ask-emil`.
- **Design-canon references (24)** — one focused, source-based skill per influence: `swiss-grids`, `bringhurst-typography`, `visual-literacy`, `albers-color`, `wada-color`, `rams-design`, `rand-form-function`, `ibm-design-guide`, `vignelli-wayfinding`, `sbb-design-system`, `hara-designing-design`, `tufte-information-design`, `kare-icons`, `norman-affordances`, `krug-usability`, `apple-hig`, `inventing-on-principle`, `fluid-interfaces`, `refactoring-ui`, `teenage-engineering`, `bloomberg-density`, `linear-keyboard-ui`, `stripe-docs-checkout`, `ai-for-ui`. Each is an original synthesis with linked sources and a provenance NOTICE; research briefs live under `experiments/design-research/`.
- **Dimensional icons (`dimensional-icons`)** — Batuhan Karasakal's MIT skill for consistent sets of Airbnb-style 3D icons: one prompt template and approved style anchor, a white-to-alpha cutout, a zero-dependency `<dim-icon>` web component with measured tap/select motion, and checker/generator scripts. Bundled with its `scripts/`, `examples/`, `agents/`, license, and notice; `<this-skill>` maps to the skill's `resourceBase.path`.
- **Interface behavior & motion mechanics (11 skills)** — Batuhan Karasakal's MIT skills with bundled runtime scripts, checkers, and metadata: `table-behaviors`, `hover-intent`, `drag-physics`, `toast-stack`, `list-motion`, `interaction-states`, `surface-morph`, `perceived-speed`, `text-motion`, `line-illustrations`, and `ui-casing`. They cover crafted tables, pointer intent, drag physics, toast stacking, FLIP lists, interaction states, origin morphs, perceived speed, text motion, isometric line illustrations, and UI casing consistency.
- **Transitions (`transitions-dev`)** — Jakub Antalik's Transitions.dev skill for choosing and applying production-ready CSS transitions: 51 portable, named `t-*` transitions for common interface moments (menus and dropdowns, modals, toasts, lists, buttons, tabs, tooltips, skeletons, and more), semantic motion tokens (`--duration-*`, `--ease-*`, `--distance-*`, `--scale-*`, `--blur-*`), and a `prefers-reduced-motion` guard in every snippet. Four namespaced commands — `transitions reveal`, `transitions review`, `transitions apply`, and `transitions refine` — list the catalog, audit a project for fit, install the best-fit transition, or replace ad-hoc motion with the tokens. Vendored verbatim from the pinned upstream commit with its `LICENSE.txt` and `NOTICE.md`. It is free for everyone, including companies, under the **Transitions.dev License — not MIT**: you may use, copy, modify, and install it in any coding agent, including for commercial projects, but you may not repackage, resell, or publish the collection (or a substantial part of it) as a competing transitions library, motion pack, or animation kit.
- **Make Interfaces Feel Better (`make-interfaces-feel-better`)** — Jakub Krehel's official MIT-licensed skill for when an existing interface or component feels off, jumps between states, looks uneven, or responds awkwardly. It ships 8 core principles (follow the action through every state, keep the target still, decide whether to animate, show where things came from, align what the eye sees, give each edge a job, test the content that breaks the example, verify at real speed) and eight symptom-based references: interactions, feedback, animations, surfaces, typography, icons, performance, and `review.md` for the review output format. Fixes are the smallest change that resolves the symptom and are verified at real speed; reviews are read-only unless changes are requested, in a `quick` mode (primary path, up to 5 high or medium findings) or the default `full` mode (requested scope, up to 15 findings) with evidence, rejected candidates, verification, and a verdict. Bundled verbatim from the pinned upstream commit with `LICENSE` and `NOTICE.md`.
- **Anti-slop core skills** — `no-ai-design-slop` (passive quality gate for UI work) and `audit-ai-design-slop` (evidence-backed, removal-first audit). Bundled with their reference catalog, article, metadata, license, and notices; in Paper, inspect the artboard with `paper_get_basic_info`, `paper_get_jsx`, `paper_get_computed_styles`, and `paper_get_screenshot`.
- **Anti-slop copywriting (`antislop-copywriting`)** — Miqdad Badjuber's MIT copy-and-text rule set for headlines, CTAs, tone, value propositions, and anti-AI-writing patterns, bundled with its required core rules (`antislop.md`). Use it alongside the anti-slop quality gate on interface copy.
- **UX writing (`ux-writing`)** — Batuhan Karasakal's MIT skill for writing and reviewing every word in an interface like a senior content designer: buttons that name the verb and the thing, errors that say what happened and how to fix it, confirmations that name what is destroyed, toasts that lead with the thing and a past-tense verb, empty states with a next step, Sentence case, numerals, contractions, inclusive language, real plurals, and placeholders that show an example. It gives rules and length budgets per moment (for example 1–4 words and ≤24 characters for buttons, ≤2 sentences and ≤140 characters for errors, and 1–2 sentences for empty states), a constant voice with tone that moves by moment, and one name per concept kept in a `ux-writing.json` glossary (terms, product names, ignores). Two zero-dependency scripts ship in the skill folder: the builder/linter `scripts/ux-writing.js` (`button`, `confirm`, `error`, `empty`, `toast`, `plural`, `lint`, `fix`, `scan`, `overlay`, …) and the checker `scripts/check-ux-writing.mjs`, which scans JSX/TSX, Vue, Svelte, Astro, HTML, and locale files for vague buttons, generic errors, “Are you sure?”, Title Case, “please”, inconsistent terms, spelled-out numbers, “(s)” plurals, and tone misses, with a suggested rewrite per finding. Bundled verbatim from the pinned upstream commit with its example glossary, `LICENSE`, and `NOTICE.md`.
- **Emil skills + Paper** — `ui-research` adds an optional Paper Scratchpad workflow for its research board, `ask-emil` routes to the plugin's Paper skills, and `learn-taste` reads DSH session logs. Five upstream skills marked `disable-model-invocation: true` (`ask-emil`, `learn-taste`, `pick-ui-library`, `prototype`, `review-animations`) remain user-invocable only.
- **`/paper-reconnect`** — re-initializes the MCP session, **(re)registers the `paper_*` tools**, refreshes the guide cache, and resets the early-turn guide-injection budget (the every-turn skill-awareness hook is unaffected).
- **Late-start recovery** — DSH is usually booted long before Paper Desktop is opened, so a failed first connection is not terminal: the bridge retries in the background (10s by default; `retryMs` changes it) and publishes the tools as soon as the server answers. The prompt section, skills, and commands register up front, so `/paper-reconnect` exists even while Paper is closed.
- **MCP OAuth auth** (Cursor parity) — a discovery-driven OAuth 2.1 client: RFC 8414/OIDC discovery probe → RFC 7591 dynamic client registration → PKCE (RFC 7636) authorization via loopback redirect → token exchange/refresh → bearer-token attachment with 401/403 `WWW-Authenticate` challenge handling (RFC 9728). Tokens persist to `$DSH_HOME/paper-design/oauth.json`. Paper Desktop currently runs unauthenticated on localhost (no discovery/challenge), so the bridge stays dormant there and the auth layer activates only when a server advertises or challenges auth. Commands:
  - `/paper-auth-status` — show mode (unauthenticated vs oauth), configured/authenticated state, expiry, discovery endpoints, last challenge/error.
  - `/paper-auth-login` — start the OAuth authorization flow (opens the browser; falls back to printing the URL).
  - `/paper-auth-logout` — clear stored tokens.

## Requirements

- **Paper Desktop** running with a file open (the MCP server lives inside the desktop app). It does not have to be running when DSH boots — the bridge picks it up when it appears. Paper exposes the component tools only while a file is open in the app: open a file and the bridge's next tool refresh (or `/paper-reconnect`) adds them.
- **DSH** `0.3.0-rc.2` (also `0.2.0-rc.2` / `0.1.0-rc.5`+) — the `@deepseek-ai/dsh-*` peer ranges cover `^0.1.0-rc.5 || ^0.2.0-rc.2 || ^0.3.0-rc.2`, and DSH refuses to load it on a runtime outside them.
- A DeepSeek Harness profile that bundles `@deepseek-ai/dsh-base` (or the services it mounts): `tools`, `systemPrompt`, `attachments` (for images), `skills`, `commands`, `llm`.
- An image-capable model route for screenshot support (text tools work on any route).

## Install

Add this package to the profile and its `bundles` list, e.g. in `~/.dsh/profiles/<name>/package.json`:

```json
{
  "dependencies": {
    "@try-works/dsh-paper-design": "^0.5.0"
  },
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@try-works/dsh-paper-design"
      ]
    }
  }
}
```

Then `pnpm install` in the profile and restart the running DSH process. The package ships compiled JavaScript in `dist/` (built by `prepack`), because DSH 0.3 loads bundles under `node_modules` with Node's module loader — Node will not type-strip `.ts` files there.

> Restart is required for host/bundle changes: the web client-plugin HMR only rebuilds the web shell, not host plugins.

## Usage

- Ask the agent to read or design in Paper; it will use `paper_get_basic_info`, `paper_open_file`, `paper_get_screenshot`, and the rest.
- `/paper-reconnect` republishes the tools and re-syncs after restarting Paper Desktop. You normally do not need it: the tools appear on their own when Paper starts.
- `/paper-auth-status` / `/paper-auth-login` / `/paper-auth-logout` manage OAuth auth when a server requires it.

### Configuration

| Option | Default | Meaning |
|--------|---------|---------|
| `endpoint` | `http://127.0.0.1:29979/mcp` | Paper Desktop MCP endpoint |
| `retryMs` | `10000` | Retry interval while Paper Desktop is unavailable |
| `refreshMs` | `5000` | Re-list tools interval while connected (picks up Paper's state-dependent tool surface); `0` disables |

## Paper reference guide

All 39 referenced skills carry a **Paper reference** link to their before/after exhibit in [The Canon at Work field guide](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS). The 39-exhibit, 7-section guide contains 24 canon exhibits, the Dimensional Icons appendix, two interface-behavior sections covering the 11 Batuhan Karasakal skills, and the Transitions.dev motion, Make Interfaces Feel Better, and UX Writing exhibits in the Pa8 section. Open a skill’s link with `paper_open_file` to inspect the outcome in Paper.

## Development

```bash
pnpm install
pnpm run build                        # type-check + emit dist/ (tsc -p tsconfig.build.json)
pnpm run verify                       # live MCP bridge verification (needs Paper Desktop)
pnpm run verify:bridge                # in-process plugin boot + live paper_get_basic_info
pnpm run verify:parity                # Cursor/pi skill-body parity
pnpm run verify:injection             # prompt-section markers/budget + every-turn skill-awareness hook
pnpm run verify:auth                  # OAuth flow vs a mock authorization server
pnpm run test:unit                    # bridge + late-start recovery (stub MCP; no Paper needed)
pnpm test                             # everything above
```

## Layout

- `src/index.ts` — bundle entry: register prompt/skills/commands, then connect, normalize, and (re)register tools with late-start retry.
- `src/mcp-client.ts` — minimal Streamable HTTP MCP client (initialize/tools-list/tools-call, session tracking, SSE parsing, one-shot re-init, bearer-token + challenge hooks).
- `src/auth.ts` — discovery-driven MCP OAuth 2.1 client (RFC 8414/OIDC discovery, DCR, PKCE, loopback redirect, token exchange/refresh, persisted store, challenge handling).
- `src/schema.ts` — raw Paper JSON Schema → enforced DSH subset normalizer.
- `src/payload.ts` — Paper in-band `errors: [...]` extraction and warning formatting.
- `src/variant-gallery.ts` — local `paper_variant_gallery` helper + its prop-type parser / case builder.
- `src/guide.ts` — standing rules + early-turn guide markers and builder.
- `src/skill-awareness.ts` — every-turn global `agent/pre-step` skill-awareness reminder (copy, pure insertion helper, hook installer).
- `src/skills.ts` — runtime skill registrations.
- `skills/*/SKILL.md` — on-disk skill bodies; loaded at runtime by `src/skills.ts`.
- `cordis.patch.yml` — loader patch inserting the bridge into a `cordis:group` realm.
- `experiments/components-lab/` — live Paper component exploration scripts, artifacts, and `FINDINGS-2.md`.

## License

MIT for this plugin. Twenty-three bundled UI skills are from [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT, Copyright (c) 2026 Emil Kowalski): see the `LICENSE` and `NOTICE.md` alongside each `skills/<name>/SKILL.md`. `ui-research`, `ask-emil`, and `learn-taste` are adapted for DSH and Paper as noted in their `NOTICE.md`. The 24 design-canon reference skills are original syntheses based on publicly available sources, with links and provenance in each `SKILL.md` and `NOTICE.md`; they are independent and not affiliated with or endorsed by the original authors, publishers, or companies. The Batuhan Karasakal skills — `dimensional-icons`, `table-behaviors`, `hover-intent`, `drag-physics`, `toast-stack`, `list-motion`, `interaction-states`, `surface-morph`, `perceived-speed`, `text-motion`, `line-illustrations`, `ui-casing`, and `ux-writing` — are from [batuhankarasakal/Skills](https://github.com/batuhankarasakal/Skills) (MIT, Copyright (c) 2026 Batuhan Karasakal) — see each skill’s `LICENSE` and `NOTICE.md`. `ux-writing` keeps the upstream repository’s MIT `LICENSE` verbatim in `skills/ux-writing/LICENSE`, with `skills/ux-writing/NOTICE.md` recording the pinned commit, its scripts, example, and agent metadata, and the one-line Paper reference addition. `no-ai-design-slop` and `audit-ai-design-slop` are from [MengTo/Skills](https://github.com/MengTo/Skills) (MIT, Copyright (c) 2026 Meng To) — see `skills/no-ai-design-slop/LICENSE` and `skills/audit-ai-design-slop/LICENSE`. `antislop-copywriting` (with its required core `antislop.md`) is from [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop) (MIT, Copyright (c) 2026 Miqdad Badjuber) — see `skills/antislop-copywriting/LICENSE`. `transitions-dev` is from [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) (Transitions.dev License, Copyright (c) 2026 Jakub Antalik / Transitions.dev) — **not MIT** — see `skills/transitions-dev/LICENSE.txt` and `skills/transitions-dev/NOTICE.md` for the pinned commit and the one-line Paper reference addition. The Transitions.dev License is a free tier for everyone, including companies, that permits use, copying, modification, and installation in any coding agent to apply the transitions to your code, including in commercial projects; it forbids repackaging, reselling, or publishing the collection (or a substantial part of it) as a competing transitions library, motion pack, or animation kit, so it is distinct from the MIT terms that cover this plugin and its other bundled skills. `make-interfaces-feel-better` is from [jakubkrehel/make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) (MIT, Copyright (c) 2026 Jakub Krehel) — see `skills/make-interfaces-feel-better/LICENSE` and `skills/make-interfaces-feel-better/NOTICE.md` for the pinned commit and the one-line Paper reference addition.