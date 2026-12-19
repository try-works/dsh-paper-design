#!/usr/bin/env node
// check-hover-intent.mjs — find hover UI that doesn't read the pointer: submenus that open on
// mouseenter with no aim or grace, tooltips with no delay or a fixed delay per trigger (no group),
// tooltips that open on touch, hover-only content with no keyboard path, mouseleave that closes at
// once across a gap between trigger and panel, and title attributes used as tooltips.
//
// Zero dependencies. Heuristic, not a parser: treat the output as a first pass that a human
// (or Claude) confirms in context.
//
//   node check-hover-intent.mjs [dirs…] [--only rule,rule] [--json] [--check] [--all]
//
// --only    run some rules: submenu-aim, tooltip-delay, tooltip-touch, focus-path, gap-close,
//           title-tooltip
// --json    machine-readable output
// --check   exit 1 when there are ✗ findings (for CI / pre-commit)
// --all     list every ? finding instead of folding them per file

import fs from 'node:fs';
import path from 'node:path';

// ---------- args ----------
const argv = process.argv.slice(2);
const opt = { dirs: [], only: null, json: false, check: false, all: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--only') opt.only = new Set(argv[++i].split(',').map(s => s.trim()));
  else if (a === '--json') opt.json = true;
  else if (a === '--check') opt.check = true;
  else if (a === '--all') opt.all = true;
  else opt.dirs.push(a);
}
if (!opt.dirs.length) opt.dirs.push('.');
const RULES = ['submenu-aim', 'tooltip-delay', 'tooltip-touch', 'focus-path', 'gap-close', 'title-tooltip'];
const on = r => !opt.only || opt.only.has(r);

// ---------- file walk ----------
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', 'vendor', '.svelte-kit',
  '.nuxt', '.turbo', '.cache', '.output', '.vercel', '__snapshots__', '__tests__', '__mocks__', 'storybook-static', 'fixtures']);
const CODE = new Set(['.html', '.htm', '.jsx', '.tsx', '.js', '.ts', '.mjs', '.vue', '.svelte', '.astro']);
const STYLE = new Set(['.css', '.scss', '.less', '.pcss']);
const files = [];
function walk(p, top) {
  let st; try { st = fs.statSync(p); } catch { return; }
  if (st.isDirectory()) {
    const b = path.basename(p);
    if (!top && (SKIP_DIRS.has(b) || b.startsWith('.'))) return;
    for (const f of fs.readdirSync(p)) walk(path.join(p, f));
    return;
  }
  const ext = path.extname(p).toLowerCase(), base = path.basename(p);
  if (!CODE.has(ext) && !STYLE.has(ext)) return;
  if (/\.min\.|\.d\.ts$|\.test\.|\.spec\.|\.stories\.|^hover-intent\.(js|css)$/.test(base)) return;
  const src = fs.readFileSync(p, 'utf8');
  if (src.length > 600_000 || src.split('\n', 5).some(l => l.length > 3000)) return;   // bundles, minified
  files.push({ file: p, ext, src, style: STYLE.has(ext) });
}
opt.dirs.forEach(d => walk(d, true));

// ---------- helpers ----------
function lines(f) { if (!f.nl) { f.nl = [0]; for (let i = 0; i < f.src.length; i++) if (f.src.charCodeAt(i) === 10) f.nl.push(i + 1); } return f.nl; }
function lineAt(f, i) { const nl = lines(f); let lo = 0, hi = nl.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; nl[m] <= i ? lo = m : hi = m - 1; } return lo + 1; }
const clip = s => { s = s.replace(/\s+/g, ' ').trim(); return s.length > 72 ? s.slice(0, 69) + '…' : s; };
/* text between the bracket at i and its partner, skipping strings, templates and comments */
function balanced(src, i) {
  const open = src[i], close = { '(': ')', '{': '}', '[': ']' }[open];
  let depth = 0;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (c === '"' || c === "'" || c === '`') { for (k++; k < src.length && src[k] !== c; k++) if (src[k] === '\\') k++; continue; }
    if (c === '/' && src[k + 1] === '/' && src[k - 1] !== ':') { k = src.indexOf('\n', k); if (k < 0) break; continue; }
    if (c === '/' && src[k + 1] === '*') { k = src.indexOf('*/', k + 2); if (k < 0) break; k++; continue; }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return src.slice(i + 1, k);
  }
  return src.slice(i + 1, i + 600);
}
/* an opening tag from "<" at i: its attributes (quotes and {…} skipped) */
function tagAt(src, i) {
  let k = i + 1, depth = 0;
  for (; k < src.length; k++) {
    const c = src[k];
    if (c === '"' || c === "'") { if (depth) continue; const j = src.indexOf(c, k + 1); if (j < 0) break; k = j; continue; }
    if (c === '{') depth++; else if (c === '}') depth--;
    else if (c === '>' && depth <= 0) break;
  }
  const raw = src.slice(i, k + 1), name = raw.match(/^<([\w.:-]+)/)?.[1] ?? '';
  return { name, attrs: raw.slice(name.length + 1, -1), end: k + 1 };
}

