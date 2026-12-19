#!/usr/bin/env node
// check-list-motion.mjs — find the classic janks of lists that change: rows keyed by index (or by a
// random key), rows removed with no exit, height: auto transitions that snap, prepends that shove
// the reader, transition: all on rows, drag-to-reorder with no keyboard path, and list animation
// with no prefers-reduced-motion path.
//
// Zero dependencies. Heuristic, not a parser: treat the output as a first pass that a human
// (or Claude) confirms in context.
//
//   node check-list-motion.mjs [dirs…] [--only rule,rule] [--json] [--check]
//
// --only    run some rules: index-key, no-exit, height-snap, scroll-jump, transition-all,
//           drag-keyboard, reduced-motion
// --json    machine-readable output
// --check   exit 1 when there are ✗ findings (for CI / pre-commit)

import fs from 'node:fs';
import path from 'node:path';

// ---------- args ----------
const argv = process.argv.slice(2);
const opt = { dirs: [], only: null, json: false, check: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--only') opt.only = new Set(argv[++i].split(',').map(s => s.trim()));
  else if (a === '--json') opt.json = true;
  else if (a === '--check') opt.check = true;
  else opt.dirs.push(a);
}
if (!opt.dirs.length) opt.dirs.push('.');
const RULES = ['index-key', 'no-exit', 'height-snap', 'scroll-jump', 'transition-all', 'drag-keyboard', 'reduced-motion'];
const on = r => !opt.only || opt.only.has(r);

// ---------- file walk ----------
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', 'vendor',
  '.svelte-kit', '.nuxt', '.turbo', '.cache', '.output', '.vercel', '__snapshots__', 'storybook-static', 'bower_components',
  'jspm_packages', 'web_modules', 'test', 'tests', '__tests__', 'e2e', 'cypress', 'playwright']);
const CODE = new Set(['.html', '.htm', '.jsx', '.tsx', '.js', '.ts', '.mjs', '.cjs', '.vue', '.svelte', '.astro']);
const STYLE = new Set(['.css', '.scss', '.sass', '.less', '.pcss']);
const files = [];
function walk(p) {
  let st; try { st = fs.statSync(p); } catch { return; }
  if (st.isDirectory()) {
    if (SKIP_DIRS.has(path.basename(p)) || (path.basename(p).startsWith('.') && p !== '.')) return;
    for (const f of fs.readdirSync(p)) walk(path.join(p, f));
  } else {
    const ext = path.extname(p).toLowerCase(), base = path.basename(p);
    if (!CODE.has(ext) && !STYLE.has(ext)) return;
    if (/\.min\.|\.d\.ts$|\.test\.|\.spec\.|\.stories\.|^(compiled|bundle|vendor)[.-]|^[0-9a-f]{16,}\.|[.-](bundle|compiled)\.js$/.test(base) || base === 'list-motion.js') return;
    const src = fs.readFileSync(p, 'utf8');
    if (src.length > 600_000 || src.split('\n', 5).some(l => l.length > 3000)) return;   // bundles, minified
    if (/^\s*\/\*!|@license/.test(src.slice(0, 400))) return;                          // vendored libraries
    files.push({ file: p, ext, src, style: STYLE.has(ext) });
  }
}
opt.dirs.forEach(walk);

