// Verify guide injection logic without needing the live runtime: import the
// compiled TS through node type-stripping and exercise buildPaperSystemPromptSuffix.
// Usage: node scripts/verify-injection.mjs
import { readFile } from 'node:fs/promises'

const {
  PAPER_STANDING_MARKER,
  PAPER_GUIDE_MARKER,
  PAPER_GUIDE_INJECT_TURNS,
  buildPaperSystemPromptSuffix,
  extractGuideText,
} = await import('../src/guide.ts')

const {
  SKILL_AWARENESS_MARKER,
  SKILL_AWARENESS_SOURCE_KIND,
  SKILL_AWARENESS_TEXT,
} = await import('../src/skill-awareness.ts')
const { BUNDLED_SKILLS } = await import('../src/skills.ts')

let failures = 0
function check(name, cond, detail) {
  if (cond) console.log('OK ', name)
  else { console.error('FAIL', name, detail ?? ''); failures++ }
}

check('inject turns is 2', PAPER_GUIDE_INJECT_TURNS === 2)

const standing = buildPaperSystemPromptSuffix({ includeGuide: false, guideText: null })
check('standing-only contains standing marker', standing.includes(PAPER_STANDING_MARKER))
check('standing-only omits guide marker', !standing.includes(PAPER_GUIDE_MARKER))
check('standing-only references get_guide', standing.includes('paper_get_guide'))
check('standing references component guides', standing.includes('components/creating') && standing.includes('components/using'))
check('standing makes paper_write_jsx the writer', standing.includes('paper_write_jsx') && standing.includes('paper_write_jsx_component'))
check('standing explains deterministic components', standing.includes('deterministic') && standing.includes('pure function of its props'))
check('standing references component patterns', standing.includes('paper-component-patterns'))
check('standing mentions Quiver 2.5 SVG guidance', standing.includes('quiver-arrow') && standing.includes('imageGeneration'))
check('standing points to the image generation skill', standing.includes('paper-image-generation'))

const withGuide = buildPaperSystemPromptSuffix({ includeGuide: true, guideText: 'FULL GUIDE BODY' })
check('with-guide contains both markers', withGuide.includes(PAPER_STANDING_MARKER) && withGuide.includes(PAPER_GUIDE_MARKER))
check('with-guide contains body', withGuide.includes('FULL GUIDE BODY'))

const noCache = buildPaperSystemPromptSuffix({ includeGuide: true, guideText: null })
check('no-cache guides to get_guide', noCache.includes('paper_get_guide'))

const extracted = extractGuideText({ content: [{ type: 'text', text: 'guide text here' }, { type: 'image', data: 'x', mimeType: 'image/png' }] })
check('extractGuideText picks first text', extracted === 'guide text here')
check('extractGuideText null on empty', extractGuideText({ content: [] }) === null)

// The index.ts must register the section with the standing order
const index = await readFile('src/index.ts', 'utf8')
check('index imports guide markers', index.includes('buildPaperSystemPromptSuffix') && index.includes('extractGuideText'))
check('index uses order 150', index.includes('STANDING_SECTION_ORDER = 150'))
check('standing section disables prompt variable interpolation', index.includes('paper-design:standing') && index.includes('interpolate: false'))
check('index counts turn/start', index.includes('turn/start'))

// --- Every-turn skill-awareness hook ---------------------------------------
const skillAwareness = await readFile('src/skill-awareness.ts', 'utf8')
const installIndex = index.indexOf('const skillAwarenessDisposer = installSkillAwareness(ctx)')
const effectIndex = index.indexOf('ctx.effect(async function* () {')
const yieldIndex = index.indexOf('yield () => {')
check('index imports and installs the skill-awareness hook', index.includes("from './skill-awareness.ts'") && installIndex !== -1)
check('skill-awareness hook is installed before auth init / Paper connect', installIndex > effectIndex
  && installIndex < index.indexOf('await auth.init()')
  && installIndex < index.indexOf('const initialConnection = await attempt()')
  && installIndex < yieldIndex)
check('skill-awareness disposer runs in plugin cleanup', yieldIndex !== -1 && index.indexOf('skillAwarenessDisposer()', yieldIndex) > yieldIndex)
check('hook is a global prepended agent/pre-step waterfall listener',
  skillAwareness.includes("ctx.on('agent/pre-step'") && /prepend:\s*true/.test(skillAwareness) && /global:\s*true/.test(skillAwareness))
check('hook awaits next() before deciding', skillAwareness.includes('const decision = await next()'))
check('hook injects only at step 1', skillAwareness.includes('if (step !== 1) return decision'))
check('hook preserves aborted turns', skillAwareness.includes('if (signal.aborted) return decision'))
check('hook preserves reject decisions', skillAwareness.includes("if (decision.kind !== 'enter') return decision"))
check('hook skips empty decisions', skillAwareness.includes('if (admitted.length === 0) return decision'))
check('hook is decoupled from the guide budget / reconnect state',
  !/injectTurnsLeft|PAPER_GUIDE_INJECT_TURNS|sessionTurns|includeGuideFor|state\./.test(skillAwareness))
