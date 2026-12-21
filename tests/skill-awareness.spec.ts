/**
 * Every-turn skill-awareness hook: pure insertion behaviour, reminder copy,
 * and real-plugin registration / cleanup through the Cordis event bus.
 * None of these tests need Paper Desktop or network access.
 */
import { describe, it, expect, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { Context } from '@deepseek-ai/cordis'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import type { UserMessage } from '@deepseek-ai/dsh-llm'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import { SessionDataService } from '@deepseek-ai/dsh-session-data'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import CommandRuntime from '@deepseek-ai/dsh-commands'
import SkillRegistry from '@deepseek-ai/dsh-skill'
import * as plugin from '../src/index.ts'
import { BUNDLED_SKILLS } from '../src/skills.ts'
import {
  SKILL_AWARENESS_MARKER,
  SKILL_AWARENESS_SOURCE_KIND,
  SKILL_AWARENESS_TEXT,
  applySkillAwareness,
  buildSkillAwarenessText,
  createSkillAwarenessMessage,
} from '../src/skill-awareness.ts'

// Test-only source kinds: an ordinary context notice and a context snapshot.
declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'test-notice': { kind: 'test-notice'; form: 'notice'; summary: string }
    'test-snapshot': { kind: 'test-snapshot'; form: 'snapshot'; sections: readonly { name: string; text: string }[] }
  }
}

const liveSignal = (): AbortSignal => new AbortController().signal
const input = (text: string): UserMessage => createUserMessage({
  content: [{ type: 'text', text }],
  source: { kind: 'user' },
})
const notice = (text: string): UserMessage => createUserMessage({
  content: [{ type: 'text', text }],
  source: { kind: 'test-notice', form: 'notice', summary: text },
})
const snapshot = (text: string): UserMessage => createUserMessage({
  content: [{ type: 'text', text }],
  source: { kind: 'test-snapshot', form: 'snapshot', sections: [{ name: 'test', text }] },
})
const frozen = (messages: UserMessage[]): UserMessage[] => Object.freeze([...messages]) as unknown as UserMessage[]
const enter = (messages: UserMessage[]): PreStepDecision => ({ kind: 'enter', messages: frozen(messages) })
const textsOf = (message: UserMessage): string[] =>
  message.content.filter(block => block.type === 'text').map(block => block.text)

