/**
 * Every-turn skill-awareness hook.
 *
 * Registers a global `agent/pre-step` waterfall listener that injects one
 * compact reminder as a user-role context message at the first step of every
 * new turn. The reminder is independent of the Paper MCP connection, the
 * early-turn full-guide budget and /paper-reconnect: it is present for every
 * turn of every agent (including subagents and later sessions) for as long as
 * the plugin is loaded.
 *
 * @module dsh-paper-design/src/skill-awareness
 */

import type { Context } from '@deepseek-ai/cordis'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
// Type-only import activates the cordis Events augmentation for `agent/pre-step`.
import type {} from '@deepseek-ai/dsh-agent'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import type { UserMessage } from '@deepseek-ai/dsh-llm'
import { BUNDLED_SKILLS } from './skills.ts'

/**
 * Source kind of the every-turn skill reminder. Distinct from `paper-design`
 * (deferred Paper tool context) so consumers and idempotency checks can tell
 * the two apart.
 */
export const SKILL_AWARENESS_SOURCE_KIND = 'paper-skills'

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    /** Every-turn skill-awareness reminder injected by this bundle. */
    'paper-skills': { kind: 'paper-skills' }
  }
}

/** Stable heading that opens the injected reminder (also the idempotency marker). */
export const SKILL_AWARENESS_MARKER = '## dsh-paper-design — skill reminder (injected every turn)'

/**
 * Build the compact reminder copy. The bundled skill count is read from the
 * real registration list so the copy cannot drift from what ships.
 * @param skillCount - number of bundled skills, defaulting to the real list.
 * @returns the full reminder text.
 */
export function buildSkillAwarenessText(skillCount: number = BUNDLED_SKILLS.length): string {
  return `${SKILL_AWARENESS_MARKER}

This bundle ships ${skillCount} skills for design, frontend, and Paper. You MUST load them with the \`skill\` tool and follow them BEFORE any design, frontend/UI, or Paper work — never rely on memory or act first.
- Unsure which applies? Load \`design-skill-index\` first; it maps every bundled skill by job.
- Paper: load \`paper-design\` before any \`paper_*\` tool; add \`paper-components\` for components, slots, and overrides, \`paper-component-patterns\` for proven recipes, and \`paper-image-generation\` before any \`paper-gen://\` generation. For Paper reviews use Paper MCP screenshots and structure, never computer-use/GUI automation.
- Frontend/UI: load matching skills — \`code-to-design\`/\`design-to-code\` to bridge code and Paper, \`ui-research\`, direction lenses such as \`refactoring-ui\`, \`visual-literacy\`, \`apple-design\`, and \`emil-design-eng\`, motion skills such as \`animate\`, \`choreograph\`, and \`interaction-states\`, and quality gates \`no-ai-design-slop\`, \`audit-ai-design-slop\`, and \`antislop-copywriting\`.
- User-invoked only: never call \`ask-emil\`, \`learn-taste\`, \`pick-ui-library\`, \`prototype\`, or \`review-animations\` yourself; name them and ask the user if they fit.
Load only the 1–3 most relevant skills, then act. This reminder repeats every turn by design.`
}

/** The reminder text injected into every new turn. */
export const SKILL_AWARENESS_TEXT: string = buildSkillAwarenessText()

/** Create one fresh, frozen user-role reminder message. */
export function createSkillAwarenessMessage(): UserMessage {
  return createUserMessage({
    content: [{ type: 'text', text: SKILL_AWARENESS_TEXT }],
    source: { kind: SKILL_AWARENESS_SOURCE_KIND },
  })
}

/** Whether an admitted message already carries the skill reminder. */
function isSkillAwarenessMessage(message: UserMessage): boolean {
  if (message.source.kind === SKILL_AWARENESS_SOURCE_KIND) return true
  return message.content.some(block => block.type === 'text' && block.text.includes(SKILL_AWARENESS_MARKER))
}

/**
 * Insert the skill reminder into one `agent/pre-step` decision.
 *
 * Pure and non-mutating: returns the same decision unless this is step 1 of a
 * turn that is entering with admitted messages, has not been aborted, and does
 * not already carry a reminder. The new message goes after the admitted input
 * messages and before the first context snapshot, or at the end when there is
 * no snapshot.
 * @param decision - the decision returned by `await next()`.
 * @param step - the proposed step within the turn (inject only at step 1).
 * @param signal - the current turn's cancellation signal.
 * @returns the original decision or a new one including the reminder.
 */
export function applySkillAwareness(
  decision: PreStepDecision,
  step: number,
  signal: { readonly aborted: boolean },
): PreStepDecision {
  if (step !== 1) return decision
  if (signal.aborted) return decision
  if (decision.kind !== 'enter') return decision
  const admitted = decision.messages
  if (admitted.length === 0) return decision
  if (admitted.some(isSkillAwarenessMessage)) return decision
  const snapshot = admitted.findIndex(message => 'form' in message.source && message.source.form === 'snapshot')
  const at = snapshot === -1 ? admitted.length : snapshot
  return {
    ...decision,
    messages: [...admitted.slice(0, at), createSkillAwarenessMessage(), ...admitted.slice(at)],
  }
}

/**
 * Register the every-turn skill-awareness hook on a context.
 *
 * Uses `{ prepend: true, global: true }` so every agent (including subagents
 * and later sessions) passes through the reminder before other pre-step
 * listeners, without depending on the Paper connection or the guide budget.
 * @param ctx - the plugin context.
 * @returns a disposer that removes the listener.
 */
export function installSkillAwareness(ctx: Context): () => void {
  return ctx.on('agent/pre-step', async ({ step, signal }, next) => {
    const decision = await next()
    return applySkillAwareness(decision, step, signal)
  }, { prepend: true, global: true })
}