check('hook source kind is paper-skills, distinct from paper-design',
  SKILL_AWARENESS_SOURCE_KIND === 'paper-skills' && /'paper-skills':\s*\{\s*kind:\s*'paper-skills'\s*\}/.test(skillAwareness))
check('hook inserts before the first snapshot and returns a new decision',
  skillAwareness.includes("'form' in message.source && message.source.form === 'snapshot'")
  && skillAwareness.includes('...admitted.slice(0, at), createSkillAwarenessMessage(), ...admitted.slice(at)'))
check('hook is idempotent by source kind and marker',
  skillAwareness.includes('message.source.kind === SKILL_AWARENESS_SOURCE_KIND')
  && skillAwareness.includes('block.text.includes(SKILL_AWARENESS_MARKER)'))

check('skill reminder heading is stable',
  SKILL_AWARENESS_MARKER === '## dsh-paper-design — skill reminder (injected every turn)'
  && SKILL_AWARENESS_TEXT.startsWith(SKILL_AWARENESS_MARKER))
const reminderWords = SKILL_AWARENESS_TEXT.trim().split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token)).length
check('skill reminder is compact (130-170 words)', reminderWords >= 130 && reminderWords <= 170, 'words=' + reminderWords)
check('skill reminder states the load-before-work mandate',
  SKILL_AWARENESS_TEXT.includes('MUST load them with the `skill` tool')
  && SKILL_AWARENESS_TEXT.includes('BEFORE any design, frontend/UI, or Paper work')
  && SKILL_AWARENESS_TEXT.includes('never rely on memory or act first'))
check('bundled skill registry has 73 skills, index first, including transitions-dev, make-interfaces-feel-better and ux-writing',
  BUNDLED_SKILLS.length === 73 && BUNDLED_SKILLS[0] === 'design-skill-index' && ['transitions-dev', 'make-interfaces-feel-better', 'ux-writing'].every(skill => BUNDLED_SKILLS.includes(skill)),
  'count=' + BUNDLED_SKILLS.length)
check('skill reminder count matches the bundled skill list and says ships 73 skills',
  SKILL_AWARENESS_TEXT.includes(`ships ${BUNDLED_SKILLS.length} skills`) && SKILL_AWARENESS_TEXT.includes('ships 73 skills'))
const requiredSkills = [
  'design-skill-index', 'paper-design', 'paper-components', 'paper-component-patterns',
  'paper-image-generation', 'code-to-design', 'design-to-code', 'ui-research',
  'refactoring-ui', 'visual-literacy', 'apple-design', 'emil-design-eng',
  'animate', 'choreograph', 'interaction-states', 'no-ai-design-slop',
  'audit-ai-design-slop', 'antislop-copywriting',
]
for (const skill of requiredSkills) {
  check('skill reminder routes to real bundled skill ' + skill,
    BUNDLED_SKILLS.includes(skill) && SKILL_AWARENESS_TEXT.includes('`' + skill + '`'))
}
const userInvokedSkills = ['ask-emil', 'learn-taste', 'pick-ui-library', 'prototype', 'review-animations']
check('skill reminder names the user-invoked-only skills and forbids model calls',
  SKILL_AWARENESS_TEXT.includes('User-invoked only: never call')
  && SKILL_AWARENESS_TEXT.includes('name them and ask the user if they fit')
  && userInvokedSkills.every(skill => BUNDLED_SKILLS.includes(skill) && SKILL_AWARENESS_TEXT.includes('`' + skill + '`')))
const nonSkillTokens = new Set(['skill', 'paper_*', 'paper-gen://'])
const mentionedSkills = [...SKILL_AWARENESS_TEXT.matchAll(/`([^`]+)`/g)]
  .map(match => match[1])
  .filter(token => !nonSkillTokens.has(token))
check('every backticked reminder name is a real bundled skill',
  mentionedSkills.every(name => BUNDLED_SKILLS.includes(name)),
  mentionedSkills.filter(name => !BUNDLED_SKILLS.includes(name)).join(', '))
check('skill reminder does not dump the catalog', mentionedSkills.length < BUNDLED_SKILLS.length / 2,
  `mentioned=${mentionedSkills.length}/${BUNDLED_SKILLS.length}`)
check('skill reminder routes Paper reviews to MCP, not computer-use',
  SKILL_AWARENESS_TEXT.includes('Paper MCP screenshots and structure, never computer-use/GUI automation'))
check('skill reminder routes paper-gen:// work to paper-image-generation',
  SKILL_AWARENESS_TEXT.includes('paper-image-generation` before any `paper-gen://` generation'))
check('skill reminder caps loading at 1-3 skills and explains repetition',
  SKILL_AWARENESS_TEXT.includes('Load only the 1–3 most relevant skills, then act')
  && SKILL_AWARENESS_TEXT.includes('This reminder repeats every turn by design'))

if (failures) { console.error(failures, 'failure(s)'); process.exit(1) }
console.log('PASS')