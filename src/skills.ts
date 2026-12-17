/**
 * Paper design skills registered into a skill registry.
 *
 * Skill bodies live on disk as SKILL.md files (with frontmatter) and are read
 * at module load, so the bundled registry and the shipped files cannot drift.
 * paper-design is the tool + JSX workflow reference; paper-components is the
 * component-focused companion (props, slots, overrides, limits) and
 * paper-component-patterns is the recipe index with reference files.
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

interface BundledSkill {
  name: string
  description: string
}

const BUNDLED_SKILLS: readonly BundledSkill[] = [
  {
    name: 'code-to-design',
    description: "Generate a Paper design from the project's codebase — using its tokens, styles, and components as context.",
  },
  {
    name: 'design-to-code',
    description: "Turn a Paper design into production code using the project's existing conventions.",
  },
  {
    name: 'paper-design',
    description: 'Use when designing in Paper via paper_* tools. Tool reference, JSX workflow rules, and guide index — including Paper components.',
  },
  {
    name: 'paper-components',
    description: 'Use with paper-design when a Paper file has components or you are building reusable UI — authoring component code, props, slots, overrides, breaking changes, links, limits and data-driven patterns.',
  },
  {
    name: 'paper-component-patterns',
    description: 'Recipe index for building the proven Paper component patterns — reusable primitives, data-driven screens, variant galleries, design-system audits, spec sheets, and shader-backed decoration.',
  },
  {
    name: 'paper-image-generation',
    description: 'Use when a Paper task involves paper-gen:// generation — AI raster images, image edits with reference_nodes, GIF models, or Quiver 2.5 editable SVG. Covers the model catalogue, costs, URL contract, polling lifecycle, reading results, validation, and gotchas.',
  },
]

/** Root of the skills directory, used as a resourceBase for reference files. */
const SKILLS_ROOT = fileURLToPath(new URL('../skills', import.meta.url))

/** Read one on-disk skill body (§skills/<name>/SKILL.md§). */
function readSkillBody(name: string): string {
  return readFileSync(new URL(`../skills/${name}/SKILL.md`, import.meta.url), 'utf8')
}

/** Register the bundled paper design skills. Returns a disposer. */
export function applySkills(skills: SkillRegistryTarget): () => void {
  const disposers = BUNDLED_SKILLS.map(({ name, description }) => skills.register({
    name,
    description,
    source: 'bundled',
    content: readSkillBody(name),
    resourceBase: { kind: 'directory', path: `${SKILLS_ROOT}/${name}` },
  }))
  return () => { for (const dispose of disposers) dispose() }
}