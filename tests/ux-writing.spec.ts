/**
 * ux-writing bundle integration: registry entry, long frontmatter
 * description, resourceBase resolution, vendored completeness, Paper reference
 * line, MIT license/attribution, and smoke checks for the bundled runtime.
 * No Paper or network needed.
 */
import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { SkillRegistration } from '@deepseek-ai/dsh-skill'
import { BUNDLED_SKILLS, applySkills } from '../src/skills.ts'
import { SKILL_AWARENESS_TEXT, buildSkillAwarenessText } from '../src/skill-awareness.ts'

const SKILL_DIR = fileURLToPath(new URL('../skills/ux-writing/', import.meta.url))
const PAPER_REFERENCE_LINE = '> **Paper reference:** [UX Writing — before/after exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa8).'
const SUPPORT_FILES = [
  'LICENSE', 'NOTICE.md', 'SKILL.md', 'agents/openai.yaml',
  'examples/ux-writing.json', 'scripts/check-ux-writing.mjs', 'scripts/ux-writing.js',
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

/** List every file under a directory as slash-separated relative paths. */
function listFiles(dir: string, root = dir): string[] {
  const files: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...listFiles(full, root))
    else files.push(relative(root, full))
  }
  return files.sort()
}

describe('ux-writing bundled skill', () => {
  const registrations = registerBundle()
  const skill = registrations.find(entry => entry.name === 'ux-writing')
  const raw = readFileSync(join(SKILL_DIR, 'SKILL.md'), 'utf8')

  it('is registered in the final 73-skill bundle alongside the 0.4.0 additions', () => {
    expect(BUNDLED_SKILLS).toHaveLength(73)
    expect(BUNDLED_SKILLS[0]).toBe('design-skill-index')
    expect(BUNDLED_SKILLS).toContain('transitions-dev')
    expect(BUNDLED_SKILLS).toContain('make-interfaces-feel-better')
    expect(BUNDLED_SKILLS).toContain('ux-writing')
    expect(registrations.map(entry => entry.name)).toEqual([...BUNDLED_SKILLS])
    expect(registrations).toHaveLength(73)
  })

  it('parses its long single-line frontmatter description and stays model-invocable', () => {
    expect(skill).toBeDefined()
    if (skill === undefined) return
    expect(skill.source).toBe('bundled')
    expect(skill.description).toMatch(/^Write and review the words in an interface like a senior content designer/)
    expect(skill.description.length).toBeGreaterThan(2000)
    expect(skill.description).toContain('Intl.PluralRules')
    expect(skill.description).toContain('lint, fix, confirm, error, empty, toast, button, plural, glossary, scan, overlay')
    expect(skill.description).not.toContain('\n')
    // No disable-model-invocation flag: the skill is model-invocable.
    expect(skill.invocation).toBeUndefined()
    expect(skill.content).toBe(raw)
    expect(raw).toMatch(/^---\nname: ux-writing\ndescription: .+\n---\n/)
  })

  it('makes the every-turn awareness copy report the final 73-skill count', () => {
    expect(SKILL_AWARENESS_TEXT).toContain('ships 73 skills')
    expect(SKILL_AWARENESS_TEXT).toBe(buildSkillAwarenessText(73))
  })

  it('resolves SKILL.md, scripts, example, metadata, license and notice through resourceBase', () => {
    expect(skill).toBeDefined()
    if (skill === undefined) return
    expect(skill.resourceBase.kind).toBe('directory')
    const base = resolve(skill.resourceBase.path as string)
    expect(base).toBe(resolve(SKILL_DIR))
    for (const file of SUPPORT_FILES) {
      const full = join(base, file)
      expect(existsSync(full), file).toBe(true)
      expect(statSync(full).isFile(), file).toBe(true)
      expect(statSync(full).size, file).toBeGreaterThan(0)
    }
    // The skill body points at these <this-skill> resources by relative path.
    for (const ref of ['scripts/check-ux-writing.mjs', 'scripts/ux-writing.js', 'examples/ux-writing.json']) {
      expect(skill.content, ref).toContain(ref)
    }
    // The only markdown link is the Paper reference; the scripts reference each other beside themselves.
    const checker = readFileSync(join(base, 'scripts/check-ux-writing.mjs'), 'utf8')
    expect(checker).toContain('ux-writing.js')
  })

  it('vendors the complete upstream folder: 5 files plus upstream LICENSE and NOTICE', () => {
    expect(listFiles(SKILL_DIR)).toEqual([...SUPPORT_FILES].sort())
    // Upstream sizes for the unchanged support files, copied verbatim from the pinned tree.
    expect(statSync(join(SKILL_DIR, 'LICENSE')).size).toBe(1074)
    expect(statSync(join(SKILL_DIR, 'agents/openai.yaml')).size).toBe(169)
    expect(statSync(join(SKILL_DIR, 'examples/ux-writing.json')).size).toBe(397)
    expect(statSync(join(SKILL_DIR, 'scripts/check-ux-writing.mjs')).size).toBe(19711)
    expect(statSync(join(SKILL_DIR, 'scripts/ux-writing.js')).size).toBe(31450)
  })

  it('adds only the one-line Paper reference after the upstream heading', () => {
    expect(raw).toContain('# UX writing\n' + PAPER_REFERENCE_LINE + '\n\nMost interface copy is written last')
    // The upstream structure is intact: moments, style, workflow, runtime and checker references.
    for (const heading of ['## The moments', '## The style', '## Workflow', '## Runtime reference', '## Checker reference']) {
      expect(raw).toContain(heading)
    }
    expect(raw).toContain('Intl.PluralRules')
    expect(raw).toContain('Never "Are you sure?".')
  })

  it('ships the upstream MIT License with Batuhan Karasakal copyright', () => {
    const license = readFileSync(join(SKILL_DIR, 'LICENSE'), 'utf8')
    expect(license.startsWith('MIT License\n\nCopyright (c) 2026 Batuhan Karasakal\n')).toBe(true)
    expect(license).toContain('Permission is hereby granted, free of charge')
  })

  it('records source URL, author, commit, MIT license and changes in NOTICE.md', () => {
    const notice = readFileSync(join(SKILL_DIR, 'NOTICE.md'), 'utf8')
    expect(notice).toContain('https://www.itsbatu.com/skills/ux-writing/')
    expect(notice).toContain('https://github.com/batuhankarasakal/Skills')
    expect(notice).toContain('Batuhan Karasakal')
    expect(notice).toContain('13b8cc03768e03fa30c6b4f65ff233ab5667dac5')
    expect(notice).toContain('MIT License')
    expect(notice).toContain('Changes for dsh-paper-design')
    expect(notice).toContain(PAPER_REFERENCE_LINE)
  })

  it('bundles a valid example glossary and a working zero-dependency builder/linter', async () => {
    const example = JSON.parse(readFileSync(join(SKILL_DIR, 'examples/ux-writing.json'), 'utf8'))
    expect(Object.keys(example.terms).length).toBeGreaterThan(0)
    expect(example.terms['sign in']).toContain('log in')
    expect(Array.isArray(example.names) && example.names.includes('Acme')).toBe(true)
    expect(Array.isArray(example.ignore) && example.ignore.length).toBeGreaterThan(0)

    const runtime = await import(pathToFileURL(join(SKILL_DIR, 'scripts/ux-writing.js')).href) as Record<string, (...args: never[]) => unknown>
    for (const name of ['button', 'confirm', 'error', 'empty', 'toast', 'plural', 'lint', 'fix', 'glossary', 'scan', 'overlay']) {
      expect(typeof runtime[name], name).toBe('function')
    }
    expect((runtime.button as (verb: string, thing?: string) => unknown)('Save', 'changes')).toBe('Save changes')
    expect((runtime.error as (spec: object) => { message: string })({ what: 'Your card was declined', fix: 'Try another card or contact your bank' }).message)
      .toBe('Your card was declined. Try another card or contact your bank.')
    expect((runtime.confirm as (spec: object) => { title: string; confirm: string })({ verb: 'delete', thing: 'Q4 roadmap', kind: 'project', consequence: 'its 12 pages and 38 comments' }))
      .toMatchObject({ title: 'Delete “Q4 roadmap”?', confirm: 'Delete project' })
    expect((runtime.plural as (n: number, forms: object) => unknown)(2, { one: 'file', other: 'files' })).toBe('2 files')
    expect((runtime.fix as (text: string, opts: object) => unknown)('Delete Account', { role: 'button' })).toBe('Delete account')
    const findings = runtime.lint as (text: string, opts: object) => { rule: string }[]
    expect(findings('OK', { role: 'button' }).map(item => item.rule)).toContain('vague-button')
  })
})
