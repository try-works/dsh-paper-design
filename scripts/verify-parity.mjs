// Parity verification against the Cursor Paper plugin skills + pi reference.
// Usage: node scripts/verify-parity.mjs
import { readFile, access, readdir } from 'node:fs/promises'

const CURSOR_BASE = 'C:/Users/erikb/.cursor/plugins/cache/cursor-public/paper-desktop/c6a6f668d2d1d9660f60803e5922a6aca4ccc3fd'

async function exists(p) {
  try { await access(p); return true } catch { return false }
}

let failures = 0
function check(name, cond, detail) {
  if (cond) console.log('OK ', name)
  else { console.error('FAIL', name, detail ?? ''); failures++ }
}

// Our on-disk skill bodies
const ourCode = await readFile('skills/code-to-design/SKILL.md', 'utf8')
const ourDesign = await readFile('skills/design-to-code/SKILL.md', 'utf8')

check('code-to-design has frontmatter name', /^---\s*\nname: code-to-design\s*\n/.test(ourCode))
check('code-to-design has ensure-Paper line', ourCode.includes('ensure Paper Desktop is running with a file open'))
check('design-to-code has frontmatter name', /^---\s*\nname: design-to-code\s*\n/.test(ourDesign))
check('design-to-code has ensure-Paper line', ourDesign.includes('ensure Paper Desktop is running with a file open'))

// Cursor reference bodies (if present)
const cursorCode = await exists(CURSOR_BASE + '/skills/code-to-design/SKILL.md')
const cursorDesign = await exists(CURSOR_BASE + '/skills/design-to-code/SKILL.md')
if (cursorCode && cursorDesign) {
  const cc = await readFile(CURSOR_BASE + '/skills/code-to-design/SKILL.md', 'utf8')
  const cd = await readFile(CURSOR_BASE + '/skills/design-to-code/SKILL.md', 'utf8')
  check('code-to-design body matches Cursor', cc.trim() === ourCode.trim())
  check('design-to-code body matches Cursor', cd.trim() === ourDesign.trim())
} else {
  console.log('NOTE: Cursor plugin skills not found; skipped verbatim body comparison')
}

// Component-aware skill files must exist and carry frontmatter.
const ourPaperDesign = await readFile('skills/paper-design/SKILL.md', 'utf8')
const ourComponents = await readFile('skills/paper-components/SKILL.md', 'utf8')
check('paper-design has frontmatter name', /^---\s*\nname: paper-design\s*\n/.test(ourPaperDesign))
check('paper-design covers components', ourPaperDesign.includes('paper_write_jsx_component') && ourPaperDesign.includes('components/creating'))
check('paper-components has frontmatter name', /^---\s*\nname: paper-components\s*\n/.test(ourComponents))
check('paper-components covers props and slots', ourComponents.includes('paper_update_props') && ourComponents.includes('slot'))

// Pattern recipe pack: index + six reference files.
const ourPatterns = await readFile('skills/paper-component-patterns/SKILL.md', 'utf8')
check('paper-component-patterns has frontmatter name', /^---\s*\nname: paper-component-patterns\s*\n/.test(ourPatterns))
const patternRefs = [
  '01-reusable-primitives.md',
  '02-data-driven-screen.md',
  '03-variant-gallery.md',
  '04-design-system-audit.md',
  '05-spec-sheet.md',
  '06-shader-decoration.md',
  '07-quiver-svg-generation.md',
]
for (const ref of patternRefs) {
  const ok = await access('skills/paper-component-patterns/references/' + ref).then(() => true, () => false)
  check('pattern reference exists: ' + ref, ok && ourPatterns.includes(ref))
}
const quiverRecipe = await readFile('skills/paper-component-patterns/references/07-quiver-svg-generation.md', 'utf8')
check('quiver recipe covers the verified workflow', quiverRecipe.includes('quiver-arrow-edit') && quiverRecipe.includes('imageGeneration') && quiverRecipe.includes('reference_nodes'))

