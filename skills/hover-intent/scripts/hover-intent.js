// hover-intent.js — menus, tooltips and hover cards that read what the pointer means. Submenus open
// when the pointer slows down on their item, not after a fixed delay, and hold still while it cuts
// diagonally toward them (the safe triangle, Amazon's menu-aim); tooltips wait once, then slide
// between neighbours with no delay; hover cards stay open while the pointer travels into them;
// links prefetch on intent and on pointerdown. Pair it with hover-intent.css. Zero dependencies,
// any framework (or none).
//
//   import { menuAim, tooltips, hoverCard, prefetchOnIntent } from "./hover-intent.js";
//   menuAim(menuEl)                        items with aria-controls open their submenu on intent; the safe
//                                          triangle holds it while the pointer heads there; 300 ms grace
//   menuAim(navEl, { items: ".nav-trigger" })   the same for a mega menu's triggers and panels
//   tooltips(document)                     [data-tooltip] triggers: 500 ms for the first, then no delay;
//                                          one tooltip slides between triggers; Escape and scroll hide it
//   hoverCard(linkEl, cardEl)              opens once the pointer settles; stays open on the way in
//   prefetchOnIntent(document)             a[href]: prefetch when the pointer settles, on pointerdown, on focus
//   intent(el, fn)                         the primitive: fn once the pointer slows down over el
//
// Everything is driven by one passive pointermove listener that keeps a short trail of positions,
// so speed and direction are measured, not guessed. Touch never opens anything on hover: pointer
// events of type "touch" are ignored, and taps, clicks and the keyboard do the opening instead.
// The runtime only sets attributes (data-open, data-active, aria-expanded, CSS variables); every
// motion is in the CSS file, so prefers-reduced-motion is handled there. Each call returns a
// handle with destroy().

export const EASE = "cubic-bezier(.65,0,.25,1)", OUT = "cubic-bezier(.2,0,0,1)";

/* time: performance.now and setTimeout, swappable so tests and recordings can drive time by hand */
const clock = { now: () => performance.now(), after: (fn, ms) => setTimeout(fn, ms), cancel: id => clearTimeout(id) };
export function setClock(c) { Object.assign(clock, c); trail.length = 0; }

/* ---------- geometry ---------- */

/* p inside the triangle a b c (edges included): the signs of the three cross products agree */
export function inTriangle(p, a, b, c) {
  const s = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
/* the safe triangle: from the apex (where the pointer left its item) to the near edge of the panel,
   that edge stretched by `slack` at both ends. The near edge is the one facing the apex across the
   bigger gap, so a submenu to the right uses its left edge and a mega menu below its top edge.
   null when the apex is already inside the panel. */
export function aimTriangle(apex, r, slack = 8) {
  const gx = apex.x < r.left ? r.left - apex.x : apex.x > r.right ? apex.x - r.right : 0;
  const gy = apex.y < r.top ? r.top - apex.y : apex.y > r.bottom ? apex.y - r.bottom : 0;
  if (!gx && !gy) return null;
  const side = gx >= gy ? (apex.x < r.left ? "left" : "right") : (apex.y < r.top ? "top" : "bottom");
  const e = { left: [[r.left, r.top - slack], [r.left, r.bottom + slack]], right: [[r.right, r.top - slack], [r.right, r.bottom + slack]],
    top: [[r.left - slack, r.top], [r.right + slack, r.top]], bottom: [[r.left - slack, r.bottom], [r.right + slack, r.bottom]] }[side];
  return { side, points: [apex, { x: e[0][0], y: e[0][1] }, { x: e[1][0], y: e[1][1] }] };
}
/* heading for the panel: the pointer moved at least half a pixel in the last 40 ms, and the ray along
   that motion hits the near edge (with its slack). Sliding along the panel, or past it, is not heading */
function heading(tri, t = clock.now()) {
  const a = pointerAt(t - 40), b = pointerAt(t);
  if (!a) return false;
  const dx = b.x - a.x, dy = b.y - a.y, [, c1, c2] = tri.points;
  if (Math.hypot(dx, dy) < .5) return false;
  if (tri.side === "left" || tri.side === "right") {
    const gap = c1.x - b.x; if (gap * dx <= 0 && gap !== 0) return false;
    const y = b.y + (dx ? gap / dx * dy : 0); return y >= Math.min(c1.y, c2.y) && y <= Math.max(c1.y, c2.y);
  }
  const gap = c1.y - b.y; if (gap * dy <= 0 && gap !== 0) return false;
  const x = b.x + (dy ? gap / dy * dx : 0); return x >= Math.min(c1.x, c2.x) && x <= Math.max(c1.x, c2.x);
}

/* ---------- the pointer trail: position, speed and direction from real samples ---------- */
const trail = [];
let hooked = false;
function hook() {
  if (hooked || typeof document === "undefined") return;
  hooked = true;
  document.addEventListener("pointermove", e => e.pointerType !== "touch" && note(e.clientX, e.clientY), { capture: true, passive: true });
}
function note(x, y, t = clock.now()) {
  const last = trail.at(-1);
  if (last && t <= last.t) Object.assign(last, { x, y }); else trail.push({ x, y, t });
  while (trail.length > 2 && trail[1].t < t - 500) trail.shift();   // keep one sample older than 500 ms to interpolate from
}
/* where the pointer was at time t (interpolated between samples; it rests on its last one) */
export function pointerAt(t = clock.now()) {
  if (!trail.length) return null;
  if (t <= trail[0].t) return trail[0];
  for (let i = trail.length - 1; i > 0; i--) if (trail[i - 1].t <= t) {
    const a = trail[i - 1], b = trail[i]; if (t >= b.t) return b;
    const k = (t - a.t) / (b.t - a.t); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, t };
  }
  return trail[0];
}
/* px per ms over the last `ms`: how far the pointer got, not how far it wandered */
export function speed(ms = 100, t = clock.now()) {
  const a = pointerAt(t - ms), b = pointerAt(t);
  return a ? Math.hypot(b.x - a.x, b.y - a.y) / ms : 0;
}

