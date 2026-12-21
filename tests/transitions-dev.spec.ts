/**
 * transitions-dev bundle integration: registry entry, long frontmatter
 * description, resourceBase reference resolution, vendored file completeness,
 * Paper reference line, and license/attribution. No Paper or network needed.
 */
import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { SkillRegistration } from '@deepseek-ai/dsh-skill'
import { BUNDLED_SKILLS, applySkills } from '../src/skills.ts'
import { SKILL_AWARENESS_TEXT, buildSkillAwarenessText } from '../src/skill-awareness.ts'

const SKILL_DIR = fileURLToPath(new URL('../skills/transitions-dev/', import.meta.url))
const PAPER_REFERENCE_LINE = '> **Paper reference:** [Transitions.dev — before/after exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa8).'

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

describe('transitions-dev bundled skill', () => {
  const registrations = registerBundle()
  const skill = registrations.find(entry => entry.name === 'transitions-dev')

  it('is registered in the 73-skill bundle with design-skill-index first', () => {
    expect(BUNDLED_SKILLS).toHaveLength(73)
    expect(BUNDLED_SKILLS[0]).toBe('design-skill-index')
    expect(BUNDLED_SKILLS).toContain('transitions-dev')
    expect(registrations.map(entry => entry.name)).toEqual([...BUNDLED_SKILLS])
    expect(registrations).toHaveLength(73)
  })

  it('parses its long single-line frontmatter description, license note and model invocation', () => {
    expect(skill).toBeDefined()
    if (skill === undefined) return
    expect(skill.source).toBe('bundled')
    expect(skill.description).toMatch(/^Production-ready CSS transitions for web apps\./)
    expect(skill.description.length).toBeGreaterThan(2000)
    expect(skill.description).toContain('transitions reveal, transitions review, transitions apply, transitions refine')
    // The license field stays in frontmatter, not in the parsed description.
    expect(skill.description).not.toContain('license:')
    // No disable-model-invocation flag: the skill is model-invocable.
    expect(skill.invocation).toBeUndefined()
    const raw = readFileSync(new URL('../skills/transitions-dev/SKILL.md', import.meta.url), 'utf8')
    expect(skill.content).toBe(raw)
    expect(raw).toContain('license: Free for personal and commercial use; see LICENSE.txt (no redistribution of the library itself)')
  })

  it('makes the every-turn awareness copy report the real 73-skill count', () => {
    expect(SKILL_AWARENESS_TEXT).toContain('ships 73 skills')
    expect(SKILL_AWARENESS_TEXT).toBe(buildSkillAwarenessText(73))
  })

  it('resolves SKILL.md and every linked reference through its resourceBase directory', () => {
    expect(skill).toBeDefined()
    if (skill === undefined) return
    expect(skill.resourceBase.kind).toBe('directory')
    const base = resolve(skill.resourceBase.path as string)
    expect(base).toBe(resolve(SKILL_DIR))
    expect(existsSync(join(base, 'SKILL.md'))).toBe(true)
    expect(existsSync(join(base, '_root.css'))).toBe(true)
    expect(existsSync(join(base, 'LICENSE.txt'))).toBe(true)
    expect(existsSync(join(base, 'NOTICE.md'))).toBe(true)

    const localLinks = new Set(
      [...skill.content.matchAll(/\]\(\.\/([^)]+)\)/g)].map(match => match[1]!),
    )
    // 51 numbered quick-reference links plus _root.css resolve under resourceBase.
    expect(localLinks.size).toBe(52)
    for (const link of localLinks) {
      const full = join(base, link)
      expect(existsSync(full), link).toBe(true)
      expect(statSync(full).size, link).toBeGreaterThan(0)
    }
  })

  it('vendors all 54 numbered references, _root.css, LICENSE.txt and SKILL.md, plus the notice', () => {
    const entries = readdirSync(SKILL_DIR).sort()
    // 57 upstream files (SKILL.md, 54 numbered references, _root.css, LICENSE.txt) + NOTICE.md.
    expect(entries).toHaveLength(58)
    const numbered = entries.filter(entry => /^\d{2}-[a-z0-9-]+\.md$/.test(entry))
    expect(numbered).toHaveLength(54)
    expect(numbered[0]).toBe('01-card-resize.md')
    expect(numbered.at(-1)).toBe('54-table-sort-reorder.md')
    // Upstream leaves three numbered references out of the SKILL.md quick-reference links
    // and still ships them; the complete set must be vendored.
    const linked = new Set(
      [...constContent().matchAll(/\]\(\.\/([^)]+)\)/g)].map(match => match[1]!),
    )
    expect(numbered.filter(entry => !linked.has(entry))).toEqual(['33-text-morph.md', '34-text-swap-soft.md', '35-donut-chart.md'])
    expect(entries.filter(entry => !/^\d{2}-/.test(entry))).toEqual([
      'LICENSE.txt', 'NOTICE.md', 'SKILL.md', '_root.css',
    ])
  })

  it('adds only the one-line Paper reference after the upstream heading', () => {
    const content = constContent()
    expect(content).toContain('# Transitions.dev\n' + PAPER_REFERENCE_LINE + '\n\nFifty-one portable CSS transitions')
    // The rest of the upstream structure is intact: commands and motion tokens.
    expect(content).toContain('## Motion tokens')
    for (const command of ['reveal', 'review', 'apply', 'refine']) {
      expect(content).toContain('### transitions ' + command)
    }
    expect(content).toContain('--duration-very-slow')
    expect(content).toContain('prefers-reduced-motion')
  })

  it('ships the Transitions.dev License intact and not MIT', () => {
    const license = readFileSync(join(SKILL_DIR, 'LICENSE.txt'), 'utf8')
    expect(license.startsWith('Transitions.dev License\nCopyright (c) 2026 Jakub Antalik / Transitions.dev')).toBe(true)
    expect(license).toContain('you may not repackage, resell, or publish the collection')
    expect(license).toContain('This skill is free for everyone, including companies, and needs no plan.')
    expect(license).not.toMatch(/MIT License/)
  })

  it('records upstream URL, author, commit, license and changes in NOTICE.md', () => {
    const notice = readFileSync(join(SKILL_DIR, 'NOTICE.md'), 'utf8')
    expect(notice).toContain('https://github.com/Jakubantalik/transitions.dev')
    expect(notice).toContain('Jakub Antalik')
    expect(notice).toContain('c9e195088f3d7018d29f859e0e6d1d7d8634355a')
    expect(notice).toContain('Transitions.dev License')
    expect(notice).toContain('not MIT')
    expect(notice).toContain('Changes for dsh-paper-design')
    expect(notice).toContain(PAPER_REFERENCE_LINE)
  })
})

function constContent(): string {
  return readFileSync(join(SKILL_DIR, 'SKILL.md'), 'utf8')
}