// Dedicated generation skill (paper-gen:// images, edits, GIF, Quiver SVG).
const generationSkill = await readFile('skills/paper-image-generation/SKILL.md', 'utf8')
check('paper-image-generation has frontmatter name', /^---\s*\nname: paper-image-generation\s*\n/.test(generationSkill))
check('generation skill covers models and lifecycle', generationSkill.includes('paper-gen://') && generationSkill.includes('quiver-arrow') && generationSkill.includes('imageGeneration'))
check('generation skill warns about usage', generationSkill.includes('spends') && generationSkill.includes('only when the user explicitly asked'))

// ui-research: merged MIT skill (emilkowalski/skills) with a Paper Scratchpad workflow.
const uiResearch = await readFile('skills/ui-research/SKILL.md', 'utf8')
check('ui-research has frontmatter name', /^---\s*\nname: ui-research\s*\n/.test(uiResearch))
check('ui-research has the Paper Scratchpad workflow', uiResearch.includes('Paper Scratchpad') && uiResearch.includes('paper_list_resources') && uiResearch.includes('paper_create_page'))
check('ui-research has Emil Kowalski attribution', uiResearch.includes('Emil Kowalski'))
const uiResearchLicense = await readFile('skills/ui-research/LICENSE', 'utf8')
check('ui-research LICENSE is MIT with copyright', uiResearchLicense.includes('MIT License') && uiResearchLicense.includes('Emil Kowalski'))
const uiResearchNotice = await readFile('skills/ui-research/NOTICE.md', 'utf8')
check('ui-research NOTICE records the source and modifications', uiResearchNotice.includes('emilkowalski/skills') && uiResearchNotice.includes('Changes for dsh-paper-design'))

// Entire Emil Kowalski skills repo (23 skills incl. ui-research): frontmatter + MIT attribution per skill.
const emilSkills = [
  'ui-research', 'animate', 'animate-expo', 'animation-performance', 'animation-vocabulary', 'apple-design',
  'ask-emil', 'ask-sonner', 'break-ui', 'choreograph', 'emil-design-eng', 'find-animation-opportunities',
  'fix-layout-shift', 'gestures', 'improve-animations', 'interrupt-ui', 'learn-taste', 'mobile-native',
  'pick-ui-library', 'prototype', 'remove-animations', 'review-animations', 'write-swift',
]
for (const name of emilSkills) {
  const body = await readFile(`skills/${name}/SKILL.md`, 'utf8')
  check('Bundled Emil skill frontmatter: ' + name, new RegExp('^---\\s*\\nname: ' + name + '\\s*\\n').test(body))
  const lic = await readFile(`skills/${name}/LICENSE`, 'utf8')
  const notice = await readFile(`skills/${name}/NOTICE.md`, 'utf8')
  check('Bundled Emil skill attribution: ' + name, lic.includes('MIT License') && lic.includes('Emil Kowalski') && notice.includes('emilkowalski/skills'))
}
const skillsSource = await readFile('src/skills.ts', 'utf8')
check('skills registry lists every bundled Emil skill', emilSkills.every(n => skillsSource.includes(`'${n}'`)))
check('skills registry derives description and invocation policy from frontmatter', skillsSource.includes('parseSkillFrontmatter') && skillsSource.includes('modelInvocable: false'))
const learnTaste = await readFile('skills/learn-taste/SKILL.md', 'utf8')
check('learn-taste uses DSH session log path', learnTaste.includes('~/.dsh/sessions/') && learnTaste.includes('DSH_SESSION_ID'))
const polish = await readFile('skills/polish/SKILL.md', 'utf8')
check('polish workflow has frontmatter name', /^---\s*\nname: polish\s*\n/.test(polish))
const polishSteps = ['break-ui', 'fix-layout-shift', 'mobile-native', 'review-animations', 'emil-design-eng']
const polishPositions = polishSteps.map(s => polish.indexOf('\x60' + s + '\x60'))
check('polish orders all five workflow steps', polishPositions.every((p, i) => p >= 0 && (i === 0 || p > polishPositions[i - 1])))
check('polish applies fixes between steps', polish.includes('Apply each step\'s fixes before starting the next'))
check('polish accesses user-only review-animations by reading its bundled files', polish.includes('../review-animations/SKILL.md') && polish.includes('../review-animations/STANDARDS.md') && polish.includes('resourceBase.path'))
check('polish credits its workflow source', polish.includes('aiforui.dev/polish') && polish.includes('Emil Kowalski'))
check('skills registry includes polish', skillsSource.includes("'polish'"))

