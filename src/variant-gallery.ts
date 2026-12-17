/**
 * paper_variant_gallery — a local dsh-paper-design helper tool.
 *
 * Reads a Paper component's code with get_jsx_component, extracts enum and
 * boolean knobs from its prop type literal, and (by default) writes a gallery
 * artboard with one labelled instance per case via the normal Paper MCP tools.
 *
 * This is a plugin-side convenience only: it uses the same write_jsx /
 * create_artboard / update_styles / finish_working_on_nodes calls an agent
 * would make by hand, and reports the created node ids.
 *
 * @module dsh-paper-design/src/variant-gallery
 */

import type { ToolDefinition, ToolRunContext } from '@deepseek-ai/dsh-tools'
import type { ContentBlock } from '@deepseek-ai/dsh-llm'
import type { JsonValue } from '@deepseek-ai/dsh-util-values'
import type { McpCallToolResult } from './mcp-client.ts'

/** Runtime surface the gallery needs (the bridge's MCP call method). */
export interface VariantGalleryRuntime {
  callTool(name: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<{
    error?: { message?: string }
    result?: McpCallToolResult
  }>
}

/** One enum-like knob read from a component's prop type. */
export interface VariantKnob {
  name: string
  options: JsonValue[]
}

/** One gallery case: a label and the prop values to pass to the instance. */
export interface GalleryCase {
  label: string
  props: Record<string, JsonValue>
}

export const VARIANT_GALLERY_TOOL = 'paper_variant_gallery'

/** The tool's input schema in the enforced DSH subset. */
export const VARIANT_GALLERY_PARAMETERS: Record<string, unknown> = {
  type: 'object',
  properties: {
    componentId: { type: 'string', description: 'Component id from paper_get_basic_info.components (e.g. Ca9).' },
    fileId: { type: 'string', description: 'The Paper file id that contains the component.' },
    pageId: { type: 'string', description: 'Optional page for the new gallery artboard; defaults to the page get_basic_info reports for the file.' },
    title: { type: 'string', description: 'Optional gallery name/header. Default: "Gallery — <Component name>".' },
    cases: {
      type: 'array',
      description: 'Optional explicit cases. Each is { label?, props } where props is a JSON object of value props passed to the component. Slots are not JSON values — fill them afterwards with paper_write_jsx + slot. When omitted, cases are auto-derived from enum/boolean prop types (default row + one row per option).',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          props: { type: 'object', additionalProperties: true },
        },
        additionalProperties: false,
      },
    },
    maxCases: { type: 'number', description: 'Cap on auto-derived cases (default 16; max 40).' },
    dryRun: { type: 'boolean', description: 'If true, only returns the planned cases and prop knobs; writes nothing.' },
  },
  required: ['componentId', 'fileId'],
  additionalProperties: false,
}

function textOf(result: McpCallToolResult): string {
  const parts: string[] = []
  for (const part of result.content ?? []) {
    if (typeof part !== 'object' || part === null) continue
    if ((part as { type?: unknown }).type === 'text') parts.push(String((part as { text?: unknown }).text ?? ''))
  }
  return parts.join('\n')
}

/** Parse the last JSON object from Paper's text payload (header JSON + data JSON). */
export function parsePayload(result: McpCallToolResult): unknown {
  const text = textOf(result).trim()
  if (text.startsWith('{')) {
    try { return JSON.parse(text) } catch { /* usually two JSON lines; fall through */ }
  }
  const lines = text.split(/\r?\n/)
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i]?.trim() ?? ''
    if (!line.startsWith('{') || !line.endsWith('}')) continue
    try { return JSON.parse(line) } catch { /* not JSON */ }
  }
  return null
}

/** Pull the component module text (drop Paper's leading JSON blocks). */
export function extractComponentSource(result: McpCallToolResult): string {
  const lines = textOf(result).split(/\r?\n/)
  let start = 0
  for (let i = 0; i < lines.length; i++) {
    const t = (lines[i] ?? '').trimStart()
    if (t.startsWith('import ') || t.startsWith('export ') || t.startsWith('const ') || t.startsWith('function ') || t.startsWith('/**')) { start = i; break }
  }
  return lines.slice(start).join('\n').trim()
}

