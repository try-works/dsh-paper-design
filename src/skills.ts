/**
 * Bundled design skills registered into a skill registry.
 *
 * Skill bodies live on disk as SKILL.md files (with frontmatter) and are read
 * at module load. Descriptions and disable-model-invocation flags come from
 * each file's frontmatter, so the registry and the shipped skills cannot drift.
 *
 * Alongside the Paper-specific skills this bundles Emil Kowalski's general UI,
 * motion, and design-engineering skills (MIT) from emilkowalski/skills.
 *
 * @module dsh-paper-design/src/skills
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { SkillRegistration } from '@deepseek-ai/dsh-skill'

/** The slice of the skill registry this module needs. */
export interface SkillRegistryTarget {
  register(skill: SkillRegistration): () => void
}

/** Names of every skill this bundle registers, in catalog order (first is the routing index). */
export const BUNDLED_SKILLS: readonly string[] = [
  // Plugin-wide routing index (model-invocable). Keep first so the catalog leads with it.
  'design-skill-index',
  // Paper-specific skills in this plugin.
  'code-to-design',
  'design-to-code',
  'paper-design',
  'paper-components',
  'paper-component-patterns',
  'paper-image-generation',
  // Emil Kowalski's UI, motion, and design-engineering skills (MIT).
  'ui-research',
  'animate',
  'animate-expo',
  'animation-performance',
  'animation-vocabulary',
  'apple-design',
  'ask-emil',
  'ask-sonner',
  'break-ui',
  'choreograph',
  'emil-design-eng',
  'find-animation-opportunities',
  'fix-layout-shift',
  'gestures',
  'improve-animations',
  'interrupt-ui',
  'learn-taste',
  'mobile-native',
  'pick-ui-library',
  'prototype',
  'remove-animations',
  'review-animations',
  'write-swift',
  // Plugin-authored workflow orchestrating the five skills above.
  'polish',
  // Design-canon reference skills synthesized from source research.
  'swiss-grids',
  'bringhurst-typography',
  'visual-literacy',
  'albers-color',
  'wada-color',
  'rams-design',
  'rand-form-function',
  'ibm-design-guide',
  'vignelli-wayfinding',
  'sbb-design-system',
  'hara-designing-design',
  'tufte-information-design',
  'kare-icons',
  'norman-affordances',
  'krug-usability',
  'apple-hig',
  'inventing-on-principle',
  'fluid-interfaces',
  'refactoring-ui',
  'teenage-engineering',
  'bloomberg-density',
  'linear-keyboard-ui',
  'stripe-docs-checkout',
  'ai-for-ui',
  // Batuhan Karasakal's dimensional-icon skill (MIT), bundled with its scripts and examples.
  'dimensional-icons',
  // Additional Batuhan Karasakal interaction and interface skills (MIT), bundled with their scripts and examples.
  'table-behaviors',
  'hover-intent',
  'drag-physics',
  'toast-stack',
  'list-motion',
  'interaction-states',
  'surface-morph',
  'perceived-speed',
  'text-motion',
  'line-illustrations',
  'ui-casing',
  // Meng To's anti-AI-slop core skills (MIT).
  'no-ai-design-slop',
  'audit-ai-design-slop',
  // Miqdad Badjuber's anti-slop copywriting skill (MIT), bundled with its required core rules.
  'antislop-copywriting',
  // Jakub Antalik's Transitions.dev skill for ready-made CSS transitions — Transitions.dev License (not MIT), bundled verbatim with LICENSE.txt and NOTICE.md; may not be repackaged as a competing transitions library, motion pack, or animation kit.
  'transitions-dev',
  // Jakub Krehel's official Make Interfaces Feel Better skill for interface-polish details (MIT), bundled verbatim with its references, LICENSE and NOTICE.md.
  'make-interfaces-feel-better',
  // Batuhan Karasakal's ux-writing skill for interface copy, content design, glossaries and voice (MIT), bundled with its zero-dependency scripts, example, LICENSE and NOTICE.md.
  'ux-writing',
]

/** Root of the skills directory, used as a resourceBase for reference files. */
const SKILLS_ROOT = fileURLToPath(new URL('../skills', import.meta.url))

/** Read one on-disk skill body (§skills/<name>/SKILL.md§). */
function readSkillBody(name: string): string {
  return readFileSync(new URL(`../skills/${name}/SKILL.md`, import.meta.url), 'utf8')
}

/** Read a skill's routing metadata from its YAML frontmatter. */
function parseSkillFrontmatter(name: string, content: string): { description: string; modelInvocable: boolean } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content)
  if (match === null) throw new Error(`skill ${name}: missing YAML frontmatter`)
  const frontmatter = match[1]
  const lines = frontmatter.split(/\r?\n/)
  let description: string | undefined
  for (let i = 0; i < lines.length; i++) {
    const field = /^description:\s*(.*)$/.exec(lines[i])
    if (field === null) continue
    const inline = field[1].trim()
    if (inline.length > 0 && !/^[>|][+-]?$/.test(inline)) {
      description = inline.replace(/^(['"])(.*)\1$/, '$2').trim()
    } else {
      // YAML block scalar (folded ">" or literal "|"): collect the indented body.
      const parts: string[] = []
      for (let j = i + 1; j < lines.length; j++) {
        if (/^[ \t]/.test(lines[j])) parts.push(lines[j].trim())
        else if (lines[j].trim() === '') parts.push('')
        else break
      }
      description = parts.join(' ').replace(/\s+/g, ' ').trim()
    }
    break
  }
  if (description === undefined || description.length === 0) {
    throw new Error(`skill ${name}: missing frontmatter description`)
  }
  const modelInvocable = !/^disable-model-invocation:\s*true\s*$/m.test(frontmatter)
  return { description, modelInvocable }
}

/** Register the bundled skills. Returns a disposer. */
export function applySkills(skills: SkillRegistryTarget): () => void {
  const disposers = BUNDLED_SKILLS.map((name) => {
    const content = readSkillBody(name)
    const { description, modelInvocable } = parseSkillFrontmatter(name, content)
    return skills.register({
      name,
      description,
      source: 'bundled',
      content,
      resourceBase: { kind: 'directory', path: `${SKILLS_ROOT}/${name}` },
      ...(modelInvocable ? {} : { invocation: { modelInvocable: false, userInvocable: true } }),
    })
  })
  return () => { for (const dispose of disposers) dispose() }
}