// 24 design-canon reference skills synthesized from research briefs.
const referenceSkills = ["swiss-grids","bringhurst-typography","visual-literacy","albers-color","wada-color","rams-design","rand-form-function","ibm-design-guide","vignelli-wayfinding","sbb-design-system","hara-designing-design","tufte-information-design","kare-icons","norman-affordances","krug-usability","apple-hig","inventing-on-principle","fluid-interfaces","refactoring-ui","teenage-engineering","bloomberg-density","linear-keyboard-ui","stripe-docs-checkout","ai-for-ui"]
for (const name of referenceSkills) {
  const body = await readFile(`skills/${name}/SKILL.md`, 'utf8')
  check('design reference frontmatter: ' + name, new RegExp('^---\\s*\\nname: ' + name + '\\s*\\n').test(body))
  check('design reference sources: ' + name, body.includes('## Source and further reading') && /https?:\/\//.test(body))
  const notice = await readFile(`skills/${name}/NOTICE.md`, 'utf8')
  check('design reference provenance: ' + name, notice.includes('dsh-paper-design') && notice.includes('Original synthesis'))
}
check('skills registry lists all design reference skills', referenceSkills.every(n => skillsSource.includes(`'${n}'`)))
check('skills registry supports folded YAML descriptions', skillsSource.includes('block scalar') && skillsSource.includes('replace(/\\s+/g'))
const dimensionalIcons = await readFile('skills/dimensional-icons/SKILL.md', 'utf8')
check('dimensional-icons has frontmatter name', /^---\s*\nname: dimensional-icons\s*\n/.test(dimensionalIcons))
check('dimensional-icons has the DSH resourceBase note', dimensionalIcons.includes('**In DSH:**') && dimensionalIcons.includes('resourceBase.path'))
for (const file of ['scripts/generate-icons.mjs', 'scripts/cutout.mjs', 'scripts/check-dimensional-icons.mjs', 'scripts/dimensional-icons.js', 'examples/icons.json', 'agents/openai.yaml']) {
  const ok = await access('skills/dimensional-icons/' + file).then(() => true, () => false)
  check('dimensional-icons bundles ' + file, ok)
}
const dimensionalLicense = await readFile('skills/dimensional-icons/LICENSE', 'utf8')
const dimensionalNotice = await readFile('skills/dimensional-icons/NOTICE.md', 'utf8')
check('dimensional-icons LICENSE is MIT with Batuhan Karasakal copyright', dimensionalLicense.includes('MIT License') && dimensionalLicense.includes('Batuhan Karasakal'))
check('dimensional-icons NOTICE records source and changes', dimensionalNotice.includes('batuhankarasakal/Skills') && dimensionalNotice.includes('Changes for dsh-paper-design'))
check('skills registry lists dimensional-icons', skillsSource.includes("'dimensional-icons'"))

// Paper reference links: 39 skills/sections (24 canon + Dimensional Icons appendix + 11 behavior skills + the Transitions.dev motion, Make Interfaces Feel Better and UX Writing exhibits in the Pa8 section).
const paperRefPaths = {"swiss-grids":"Pa2/aB44","bringhurst-typography":"Pa2/aB7P","visual-literacy":"Pa2/aBA2","albers-color":"Pa2/aBDX","wada-color":"Pa2/aBI3","kare-icons":"Pa2/aBN8","rams-design":"Pa3/aBTP","rand-form-function":"Pa3/aBZE","ibm-design-guide":"Pa3/aC32","vignelli-wayfinding":"Pa3/aC8D","sbb-design-system":"Pa3/aCE9","teenage-engineering":"Pa3/aCKA","tufte-information-design":"Pa4/a4X6","hara-designing-design":"Pa4/a567","norman-affordances":"Pa4/a5GF","krug-usability":"Pa4/a5S9","apple-hig":"Pa4/a62R","bloomberg-density":"Pa4/a69Q","fluid-interfaces":"Pa5/aA9V","inventing-on-principle":"Pa5/aADU","refactoring-ui":"Pa5/aAJT","linear-keyboard-ui":"Pa5/aANM","stripe-docs-checkout":"Pa5/aATD","ai-for-ui":"Pa5/aAYB","dimensional-icons":"Pa6/aCW2","table-behaviors":"Pa7/aHR4","hover-intent":"Pa7/aI13","drag-physics":"Pa7/aI7J","toast-stack":"Pa7/aIHU","list-motion":"Pa7/aISQ","interaction-states":"Pa7/aJ4G","surface-morph":"Pa8/aKEF","perceived-speed":"Pa8/aKJQ","text-motion":"Pa8/aKPO","line-illustrations":"Pa8/aKV1","ui-casing":"Pa8/aL1Y","transitions-dev":"Pa8","make-interfaces-feel-better":"Pa8","ux-writing":"Pa8"}
// These link to the Pa8 exhibit section with their upstream-prescribed one-line reference (no extra paper_open_file clause).
const paperRefsWithoutOpenClause = new Set(['transitions-dev', 'make-interfaces-feel-better', 'ux-writing'])
let paperRefsOk = 0
for (const [slug, path] of Object.entries(paperRefPaths)) {
  const body = await readFile(`skills/${slug}/SKILL.md`, 'utf8')
  const url = 'https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/' + path
  const ok = body.includes('**Paper reference:**') && body.includes(url) && (paperRefsWithoutOpenClause.has(slug) || body.includes('paper_open_file'))
  if (ok) paperRefsOk++
  else check('Paper reference link: ' + slug, false, url)
}
check('Paper reference links exist for all 39 skills', paperRefsOk === 39, paperRefsOk + '/39')
// Transitions.dev skill: vendored verbatim from pinned upstream commit under the Transitions.dev License (not MIT).
const transitionsSkill = await readFile('skills/transitions-dev/SKILL.md', 'utf8')
check('transitions-dev has frontmatter name', /^---\s*\nname: transitions-dev\s*\n/.test(transitionsSkill))
check('transitions-dev is model-invocable', !/^disable-model-invocation:/m.test(transitionsSkill.split('---')[1] ?? ''))
check('transitions-dev keeps the upstream SKILL.md body', transitionsSkill.includes('Fifty-one portable CSS transitions') && transitionsSkill.includes('## Motion tokens') && ['reveal', 'review', 'apply', 'refine'].every(cmd => transitionsSkill.includes('### transitions ' + cmd)))
check('skills registry lists transitions-dev', skillsSource.includes("'transitions-dev'"))
const transitionsEntries = (await readdir('skills/transitions-dev')).sort()
const transitionsRefs = transitionsEntries.filter(f => /^\d{2}-[a-z0-9-]+\.md$/.test(f))
check('transitions-dev bundles 54 numbered references', transitionsRefs.length === 54, 'got ' + transitionsRefs.length)
check('transitions-dev bundles _root.css, LICENSE.txt and NOTICE.md', ['_root.css', 'LICENSE.txt', 'NOTICE.md'].every(f => transitionsEntries.includes(f)))
const transitionsRoot = await readFile('skills/transitions-dev/_root.css', 'utf8')
check('transitions-dev _root.css carries semantic motion tokens', transitionsRoot.includes('--duration-fast:') && transitionsRoot.includes('--ease-smooth-out:'))
const transitionsLinked = new Set()
for (const [, ref] of transitionsSkill.matchAll(/\]\(\.\/([^)]+)\)/g)) {
  const exists = await access('skills/transitions-dev/' + ref).then(() => true, () => false)
  if (!exists) check('transitions-dev local link resolves: ' + ref, false)
  else transitionsLinked.add(ref)
}
check('transitions-dev local reference links resolve', transitionsLinked.size >= 52 && transitionsLinked.has('_root.css') && transitionsLinked.has('54-table-sort-reorder.md'), 'resolved=' + transitionsLinked.size)
const transitionsLicense = await readFile('skills/transitions-dev/LICENSE.txt', 'utf8')
check('transitions-dev LICENSE is the Transitions.dev License with Jakub Antalik copyright, not MIT', transitionsLicense.includes('Transitions.dev License') && transitionsLicense.includes('Jakub Antalik') && transitionsLicense.includes('you may not repackage') && !/MIT License/.test(transitionsLicense))
const transitionsNotice = await readFile('skills/transitions-dev/NOTICE.md', 'utf8')
check('transitions-dev NOTICE records upstream URL, author, commit SHA, license and changes', ['Jakubantalik/transitions.dev', 'Jakub Antalik', 'c9e195088f3d7018d29f859e0e6d1d7d8634355a', 'Transitions.dev License', 'not MIT', 'Changes for dsh-paper-design'].every(s => transitionsNotice.includes(s)))
// Make Interfaces Feel Better: official MIT skill vendored from a pinned upstream commit.
const mifbSkill = await readFile('skills/make-interfaces-feel-better/SKILL.md', 'utf8')
check('make-interfaces-feel-better has frontmatter name', /^---\s*\nname: make-interfaces-feel-better\s*\n/.test(mifbSkill))
check('make-interfaces-feel-better is model-invocable', !/^disable-model-invocation:/m.test(mifbSkill.split('---')[1] ?? ''))
check('make-interfaces-feel-better keeps the upstream SKILL.md body', mifbSkill.includes('## Core Principles') && mifbSkill.includes('## Review Output Format') && mifbSkill.includes('up to 5 high or medium findings') && mifbSkill.includes('up to 15 findings'))
check('skills registry lists make-interfaces-feel-better', skillsSource.includes("'make-interfaces-feel-better'"))
const mifbRefs = ['animations.md', 'feedback.md', 'icons.md', 'interactions.md', 'performance.md', 'review.md', 'surfaces.md', 'typography.md']
const mifbEntries = (await readdir('skills/make-interfaces-feel-better')).sort()
check('make-interfaces-feel-better bundles its 8 markdown references, LICENSE, NOTICE.md, SKILL.md and agents/', [...mifbRefs, 'LICENSE', 'NOTICE.md', 'SKILL.md', 'agents'].every(f => mifbEntries.includes(f)), mifbEntries.join(','))
const mifbMetadata = await readFile('skills/make-interfaces-feel-better/agents/openai.yaml', 'utf8')
check('make-interfaces-feel-better keeps upstream agent metadata', mifbMetadata.includes('Make Interfaces Feel Better'))
const mifbLinked = new Set()
for (const [, ref] of mifbSkill.matchAll(/\]\(([^)]+\.md)\)/g)) {
  const exists = await access('skills/make-interfaces-feel-better/' + ref).then(() => true, () => false)
  if (!exists) check('make-interfaces-feel-better local link resolves: ' + ref, false)
  else mifbLinked.add(ref)
}
check('make-interfaces-feel-better reference links resolve', mifbRefs.every(ref => mifbLinked.has(ref)), 'resolved=' + mifbLinked.size)
const mifbLicense = await readFile('skills/make-interfaces-feel-better/LICENSE', 'utf8')
check('make-interfaces-feel-better LICENSE is MIT with Jakub Krehel copyright', mifbLicense.includes('MIT License') && mifbLicense.includes('Copyright (c) 2026 Jakub Krehel'))
const mifbNotice = await readFile('skills/make-interfaces-feel-better/NOTICE.md', 'utf8')
check('make-interfaces-feel-better NOTICE records upstream URL, author, commit SHA, MIT license and changes', ['jakubkrehel/make-interfaces-feel-better', 'Jakub Krehel', '2a1d3affe5ba207b68e084feef52b3254e9f7485', 'MIT License', 'Changes for dsh-paper-design'].every(s => mifbNotice.includes(s)))
// ux-writing: Batuhan Karasakal's MIT content-design skill vendored from a pinned upstream commit.
const uxSkill = await readFile('skills/ux-writing/SKILL.md', 'utf8')
check('ux-writing has frontmatter name', /^---\s*\nname: ux-writing\s*\n/.test(uxSkill))
check('ux-writing is model-invocable', !/^disable-model-invocation:/m.test(uxSkill.split('---')[1] ?? ''))
check('ux-writing keeps the upstream SKILL.md body', ['## The moments', '## The style', '## Workflow', '## Runtime reference', '## Checker reference', 'Intl.PluralRules'].every(s => uxSkill.includes(s)))
check('skills registry lists ux-writing', skillsSource.includes("'ux-writing'"))
for (const file of ['SKILL.md', 'LICENSE', 'NOTICE.md', 'agents/openai.yaml', 'examples/ux-writing.json', 'scripts/check-ux-writing.mjs', 'scripts/ux-writing.js']) {
  const ok = await access('skills/ux-writing/' + file).then(() => true, () => false)
  check('ux-writing bundles ' + file, ok)
}
const uxExample = JSON.parse(await readFile('skills/ux-writing/examples/ux-writing.json', 'utf8'))
check('ux-writing example glossary has terms, names and ignore lists', typeof uxExample.terms === 'object' && Array.isArray(uxExample.names) && Array.isArray(uxExample.ignore) && uxExample.terms['sign in']?.includes('log in'))
const uxRuntime = await readFile('skills/ux-writing/scripts/ux-writing.js', 'utf8')
check('ux-writing runtime exports its builders, linter and scanner', ['button', 'confirm', 'error', 'empty', 'toast', 'plural', 'lint', 'fix', 'glossary', 'scan', 'overlay'].every(name => new RegExp('^export function ' + name + '\\b', 'm').test(uxRuntime)))
const uxChecker = await readFile('skills/ux-writing/scripts/check-ux-writing.mjs', 'utf8')
check('ux-writing checker is a zero-dependency CLI with rule, JSON and CI flags', uxChecker.startsWith('#!/usr/bin/env node') && ['--only', '--json', '--check', '--all'].every(flag => uxChecker.includes(flag)) && uxChecker.includes('ux-writing.js'))
const uxLicense = await readFile('skills/ux-writing/LICENSE', 'utf8')
check('ux-writing LICENSE is MIT with Batuhan Karasakal copyright', uxLicense.includes('MIT License') && uxLicense.includes('Copyright (c) 2026 Batuhan Karasakal'))
const uxNotice = await readFile('skills/ux-writing/NOTICE.md', 'utf8')
check('ux-writing NOTICE records source URL, author, commit SHA, MIT license and changes', ['https://www.itsbatu.com/skills/ux-writing/', 'batuhankarasakal/Skills', 'Batuhan Karasakal', '13b8cc03768e03fa30c6b4f65ff233ab5667dac5', 'MIT License', 'Changes for dsh-paper-design'].every(s => uxNotice.includes(s)))
const noAiSlop = await readFile('skills/no-ai-design-slop/SKILL.md', 'utf8')
check('no-ai-design-slop has frontmatter name', /^---\s*\nname: no-ai-design-slop\s*\n/.test(noAiSlop))
check('no-ai-design-slop has the DSH Paper note', noAiSlop.includes('**In dsh-paper-design:**') && noAiSlop.includes('paper_get_screenshot'))
for (const file of ['ARTICLE.md', 'REFERENCES.md', 'agents/openai.yaml', 'LICENSE', 'NOTICE.md']) {
  const ok = await access('skills/no-ai-design-slop/' + file).then(() => true, () => false)
  check('no-ai-design-slop bundles ' + file, ok)
}
const auditSlop = await readFile('skills/audit-ai-design-slop/SKILL.md', 'utf8')
check('audit-ai-design-slop has frontmatter name', /^---\s*\nname: audit-ai-design-slop\s*\n/.test(auditSlop))
check('audit-ai-design-slop links the shared article', auditSlop.includes('../no-ai-design-slop/ARTICLE.md') && (await access('skills/no-ai-design-slop/ARTICLE.md').then(() => true, () => false)))
const slopLicense = await readFile('skills/no-ai-design-slop/LICENSE', 'utf8')
check('anti-slop LICENSE is MIT with Meng To copyright', slopLicense.includes('MIT License') && slopLicense.includes('Meng To') && (await readFile('skills/audit-ai-design-slop/LICENSE', 'utf8')).includes('Meng To'))
check('skills registry lists both anti-slop core skills', skillsSource.includes("'no-ai-design-slop'") && skillsSource.includes("'audit-ai-design-slop'"))
const copySlop = await readFile('skills/antislop-copywriting/SKILL.md', 'utf8')
check('antislop-copywriting has frontmatter name', /^---\s*\nname: antislop-copywriting\s*\n/.test(copySlop))
check('antislop-copywriting has the DSH Paper note', copySlop.includes('**In dsh-paper-design:**') && copySlop.includes('<this-skill>/antislop.md'))
const copyCore = await readFile('skills/antislop-copywriting/antislop.md', 'utf8')
check('antislop-copywriting bundles the required core rules', copyCore.includes('# antislop') && copyCore.includes('## Part 2: Mandatory Rules') && copyCore.includes('Delivery Gate') && copyCore.includes('skip the First-Run Install Wizard'))
const copyLicense = await readFile('skills/antislop-copywriting/LICENSE', 'utf8')
check('antislop-copywriting LICENSE is MIT with Miqdad Badjuber copyright', copyLicense.includes('MIT License') && copyLicense.includes('Miqdad Badjuber'))
for (const file of ['antislop.md', 'LICENSE', 'NOTICE.md']) {
  const ok = await access('skills/antislop-copywriting/' + file).then(() => true, () => false)
  check('antislop-copywriting bundles ' + file, ok)
}
check('skills registry lists antislop-copywriting', skillsSource.includes("'antislop-copywriting'"))
const skillIndex = await readFile('skills/design-skill-index/SKILL.md', 'utf8')
check('design-skill-index has frontmatter name', /^---\s*\nname: design-skill-index\s*\n/.test(skillIndex))
check('design-skill-index is model-invocable', !/^disable-model-invocation:/m.test(skillIndex.split('---')[1] ?? ''))
const bundledBlock = skillsSource.slice(skillsSource.indexOf('const BUNDLED_SKILLS'), skillsSource.indexOf('const SKILLS_ROOT'))
const bundledNames = [...new Set([...bundledBlock.matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]))]
const presentBundled = []
for (const n of bundledNames) {
  if (n === 'design-skill-index') continue
  if (await exists('skills/' + n + '/SKILL.md')) {
    presentBundled.push(n)
    check('design-skill-index lists ' + n, skillIndex.includes('`' + n + '`'))
  }
}
check('design-skill-index covers every bundled skill', presentBundled.every(n => skillIndex.includes('`' + n + '`')))
check('design-skill-index marks all user-invoked skills', ['ask-emil', 'learn-taste', 'pick-ui-library', 'prototype', 'review-animations'].every(n => skillIndex.includes('`' + n + '` *(user-invoked)*')))
check('skills registry lists design-skill-index first', skillsSource.indexOf("'design-skill-index'") > 0 && skillsSource.indexOf("'design-skill-index'") < skillsSource.indexOf("'code-to-design'"))
const reviewPaperSkill = await readFile('skills/paper-design/SKILL.md', 'utf8')
check('paper-design forbids computer use for Paper review', reviewPaperSkill.includes('do not use computer use on Paper designs') && reviewPaperSkill.includes('paper_get_screenshot') && reviewPaperSkill.includes('headless browser'))
check('design-skill-index forbids computer use for Paper review', skillIndex.includes('Review without stealing focus') && skillIndex.includes('never use computer use') && skillIndex.includes('headless browser'))
const guideSource = await readFile('src/guide.ts', 'utf8')
check('standing rules forbid computer use for Paper review', guideSource.includes('Review without taking over the desktop') && guideSource.includes('NEVER use computer-use') && guideSource.includes('headless browser'))
const noAiBody = await readFile('skills/no-ai-design-slop/SKILL.md', 'utf8')
const auditBody = await readFile('skills/audit-ai-design-slop/SKILL.md', 'utf8')
check('anti-slop skills point reviews away from computer use', [noAiBody, auditBody].every(t => t.includes('Never use computer use / CUA / desktop automation to review Paper or web UI') && t.includes('headless / background browser')))
const batuInterfaceSkills = ["table-behaviors","hover-intent","drag-physics","toast-stack","list-motion","interaction-states","surface-morph","perceived-speed","text-motion","line-illustrations","ui-casing"]
for (const n of batuInterfaceSkills) {
  const body = await readFile('skills/' + n + '/SKILL.md', 'utf8')
  check(n + ' has frontmatter name', new RegExp('^---\\s*\\nname: ' + n + '\\s*\\n').test(body))
  check(n + ' has the DSH resourceBase note', body.includes('**In dsh-paper-design:**') && body.includes('<this-skill>'))
  check('skills registry lists ' + n, skillsSource.includes("'" + n + "'"))
  check(n + ' bundles license, notice, metadata and scripts', (await exists('skills/' + n + '/LICENSE')) && (await exists('skills/' + n + '/NOTICE.md')) && (await exists('skills/' + n + '/agents/openai.yaml')) && (await exists('skills/' + n + '/scripts')))
  const lic = await readFile('skills/' + n + '/LICENSE', 'utf8')
  check(n + ' LICENSE is MIT with Batuhan Karasakal copyright', lic.includes('MIT License') && lic.includes('Batuhan Karasakal'))
}
const askEmil = await readFile('skills/ask-emil/SKILL.md', 'utf8')
check('ask-emil connects to the Paper skills', askEmil.includes('Paper builds') && askEmil.includes('paper-design') && askEmil.includes('Paper Scratchpad'))
check('ask-emil routes to the polish workflow', askEmil.includes('`/polish`') && askEmil.includes('Polish your product'))
const bundledExtras = {
  'find-animation-opportunities': '../choreograph/SKILL.md',
  'improve-animations': 'AUDIT.md',
  'prototype': 'PICKER.md',
  'review-animations': 'STANDARDS.md',
  'choreograph': 'RECIPES.md',
  'break-ui': 'CATALOG.md',
  'fix-layout-shift': 'CATALOG.md',
}
for (const [owner, ref] of Object.entries(bundledExtras)) {
  const body = await readFile(`skills/${owner}/SKILL.md`, 'utf8')
  const exists = await access(`skills/${owner}/${ref}`).then(() => true, () => false)
  check('Emil skill reference stays linked: ' + owner + ' -> ' + ref, body.includes(ref) && exists)
}

// pi reference standing rules presence (optional; skip when not checked out here)
let pi = null
try { pi = await readFile('D:/DEV/pi-paper-design/extensions/paper-mcp.ts', 'utf8') } catch {}
if (pi === null) console.log('NOTE: pi reference not found; skipped standing-rules anchors')
else {
  check('pi standing rules: get_guide topics', pi.includes('mobile-status-bar') && pi.includes('figma-import'))
  check('pi standing rules: typography units', pi.includes('px') && pi.includes('em'))
}

// our guide module carries the same anchors
const guide = await readFile('src/guide.ts', 'utf8')
check('guide has standing marker', guide.includes('## Paper Design MCP (standing rules)'))
check('guide has guide marker', guide.includes('## Paper Design MCP guide (loaded for early turns this session)'))
check('guide inject turns = 2', guide.includes('PAPER_GUIDE_INJECT_TURNS = 2'))

if (failures) { console.error(failures, 'failure(s)'); process.exit(1) }
console.log('PASS')