// ---------- helpers ----------
const lineAt = (src, i) => { let n = 1; for (let k = 0; k < i && k < src.length; k++) if (src.charCodeAt(k) === 10) n++; return n; };
const clip = s => { s = s.replace(/\s+/g, ' ').trim(); return s.length > 70 ? s.slice(0, 67) + '…' : s; };
/* text between the bracket at i and its partner, skipping strings, templates and comments */
function balanced(src, i) {
  const open = src[i], close = { '(': ')', '{': '}', '[': ']' }[open];
  let depth = 0;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (c === '"' || c === "'" || c === '`') { for (k++; k < src.length && src[k] !== c; k++) if (src[k] === '\\') k++; continue; }
    if (c === '/' && src[k + 1] === '/') { k = src.indexOf('\n', k); if (k < 0) break; continue; }
    if (c === '/' && src[k + 1] === '*') { k = src.indexOf('*/', k + 2); if (k < 0) break; k++; continue; }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return src.slice(i + 1, k);
  }
  return src.slice(i + 1);
}
/* CSS rule blocks: [selector, body, index] (nesting flattened; good enough for these checks) */
function rules(src) {
  const out = [], re = /([^{}]+)\{([^{}]*)\}/g; let m;
  const clean = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  while ((m = re.exec(clean))) { const sel = m[1].split(';').pop().trim(); out.push([sel, m[2], m.index + m[0].lastIndexOf(sel, m[0].indexOf('{'))]); }
  return out;
}
const styleText = f => f.style ? f.src : [...f.src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
const classes = sel => new Set([...sel.matchAll(/\.([\w-]+)/g)].map(m => m[1]));
/* [start, end) of every .map( callback, v-for element and {#each} block: where list rows are rendered */
function rowRanges(src) {
  const out = [];
  for (const m of src.matchAll(/\.map\s*\(/g)) { const at = m.index + m[0].length - 1; out.push([at, at + balanced(src, at).length + 2]); }
  for (const m of src.matchAll(/<([\w-]+)[^<>]*\bv-for=/g)) { const end = src.indexOf(`</${m[1]}>`, m.index); out.push([m.index, end < 0 ? m.index + m[0].length : end]); }
  for (const m of src.matchAll(/\{#each\b/g)) { const end = src.indexOf('{/each}', m.index); out.push([m.index, end < 0 ? src.length : end]); }
  return out;
}
const inside = (ranges, i) => ranges.some(([a, b]) => i >= a && i < b);

// ---------- project facts ----------
const REDUCE = /prefers-reduced-motion|useReducedMotion|reducedMotion|usePrefersReducedMotion|matchMedia\([^)]*reduce|list-motion|useAutoAnimate|autoAnimate\(/;
const reduceAnywhere = files.some(f => REDUCE.test(f.src));
const cssReduce = files.some(f => /prefers-reduced-motion/.test(styleText(f)));
const EXIT = /AnimatePresence|\bexit\s*\(|\bflip\s*\(|useAutoAnimate|autoAnimate\(|TransitionGroup|transition-group|CSSTransition|useTransition\s*\(|animate:flip|startViewTransition|<ViewTransition|\blayout(Id)?\s*=\s*[{"']|<motion\.\w+[^>]*\slayout[\s>/]|animationend|transitionend|\.animate\s*\(/;
const hasExitIn = f => EXIT.test(f.src) || (f.ext === '.svelte' && /\s(out|transition):[a-z]/.test(f.src));
const presenceAnywhere = files.some(f => /AnimatePresence/.test(f.src));
const anchorOff = files.some(f => /overflow-anchor\s*:\s*none|overflowAnchor\s*:\s*['"]none/.test(f.src));
const interpolate = files.some(f => /interpolate-size|calc-size\(/.test(f.src));
const ITEMISH = /(^|[\s>+~,(])(li|tr)\b|item|row|card|cell|entry|task|todo|tile|list|grid|option|message|post|feed|chip|toast|notification/i;

// ---------- findings ----------
const found = [];
const add = (rule, f, idx, sure, snippet, msg) => found.push({ rule, file: f.file, line: lineAt(f.src, idx), sure, snippet: clip(snippet), msg });

const CHANGES = /\.(sort|toSorted|splice|toSpliced|unshift|reverse|toReversed|filter)\s*\(|\bremove\w*\s*\(|\bdelete\w*\s*\(|drag|reorder|sortable/i;
const LIVE = /setInterval\s*\(|new WebSocket|EventSource|\bonmessage\b|\.subscribe\s*\(|onSnapshot\s*\(|socket\.on\s*\(|channel\.on\s*\(|useSubscription|refetchInterval|\bpoll\w*\s*\(/;
const RENDERS = /<[A-Za-z][\w.]*[\s>][\s\S]*\.map\s*\(|v-for=|\{#each|\.(prepend|insertAdjacentHTML|insertAdjacentElement|insertBefore)\s*\(/;
const KEEP = /keepScroll|overflow-anchor\s*:\s*auto|scrollTop\s*\+=|scrollBy\s*\(|scrollHeight\s*-|getSnapshotBeforeUpdate|firstItemIndex|maintainVisibleContentPosition|followOutput|column-reverse|flex-col-reverse|scrollTop\s*=\s*[^;\n]*scrollHeight/;

const keptElsewhere = files.some(f => KEEP.test(f.src));

for (const f of files) {
  const { src } = f, css = styleText(f), ranges = f.style ? [] : rowRanges(src);

  // 1. rows keyed by index, or by a key that changes every render
  if (on('index-key') && !f.style) {
    const changes = CHANGES.test(src) || hasExitIn(f);
    for (const m of src.matchAll(/\.map\s*\(\s*(?:async\s*)?\(?\s*([\w$]+|\{[^}]*\}|\[[^\]]*\])\s*,\s*([\w$]+)\s*\)?\s*=>/g)) {
      const at = m.index + m[0].indexOf('('), body = balanced(src, at), idx = m[2], head = src.slice(Math.max(0, m.index - 80), m.index);
      if (/^_\w*$/.test(m[1]) || /(\bArray\s*\(|Array\.from\s*\(|\.split\s*\([^)]*\)|\.keys\s*\(\)|\brange\s*\([^)]*\)|\.fill\s*\([^)]*\))\s*\)?\s*$/.test(head)) continue;   // placeholders, text fragments
      const arr = (head.match(/([\w$]+)\s*\)?\s*\??\s*$/) || [])[1], cap = arr && arr[0].toUpperCase() + arr.slice(1);
      const derived = arr && new RegExp(`\\b(const|let|var)\\s+${arr}\\s*=[^;]*\\.(sort|toSorted|filter|reverse|toReversed)\\s*\\(`).test(src);
      const shrinks = derived || /\.(sort|toSorted|filter|reverse|toReversed)\s*\([^)]*\)?\s*\)?\s*\??\s*$/.test(head) || (arr && new RegExp(`\\b${arr}\\s*\\.\\s*(splice|toSpliced|unshift|sort|reverse|filter|shift|pop)\\s*\\(|\\bset${cap}\\s*\\([^;]*\\.(filter|splice|toSpliced|sort|toSorted)\\s*\\(`).test(src));
      const own = body.split(/\.map\s*\(/)[0];                          // not a nested list's key
      const k = own.match(new RegExp(`\\bkey\\s*=\\s*\\{\\s*(?:${idx}|\`[^\`]*\\$\\{\\s*${idx}\\s*\\}[^\`]*\`|String\\(\\s*${idx}\\s*\\)|${idx}\\.toString\\(\\)|['"][^'"]*['"]\\s*\\+\\s*${idx})\\s*\\}`));
      if (!k) continue;
      const mixed = !new RegExp(`^key\\s*=\\s*\\{\\s*${idx}\\s*\\}$`).test(k[0].replace(/\s+/g, ' ').replace(/^key ?= ?\{ ?/, 'key={').replace(/ ?\}$/, '}'));
      add('index-key', f, at + 1 + body.indexOf(k[0]), !!shrinks, k[0], mixed
        ? `the key contains the index ${idx}: when a row moves, its key changes, React remounts it and nothing can glide. Key by the item's own id alone.`
        : `rows keyed by index: after a sort, filter or removal React reuses each DOM node for a different item, so rows swap text instead of moving, and exits hit the wrong row. Key by a stable id (item.id, a slug, a server id).`);
    }
    for (const m of src.matchAll(/\bkey\s*=\s*\{\s*(Math\.random\(\)|crypto\.randomUUID\(\)|uuid\w*\(\)|nanoid\(\)|Date\.now\(\)|[\w.]*\bid\(\))[^}]*\}/g))
      add('index-key', f, m.index, true, m[0], 'a key made fresh on every render remounts every row each time: no row can move, enter or exit, and focus and input state are lost. Create the id once, with the item.');
    for (const m of src.matchAll(/<[\w-]+[^<>]*\bv-for\s*=\s*"\s*\(\s*\w+\s*,\s*(\w+)\s*\)\s+(?:in|of)\s[^"]*"[^<>]*>/g))
      if (new RegExp(`:key\\s*=\\s*"\\s*${m[1]}\\s*"`).test(m[0])) add('index-key', f, m.index, changes, m[0], `v-for keyed by the index ${m[1]}: rows swap content instead of moving and <TransitionGroup> animates the wrong ones. Use :key="item.id".`);
    for (const m of src.matchAll(/\{#each\s+[^}]*\bas\s+\w+\s*,\s*(\w+)\s*\(\s*(\w+)\s*\)\s*\}/g))
      if (m[1] === m[2]) add('index-key', f, m.index, changes, m[0], `{#each} keyed by the index: animate:flip has nothing stable to follow. Key by the item's id: (item.id).`);
  }

  // 2. rows removed with no exit
  if (on('no-exit') && !f.style) {
    const hasExit = hasExitIn(f);
    for (const m of src.matchAll(/<motion\.[\w]+[^<>]*\bexit\s*=\s*\{/g))
      if (!/AnimatePresence/.test(src)) add('no-exit', f, m.index, !presenceAnywhere, m[0], `exit={…} only plays inside <AnimatePresence>${presenceAnywhere ? ' (there is one elsewhere in the project; check this component sits inside it)' : ', and there is none in the project'}: the row vanishes in one frame.`);
    if (!hasExit) {
      for (const m of src.matchAll(/\bset(\w+)\s*\(\s*(?:\(?\s*(\w+)\s*\)?\s*=>\s*)?([\w.]+)\s*\.\s*filter\s*\(/g)) {
        const name = m[1][0].toLowerCase() + m[1].slice(1);
        const direct = new RegExp(`\\b${name}\\s*(\\?)?\\.\\s*map\\s*\\(`).test(src), rows = /\.map\s*\([\s\S]{0,400}?\bkey\s*=/.test(src);
        if (direct || rows) add('no-exit', f, m.index, direct, m[0], `rows removed from ${name} vanish in one frame and every row below jumps up${direct ? '' : ' (if the list below renders from it)'}. Fade the row, then close the gap: flip(list) in a layout effect, or <AnimatePresence> with exit.`);
      }
      for (const m of src.matchAll(/\b([\w$]*(?:item|row|card|todo|task|entry|tile|message|notification|toast|chip|li)\w*)\s*\.remove\s*\(\s*\)/gi))
        add('no-exit', f, m.index, true, m[0], 'the row is removed in one frame and everything below jumps up. Use exit(row): it fades, then the gap closes.');
      for (const m of src.matchAll(/\.removeChild\s*\(\s*[\w$.]*(item|row|card|todo|task|entry|tile|message|notification|toast|li\b)/gi)) add('no-exit', f, m.index, false, m[0], 'if this removes a list row, it vanishes in one frame. Use exit(row) or flip(list, () => …).');
    }
    for (const m of src.matchAll(/\.innerHTML\s*=\s*[^;\n]*\.map\s*\(/g))
      add('no-exit', f, m.index, true, m[0], 'the whole list is rebuilt from a string on every change: every row is a new node, so nothing can move, enter or exit, and focus is lost. Keep rows as nodes keyed by id and change only what changed (inside flip()).');
    if (!hasExit && /\.vue$/.test(f.ext) && /\bv-for=/.test(src) && /\.(splice|filter)\s*\(/.test(src) && !/<transition-group|<TransitionGroup/i.test(src)) {
      const i = src.search(/\bv-for=/);
      add('no-exit', f, i, false, src.slice(i, i + 60), 'rows are removed from a v-for with no <TransitionGroup>: they vanish in one frame. Wrap the list in <TransitionGroup> with a move class, or use flip().');
    }
    if (!hasExit && f.ext === '.svelte' && /\{#each\b/.test(src) && /\.(splice|filter)\s*\(/.test(src)) {
      const i = src.search(/\{#each\b/);
      add('no-exit', f, i, false, src.slice(i, i + 60), 'rows leave an {#each} with no out: transition and no animate:flip: they vanish and the rest jump. Add animate:flip and out:fade on keyed rows.');
    }
  }

  // 3. height transitions that snap, or ease over the wrong distance
  if (on('height-snap') && !interpolate) {
    const R = rules(css);
    const moving = R.filter(([, body]) => /transition[^;]*\b(height|block-size|all)\b/.test(body) || /transition\s*:\s*[\d.]+m?s/.test(body));
    const movingClasses = new Set(moving.flatMap(([sel]) => [...classes(sel)]));
    for (const [sel, body, i] of R) {
      if (!/(^|;)\s*(height|block-size)\s*:\s*(auto|fit-content|max-content)/.test(body)) continue;
      const same = moving.some(([s]) => s === sel), shared = [...classes(sel)].some(c => movingClasses.has(c));
      if (same || shared) add('height-snap', f, f.style ? i : src.indexOf(sel), true, `${sel} { height: auto }`, 'a transition to or from height: auto does nothing: the row or panel snaps open and shut. Use grid-template-rows: 0fr → 1fr on a wrapper (inner child min-height: 0; overflow: hidden), interpolate-size: allow-keywords, or exit()/flip() for list rows.');
    }
    const maxMoving = R.some(([, body]) => /transition[^;]*\bmax-height\b/.test(body)) || /transition-\[max-height\]/.test(src);
    if (maxMoving) for (const [sel, body, i] of R) {
      const m = body.match(/max-height\s*:\s*(\d+)(px|vh|rem|em)/);
      if (m && (m[2] === 'px' ? +m[1] >= 400 : m[2] === 'vh' ? +m[1] >= 50 : +m[1] >= 25)) add('height-snap', f, f.style ? i : src.indexOf(sel), true, `${sel} { max-height: ${m[1]}${m[2]} }`, `the max-height trick eases over ${m[1]}${m[2]}, not the real height: opening runs fast and closing waits before anything moves. Use grid-template-rows: 0fr → 1fr, or exit()/flip() for list rows.`);
    }
    if (!f.style) for (const m of src.matchAll(/max-h-\[(\d{3,})px\]/g)) if (+m[1] >= 400 && /transition-(all|\[max-height\])/.test(src))
      add('height-snap', f, m.index, true, m[0], 'the max-height trick eases over the cap, not the real height: closing waits before anything moves. Use grid-rows-[0fr] → grid-rows-[1fr] on a wrapper.');
    if (!f.style && /transition-(\[height\]|all|\[block-size\])/.test(src) && /\bh-auto\b/.test(src)) {
      const i = src.search(/\bh-auto\b/);
      add('height-snap', f, i, false, src.slice(Math.max(0, i - 30), i + 10), 'h-auto with a height transition snaps (auto does not interpolate). Use grid-rows-[0fr] → grid-rows-[1fr] on a wrapper.');
    }
    for (const [sel, body, i] of moving) if (/transition[^;]*\bheight\b/.test(body) && ITEMISH.test(sel) && !/(^|;)\s*height\s*:\s*auto/.test(body))
      add('height-snap', f, f.style ? i : src.indexOf(sel), false, `${sel} { transition: height }`, 'every row animating height lays out the whole list on every frame. Move rows with transforms (flip()) and give the list itself the one height animation.');
  }

  // 4. prepends that shove the reader
  if (on('scroll-jump') && !f.style && !KEEP.test(src) && RENDERS.test(src)) {
    const live = LIVE.test(src), feedish = /feed|timeline|message|notification|activity|comment|inbox|chat|post|log/i.test(src);
    const pre = /([\w$.]+)\s*\.\s*unshift\s*\(|\bset(\w+)\s*\(\s*\(?\s*(\w+)\s*\)?\s*=>\s*\[\s*(?!\.\.\.\s*\3\b)[^\]]*?,?\s*\.\.\.\s*\3\s*\]|([\w$.]+)\s*\.\s*(?:prepend\s*\(|insertAdjacent(?:HTML|Element)\s*\(\s*['"]afterbegin|insertBefore\s*\([^,]+,\s*[\w$.]+\.firstChild)/g;
    const LISTY = /item|post|message|notification|feed|timeline|entr|event|comment|activit|row|todo|task|log|list|stor|tweet|status|result|card|thread|chat/i;
    for (const m of src.matchAll(pre)) {
      const name = (m[1] ?? m[2] ?? m[4] ?? '').split('.').pop();
      if (name.length < 3 || name === 'this') continue;                       // minified or generic code
      if (!LISTY.test(name) && !new RegExp(`\\b${name}\\s*\\??\\.\\s*map\\s*\\(`, 'i').test(src)) continue;
      if (!live && (!feedish || keptElsewhere) && !anchorOff) continue;
      add('scroll-jump', f, m.index, live || anchorOff, m[0], `rows inserted above the reader push what they are reading down${anchorOff ? ' (overflow-anchor: none is set in this project, so the browser will not hold it)' : ' in Safari before 27 and wherever scroll anchoring gives up'}${live ? ', and new items keep arriving here' : ''}. Wrap the insert in keepScroll(list, insert, { pill }): the reader stays put and a "3 new" pill appears.`);
    }
  }

  // 5. transition: all on rows
  if (on('transition-all')) {
    for (const [sel, body, i] of rules(css)) {
      const m = body.match(/transition(-property)?\s*:\s*(all\b[^;]*|[\d.]+m?s[^;]*)/);
      if (m && ITEMISH.test(sel))
        add('transition-all', f, f.style ? i : src.indexOf(sel), true, `${sel} { ${m[0].trim()} }`, `${/all/.test(m[2]) ? 'transition: all' : 'a transition with no property (that means all)'} on a row also animates transform, translate, top and height: a dragged row lags behind the pointer, FLIP measures a size mid-transition, and every hover recalculates layout. Name the properties: background-color, color, box-shadow, opacity.`);
    }
    if (!f.style) for (const m of src.matchAll(/<(\w+)\b[^<>]*\bclass(?:Name)?\s*=\s*(?:"[^"]*\btransition-all\b[^"]*"|'[^']*\btransition-all\b[^']*'|\{[^}]*\btransition-all\b[^}]*\})/g)) {
      if (!/^(li|tr)$/i.test(m[1]) && !inside(ranges, m.index)) continue;
      add('transition-all', f, m.index, true, m[0], 'transition-all on a list row also animates transform and size: a dragged row lags behind the pointer and FLIP measures mid-transition. Use transition-colors, transition-shadow or transition-opacity.');
    }
  }

  // 6. drag to reorder with no keyboard path
  if (on('drag-keyboard') && !f.style) {
    const arrows = /ArrowUp|ArrowDown|ArrowLeft|ArrowRight|keyCode\s*===?\s*(38|40)|\breorder\s*\(/.test(src);
    const hits = [
      [/\bdraggable\s*=\s*(\{?\s*true\s*\}?|["']true["'])|\bondragstart\s*=|addEventListener\(\s*['"]dragstart|\.draggable\s*=\s*true/, 'native drag and drop has no keyboard or screen reader path'],
      [/new Sortable\s*\(|Sortable\.create\s*\(|from\s+['"](vuedraggable|sortablejs|svelte-dnd-action)['"]/, 'SortableJS-style dragging has no keyboard path'],
      [/<Reorder\.Group\b/, 'Motion\'s <Reorder.Group> is pointer-only'],
    ];
    for (const [re, what] of hits) { const m = src.match(re); if (m && !arrows) add('drag-keyboard', f, m.index, true, m[0], `${what}: keyboard and screen reader users cannot reorder. Add Space to lift, arrows to move, Space to drop, Escape to cancel, with each step announced (reorder() does all of it), or a "Move up / Move down" menu.`); }
    const s = src.match(/useSensors\s*\(/);
    if (s && !/KeyboardSensor/.test(src)) add('drag-keyboard', f, s.index, true, s[0], 'custom dnd-kit sensors without KeyboardSensor: the list can only be reordered with a pointer. Add useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }).');
    const p = src.match(/from\s+['"]@atlaskit\/pragmatic-drag-and-drop/);
    if (p && !arrows && !/menu|Move up|moveUp/i.test(src)) add('drag-keyboard', f, p.index, false, p[0], 'Pragmatic drag and drop has no built-in keyboard reordering: provide a "Move up / Move down" action or keyboard handling.');
  }
}

// 7. reduced motion
const MOTION = /AnimatePresence|<motion\.(li|tr|div|article|section)\b[^>]*\blayout\b|<Reorder\.|TransitionGroup|transition-group|animate:flip|startViewTransition|\.animate\s*\(|@keyframes|\bflip\s*\(/;
const motionFiles = files.filter(f => MOTION.test(f.src));
if (on('reduced-motion')) {
  if (motionFiles.length && !reduceAnywhere) {
    const f = motionFiles[0];
    found.push({ rule: 'reduced-motion', file: '(project)', line: 0, sure: true, snippet: `${motionFiles.length} file${motionFiles.length > 1 ? 's' : ''} animate, none checks prefers-reduced-motion`, msg: `e.g. ${f.file}. Under reduce, rows should change in place (entering and leaving rows may fade for 150 ms). Add @media (prefers-reduced-motion: reduce), <MotionConfig reducedMotion="user"> for Motion, and a matchMedia check before JS animation.` });
    for (const g of motionFiles.slice(0, 12)) found.push({ rule: 'reduced-motion', file: g.file, line: 0, sure: true, snippet: 'animates', msg: '' });
  } else for (const f of motionFiles) {
    if (f.style || REDUCE.test(f.src)) continue;
    const js = f.src.match(/\.animate\s*\(|animate:flip|startViewTransition|AnimatePresence/);
    if (js) add('reduced-motion', f, js.index, !cssReduce, js[0], 'JavaScript motion ignores the CSS @media (prefers-reduced-motion) rule. Check matchMedia("(prefers-reduced-motion: reduce)") here (Motion: useReducedMotion or MotionConfig reducedMotion="user") and change the list in place.');
  }
}

// ---------- report ----------
const sure = found.filter(x => x.sure && x.msg).length, unsure = found.filter(x => !x.sure).length;
if (opt.json) {
  console.log(JSON.stringify({ files: files.length, reducedMotion: reduceAnywhere, findings: found }, null, 2));
} else {
  console.log(`Scanned ${files.length} files.  prefers-reduced-motion handled: ${reduceAnywhere ? 'yes' : 'no'} · overflow-anchor: none: ${anchorOff ? 'yes' : 'no'}\n`);
  for (const r of RULES) {
    const list = found.filter(x => x.rule === r);
    if (!list.length) continue;
    console.log(`■ ${r}  ${list.filter(x => x.msg).length}`);
    for (const x of list.sort((a, b) => b.sure - a.sure || a.file.localeCompare(b.file) || a.line - b.line)) {
      if (!x.msg) { console.log(`      ${x.file}`); continue; }
      console.log(`    ${x.sure ? '✗' : '?'} ${x.file}${x.line ? ':' + x.line : ''}  ${x.snippet}`);
      console.log(`      ${x.msg}`);
    }
    console.log('');
  }
  console.log(`${sure} problem${sure === 1 ? '' : 's'} (✗)${unsure ? `, ${unsure} to check by eye (?)` : ''}.`);
  console.log('Heuristic: read each one in context before changing it.');
}
if (opt.check && sure) process.exit(1);