/* CSS → flat rules { sels, sel, body, at, media } with nesting resolved, for stylesheets and <style> blocks */
function splitSel(s) { const out = []; let d = 0, cur = ''; for (const c of s) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }
function parseCss(text, offset, scss) {
  let t = text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  if (scss) t = t.replace(/(^|[^:"'\\])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length));
  t = t.replace(/#\{[^}]*\}/g, m => 'x'.repeat(m.length));
  const out = [], stack = []; let buf = '', at = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '"' || c === "'") { const j = t.indexOf(c, i + 1); if (j < 0) break; if (!buf.trim()) at = i; buf += t.slice(i, j + 1); i = j; continue; }
    if (c === '{') { const pre = buf.trim(); stack.push({ pre, at: offset + at, body: '', rule: !pre.startsWith('@') && !stack.some(f => /^@(-\w+-)?keyframes|^@font-face/.test(f.pre)) }); buf = ''; continue; }
    if (c === ';') { if (stack.length) stack.at(-1).body += buf + ';'; buf = ''; continue; }
    if (c === '}') {
      const f = stack.pop(); if (!f) { buf = ''; continue; }
      f.body += buf; buf = '';
      if (f.rule && f.pre) {
        let sels = [''];
        for (const g of [...stack.filter(s => s.rule), f]) {
          const next = [];
          for (const p of sels) for (const s of splitSel(g.pre)) next.push(!p ? s.replace(/&/g, '') : s.includes('&') ? s.replace(/&/g, p) : `${p} ${s}`);
          sels = next.slice(0, 60);
        }
        out.push({ sels, sel: sels.join(', '), body: f.body, at: f.at, media: stack.filter(s => /^@media/.test(s.pre)).map(s => s.pre).join(' ') });
      }
      continue;
    }
    if (!buf.trim() && /\S/.test(c)) at = i;
    buf += c;
  }
  return out;
}
function cssOf(f) {
  if (f.css) return f.css;
  if (f.style) return f.css = parseCss(f.src, 0, /\.(scss|less)$/.test(f.ext));
  const out = [];
  for (const m of f.src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) out.push(...parseCss(m[1], m.index + m[0].indexOf(m[1]), /lang=["'](scss|less)/.test(m[0])));
  for (const m of f.src.matchAll(/\b(?:styled(?:\.\w+|\([^)]*\))|css)\s*`/g)) {
    const s = m.index + m[0].length, e = f.src.indexOf('`', s); if (e < 0) continue;
    out.push(...parseCss('._{' + f.src.slice(s, e).replace(/\$\{[^}]*\}/g, x => '0'.repeat(x.length)) + '}', s - 3, true));
  }
  return f.css = out;
}
const allCss = files.flatMap(f => cssOf(f).map(r => ({ ...r, f })));
const keyTokens = s => [...s.replace(/::?[\w-]+(\([^)]*\))?/g, '').matchAll(/\.[\w-]+|\[[\w-]+(?:[~|^$*]?=["']?[\w-]+["']?)?\]|^[a-z]\w*|(?<=[\s>+~])[a-z]\w*/g)].map(m => m[0]);
const compounds = s => s.split(/\s*[>+~]\s*|\s+/).filter(Boolean);

// ---------- what things are ----------
const TIP = /tool-?tip|\btip\b|tippy|\[data-tip|\[data-tooltip|data-balloon|\[aria-label\]::?(after|before)|hint/i;
const SUB = /sub-?menu|submenu|sub-?nav|flyout|mega|dropdown|nested|children|\bmenu\b|-menu\b|menu-|nav\b|\bul\s+ul\b|\bli\s*:hover/i;
const SUB_TARGET = /sub-?menu|submenu|sub-?nav|flyout|mega|dropdown|nested|children|menu|^ul\b|^ol\b|nav-?panel/i;
const CARD = /hover-?card|preview|peek|profile-?card|popover|quick-?view|user-?card/i;
const REVEAL = /(^|;)\s*(display\s*:\s*(?!none)[\w-]+|visibility\s*:\s*visible|opacity\s*:\s*(1|0?\.[5-9]\d*)\s*(;|$|!)|max-height\s*:\s*(?!0)[\w(]|pointer-events\s*:\s*auto|transform\s*:\s*none|clip-path\s*:\s*none)/;
const HOVER_MEDIA = /\(\s*hover\s*:\s*hover\s*\)|\(\s*any-hover\s*:\s*hover\s*\)|\(\s*pointer\s*:\s*fine\s*\)/;
const AIM_LIB = /@radix-ui\/react-(dropdown-menu|menubar|context-menu|navigation-menu)|radix-vue|reka-ui|@ark-ui|@zag-js\/menu|react-aria|@react-aria\/menu|@react-spectrum|safePolygon|@base-ui[\w/-]*|@ariakit|ariakit|@headlessui\/react|menuAim|menu-aim|jquery\.menu-aim|aimTriangle|hover-intent|hoverIntent|@mantine\/core|@mui\/material|@chakra-ui|antd|bits-ui|melt-ui|@kobalte/;
const TIP_GROUP = /skip\w*Delay|suppress\w*Delay|@radix-ui\/react-tooltip|TooltipProvider|Tooltip\.Provider|FloatingDelayGroup|useDelayGroup|createSingleton|delayGroup|skipDelay|enterNextDelay|tooltips\(|hover-intent|@base-ui[\w/-]*|@ariakit|react-aria|@react-aria\/tooltip|TooltipTrigger|@mantine\/core|bits-ui|melt-ui|reka-ui|radix-vue/;
const runtime = files.some(f => /from\s+["'][^"']*hover-intent(\.js)?["']|hover-intent\.css/.test(f.src));
const aimLib = files.find(f => AIM_LIB.test(f.src))?.src.match(AIM_LIB)?.[0] ?? null;

// ---------- findings ----------
const found = [];
const add = (rule, f, idx, sure, snippet, msg) => found.push({ rule, file: f.file, line: idx < 0 ? 0 : lineAt(f, idx), sure, snippet: clip(snippet), msg });
const MSG = {
  aimCss: 'a submenu shown with :hover opens the moment the pointer crosses its item and switches the moment it crosses the next one, so a diagonal move toward it lands in the wrong submenu. Open on intent (≈100 ms of slowing down), hold it while the pointer heads for it (the safe triangle), close after a 300 ms grace: menuAim(), or a library with menu aim (Radix, React Aria, Floating UI safePolygon).',
  aimJs: 'opens on mouseenter with no aim and no grace: a diagonal move toward the open submenu crosses the next item and switches it. Open on intent, hold while the pointer heads for the panel (safe triangle), close after a 300 ms grace: menuAim(menuEl), or safePolygon() with Floating UI.',
  aimGrace: 'has a timer (a delay or a grace) but no aim: a diagonal move still switches the submenu once the timer runs out. Add the safe triangle (menuAim(), or Floating UI safePolygon()).',
  tipNone: 'shows on hover with no delay, so every tooltip the pointer crosses flashes on the way. Wait ~500 ms for the first, then show neighbours at once in a delay group: tooltips(), Radix Tooltip.Provider, Floating UI FloatingDelayGroup, Tippy createSingleton.',
  tipFixed: 'waits a fixed delay on every trigger: the user who just read one tooltip waits again for the next. Group them: the first waits ~500 ms, the next shows at once (within 300 ms of the last) and slides over (tooltips(), FloatingDelayGroup, Tooltip.Provider, createSingleton).',
  touchCss: 'a :hover tooltip outside @media (hover: hover): on a phone a tap triggers :hover, the tooltip covers what was tapped and sticks until the next tap elsewhere. Wrap it in @media (hover: hover) and show it on :focus-visible instead of :focus.',
  touchJs: 'opens the tooltip from a touch: on a phone it covers what was tapped. Ignore pointerType "touch" (pointerenter fires for touch too; mouseenter fires after a tap), and never open tooltips from touchstart. Put information touch users need in the UI itself.',
  focusCss: 'revealed only by :hover: keyboard users can never reach it, and on touch it may never show. Reveal it on :focus-visible or :focus-within of the same element too (and show it by default under @media (hover: none)).',
  focusJs: 'opens on mouseenter but nothing opens it from the keyboard: add focus (only :focus-visible), Enter/Space or an arrow key, and Escape to close (menuAim, tooltips and hoverCard do this).',
  gapCss: 'the panel sits a gap away from its hover trigger, so the pointer crossing the gap loses :hover and the panel snaps shut. Bridge the gap (a ::before on the panel covering it), delay the hide (visibility 0s 300ms), or move to menuAim/hoverCard with a grace period.',
  gapJs: 'closes the moment the pointer leaves, but the panel sits a gap away from the trigger (an offset or margin), so the pointer crossing the gap closes it. Close after a ~300 ms grace that re-entry cancels, and keep it open while the pointer heads for the panel (hoverCard, menuAim, safePolygon).',
  gapMaybe: 'closes the moment the pointer leaves. If there is any gap between trigger and panel, or the pointer cuts a corner on the way, the panel closes under it. Close after a ~300 ms grace instead (hoverCard, menuAim, safePolygon).',
  title: 'uses the title attribute as a tooltip: it appears after an unstyled browser delay of a second or more, never on keyboard focus, never on touch, and screen readers read it inconsistently. Use aria-label for the name and a real tooltip (data-tooltip with tooltips()) for the hint.',
  titleMaybe: 'a title attribute as a hint: hover-only, late, unstyled, missing on touch and keyboard. If people need this text, show it in the UI or in a real tooltip.',
};

// ===== CSS: :hover reveals =====
const hoverReveals = [];
for (const r of allCss) for (const s of r.sels) {
  const s0 = s.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');                  // :not(:hover) is the opposite
  if (!/:hover/.test(s0) || !REVEAL.test(r.body)) continue;
  const parts = compounds(s0), hi = parts.findLastIndex(p => /:hover/.test(p));
  if (hi < 0) continue;
  const pseudo = /::?(after|before)\s*$/.test(s) && hi === parts.length - 1;
  if (hi === parts.length - 1 && !pseudo) continue;                        // styles the hovered element itself
  const target = pseudo ? parts[hi].replace(/:hover/, '') : parts.at(-1);
  hoverReveals.push({ r, s, target, trigger: parts[hi].replace(/:hover/, ''), pseudo });
}
const focusTargets = new Set();
for (const r of allCss) for (const s of r.sels) if (/:focus|:has\([^)]*focus|\[data-focus/.test(s) && REVEAL.test(r.body)) keyTokens(compounds(s).at(-1).replace(/:focus[\w-]*/g, '')).forEach(t => focusTargets.add(t));
for (const h of hoverReveals) {
  const { r, s, target, trigger, pseudo } = h, kind = TIP.test(target + s) ? 'tip' : CARD.test(target) ? 'card' : SUB_TARGET.test(target) ? 'sub' : 'other';
  const inHover = HOVER_MEDIA.test(r.media);
  const delayed = rule => /transition-delay\s*:\s*[1-9]|transition\s*:[^;]*\s\d+m?s\s+[^;,]*?\d+m?s/.test(rule.body);
  const sameTarget = rr => rr.sels.some(x => !/:hover/.test(x) && keyTokens(compounds(x).at(-1)).some(t => keyTokens(target).includes(t)));
  const base = allCss.filter(rr => rr.f === r.f && sameTarget(rr));
  if (kind === 'tip') {
    if (on('tooltip-delay')) delayed(r) ? add('tooltip-delay', r.f, r.at, false, `${s} { transition-delay }`, MSG.tipFixed) : add('tooltip-delay', r.f, r.at, true, `${s} { shown at once }`, MSG.tipNone);
    if (on('tooltip-touch') && !inHover) add('tooltip-touch', r.f, r.at, true, `${s} (no @media (hover: hover))`, MSG.touchCss);
  }
  if (kind === 'sub' && on('submenu-aim') && !runtime) {
    const grace = base.some(delayed) || delayed(r);
    add('submenu-aim', r.f, r.at, !grace, `${s} { ${(r.body.match(REVEAL)?.[0] ?? '').replace(/^[;\s]+/, '')} }`, grace ? MSG.aimGrace : MSG.aimCss);
  }
  if (on('focus-path') && !pseudo && !keyTokens(target).some(t => focusTargets.has(t)) && !/:focus|focus-within|:has\(/.test(s))
    add('focus-path', r.f, r.at, kind !== 'other' || /display|visibility/.test(r.body), `${s} (no :focus-within / :focus-visible twin)`, MSG.focusCss);
  else if (on('focus-path') && pseudo && kind === 'tip' && !allCss.some(rr => rr.sels.some(x => /:focus/.test(x) && x.includes(trigger))))
    add('focus-path', r.f, r.at, true, `${s} (tooltip with no :focus-visible twin)`, MSG.focusCss);
  if (on('gap-close') && (kind === 'sub' || kind === 'card')) {
    const gap = base.find(rr => /margin-top\s*:\s*(?!0|-)[\d.]+|top\s*:\s*calc\(\s*100%\s*\+\s*[1-9]|translate(Y)?\(\s*(0\s*,\s*)?[1-9]|translate\s*:\s*0\s+[1-9]|inset-block-start\s*:\s*calc\(\s*100%\s*\+/.test(rr.body));
    const bridged = allCss.some(rr => rr.f === r.f && rr.sels.some(x => sameTarget({ sels: [x.replace(/::?(before|after)$/, '')] }) && /::?before|::?after/.test(x)) && /content\s*:/.test(rr.body)) || base.some(delayed) || delayed(r);
    if (gap && !bridged) add('gap-close', r.f, gap.at, true, `${gap.sel} { ${(gap.body.match(/margin-top[^;]*|top\s*:\s*calc[^;]*|translate[^;]*/) || [''])[0].trim()} }`, MSG.gapCss);
  }
}

// ===== JS, JSX, Vue, Svelte: handlers =====
const OPEN = /\bset\w*?(?:Open|Opened|Show|Shown|Showing|Visible|Active|Expanded|Hover(?:ed|ing)?|Sub\w*|Menu\w*|Tooltip\w*|Tip|Card\w*|Preview|Popover\w*|Dropdown\w*|Flyout|Mega\w*|Current\w*|Selected\w*)\w*\s*\(\s*(?!false\b|null\b|undefined\b|-1\b|''|""|\(\)\s*=>\s*(false|null))|\.(?:open|show|showPopover|toggle)\(\s*\)|classList\.(?:add|toggle)\(\s*['"](?:open|show|shown|is-open|is-visible|visible|active|is-active|expanded|hover)['"]|\.style\.(?:display|visibility|opacity)\s*=\s*['"]?(?:block|flex|grid|visible|1)\b|\.hidden\s*=\s*false|dataset\.open\s*=|\bopen\s*=\s*true|\bshow\w*\s*=\s*true|\$\([^)]*\)\.(?:show|fadeIn|slideDown|addClass)\(/;
const CLOSE = /\bset\w*?(?:Open|Opened|Show|Shown|Showing|Visible|Active|Expanded|Hover(?:ed|ing)?|Sub\w*|Menu\w*|Tooltip\w*|Tip|Card\w*|Preview|Popover\w*|Dropdown\w*|Flyout|Mega\w*|Current\w*)\w*\s*\(\s*(?:false|null|undefined|-1|''|""|\(\)\s*=>\s*(false|null))|\.(?:close|hide|hidePopover)\(\s*\)|classList\.(?:remove|toggle)\(\s*['"](?:open|show|shown|is-open|is-visible|visible|active|is-active|expanded|hover)['"]|\.style\.(?:display|visibility|opacity)\s*=\s*['"]?(?:none|hidden|0)\b|\.hidden\s*=\s*true|delete\s+[\w.]+dataset\.open|\bopen\s*=\s*false|\bshow\w*\s*=\s*false|\$\([^)]*\)\.(?:hide|fadeOut|slideUp|removeClass)\(/;
const TIMER = /setTimeout|requestIdleCallback|\bdelay\b|Delay\b|debounce|grace|timer|timeout/i;
const HANDLER = /\b(?:on(?:Mouse|Pointer)(?:Enter|Over|Leave|Out)|(?:@|v-on:|on:)(?:mouse|pointer)(?:enter|over|leave|out))\s*=\s*|addEventListener\(\s*['"](?:mouse|pointer)(?:enter|over|leave|out)['"]\s*,\s*|\.on\(\s*['"](?:mouse|pointer)(?:enter|over|leave|out)['"]\s*,\s*|\.(?:mouseenter|mouseover|mouseleave|mouseout|hover)\(\s*|\bonmouse(?:enter|over|leave|out)\s*=\s*/g;
/* the code a handler runs: an inline function, or the function a name points to (one hop) */
function handlerBody(src, i) {
  let s = src.slice(i).replace(/^\s+/, ''), at = src.length - s.length, body;
  const fn = s.match(/^(?:async\s*)?(?:function\s*\w*\s*)?(\([^()]*\)|\w+)\s*(=>)?\s*(?=\{|\S)/);
  if (fn && (fn[2] || /^(async\s*)?function/.test(s))) {                 // an inline arrow function or function expression
    const b = at + fn[0].length; body = src[b] === '{' ? balanced(src, b) : (src.slice(b).match(/^[^;\n]*/) || [''])[0];
  } else if (s[0] === '{' || s[0] === '(') body = balanced(src, at);
  else if (s[0] === '"' || s[0] === "'") body = s.slice(1, s.indexOf(s[0], 1));
  else body = (s.match(/^[^,;\n)]+/) || [''])[0];
  const names = [...body.matchAll(/(?:^|[^.\w])([a-zA-Z_$][\w$]*)\s*(?:\(|$)/g)].map(m => m[1]).filter(n => !/^(function|async|return|if|set\w*|e|event|this|true|false|null)$/.test(n));
  for (const n of names.slice(0, 3)) {
    const d = src.match(new RegExp(`(?:function\\s+${n}\\s*\\(|(?:const|let|var)\\s+${n}\\s*=\\s*(?:useCallback\\(\\s*)?(?:async\\s*)?(?:\\([^)]*\\)|\\w+)\\s*=>|\\b${n}\\s*\\([^)]*\\)\\s*\\{)`));
    if (d) { const b = src.indexOf('{', d.index + d[0].length - 1); body += '\n' + (b >= 0 && b - (d.index + d[0].length) < 4 ? balanced(src, b) : src.slice(d.index + d[0].length, d.index + d[0].length + 300)); }
  }
  return body;
}
for (const f of files) {
  if (f.style) continue;
  const { src } = f;
  const fileHasFocus = /onFocus\b|onFocusCapture|focusin|['"]focus['"]|@focus|on:focus|:focus-visible|onKeyDown|onKeyUp|['"]keydown['"]|@keydown|on:keydown|useFocus\b|focus-within|group-focus|focus-visible:|focus:/.test(src);
  const aimHere = AIM_LIB.test(src), groupHere = TIP_GROUP.test(src);
  const handlers = [];
  for (const m of src.matchAll(HANDLER)) {
    const type = /leave|out/i.test(m[0]) ? 'leave' : 'enter', pointer = /pointer/i.test(m[0]), jqHover = /\.hover\(/.test(m[0]);
    const body = handlerBody(src, m.index + m[0].length);
    const tagStart = src.lastIndexOf('<', m.index), tag = tagStart >= 0 && m.index - tagStart < 600 ? tagAt(src, tagStart) : null;
    const ctx = (tag ? tag.name + ' ' + tag.attrs.slice(0, 300) : '') + ' ' + src.slice(Math.max(0, m.index - 250), m.index) + ' ' + body;
    handlers.push({ m, type, pointer, body, ctx, jqHover, tag });
  }
  for (const h of handlers) {
    const { m, type, body, ctx } = h;
    const kind = TIP.test(body) || (TIP.test(ctx) && !SUB.test(body)) ? 'tip' : CARD.test(body + ' ' + ctx) ? 'card' : SUB.test(body + ' ' + ctx) ? 'sub' : 'other';
    const opens = OPEN.test(body) || (h.jqHover && /show|fadeIn|slideDown|addClass/.test(body)), closes = CLOSE.test(body), timer = TIMER.test(body);
    const snippet = clip(src.slice(m.index, m.index + 140).split('\n')[0]);
    if (type === 'enter' && opens) {
      if (kind === 'sub' && on('submenu-aim') && !aimHere && !runtime)
        add('submenu-aim', f, m.index, !timer, snippet, timer ? MSG.aimGrace : MSG.aimJs);
      if (kind === 'tip' && on('tooltip-delay') && !groupHere && !runtime)
        timer ? add('tooltip-delay', f, m.index, true, snippet, MSG.tipFixed) : add('tooltip-delay', f, m.index, true, snippet, MSG.tipNone);
      if (kind === 'tip' && on('tooltip-touch') && !/pointerType|matchMedia\([^)]*hover|\(hover:\s*hover\)/.test(src))
        add('tooltip-touch', f, m.index, h.pointer, snippet + (h.pointer ? '  (pointerenter: touch too)' : '  (mouseenter: fires after a tap)'), MSG.touchJs);
      if (on('focus-path') && kind !== 'other' && !fileHasFocus && !h.tag?.name.match(/^(button|a|input|select|summary)$/) )
        add('focus-path', f, m.index, true, snippet, MSG.focusJs);
      else if (on('focus-path') && kind !== 'other' && !fileHasFocus)
        add('focus-path', f, m.index, false, snippet, MSG.focusJs);
    }
    if (type === 'leave' && closes && !timer && !/relatedTarget|\.contains\(|closest\(/.test(body) && (kind === 'sub' || kind === 'card' || kind === 'other') && on('gap-close') && !runtime) {
      const gap = /sideOffset\s*=\s*\{?\s*["']?[1-9]|offset\(\s*[1-9]|\boffset\s*:\s*[1-9]|\bmt-(?:[1-9]|\[)|\btop-\[calc\(100%\+|top\s*:\s*calc\(\s*100%\s*\+\s*[1-9]|margin-?[Tt]op\s*:\s*['"]?[1-9]|translate-y-[1-9]|gap\s*=\s*\{?[1-9]/.test(src) || allCss.some(r => r.f === f && /margin-top\s*:\s*[1-9]|top\s*:\s*calc\(\s*100%\s*\+\s*[1-9]/.test(r.body));
      if (kind !== 'other' || gap) add('gap-close', f, m.index, gap, snippet, gap ? MSG.gapJs : MSG.gapMaybe);
    }
  }
  // jQuery .hover(in, out) and Vue/Svelte handlers are covered above; touch handlers that open tooltips:
  if (on('tooltip-touch')) for (const m of src.matchAll(/\b(?:onTouchStart|(?:@|on:|v-on:)touchstart)\s*=\s*|addEventListener\(\s*['"]touchstart['"]\s*,\s*/g)) {
    const body = handlerBody(src, m.index + m[0].length);
    if (TIP.test(body) && OPEN.test(body)) add('tooltip-touch', f, m.index, true, clip(src.slice(m.index, m.index + 140).split('\n')[0]), MSG.touchJs);
  }
  // libraries: Tippy with no group or no delay, Tippy's default touch: true, Floating UI hover with no group
  if (/tippy\(|<Tippy\b/.test(src)) {
    const i = src.search(/tippy\(|<Tippy\b/);
    if (on('tooltip-delay') && !/createSingleton/.test(src)) add('tooltip-delay', f, i, true, /delay\s*[:=]/.test(src) ? 'tippy with a delay, no createSingleton' : 'tippy with no delay', /delay\s*[:=]/.test(src) ? MSG.tipFixed : MSG.tipNone);
    if (on('tooltip-touch') && !/touch\s*[:=]\s*\{?\s*(false|\[)/.test(src)) add('tooltip-touch', f, i, false, 'tippy: touch defaults to true', 'Tippy shows tooltips on tap by default. Set touch: false (or ["hold", 500] where the hint is essential).');
  }
  if (on('tooltip-delay') && /useHover\(/.test(src) && TIP.test(src) && !groupHere && !runtime) {
    const i = src.search(/useHover\(/), args = balanced(src, src.indexOf('(', i));
    add('tooltip-delay', f, i, true, `useHover(${clip(args)})`, /delay/.test(args) ? MSG.tipFixed : MSG.tipNone);
  }
  if (on('submenu-aim') && /useHover\(/.test(src) && SUB.test(src) && !/safePolygon/.test(src) && !TIP.test(src) && !runtime) {
    const i = src.search(/useHover\(/);
    add('submenu-aim', f, i, true, `useHover(${clip(balanced(src, src.indexOf('(', i)))})`, 'Floating UI useHover on a menu without handleClose: safePolygon(): the panel closes as the pointer crosses the gap and switches on a diagonal. Pass handleClose: safePolygon() and a delay: { open: 75–100 } (or use menuAim).');
  }

  // Tailwind group-hover reveals with no focus twin
  if (on('focus-path')) for (const m of src.matchAll(/(?:class|className|:class)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)) {
    const c = m[1] ?? m[2] ?? m[3] ?? '';
    const reveal = c.match(/\bgroup-hover(?:\/\w+)?:(?:block|flex|grid|inline-flex|visible|opacity-100|pointer-events-auto|translate-[xy]-0|scale-100)\b/);
    if (reveal && !/group-focus-within|group-focus-visible|group-focus:|focus-within:|peer-focus|group-has-\[:focus/.test(c)) add('focus-path', f, m.index, true, reveal[0], MSG.focusCss);
    if (on('tooltip-touch') && reveal && TIP.test(c) && !/\[@media\(hover:hover\)\]|hover-hover|pointer-fine/.test(c)) add('tooltip-touch', f, m.index, false, reveal[0] + ' on a tooltip', 'Tailwind 4 wraps group-hover in @media (hover: hover); on Tailwind 3 without hoverOnlyWhenSupported a tap shows it and it sticks.');
  }

  // title attributes used as tooltips
  if (on('title-tooltip')) for (const m of src.matchAll(/<([a-z][\w-]*)\b/g)) {
    const name = m[1]; if (/^(title|style|link|meta|iframe|frame|abbr|dfn|svg|path|g|html|head|script|template|option|optgroup)$/.test(name)) continue;
    const tag = tagAt(src, m.index), t = tag.attrs.match(/(?:^|\s)(?::|v-bind:)?title\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/);
    if (!t) continue;
    const text = (t[1] ?? t[2] ?? t[3] ?? '').trim(); if (!text) continue;
    const interactive = !/^(video|audio|img|picture|canvas|time)$/.test(name) && (/^(button|a|input|select|summary|label)$/.test(name) || /role\s*=\s*["'{]?\s*["']?(button|link|menuitem|tab)|on[Cc]lick|@click|on:click|tabindex/.test(tag.attrs));
    const iconOnly = interactive && (() => { const close = src.indexOf(`</${name}>`, tag.end); const inner = close > 0 && close - tag.end < 800 ? src.slice(tag.end, close) : ''; return !inner.replace(/<[^>]*>|\{[^}]*\}/g, '').trim() || /<svg|<i\b|Icon\b|icon/.test(inner) && inner.replace(/<[^>]*>|\{[^}]*\}/g, '').trim().length < 3; })();
    add('title-tooltip', f, m.index, interactive, `<${name} title=${clip(text).slice(0, 40)}${iconOnly ? ' (icon only)' : ''}>`, interactive ? MSG.title : MSG.titleMaybe);
  }
}

// ---------- report ----------
const sure = found.filter(x => x.sure).length, unsure = found.filter(x => !x.sure).length;
if (opt.json) {
  console.log(JSON.stringify({ files: files.length, runtime, aimLibrary: aimLib, findings: found }, null, 2));
} else {
  console.log(`Scanned ${files.length} files.  hover-intent runtime: ${runtime ? 'yes' : 'no'} · library with menu aim: ${aimLib ?? 'no'}\n`);
  for (const r of RULES) {
    const list = found.filter(x => x.rule === r).sort((a, b) => b.sure - a.sure || a.file.localeCompare(b.file) || a.line - b.line);
    if (!list.length) continue;
    console.log(`■ ${r}  ${list.filter(x => x.sure).length} ✗ · ${list.filter(x => !x.sure).length} ?`);
    const folded = new Map();
    for (const x of list) {
      const same = list.filter(y => !y.sure && !x.sure && y.file === x.file && y.msg === x.msg);
      if (!opt.all && !x.sure && same.length > 3) {
        if (folded.has(x.file + x.msg)) continue; folded.set(x.file + x.msg, 1);
        console.log(`    ? ${x.file}  ${same.length}× lines ${same.slice(0, 8).map(y => y.line).join(', ')}${same.length > 8 ? '…' : ''}`);
        console.log(`      ${x.msg}`); continue;
      }
      console.log(`    ${x.sure ? '✗' : '?'} ${x.file}${x.line ? ':' + x.line : ''}  ${x.snippet}`);
      console.log(`      ${x.msg}`);
    }
    console.log('');
  }
  console.log(`${sure} problem${sure === 1 ? '' : 's'} (✗)${unsure ? `, ${unsure} to check by eye (?)` : ''}.`);
  console.log('Heuristic: read each one in context before changing it.');
}
if (opt.check && sure) process.exit(1);