describe('applySkillAwareness — pure insertion', () => {
  it('injects exactly one user-role paper-skills reminder on step 1 and preserves admitted messages', () => {
    const first = input('Design a pricing page')
    const second = notice('attached file changed')
    const admitted = frozen([first, second])
    const decision: PreStepDecision = { kind: 'enter', messages: admitted }

    const result = applySkillAwareness(decision, 1, liveSignal())

    expect(result).not.toBe(decision)
    expect(result.kind).toBe('enter')
    if (result.kind !== 'enter') return
    expect(result.messages).toHaveLength(3)
    expect(result.messages[0]).toBe(first)
    expect(result.messages[1]).toBe(second)
    const injected = result.messages[2]!
    expect(injected.role).toBe('user')
    expect(injected.source).toEqual({ kind: SKILL_AWARENESS_SOURCE_KIND })
    expect(SKILL_AWARENESS_SOURCE_KIND).toBe('paper-skills')
    expect(injected.source.kind).not.toBe('paper-design')
    expect(textsOf(injected)).toEqual([SKILL_AWARENESS_TEXT])
    expect(textsOf(injected)[0]!.startsWith(SKILL_AWARENESS_MARKER)).toBe(true)
    // Neither the original decision nor its frozen messages were mutated.
    expect(decision.kind === 'enter' && decision.messages).toBe(admitted)
    expect(admitted).toHaveLength(2)
    expect(admitted).toEqual([first, second])
  })

  it('inserts after admitted inputs and before the first context snapshot', () => {
    const first = input('First input')
    const second = notice('Second input')
    const snap1 = snapshot('runtime snapshot')
    const snap2 = snapshot('time snapshot')
    const decision = enter([first, second, snap1, snap2])

    const result = applySkillAwareness(decision, 1, liveSignal())

    expect(result.kind).toBe('enter')
    if (result.kind !== 'enter') return
    expect(result.messages).toHaveLength(5)
    expect(result.messages[0]).toBe(first)
    expect(result.messages[1]).toBe(second)
    expect(result.messages[2]!.source.kind).toBe(SKILL_AWARENESS_SOURCE_KIND)
    expect(result.messages[3]).toBe(snap1)
    expect(result.messages[4]).toBe(snap2)
  })

  it('appends at the end when there is no snapshot', () => {
    const first = input('First')
    const second = input('Second')
    const result = applySkillAwareness(enter([first, second]), 1, liveSignal())
    expect(result.kind).toBe('enter')
    if (result.kind !== 'enter') return
    expect(result.messages[0]).toBe(first)
    expect(result.messages[1]).toBe(second)
    expect(result.messages[2]!.source.kind).toBe(SKILL_AWARENESS_SOURCE_KIND)
  })

  it('does not inject on step 2 or later of the same turn', () => {
    const decision = enter([input('follow-up')])
    expect(applySkillAwareness(decision, 2, liveSignal())).toBe(decision)
    expect(applySkillAwareness(decision, 3, liveSignal())).toBe(decision)
  })

  it('leaves reject decisions untouched', () => {
    const decision: PreStepDecision = { kind: 'reject' }
    expect(applySkillAwareness(decision, 1, liveSignal())).toBe(decision)
  })

  it('leaves aborted turns untouched', () => {
    const controller = new AbortController()
    controller.abort()
    const decision = enter([input('cancelled')])
    expect(applySkillAwareness(decision, 1, controller.signal)).toBe(decision)
  })

  it('skips an empty admitted-message list', () => {
    const decision = enter([])
    expect(applySkillAwareness(decision, 1, liveSignal())).toBe(decision)
  })

  it('is idempotent when a paper-skills message is already admitted', () => {
    const existing = createSkillAwarenessMessage()
    const decision = enter([input('hello'), existing, snapshot('runtime')])
    expect(applySkillAwareness(decision, 1, liveSignal())).toBe(decision)
  })

  it('is idempotent when the marker is already present under another source kind', () => {
    const existing = createUserMessage({
      content: [{ type: 'text', text: SKILL_AWARENESS_MARKER + '\n\nprevious' }],
      source: { kind: 'test-notice', form: 'notice', summary: 'prior reminder' },
    })
    const decision = enter([existing, input('hello')])
    expect(applySkillAwareness(decision, 1, liveSignal())).toBe(decision)
  })

  it('does not add a second reminder when applied twice to its own output', () => {
    const once = applySkillAwareness(enter([input('hello'), snapshot('runtime')]), 1, liveSignal())
    const twice = applySkillAwareness(once, 1, liveSignal())
    expect(twice).toBe(once)
    if (twice.kind !== 'enter') return
    expect(twice.messages.filter(message => message.source.kind === SKILL_AWARENESS_SOURCE_KIND)).toHaveLength(1)
  })

  it('creates a fresh message for each new turn', () => {
    const first = applySkillAwareness(enter([input('turn 1')]), 1, liveSignal())
    const second = applySkillAwareness(enter([input('turn 2')]), 1, liveSignal())
    if (first.kind !== 'enter' || second.kind !== 'enter') throw new Error('expected enter')
    const a = first.messages.at(-1)!
    const b = second.messages.at(-1)!
    expect(a).not.toBe(b)
    expect(a.id).not.toBe(b.id)
    expect(a.source).toEqual({ kind: SKILL_AWARENESS_SOURCE_KIND })
    expect(b.source).toEqual({ kind: SKILL_AWARENESS_SOURCE_KIND })
  })
})

