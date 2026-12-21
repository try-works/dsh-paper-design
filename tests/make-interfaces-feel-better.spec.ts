/**
 * make-interfaces-feel-better bundle integration: registry entry, folded
 * frontmatter description, resourceBase reference resolution, vendored file
 * completeness, Paper reference line, and MIT license/attribution.
 * No Paper or network needed.
 */
import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillRegistration } from '@deepseek-ai/dsh-skill'
import { BUNDLED_SKILLS, applySkills } from '../src/skills.ts'
import { SKILL_AWARENESS_TEXT, buildSkillAwarenessText } from '../src/skill-awareness.ts'

const SKILL_DIR = fileURLToPath(new URL('../skills/make-interfaces-feel-better/', import.meta.url))
const PAPER_REFERENCE_LINE = '> **Paper reference:** [Make Interfaces Feel Better — before/after exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa8).'
const DESCRIPTION = 'Polish an existing interface or component when it feels off, jumps between states, looks uneven or responds awkwardly. Use for visual details, interaction feedback, typography, icons, surfaces and motion, or a quick or full UI polish review.'
const REFERENCES = [
  'animations.md', 'feedback.md', 'icons.md', 'interactions.md',
  'performance.md', 'review.md', 'surfaces.md', 'typography.md',
]

/** Register the real bundle into an in-memory registry and return the registrations. */
function registerBundle(): SkillRegistration[] {
  const registrations: SkillRegistration[] = []
  const dispose = applySkills({
    register(skill) {
      registrations.push(skill)
      return () => {}
    },
  })
  dispose()
  return registrations
}

describe('make-interfaces-feel-better bundled skill', () => {
  const registrations = registerBundle()
  const skill = registrations.find(entry => entry.name === 'make-interfaces-feel-better')

  it('is registered in the final 73-skill bundle alongside transitions-dev and ux-writing', () => {
    expect(BUNDLED_SKILLS).toHaveLength(73)
    expect(BUNDLED_SKILLS[0]).toBe('design-skill-index')
    expect(BUNDLED_SKILLS).toContain('transitions-dev')
    expect(BUNDLED_SKILLS).toContain('make-interfaces-feel-better')
    expect(registrations.map(entry => entry.name)).toEqual([...BUNDLED_SKILLS])
    expect(registrations).toHaveLength(73)
  })

  it('parses its folded YAML frontmatter description and stays model-invocable', () => {
    expect(skill).toBeDefined()
    if (skill === undefined) return
    expect(skill.source).toBe('bundled')
    expect(skill.description).toBe(DESCRIPTION)
    // No disable-model-invocation flag: the skill is model-invocable.
    expect(skill.invocation).toBeUndefined()
    const raw = readFileSync(new URL('../skills/make-interfaces-feel-better/SKILL.md', import.meta.url), 'utf8')
    expect(skill.content).toBe(raw)
    expect(raw).toMatch(/^description: >-\n(?:  .+\n)+---/m)
  })

  it('makes the every-turn awareness copy report the final 73-skill count', () => {
    expect(SKILL_AWARENESS_TEXT).toContain('ships 73 skills')
    expect(SKILL_AWARENESS_TEXT).toBe(buildSkillAwarenessText(73))
  })

  it('resolves every reference and the agent metadata through its resourceBase directory', () => {
    expect(skill).toBeDefined()
    if (skill === undefined) return
    expect(skill.resourceBase.kind).toBe('directory')
    const base = resolve(skill.resourceBase.path as string)
    expect(base).toBe(resolve(SKILL_DIR))
    expect(existsSync(join(base, 'SKILL.md'))).toBe(true)
    expect(existsSync(join(base, 'LICENSE'))).toBe(true)
    expect(existsSync(join(base, 'NOTICE.md'))).toBe(true)
    expect(existsSync(join(base, 'agents', 'openai.yaml'))).toBe(true)

    const linked = new Set(
      [...skill.content.matchAll(/\]\(([^)]+\.md)\)/g)].map(match => match[1]!),
    )
    expect([...linked].sort()).toEqual([...REFERENCES].sort())
    for (const ref of linked) {
      const full = join(base, ref)
      expect(existsSync(full), ref).toBe(true)
      expect(statSync(full).size, ref).toBeGreaterThan(0)
    }
    for (const ref of REFERENCES) expect(existsSync(join(base, ref)), ref).toBe(true)
  })

  it('vendors the complete upstream folder verbatim: 10 files plus LICENSE and NOTICE', () => {
    const entries = readdirSync(SKILL_DIR).sort()
    expect(entries).toEqual([
      'LICENSE', 'NOTICE.md', 'SKILL.md', 'agents', 'animations.md', 'feedback.md',
      'icons.md', 'interactions.md', 'performance.md', 'review.md', 'surfaces.md', 'typography.md',
    ])
    expect(readdirSync(join(SKILL_DIR, 'agents'))).toEqual(['openai.yaml'])
    const metadata = readFileSync(join(SKILL_DIR, 'agents', 'openai.yaml'), 'utf8')
    expect(metadata).toContain('display_name: "Make Interfaces Feel Better"')
    // 10 upstream files + upstream root LICENSE + NOTICE.md = 12 files.
    let fileCount = 0
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else fileCount++
      }
    }
    walk(SKILL_DIR)
    expect(fileCount).toBe(12)
  })

  it('adds only the one-line Paper reference after the upstream heading', () => {
    const content = readFileSync(join(SKILL_DIR, 'SKILL.md'), 'utf8')
    expect(content).toContain('# Details that make interfaces feel better\n' + PAPER_REFERENCE_LINE + '\n\nStart with the moment that feels wrong.')
    expect(content).toContain('## Core Principles')
    for (let n = 1; n <= 8; n++) expect(content).toContain(`### ${n}. `)
    expect(content).toContain('### 8. Verify at real speed')
    expect(content).toContain('## Review Output Format')
    expect(content).toContain('up to 5 high or medium findings')
    expect(content).toContain('up to 15 findings')
    expect(content).toContain('Never fill a quota.')
  })

  it('ships the upstream MIT License with Jakub Krehel copyright', () => {
    const license = readFileSync(join(SKILL_DIR, 'LICENSE'), 'utf8')
    expect(license.startsWith('MIT License\n\nCopyright (c) 2026 Jakub Krehel\n')).toBe(true)
    expect(license).toContain('Permission is hereby granted, free of charge')
  })

  it('records upstream URL, author, commit, MIT license and changes in NOTICE.md', () => {
    const notice = readFileSync(join(SKILL_DIR, 'NOTICE.md'), 'utf8')
    expect(notice).toContain('https://github.com/jakubkrehel/make-interfaces-feel-better')
    expect(notice).toContain('Jakub Krehel')
    expect(notice).toContain('2a1d3affe5ba207b68e084feef52b3254e9f7485')
    expect(notice).toContain('MIT License')
    expect(notice).toContain('Changes for dsh-paper-design')
    expect(notice).toContain(PAPER_REFERENCE_LINE)
  })
})