function skipQuoted(src: string, start: number): number {
  const quote = src[start]
  let i = start + 1
  while (i < src.length) {
    if (src[i] === '\\') { i += 2; continue }
    if (src[i] === quote) return i + 1
    i++
  }
  return i
}

/** Index of the matching close for the bracket at start, skipping strings/comments. */
function scanClosed(src: string, start: number, open: string, close: string): number {
  let depth = 0
  for (let i = start; i < src.length; i++) {
    const ch = src[i]
    if (ch === '"' || ch === "'" || ch === '`') { i = skipQuoted(src, i) - 1; continue }
    if (ch === '/' && src[i + 1] === '/') { const nl = src.indexOf('\n', i); if (nl < 0) break; i = nl; continue }
    if (ch === '/' && src[i + 1] === '*') { const end = src.indexOf('*/', i + 2); if (end < 0) break; i = end + 1; continue }
    if (ch === open) depth++
    else if (ch === close) { depth--; if (depth === 0) return i }
  }
  return -1
}

function splitTopLevel(text: string, separators: string[]): string[] {
  const out: string[] = []
  let start = 0
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '"' || ch === "'" || ch === '`') { i = skipQuoted(text, i) - 1; continue }
    if (ch === '/' && text[i + 1] === '/') { const nl = text.indexOf('\n', i); if (nl < 0) break; i = nl; continue }
    if (ch === '/' && text[i + 1] === '*') { const end = text.indexOf('*/', i + 2); if (end < 0) break; i = end + 1; continue }
    if (ch === '(' || ch === '[' || ch === '{' || ch === '<') depth++
    else if (ch === ')' || ch === ']' || ch === '}' || ch === '>') { if (depth > 0) depth-- }
    if (depth === 0 && separators.includes(ch)) { out.push(text.slice(start, i)); start = i + 1 }
  }
  out.push(text.slice(start))
  return out.map(s => s.trim()).filter(s => s.length > 0)
}

interface ComponentSignature {
  name: string | null
  typeBlock: string | null
}

/** Find the function name and the inline props type block of a component module. */
export function readComponentSignature(source: string): ComponentSignature {
  const fn = /(?:export\s+(?:default\s+)?)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(source)
  if (fn === null) return { name: null, typeBlock: null }
  const paren = source.indexOf('(', fn.index + fn[0].length - 1)
  const parenEnd = scanClosed(source, paren, '(', ')')
  if (parenEnd < 0) return { name: fn[1] ?? null, typeBlock: null }
  const params = source.slice(paren + 1, parenEnd)
  const re = /\}\s*:\s*\{/g
  let last: RegExpExecArray | null = null
  let m: RegExpExecArray | null
  while ((m = re.exec(params)) !== null) last = m
  if (last === null) return { name: fn[1] ?? null, typeBlock: null }
  const brace = params.indexOf('{', last.index + last[0].length - 1)
  const braceEnd = scanClosed(params, brace, '{', '}')
  if (braceEnd < 0) return { name: fn[1] ?? null, typeBlock: null }
  return { name: fn[1] ?? null, typeBlock: params.slice(brace + 1, braceEnd) }
}

function stripComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/.*$/gm, ' ')
}