/* intent: fires once the pointer has slowed below `speed` px/ms, measured over the last `window`
   ms. A pointer that stops fires `window` ms later; one that crawls fires while it crawls; one that
   passes through never fires. start() on each move over the target, stop() when it leaves. */
function watcher(o, fire) {
  let id = null, on = false;
  const poke = () => {
    clock.cancel(id); id = null;
    if (!on) return;
    if (speed(o.window) < o.speed) { on = false; fire(); } else id = clock.after(poke, o.window);
  };
  return { start() { on = true; poke(); }, stop() { on = false; clock.cancel(id); id = null; }, get on() { return on; } };
}
const DEF = { window: 100, speed: .1 };
export function intent(el, fn, o = {}) {
  hook();
  const opt = { ...DEF, ...o }, w = watcher(opt, () => fn(el));
  const move = e => e.pointerType !== "touch" && (el.contains(e.target) ? w.start() : w.stop());
  document.addEventListener("pointermove", move, { capture: true, passive: true });
  return { destroy() { w.stop(); document.removeEventListener("pointermove", move, true); } };
}

/* ---------- shared bits ---------- */
const rect = el => el.getBoundingClientRect();
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* transform-origin for a panel: the trigger's centre clamped into the panel, in the panel's pixels */
function origin(trigger, panel) {
  const t = rect(trigger), p = rect(panel);
  return `${clamp(t.x + t.width / 2 - p.x, 0, p.width)}px ${clamp(t.y + t.height / 2 - p.y, 0, p.height)}px`;
}
const showPanel = (panel, trigger) => { if (panel.hidden) panel.hidden = false; panel.style.transformOrigin = origin(trigger, panel); panel.dataset.open = ""; };
const hidePanel = panel => { delete panel.dataset.open; };
let uid = 0;
const FOCUSABLE = '[role^="menuitem"]:not([aria-disabled="true"]),a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
const visible = el => !!el && rect(el).width > 0 && getComputedStyle(el).visibility !== "hidden";

/* the debug overlay: the live safe triangle, drawn faintly while it holds a panel open (debug: true) */
function aimLayer(container) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "hi-aim"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = "<polygon/>"; (container || document.body).append(svg);
  return { draw(tri) {
    if (!tri) return delete svg.dataset.on;
    svg.firstChild.setAttribute("points", tri.points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
    svg.dataset.on = "";
  }, remove: () => svg.remove() };
}