describe('skill-awareness reminder copy', () => {
  const requiredSkills = [
    'design-skill-index',
    'paper-design',
    'paper-components',
    'paper-component-patterns',
    'paper-image-generation',
    'code-to-design',
    'design-to-code',
    'ui-research',
    'refactoring-ui',
    'visual-literacy',
    'apple-design',
    'emil-design-eng',
    'animate',
    'choreograph',
    'interaction-states',
    'no-ai-design-slop',
    'audit-ai-design-slop',
    'antislop-copywriting',
  ]
  const userInvokedSkills = ['ask-emil', 'learn-taste', 'pick-ui-library', 'prototype', 'review-animations']

  it('is compact, starts with the stable marker, and states the mandate', () => {
    expect(SKILL_AWARENESS_TEXT.startsWith(SKILL_AWARENESS_MARKER)).toBe(true)
    const words = SKILL_AWARENESS_TEXT.trim().split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token))
    expect(words.length).toBeGreaterThanOrEqual(130)
    expect(words.length).toBeLessThanOrEqual(170)
    expect(SKILL_AWARENESS_TEXT.length).toBeLessThan(1500)
    expect(SKILL_AWARENESS_TEXT).toContain('You MUST load them with the `skill` tool and follow them BEFORE any design, frontend/UI, or Paper work')
    expect(SKILL_AWARENESS_TEXT).toContain('never rely on memory or act first')
    expect(SKILL_AWARENESS_TEXT).toContain('This reminder repeats every turn by design')
  })

  it('routes to the real skills by job without dumping the catalog', () => {
    for (const skill of requiredSkills) {
      expect(BUNDLED_SKILLS).toContain(skill)
      expect(SKILL_AWARENESS_TEXT).toContain('`' + skill + '`')
    }
    expect(SKILL_AWARENESS_TEXT).toContain(`ships ${BUNDLED_SKILLS.length} skills`)
    expect(SKILL_AWARENESS_TEXT).toContain('Load `design-skill-index` first')
    expect(SKILL_AWARENESS_TEXT).toContain('before any `paper_*` tool')
    expect(SKILL_AWARENESS_TEXT).toContain('before any `paper-gen://` generation')
    expect(SKILL_AWARENESS_TEXT).toContain('never computer-use/GUI automation')
    expect(SKILL_AWARENESS_TEXT).toContain('Load only the 1–3 most relevant skills, then act')

    const nonSkillTokens = new Set(['skill', 'paper_*', 'paper-gen://'])
    const backticked = [...SKILL_AWARENESS_TEXT.matchAll(/`([^`]+)`/g)].map(match => match[1]!)
    const mentionedSkills = backticked.filter(token => !nonSkillTokens.has(token))
    for (const name of mentionedSkills) expect(BUNDLED_SKILLS).toContain(name)
    expect(mentionedSkills.length).toBeLessThan(BUNDLED_SKILLS.length / 2)
    // Every bundled skill exists on disk.
    for (const skill of requiredSkills) {
      expect(() => readFileSync(new URL(`../skills/${skill}/SKILL.md`, import.meta.url), 'utf8')).not.toThrow()
    }
  })

  it('names the user-invoked skills and forbids model invocation', () => {
    expect(SKILL_AWARENESS_TEXT).toContain('User-invoked only: never call')
    for (const skill of userInvokedSkills) {
      expect(BUNDLED_SKILLS).toContain(skill)
      expect(SKILL_AWARENESS_TEXT).toContain('`' + skill + '`')
      const body = readFileSync(new URL(`../skills/${skill}/SKILL.md`, import.meta.url), 'utf8')
      const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(body)?.[1] ?? ''
      expect(frontmatter).toMatch(/^disable-model-invocation:\s*true\s*$/m)
    }
    expect(SKILL_AWARENESS_TEXT).toContain('name them and ask the user if they fit')
  })

  it('derives its skill count dynamically', () => {
    expect(buildSkillAwarenessText(3)).toContain('ships 3 skills')
    expect(buildSkillAwarenessText(3)).toContain(SKILL_AWARENESS_MARKER)
    expect(SKILL_AWARENESS_TEXT).toBe(buildSkillAwarenessText())
  })

  it('reports the 73-skill bundle, including all new skills, with the routing index first', () => {
    expect(BUNDLED_SKILLS).toHaveLength(73)
    expect(BUNDLED_SKILLS[0]).toBe('design-skill-index')
    expect(BUNDLED_SKILLS).toContain('transitions-dev')
    expect(BUNDLED_SKILLS).toContain('make-interfaces-feel-better')
    expect(BUNDLED_SKILLS).toContain('ux-writing')
    expect(SKILL_AWARENESS_TEXT).toContain('ships 73 skills')
  })
})

/** Ask the OS for a free port, then release it so it starts closed (Paper unavailable). */
async function freePort(): Promise<number> {
  const probe = createServer()
  await new Promise<void>(resolve => probe.listen(0, '127.0.0.1', resolve))
  const { port } = probe.address() as AddressInfo
  await new Promise<void>(resolve => probe.close(() => resolve()))
  return port
}

const openServers: Server[] = []
afterEach(async () => {
  for (const server of openServers.splice(0)) await new Promise<void>(resolve => server.close(() => resolve()))
})

interface Mounted {
  ctx: Context
  dispose: () => Promise<void>
}

/** Mount the real plugin against an endpoint with no Paper Desktop behind it. */
async function mountPlugin(endpoint: string): Promise<Mounted> {
  const ctx = new Context()
  await ctx.plugin(SessionDataService, [])
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin(NativeToolRegistry)
  await ctx.plugin(CommandRuntime)
  await ctx.plugin(SkillRegistry)
  const fiber = await ctx.plugin(plugin as never, { endpoint, retryMs: 60_000, refreshMs: 0 } as never) as unknown as {
    dispose: () => Promise<void>
  }
  return { ctx, dispose: () => fiber.dispose() }
}

/** A scoped listener target whose filter rejects every context: only global hooks run. */
function foreignAgentScope(): object {
  return { [Context.filter]: () => false }
}

interface PreStepPayload {
  agent: { id: string }
  messages: UserMessage[]
  turn: number
  step: number
  signal: AbortSignal
  modelSelection: { provider: string; model: string }
}

/** Dispatch the real agent/pre-step waterfall, optionally under a foreign scope. */
function dispatchPreStep(
  ctx: Context,
  decision: PreStepDecision,
  options: { step?: number; signal?: AbortSignal; turn?: number } = {},
  scoped = false,
): Promise<PreStepDecision> {
  const payload: PreStepPayload = {
    agent: { id: 'test-agent' },
    messages: decision.kind === 'enter' ? [...decision.messages] : [],
    turn: options.turn ?? 1,
    step: options.step ?? 1,
    signal: options.signal ?? liveSignal(),
    modelSelection: { provider: 'test', model: 'test' },
  }
  const next = async (): Promise<PreStepDecision> => decision
  const events = ctx as unknown as {
    waterfall: (...args: unknown[]) => Promise<PreStepDecision>
  }
  return scoped
    ? events.waterfall(foreignAgentScope(), 'agent/pre-step', payload, next)
    : events.waterfall('agent/pre-step', payload, next)
}

describe('agent/pre-step hook registered by the plugin', () => {
  it('reminds every turn at step 1, even with Paper unavailable and under a foreign scope', async () => {
    const port = await freePort()
    const mounted = await mountPlugin(`http://127.0.0.1:${port}/mcp`)
    try {
      // Paper has no server here. Every new turn still gets one fresh reminder,
      // proving the hook is global and independent of Paper and the guide budget.
      for (let turn = 1; turn <= 4; turn++) {
        const user = input(`turn ${turn} request`)
        const decision = enter([user])
        const result = await dispatchPreStep(mounted.ctx, decision, { turn }, true)
        expect(result.kind).toBe('enter')
        if (result.kind !== 'enter') continue
        expect(result.messages).toHaveLength(2)
        expect(result.messages[0]).toBe(user)
        const injected = result.messages[1]!
        expect(injected.role).toBe('user')
        expect(injected.source).toEqual({ kind: 'paper-skills' })
        expect(textsOf(injected)).toEqual([SKILL_AWARENESS_TEXT])
        expect(textsOf(injected)[0]!.startsWith(SKILL_AWARENESS_MARKER)).toBe(true)
      }

      // Step 2 of a turn does not get another reminder.
      const stepTwo = await dispatchPreStep(mounted.ctx, enter([input('follow-up')]), { step: 2 })
      expect(stepTwo.kind === 'enter' && stepTwo.messages).toHaveLength(1)

      // Reject decisions are preserved by the hook.
      const reject: PreStepDecision = { kind: 'reject' }
      expect(await dispatchPreStep(mounted.ctx, reject)).toBe(reject)

      // Abort wins over injection.
      const controller = new AbortController()
      controller.abort()
      const aborted = enter([input('cancelled')])
      expect(await dispatchPreStep(mounted.ctx, aborted, { signal: controller.signal })).toBe(aborted)
    } finally {
      await mounted.dispose()
    }
  }, 30_000)

  it('inserts before a snapshot in the hooked decision and calls next() first', async () => {
    const port = await freePort()
    const mounted = await mountPlugin(`http://127.0.0.1:${port}/mcp`)
    try {
      const first = input('request')
      const snap = snapshot('runtime')
      const decision = enter([first, snap])
      const result = await dispatchPreStep(mounted.ctx, decision)
      expect(result.kind).toBe('enter')
      if (result.kind !== 'enter') return
      expect(result.messages[0]).toBe(first)
      expect(result.messages[1]!.source.kind).toBe('paper-skills')
      expect(result.messages[2]).toBe(snap)

      // The hook awaits next(): a downstream listener's decision is what it transforms.
      const downstream = enter([input('from next')])
      let nextCalls = 0
      const events = mounted.ctx as unknown as {
        waterfall: (...args: unknown[]) => Promise<PreStepDecision>
      }
      const payload: PreStepPayload = {
        agent: { id: 'test-agent' },
        messages: [input('from next')],
        turn: 9,
        step: 1,
        signal: liveSignal(),
        modelSelection: { provider: 'test', model: 'test' },
      }
      const hooked = await events.waterfall('agent/pre-step', payload, async () => {
        nextCalls++
        return downstream
      })
      expect(nextCalls).toBe(1)
      expect(hooked.kind === 'enter' && hooked.messages).toHaveLength(2)
      // Downstream sees the unmodified decision: next() ran before injection.
      expect(downstream.kind === 'enter' && downstream.messages).toHaveLength(1)
    } finally {
      await mounted.dispose()
    }
  }, 30_000)

  it('removes the listener on plugin disposal and does not stack hooks on reload', async () => {
    const port = await freePort()
    const endpoint = `http://127.0.0.1:${port}/mcp`
    const firstMount = await mountPlugin(endpoint)
    const base = enter([input('hello')])
    const before = await dispatchPreStep(firstMount.ctx, base, {}, true)
    expect(before.kind === 'enter' && before.messages).toHaveLength(2)

    await firstMount.dispose()

    // After disposal the hook is gone: dispatch returns the decision unchanged.
    const after = await dispatchPreStep(firstMount.ctx, base, {}, true)
    expect(after).toBe(base)

    // Mounting again registers exactly one hook, not a stacked duplicate.
    const secondMount = await mountPlugin(endpoint)
    try {
      const reloaded = await dispatchPreStep(secondMount.ctx, base, {}, true)
      expect(reloaded.kind).toBe('enter')
      if (reloaded.kind === 'enter') {
        expect(reloaded.messages).toHaveLength(2)
        expect(reloaded.messages.filter(m => m.source.kind === 'paper-skills')).toHaveLength(1)
      }
    } finally {
      await secondMount.dispose()
    }
  }, 30_000)
})
