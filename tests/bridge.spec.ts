import { describe, it, expect } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import { SessionDataService } from '@deepseek-ai/dsh-session-data'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import * as plugin from '../src/index.ts'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// Boot the real plugin against the real Paper Desktop MCP server (must be
// running with a file open). Verifies registration, schema normalization,
// live tool execution, and fiber teardown through the plugin's own apply().
describe('dsh-paper-design bridge', () => {
  it('registers paper_* tools and executes get_basic_info live', async () => {
    const ctx = new Context()
    await ctx.plugin(SessionDataService, [])
    await ctx.plugin(SessionProjectionRegistry)
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(ToolRuntime)
    await ctx.plugin(NativeToolRegistry, {})
    const fiber = await ctx.plugin(plugin)

    let names: string[] = []
    for (let i = 0; i < 60; i++) {
      names = ctx.tools.getAll().map(s => s.name)
      if (names.length > 0) break
      await sleep(250)
    }

    expect(names.length).toBeGreaterThanOrEqual(33)
    expect(names).toContain('paper_get_basic_info')
    expect(names).toContain('paper_get_screenshot')
    expect(names).toContain('paper_write_html')
    expect(names).toContain('paper_write_jsx')
    expect(names).toContain('paper_write_jsx_component')
    expect(names).toContain('paper_update_props')
    expect(names).toContain('paper_variant_gallery')
    expect(names.every(n => n.startsWith('paper_'))).toBe(true)

    const shot = ctx.tools.getAll().find(s => s.name === 'paper_get_screenshot')
    expect(shot?.parameters).toMatchObject({ type: 'object' })
    expect(JSON.stringify(shot?.parameters)).not.toContain('$schema')

    const batch = await ctx.tools.execute({
      signal: new AbortController().signal,
      calls: [{ type: 'tool-call', id: 'c1' as never, name: 'paper_get_basic_info', arguments: '{}' }],
    })
    const result = batch.results[0]?.result
    expect(result?.isError).toBe(false)
    const text = (result?.content ?? []).map(c => c.type === 'text' ? c.text : '').join('')
    expect(text).toContain('artboards')

    await fiber.dispose()
    expect(ctx.tools.getAll().length).toBe(0)
  }, 60_000)
})
