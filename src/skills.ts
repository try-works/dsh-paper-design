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

const BUNDLED_SKILLS: readonly string[] = [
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
  const description = /^description:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim()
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