/* listeners on document, removed together */
function listen(map) {
  for (const [type, fn, opt] of map) document.addEventListener(type, fn, opt ?? true);
  return () => { for (const [type, fn, opt] of map) document.removeEventListener(type, fn, opt ?? true); };
}

/* ---------- menus: submenus and mega menus ---------- */

/* Items of `menu` that own a panel (aria-controls, or opts.panel(item)) open it on intent. While a
   panel is open and the pointer heads toward it inside the safe triangle, the highlight and the panel
   hold: crossing other items on the way changes nothing. The hold ends when the pointer leaves the
   triangle, turns away, or makes no progress for `hold` ms; then the item under it takes over on intent.
   Leaving the whole menu closes the panel after `grace` ms. Keyboard: arrows, Home/End, Enter/Space,
   Escape; the open key (→, or ↓ in a horizontal bar) opens and focuses the panel's first item. */
const menus = new Map();
export function menuAim(menu, o = {}) {
  hook();
  const opt = { items: '[role^="menuitem"]', hold: 300, grace: 300, slack: 8, ...DEF, ...o };
  const panelOf = item => item && (opt.panel ? opt.panel(item) : document.getElementById(item.getAttribute("aria-controls") || ""));
  menu.dataset.hiMenu = "";
  const own = () => {
    const all = [...menu.querySelectorAll(opt.items)].filter(i => i.closest("[data-hi-menu]") === menu), panels = all.map(panelOf).filter(Boolean);
    return all.filter(i => !panels.some(p => p.contains(i)));
  };
  const ownItem = n => { const i = n?.closest?.(opt.items); return i && own().includes(i) ? i : null; };
  const horizontal = () => { const [a, b] = own().map(rect); return opt.orientation ? opt.orientation === "horizontal" : !!b && Math.abs(b.top - a.top) < Math.abs(b.left - a.left); };
  const aim = opt.debug ? aimLayer(opt.container) : null;
  let active = null, open = null, apex = null, holdUntil = 0, tri = null, want = null, lastTarget = null, lastP = null, tGrace = null, tHold = null;

  /* inside the menu, its open panel, or a menu nested in that panel */
  const inside = n => !!n && (menu.contains(n) || (open && panelOf(open)?.contains(n)) || [...menus.values()].some(h => h.parent === handle && h.inside(n)));
  const setActive = item => {
    if (item === active) return;
    active?.removeAttribute("data-active"); active = item;
    if (item) { item.dataset.active = ""; if (inside(document.activeElement) && document.activeElement !== item) item.focus({ preventScroll: true }); }
  };
  const showAim = t => { tri = t; aim?.draw(t); };
  const openPanel = (item, focus) => {
    if (open !== item) {
      closePanel();
      const p = panelOf(item); if (!p) return;
      open = item; item.setAttribute("aria-expanded", "true");
      (opt.show ?? showPanel)(p, item); opt.onOpen?.(item, p);
      apex = lastP && item.contains(lastTarget) ? lastP : null;
    }
    setActive(item);
    if (focus) panelOf(item).querySelector(FOCUSABLE)?.focus({ preventScroll: true });
  };
  const closePanel = () => {
    if (!open) return;
    const item = open, p = panelOf(item);
    for (const h of menus.values()) if (h.parent === handle) h.close();
    open = null; item.setAttribute("aria-expanded", "false");
    (opt.hide ?? hidePanel)(p, item); opt.onClose?.(item, p); showAim(null);
  };
  const w = watcher(opt, () => {
    const i = ownItem(lastTarget);
    if (!i || i !== want) return;
    if (panelOf(i)) openPanel(i); else closePanel();
  });
  const cancel = id => (clock.cancel(id), null);

  /* everything the pointer means, from where it is now; a timer calls it again when a hold runs out */
  function update(target, p) {
    const item = ownItem(target), panel = open && panelOf(open), now = clock.now();
    if (panel && panel.contains(target)) {                    // arrived: the open item stays highlighted
      tGrace = cancel(tGrace); w.stop(); want = null; showAim(null); setActive(open); return;
    }
    if (open && item === open) { apex = p; tGrace = cancel(tGrace); w.stop(); want = null; showAim(null); setActive(open); return; }
    if (panel && apex) {                                      // left the open item: is it heading for the panel?
      const t = aimTriangle(apex, rect(panel), opt.slack);
      if (t && inTriangle(p, ...t.points)) {
        if (heading(t, now)) holdUntil = now + opt.hold;   // every move toward the panel extends the hold
        if (now < holdUntil) {
          tGrace = cancel(tGrace); w.stop(); showAim(t);
          clock.cancel(tHold); tHold = clock.after(() => { tHold = null; update(lastTarget, lastP); }, holdUntil - now);
          return;
        }
      }
      holdUntil = 0; showAim(null);
    }
    if (item) {
      tGrace = cancel(tGrace); setActive(item);
      if (item !== want) { want = item; w.stop(); }
      w.start();
    } else if (!inside(target)) {                             // outside everything: close after the grace period
      w.stop(); want = null;
      if ((open || active) && !tGrace) tGrace = clock.after(() => { tGrace = null; closePanel(); setActive(null); }, opt.grace);
    }
  }

  const off = listen([
    ["pointermove", e => { if (e.pointerType === "touch") return; lastTarget = e.target; lastP = { x: e.clientX, y: e.clientY }; update(lastTarget, lastP); }, { capture: true, passive: true }],
    ["pointerout", e => { if (!e.relatedTarget && e.pointerType !== "touch") { lastTarget = null; update(null, lastP ?? { x: -1, y: -1 }); } }],
    ["click", e => {                                          // taps and clicks open at once; a second tap on touch closes
      const item = ownItem(e.target); if (!item || !panelOf(item)) return;
      if (open === item && e.pointerType === "touch") closePanel(); else openPanel(item, e.detail === 0);
    }],
    ["keydown", e => {
      if (!inside(e.target) || e.defaultPrevented) return;
      const inPanel = open && panelOf(open).contains(e.target), rtl = getComputedStyle(menu).direction === "rtl";
      if (inPanel) {                                          // keys inside the open panel that belong to this menu
        if ([...menus.values()].some(h => h.parent === handle && h.openItem && h.panel?.contains(e.target))) return;   // a deeper panel's own keys
        const back = e.key === "Escape" || (!horizontal() && panelOf(open).matches("[role=menu]") && e.key === (rtl ? "ArrowRight" : "ArrowLeft"));
        if (back) { e.preventDefault(); const i = open; closePanel(); i.focus({ preventScroll: true }); }
        return;
      }
      const item = ownItem(e.target); if (!item) { if (e.key === "Escape" && open) { e.preventDefault(); closePanel(); } return; }
      const list = own(), k = list.indexOf(item), h = horizontal();
      const next = h ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown", prev = h ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
      const into = h ? "ArrowDown" : (rtl ? "ArrowLeft" : "ArrowRight");
      const go = i => { e.preventDefault(); list[(i + list.length) % list.length].focus({ preventScroll: true }); setActive(list[(i + list.length) % list.length]); };
      if (e.key === next) go(k + 1); else if (e.key === prev) go(k - 1);
      else if (e.key === "Home") go(0); else if (e.key === "End") go(list.length - 1);
      else if (panelOf(item) && (e.key === into || ((e.key === "Enter" || e.key === " ") && item.getAttribute("role")?.startsWith("menuitem")))) { e.preventDefault(); openPanel(item, true); }
      else if (e.key === "Escape") { if (open) { e.preventDefault(); closePanel(); } else opt.onEscape?.(e); }
    }, false],
    ["focusout", e => { if (open && !inside(e.relatedTarget) && e.relatedTarget) closePanel(); }],
  ]);
  const handle = {
    get active() { return active; }, get openItem() { return open; }, get aim() { return tri; },
    get panel() { return open && panelOf(open); }, panels: () => own().map(panelOf).filter(Boolean),
    parent: opt.parent ?? [...menus.values()].find(h => h.panels().some(p => p.contains(menu))) ?? null, inside,
    show: (item, o2 = {}) => openPanel(item, o2.focus), close: () => { closePanel(); setActive(null); },
    destroy() { off(); w.stop(); clock.cancel(tGrace); clock.cancel(tHold); aim?.remove(); menus.delete(menu); delete menu.dataset.hiMenu; },
  };
  /* a submenu that is itself a menu: menuAim(sub, { parent }) or found automatically */
  if (!opt.parent) for (const [el, h] of menus) if (own().some(i => panelOf(i)?.contains(el))) h.parent ??= handle;
  menus.set(menu, handle);
  return handle;
}