function scalarLiteral(part: string): { value: JsonValue } | null {
  const t = part.trim()
  if (t === 'true') return { value: true }
  if (t === 'false') return { value: false }
  if (/^-?\d+(?:\.\d+)?$/.test(t)) return { value: Number(t) }
  const q = t[0]
  if ((q === '"' || q === "'") && t.endsWith(q) && t.length >= 2) {
    const inner = t.slice(1, -1)
    if (q === '"') {
      try { return { value: JSON.parse(t) as JsonValue } } catch { return null }
    }
    return { value: inner.replace(/\\'/g, "'").replace(/\\\\/g, '\\') }
  }
  return null
}

/** Read enum/boolean knobs from a props type literal. Unknown types are skipped. */
export function extractVariantKnobs(source: string): VariantKnob[] {
  const { typeBlock } = readComponentSignature(source)
  if (typeBlock === null) return []
  const knobs: VariantKnob[] = []
  for (const rawMember of splitTopLevel(stripComments(typeBlock), [';', ','])) {
    const member = rawMember.trim()
    const mm = /^([A-Za-z_$][\w$]*)\s*\??\s*:\s*([\s\S]+)$/.exec(member)
    if (mm === null) continue
    const name = mm[1] ?? ''
    const type = (mm[2] ?? '').trim()
    if (name === 'style' || name === 'className') continue
    if (/JSX\.Element|React\.|Paper\.Component|Record\s*<|Array\s*</.test(type)) continue
    if (type === 'boolean') { knobs.push({ name, options: [true, false] }); continue }
    const pieces = splitTopLevel(type, ['|'])
    if (pieces.length < 2) continue
    const options: JsonValue[] = []
    let ok = true
    for (const piece of pieces) {
      const p = piece.trim()
      if (p === 'boolean') { options.push(true, false); continue }
      const lit = scalarLiteral(p)
      if (lit === null) { ok = false; break }
      options.push(lit.value)
    }
    if (!ok) continue
    const unique = [...new Set(options.map(v => JSON.stringify(v)))]
    if (unique.length < 2) continue
    knobs.push({ name, options: unique.map(s => JSON.parse(s) as JsonValue) })
  }
  return knobs
}

function optionLabel(value: JsonValue): string {
  return typeof value === 'string' ? JSON.stringify(value) : String(value)
}

/** Build default + one-knob-at-a-time cases from the enum/boolean knobs. */
export function buildAutoCases(knobs: VariantKnob[], maxCases = 16): { cases: GalleryCase[]; truncated: boolean } {
  const cap = Math.max(1, Math.min(40, Math.floor(maxCases)))
  const all: GalleryCase[] = [{ label: 'Default (no props)', props: {} }]
  for (const knob of knobs) {
    for (const option of knob.options) {
      all.push({ label: knob.name + ' = ' + optionLabel(option), props: { [knob.name]: option } })
    }
  }
  return { cases: all.slice(0, cap), truncated: all.length > cap }
}

function serializeProps(props: Record<string, JsonValue>): string {
  const attrs: string[] = []
  for (const [key, value] of Object.entries(props)) {
    if (!/^[A-Za-z_$][\w$]*$/.test(key)) throw new Error('paper_variant_gallery: invalid prop name in cases: ' + key)
    const json = JSON.stringify(value)
    if (json === undefined) throw new Error('paper_variant_gallery: prop ' + key + ' is not JSON-serializable')
    attrs.push(key + '={' + json + '}')
  }
  return attrs.join(' ')
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null
}

function stringArg(value: unknown, name: string): string {
  if (typeof value !== 'string' || value.length === 0) throw new Error('paper_variant_gallery: "' + name + '" must be a non-empty string')
  return value
}

interface GalleryResponse {
  content: string[]
  structuredContent: JsonValue
}

async function callPaper(runtime: VariantGalleryRuntime, name: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<McpCallToolResult> {
  const response = await runtime.callTool(name, args, signal)
  if (response.error) throw new Error('paper_' + name + ': ' + (response.error.message ?? 'MCP error'))
  const result = response.result
  if (result === undefined) throw new Error('paper_' + name + ': empty MCP result')
  if (result.isError === true) throw new Error('paper_' + name + ': ' + (textOf(result).trim().slice(0, 2000) || 'MCP error'))
  return result
}

/** Reject a malformed explicit case list early with a clear message. */
function normalizeCases(raw: unknown): GalleryCase[] {
  if (!Array.isArray(raw)) throw new Error('paper_variant_gallery: "cases" must be an array')
  return raw.map((entry, i) => {
    const record = asRecord(entry)
    if (record === null) throw new Error('paper_variant_gallery: cases[' + i + '] must be an object')
    const propsRaw = record.props ?? {}
    const propsRecord = asRecord(propsRaw)
    if (propsRecord === null) throw new Error('paper_variant_gallery: cases[' + i + '].props must be an object')
    const props: Record<string, JsonValue> = {}
    for (const [k, v] of Object.entries(propsRecord)) {
      if (v === undefined) continue
      props[k] = v as JsonValue
    }
    const label = typeof record.label === 'string' && record.label.trim().length > 0 ? record.label : 'Case ' + (i + 1)
    return { label, props }
  })
}

/**
 * Run the gallery. Exported separately from the ToolDefinition so it can be
 * exercised in tests with a fake runtime.
 */
export async function runVariantGallery(
  args: Record<string, unknown>,
  runtime: VariantGalleryRuntime,
  signal?: AbortSignal,
): Promise<GalleryResponse> {
  const componentId = stringArg(args.componentId, 'componentId')
  const fileId = stringArg(args.fileId, 'fileId')
  const dryRun = args.dryRun === true

  const biRes = await callPaper(runtime, 'get_basic_info', { fileId }, signal)
  const bi = asRecord(parsePayload(biRes)) ?? {}
  const components = Array.isArray(bi.components) ? bi.components as { id?: unknown; name?: unknown }[] : []
  const comp = components.find(c => c.id === componentId)
  if (comp === undefined) {
    const names = components.map(c => String(c.id) + ' ' + String(c.name)).join(', ')
    throw new Error('paper_variant_gallery: component ' + componentId + ' is not in this file. Components: ' + (names || '(none)'))
  }

  const srcRes = await callPaper(runtime, 'get_jsx_component', { componentId, fileId }, signal)
  const source = extractComponentSource(srcRes)
  const sig = readComponentSignature(source)
  const knobs = extractVariantKnobs(source)
  const componentName = sig.name !== null && /^[A-Za-z_$][\w$]*$/.test(sig.name) ? sig.name : String(comp.name ?? '').replace(/[^A-Za-z0-9_$]/g, '_')

  const maxCases = typeof args.maxCases === 'number' && Number.isFinite(args.maxCases) ? args.maxCases : 16
  let cases: GalleryCase[]
  let truncated = false
  if (Array.isArray(args.cases) && args.cases.length > 0) {
    // Explicit cases are taken as-is: maxCases only caps auto-derived cases.
    cases = normalizeCases(args.cases)
  } else {
    const auto = buildAutoCases(knobs, maxCases)
    cases = auto.cases
    truncated = auto.truncated
  }

  if (dryRun) {
    const text = [
      'Dry run — no Paper nodes written.',
      'Component: ' + componentName + ' (' + componentId + ')',
      'Knobs: ' + (knobs.length > 0 ? knobs.map(k => k.name + '=' + k.options.map(optionLabel).join('|')).join(', ') : '(none detected)'),
      'Cases (' + cases.length + ')' + (truncated ? ' (truncated by maxCases)' : '') + ':',
      ...cases.map((c, i) => '  ' + (i + 1) + '. ' + c.label + ' — ' + JSON.stringify(c.props)),
    ].join('\n')
    return { content: [text], structuredContent: { dryRun: true, componentId, componentName, knobs: knobs as unknown as JsonValue, cases: cases as unknown as JsonValue, truncated } as JsonValue }
  }

  const pageId = typeof args.pageId === 'string' && args.pageId.length > 0 ? args.pageId : (typeof bi.pageId === 'string' ? bi.pageId : undefined)
  const title = typeof args.title === 'string' && args.title.trim().length > 0 ? args.title : 'Gallery — ' + componentName

  const artRes = await callPaper(runtime, 'create_artboard', {
    fileId,
    ...(pageId === undefined ? {} : { pageId }),
    name: title,
    styles: { width: '1040px', height: '1000px', backgroundColor: '#F7F7F5', padding: '32px', gap: '24px', alignItems: 'flex-start' },
  }, signal)
  const art = asRecord(parsePayload(artRes)) ?? {}
  const artboardId = typeof art.id === 'string' ? art.id : null
  if (artboardId === null) throw new Error('paper_variant_gallery: create_artboard did not return an id')

  // A small visible header above the cases (optional; the artboard name is set too).
  try {
    const header = [
      '<div style={{ display: \'flex\', flexDirection: \'column\', gap: 4 }}>',
      '  <span style={{ fontSize: 24, fontWeight: 800 }}>{' + JSON.stringify(title) + '}</span>',
      '  <span style={{ fontSize: 12, color: \'#555555\' }}>{' + JSON.stringify(cases.length + ' cases · generated variant gallery') + '}</span>',
      '</div>',
    ].join('\n')
    await callPaper(runtime, 'write_jsx', { fileId, targetNodeId: artboardId, mode: 'insert-children', jsx: header }, signal)
  } catch { /* header is optional */ }

  const createdCases: { label: string; nodeId: string | null }[] = []
  for (const galleryCase of cases) {
    const attrs = serializeProps(galleryCase.props)
    const jsx = [
      "import " + componentName + " from 'paper:components/" + componentId + "';",
      '',
      '<div style={{ display: \'flex\', flexDirection: \'column\', gap: 8 }}>',
      '  <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: \'0.08em\', color: \'#555555\' }}>{' + JSON.stringify(galleryCase.label) + '}</span>',
      '  <' + componentName + (attrs.length > 0 ? ' ' + attrs : '') + ' />',
      '</div>',
    ].join('\n')
    try {
      const w = await callPaper(runtime, 'write_jsx', { fileId, targetNodeId: artboardId, mode: 'insert-children', jsx }, signal)
      const payload = asRecord(parsePayload(w)) ?? {}
      const nodes = Array.isArray(payload.createdNodes) ? payload.createdNodes as { id?: unknown; instanceOf?: unknown }[] : []
      const inst = nodes.find(n => n.instanceOf !== undefined)
      createdCases.push({ label: galleryCase.label, nodeId: typeof inst?.id === 'string' ? inst.id : null })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      throw new Error('paper_variant_gallery: wrote ' + createdCases.length + ' of ' + cases.length + ' cases before failing: ' + message)
    }
  }

  // Let the artboard grow to fit the rows; ignore a failure (the gallery exists).
  try {
    await callPaper(runtime, 'update_styles', { fileId, updates: [{ nodeIds: [artboardId], styles: { height: 'fit-content' } }] }, signal)
  } catch { /* optional convenience */ }
  try { await callPaper(runtime, 'finish_working_on_nodes', { fileId }, signal) } catch { /* optional */ }

  const lines = [
    'Created variant gallery "' + title + '" (' + artboardId + ') on page ' + (pageId ?? '(active)') + '.',
    'Component: ' + componentName + ' (' + componentId + '). Written cases: ' + cases.length + (truncated ? ' (truncated by maxCases)' : '') + '.',
    ...createdCases.map((c, i) => '  ' + (i + 1) + '. ' + c.label + (c.nodeId === null ? '' : ' → ' + c.nodeId)),
    'Next: paper_get_screenshot({ nodeId: "' + artboardId + '", fileId: "' + fileId + '" }) to review. Slots are not JSON props — fill them with paper_write_jsx (slot mode).',
  ]
  const structured = {
    dryRun: false,
    componentId,
    componentName,
    artboardId,
    pageId: pageId ?? null,
    title,
    truncated,
    knobs: knobs as unknown as JsonValue,
    cases: createdCases as unknown as JsonValue,
  } as JsonValue
  return { content: [lines.join('\n')], structuredContent: structured }
}

/** Build the DSH ToolDefinition for paper_variant_gallery. */
export function createVariantGalleryTool(runtime: VariantGalleryRuntime): ToolDefinition {
  return {
    name: VARIANT_GALLERY_TOOL,
    description: 'Local dsh-paper-design helper (not a Paper MCP tool): derive enum/boolean variant cases from a Paper component\'s prop type with get_jsx_component and write a gallery artboard with one labelled instance per case. Pass cases explicitly for custom JSON prop values; slots are not JSON. Use dryRun to preview first. It calls create_artboard, write_jsx, update_styles and finish_working_on_nodes for you.',
    parameters: VARIANT_GALLERY_PARAMETERS,
    output: {
      schema: {
        type: 'object',
        properties: { content: { type: 'array', items: {} }, structuredContent: {} },
        required: ['content'],
        additionalProperties: false,
      },
      render(_args: unknown, value: JsonValue): ContentBlock[] {
        const record = (value ?? {}) as { content?: JsonValue[]; structuredContent?: JsonValue }
        const text = (record.content ?? []).filter((entry): entry is string => typeof entry === 'string').join('\n')
        const blocks: ContentBlock[] = []
        if (text.length > 0) blocks.push({ type: 'text', text })
        if (record.structuredContent !== undefined) blocks.push({ type: 'text', text: JSON.stringify(record.structuredContent, null, 2) })
        return blocks
      },
    },
    async execute(args: unknown, exec: ToolRunContext): Promise<unknown> {
      const record = asRecord(args) ?? {}
      return runVariantGallery(record, runtime, exec.signal)
    },
  }
}