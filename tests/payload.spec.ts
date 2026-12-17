/**
 * Paper reports field-level validation failures in an MCP success result:
 * `{ errors: [{ nodeId, error }] }` with isError unset. These helpers must
 * surface those entries so a rejected update_props is not mistaken for success.
 */
import { describe, it, expect } from 'vitest'
import { extractFieldErrors, formatFieldErrors } from '../src/payload.ts'

const textResult = (text: string) => ({ content: [{ type: 'text' as const, text }] })

describe('Paper in-band field errors', () => {
  it('extracts errors from the update_props error envelope', () => {
    const body = '{"updates":[],"errors":[{"nodeId":"a8","error":"<WorkflowApp>\'s \"view\" must be one of \'board\', \'list\', \'run\'"}]}'
    const errors = extractFieldErrors(textResult('{"file":{"id":"f1"}}\n' + body))
    expect(errors).toHaveLength(1)
    expect(errors[0].nodeId).toBe('a8')
    expect(formatFieldErrors(errors)).toContain('view')
    expect(formatFieldErrors(errors)).toContain('previous values were kept')
  })

  it('is empty for ordinary payloads and empty errors arrays', () => {
    expect(extractFieldErrors(textResult('{"updates":[{"nodeId":"a8"}]}'))).toEqual([])
    expect(extractFieldErrors(textResult('{"updates":[],"errors":[]}'))).toEqual([])
  })

  it('also reads structuredContent errors', () => {
    const result = {
      content: [{ type: 'text' as const, text: 'see structured' }],
      structuredContent: { errors: [{ nodeId: 'n1', error: 'bad' }] },
    }
    expect(extractFieldErrors(result)[0].error).toBe('bad')
  })
})