/* ---------- tooltips: one delay group ---------- */

/* One tooltip for every [data-tooltip] trigger under root. The first waits `delay` ms on the trigger;
   while one is open, or within `skip` ms of one closing, the next shows at once: if the tooltip is still
   up it slides to the new trigger (translate and width) and its label crossfades. It closes `grace` ms
   after the pointer leaves (the pointer may move onto it), on Escape, on scroll and when its trigger is
   pressed, and stays shut until the pointer leaves that trigger. Keyboard focus (:focus-visible) shows
   it at once; touch never does. */
export function tooltips(root = document, o = {}) {
  hook();
  const opt = { selector: "[data-tooltip]", delay: 500, skip: 300, grace: 100, gap: 8, side: "top", fade: 100, ...o };
  const tip = document.createElement("div");
  tip.className = "hi-tip"; tip.setAttribute("role", "tooltip"); tip.id = "hi-tip-" + ++uid;
  tip.innerHTML = '<span class="hi-tip-label"></span><span class="hi-tip-label" aria-hidden="true"></span>';
  (opt.container ?? document.body).append(tip);
  const labels = [...tip.children];
  let current = null, byFocus = false, pending = null, tShow = null, tHide = null, closedAt = -Infinity, muted = null, which = 0;
  const trigger = n => { const t = n?.closest?.(opt.selector); return t && (root === document || root.contains(t)) ? t : null; };
  const name = t => (t.getAttribute("aria-label") || t.textContent || "").trim();

  function place(t, slide) {
    const r = rect(t), cs = getComputedStyle(tip), lab = labels[which];
    const w = Math.ceil(lab.getBoundingClientRect().width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)), h = tip.offsetHeight;
    let side = t.dataset.tooltipSide || opt.side, y = side === "top" ? r.top - opt.gap - h : r.bottom + opt.gap;
    if (y < 4 || y + h > innerHeight - 4) { side = side === "top" ? "bottom" : "top"; y = side === "top" ? r.top - opt.gap - h : r.bottom + opt.gap; }
    const x = clamp(r.left + r.width / 2 - w / 2, 4, innerWidth - w - 4);
    if (slide) tip.dataset.slide = ""; else { delete tip.dataset.slide; tip.offsetWidth; }
    tip.style.setProperty("--hi-x", x + "px"); tip.style.setProperty("--hi-y", y + "px"); tip.style.setProperty("--hi-w", w + "px");
    tip.style.setProperty("--hi-ox", clamp(r.left + r.width / 2 - x, 0, w) + "px");
    tip.dataset.side = side;
  }
  function show(t, focus = false) {
    tShow = clock.cancel(tShow) ?? null; pending = null; tHide = clock.cancel(tHide) ?? null;
    if (t === current) { byFocus ||= focus; return; }
    const slide = !!current || clock.now() - closedAt < opt.fade;   // still on screen: move it, don't re-pop it
    if (slide) which = 1 - which;
    const lab = labels[which], old = labels[1 - which];
    lab.textContent = t.dataset.tooltip;
    if (t.dataset.shortcut) lab.append(Object.assign(document.createElement("kbd"), { textContent: t.dataset.shortcut }));
    lab.dataset.on = ""; lab.removeAttribute("aria-hidden"); delete old.dataset.on; old.setAttribute("aria-hidden", "true");
    if (!slide) old.textContent = "";
    place(t, slide);
    current?.removeAttribute("aria-describedby");
    current = t; byFocus = focus; tip.dataset.open = "";
    if (lab.textContent !== name(t)) t.setAttribute("aria-describedby", tip.id);
    opt.onShow?.(t);
  }
  function hide() {
    tShow = clock.cancel(tShow) ?? null; tHide = clock.cancel(tHide) ?? null; pending = null;
    if (!current) return;
    current.removeAttribute("aria-describedby"); current = null; byFocus = false;
    delete tip.dataset.open; closedAt = clock.now(); opt.onHide?.();
  }
  const warm = () => !!current || clock.now() - closedAt < opt.skip;

  const off = listen([
    ["pointermove", e => {
      if (e.pointerType === "touch") return;
      if (tip.contains(e.target) && current) { tHide = clock.cancel(tHide) ?? null; return; }   // hoverable (WCAG 1.4.13)
      const t = trigger(e.target);
      if (t !== muted) muted = null;
      if (t && t !== muted) {
        tHide = clock.cancel(tHide) ?? null;
        if (t === current) return;
        if (warm()) return show(t);
        if (pending !== t) { pending = t; clock.cancel(tShow); tShow = clock.after(() => show(t), opt.delay); }
      } else if (!t) {
        if (pending) { tShow = clock.cancel(tShow) ?? null; pending = null; }
        if (current && !byFocus && !tHide) tHide = clock.after(hide, opt.grace);
      }
    }, { capture: true, passive: true }],
    ["pointerout", e => { if (!e.relatedTarget && current && !byFocus) tHide ??= clock.after(hide, opt.grace); }],
    ["pointerdown", e => {                                    // pressing the trigger answers the tooltip; touch closes it
      if (e.pointerType === "touch" || (current && current.contains(e.target)) || (pending && pending.contains(e.target))) { muted = current || pending; hide(); }
    }],
    ["keydown", e => { if (e.key === "Escape" && current) { muted = current; hide(); closedAt = -Infinity; } }],
    ["scroll", () => { if (current || pending) { muted = current || pending; hide(); closedAt = -Infinity; } }, { capture: true, passive: true }],
    ["focusin", e => { const t = trigger(e.target); if (t && t.matches(":focus-visible")) show(t, true); }],
    ["focusout", e => { if (current && current === trigger(e.target) && byFocus) hide(); }],
  ]);
  return { get current() { return current; }, element: tip, show: t => show(t, true), hide, destroy() { off(); hide(); tip.remove(); } };
}

