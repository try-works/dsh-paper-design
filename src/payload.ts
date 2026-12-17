/**
 * Paper's in-band field-level errors.
 *
 * Several Paper tools (update_props, ...) report validation failures in a
 * normal MCP success result: the payload carries `errors: [{ nodeId, error }]`
 * instead of setting `isError`. The bridge must surface these to the model or
 * a rejected prop update looks like a success.
 *
 * @module dsh-paper-design/src/payload
 */

import type { McpCallToolResult } from './mcp-client.ts'

/** One field-level error entry as Paper reports it. */
export type PaperFieldError = Record<string, unknown>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Parse the JSON payloads embedded in Paper's text content blocks. */
function payloadRecords(result: McpCallToolResult): unknown[] {
  const records: unknown[] = []
  for (const part of result.content ?? []) {
    if (typeof part !== 'object' || part === null) continue
    if ((part as { type?: unknown }).type !== 'text') continue
    const text = (part as { text?: unknown }).text
    if (typeof text !== 'string') continue
    const trimmed = text.trim()
    if (trimmed.length === 0) continue
    try {
      records.push(JSON.parse(trimmed))
      continue
    } catch { /* multi-line block: parse its JSON lines below */ }
    for (const line of trimmed.split(/\r?\n/)) {
      const candidate = line.trim()
      if (!candidate.startsWith('{')) continue
      try { records.push(JSON.parse(candidate)) } catch { /* not JSON */ }
    }
  }
  if (result.structuredContent !== undefined) records.push(result.structuredContent)
  return records
}

/**
 * Return every `errors` entry found at the top level of a Paper payload.
 * @param result - the raw MCP tools/call result.
 */
export function extractFieldErrors(result: McpCallToolResult): PaperFieldError[] {
  const errors: PaperFieldError[] = []
  for (const record of payloadRecords(result)) {
    if (!isRecord(record) || !Array.isArray(record.errors)) continue
    for (const entry of record.errors) {
      if (isRecord(entry)) errors.push(entry)
      else errors.push({ error: String(entry) })
    }
  }
  return errors
}

/** Human-readable warning text prepended to the tool result. */
export function formatFieldErrors(errors: PaperFieldError[]): string {
  const lines = errors.map((entry) => {
    const where = typeof entry.nodeId === 'string' ? `node ${entry.nodeId}: ` : ''
    const message = typeof entry.error === 'string' ? entry.error : JSON.stringify(entry)
    return `- ${where}${message}`
  })
  return `⚠ Paper reported field-level errors (the MCP call succeeded, but these items were rejected and their previous values were kept):\n${lines.join('\n')}`
}