/* ---------- hover cards and previews ---------- */

/* Opens `delay` ms after the pointer settles on the trigger (intent), so a pass over a link never opens
   it. Stays open while the pointer is on the trigger or the card, or travels from one to the other
   inside the safe triangle; closes `grace` ms after it is outside all three. Keyboard focus opens it
   after the same wait, Tab moves into it, Escape closes it. Touch never opens it: a tap follows the link. */
export function hoverCard(trigger, card, o = {}) {
  hook();
  const opt = { delay: 400, grace: 300, hold: 300, slack: 8, focusDelay: 500, ...DEF, ...o };
  const aim = opt.debug ? aimLayer(opt.container) : null;
  let open = false, tOpen = null, tClose = null, tHold = null, apex = null, holdUntil = 0, tri = null, last = null, lastP = null;
  trigger.setAttribute("aria-expanded", "false");
  if (card.id) trigger.setAttribute("aria-controls", card.id);
  const showAim = t => { tri = t; aim?.draw(t); };
  const doOpen = () => { tOpen = null; if (open) return; open = true; trigger.setAttribute("aria-expanded", "true"); (opt.show ?? showPanel)(card, trigger); opt.onOpen?.(); };
  const doClose = () => {
    clock.cancel(tOpen); clock.cancel(tClose); clock.cancel(tHold); tOpen = tClose = tHold = null; showAim(null);
    if (!open) return; open = false; trigger.setAttribute("aria-expanded", "false"); (opt.hide ?? hidePanel)(card, trigger); opt.onClose?.();
  };
  const w = watcher(opt, () => { if (!open && !tOpen) tOpen = clock.after(doOpen, opt.delay); });
  function update(target, p) {
    const now = clock.now();
    if (target && card.contains(target)) { clock.cancel(tClose); tClose = null; showAim(null); return; }
    if (target && trigger.contains(target)) { clock.cancel(tClose); tClose = null; apex = p; showAim(null); if (!open) w.start(); return; }
    w.stop(); if (!open) { clock.cancel(tOpen); tOpen = null; return; }
    if (apex) {
      const t = aimTriangle(apex, rect(card), opt.slack);
      if (t && inTriangle(p, ...t.points)) {
        if (heading(t, now)) holdUntil = now + opt.hold;
        if (now < holdUntil) {
          clock.cancel(tClose); tClose = null; showAim(t);
          clock.cancel(tHold); tHold = clock.after(() => { tHold = null; update(last, lastP); }, holdUntil - now);
          return;
        }
      }
    }
    holdUntil = 0; showAim(null);
    tClose ??= clock.after(doClose, opt.grace);
  }
  const off = listen([
    ["pointermove", e => { if (e.pointerType === "touch") return; last = e.target; lastP = { x: e.clientX, y: e.clientY }; update(last, lastP); }, { capture: true, passive: true }],
    ["pointerout", e => { if (!e.relatedTarget && e.pointerType !== "touch") { last = null; update(null, lastP ?? { x: -1, y: -1 }); } }],
    ["pointerdown", e => { if (e.pointerType === "touch" && !card.contains(e.target)) doClose(); }],
    ["focusin", e => {
      if (trigger.contains(e.target) && e.target.matches(":focus-visible") && !open) { clock.cancel(tOpen); tOpen = clock.after(doOpen, opt.focusDelay); }
      else if (card.contains(e.target)) { clock.cancel(tClose); tClose = null; }
    }],
    ["focusout", e => { const n = e.relatedTarget; if ((trigger.contains(e.target) || card.contains(e.target)) && !(n && (trigger.contains(n) || card.contains(n)))) { clock.cancel(tOpen); tOpen = null; if (open && !card.matches(":hover")) doClose(); } }],
    ["keydown", e => {
      if (e.key === "Escape" && open) { const back = card.contains(document.activeElement); doClose(); if (back) trigger.focus({ preventScroll: true }); }
      else if (e.key === "Tab" && !e.shiftKey && open && trigger.contains(e.target)) { const f = card.querySelector(FOCUSABLE); if (f && visible(card)) { e.preventDefault(); f.focus({ preventScroll: true }); } }
      else if (e.key === "Tab" && e.shiftKey && open && card.querySelector(FOCUSABLE) === e.target) { e.preventDefault(); trigger.focus({ preventScroll: true }); }
    }, false],
  ]);
  return { get open() { return open; }, get aim() { return tri; }, show: doOpen, hide: doClose, destroy() { off(); w.stop(); doClose(); aim?.remove(); } };
}

/* ---------- prefetch on intent ---------- */

/* Calls load(href, link) once per URL: when the pointer settles on a link (intent, not a fixed hover
   time), on pointerdown with a mouse or pen (about 100 ms before the click), on a touch held 80 ms
   without scrolling, and on keyboard focus that stays 300 ms. Skips Save-Data and 2G, and other
   origins unless sameOrigin is false. The default load adds <link rel="prefetch">. */
export function prefetchOnIntent(root = document, o = {}) {
  hook();
  const opt = { selector: "a[href]", focus: 300, touch: 80, sameOrigin: true, ...DEF, ...o };
  const load = opt.load ?? (href => document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", href })));
  const done = new Set(), c = typeof navigator !== "undefined" && navigator.connection;
  const link = n => { const a = n?.closest?.(opt.selector); return a && (root === document || root.contains(a)) ? a : null; };
  const go = a => {
    const href = a?.href; if (!href || done.has(href) || c?.saveData || /2g/.test(c?.effectiveType || "")) return;
    try { const u = new URL(href, location.href); if (!/^https?:$/.test(u.protocol) || (opt.sameOrigin && u.origin !== location.origin) || (u.pathname === location.pathname && u.search === location.search)) return; } catch { return; }
    done.add(href); load(href, a);
  };
  let over = null, tTouch = null, tFocus = null;
  const w = watcher(opt, () => go(over));
  const off = listen([
    ["pointermove", e => { if (e.pointerType === "touch") return; const a = link(e.target); if (a !== over) { over = a; w.stop(); } if (a) w.start(); }, { capture: true, passive: true }],
    ["pointerdown", e => { const a = link(e.target); if (!a) return; if (e.pointerType === "touch") { clock.cancel(tTouch); tTouch = clock.after(() => go(a), opt.touch); } else if (e.button === 0) go(a); }],
    ["pointercancel", () => { clock.cancel(tTouch); tTouch = null; }],
    ["focusin", e => { const a = link(e.target); if (a && a.matches(":focus-visible")) { clock.cancel(tFocus); tFocus = clock.after(() => go(a), opt.focus); } }],
    ["focusout", () => { clock.cancel(tFocus); tFocus = null; }],
  ]);
  return { prefetched: done, destroy() { off(); w.stop(); clock.cancel(tTouch); clock.cancel(tFocus); } };
}
