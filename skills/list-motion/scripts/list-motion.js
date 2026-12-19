// list-motion.js — lists and grids that change without jumping: rows that make room, fade then
// close the gap, glide to their new places on sort and filter, part for a dragged row, and feeds
// that keep the reader's place. One ES module on the Web Animations API, zero dependencies.
//
//   import { flip, enter, exit, keepScroll, reorder, announce } from "./list-motion.js";
//   flip(list, () => list.prepend(row))        the rest make room, the new row enters
//   flip(list, () => list.append(...sorted))   sort, filter: every row glides to its new place
//   flip(list)                                 after a framework render: from the last flip's places
//   exit(row)                                  fades, then the gap closes; removes the row
//   enter(rows)                                first render: rise in, stagger capped at 240 ms
//   keepScroll(feed, () => feed.prepend(...posts), { pill })   the reader stays put; "3 new"
//   reorder(list, { onDrop })                  drag lifts a row, siblings part; Space + arrows too
//
// Every call returns its Animation objects (reorder returns { destroy }): await a.finished, or
// pause them and set currentTime to scrub. duration: 0 changes in place. Under
// prefers-reduced-motion nothing moves; rows that come and go fade for 150 ms.

export const EASE = "cubic-bezier(.65,0,.25,1)", OUT = "cubic-bezier(.2,0,0,1)", IN = "cubic-bezier(.4,0,1,1)";
export const T = { move: 400, enter: 300, exit: 180, stagger: 30, cap: 240, part: 200, drop: 240 };
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const S = new WeakMap(), A = new WeakMap();                  // per list: last places; per row: its moves
const box = e => e.getBoundingClientRect();
const kids = c => [...c.children].filter(e => !e.hasAttribute("data-lm-ghost") && e.getClientRects().length);
const two = (v, d) => { if (v === "none") return [d, d]; const p = v.split(" ").map(parseFloat); return [p[0], p[1] ?? (d ? p[0] : 0)]; };
/* the layout box: the visual box with our enter/drag translate and scale taken back out */
function place(e) {
  const r = box(e), cs = getComputedStyle(e);
  if (cs.translate === "none" && cs.scale === "none") return r;
  const [tx, ty] = two(cs.translate, 0), [sx, sy] = two(cs.scale, 1), w = r.width / sx, h = r.height / sy;
  return { left: r.left + r.width / 2 - tx - w / 2, top: r.top + r.height / 2 - ty - h / 2, width: w, height: h };
}
const drift = e => { const cs = getComputedStyle(e), m = new DOMMatrixReadOnly(cs.transform === "none" ? undefined : cs.transform), [tx, ty] = two(cs.translate, 0);
  return [m.m41 + tx, m.m42 + ty]; };

/* a removed row leaves a copy where it stood: out of the flow, inert, fading */
function ghost(c, e, r, cr) {
  const g = e.cloneNode(true);
  [g, ...g.querySelectorAll("[id]")].forEach(n => n.removeAttribute("id"));
  g.removeAttribute("hidden"); g.setAttribute("data-lm-ghost", ""); g.setAttribute("aria-hidden", "true"); g.inert = true;
  if (getComputedStyle(c).position === "static") c.style.position = "relative";
  Object.assign(g.style, { position: "absolute", margin: 0, boxSizing: "border-box", pointerEvents: "none", transform: "none", translate: "none",
    left: r.left - cr.left - c.clientLeft + c.scrollLeft + "px", top: r.top - cr.top - c.clientTop + c.scrollTop + "px", width: r.width + "px", height: r.height + "px" });
  c.append(g);
  return g;
}

export function flip(c, mutate, o = {}) {
  if (mutate && typeof mutate === "object") [o, mutate] = [mutate, null];
  const st = S.get(c) ?? S.set(c, {}).get(c);
  if (st.busy) return [];                                    // a framework's effect inside our own mutate
  const had = !!st.pos, cr0 = box(c), before = new Map();
  let h0 = cr0.height;
  if (mutate) for (const e of kids(c)) before.set(e, box(e));            // where the eye sees it now
  else if (had) {
    for (const [e, p] of st.pos) { const [dx, dy] = e.isConnected ? drift(e) : [0, 0];
      before.set(e, { left: cr0.left - c.scrollLeft + p.x + dx, top: cr0.top - c.scrollTop + p.y + dy, width: p.w, height: p.h }); }
    if (st.size?.playState !== "running") h0 = st.h;
  }
  for (const e of before.keys()) A.get(e)?.forEach(a => a.cancel());   // interrupted: retarget from mid-flight
  st.size?.cancel();
  if (mutate) { st.busy = true; try { mutate(); } finally { st.busy = false; } }
  const now = kids(c), cr = box(c), after = new Map(now.map(e => [e, place(e)])), anims = [];
  st.pos = new Map(now.map(e => { const r = after.get(e); return [e, { x: r.left - cr.left + c.scrollLeft, y: r.top - cr.top + c.scrollTop, w: r.width, h: r.height }]; }));
  st.h = cr.height;
  if (!mutate && !had) return anims;                         // first render: record only
  const still = o.duration === 0 || reduced(), D = o.duration ?? T.move, X = o.exit ?? T.exit, alive = new Set(now);
  const gone = [...before].filter(([e]) => !alive.has(e) && e !== o.skip);
  const wait = gone.length && !still ? Math.round(X * 2 / 3) : 0;   // the gap closes after the fade
  const fresh = [], moves = [], off = r => r.top + r.height < 0 || r.top > innerHeight;
  for (const e of now) {
    if (e === o.skip) continue;
    const a = after.get(e), b = before.get(e);
    if (!b) { fresh.push(e); continue; }
    const dx = b.left - a.left, dy = b.top - a.top;
    if (!still && Math.abs(dx) + Math.abs(dy) >= .5 && !(off(a) && off(b))) moves.push([e, dx, dy]);   // unseen rows just land
  }
  /* rows that cross paint in DOM order; the one travelling furthest draws on top (z-index works on
     positioned rows and on flex and grid items) */
  moves.sort((a, b) => Math.hypot(a[1], a[2]) - Math.hypot(b[1], b[2])).forEach(([e, dx, dy], i) => {
    const t = { duration: D, delay: wait, easing: o.easing ?? EASE, fill: "backwards" };
    const m = [e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "translate(0,0)" }], { ...t, composite: "add" }),
      e.animate([{ zIndex: i + 1 }, { zIndex: i + 1 }], t)];
    A.set(e, m); anims.push(...m);
  });
  const moved = moves.length > 0;
  if (!still && o.ghost !== false) for (const [e, r] of gone) {
    const g = ghost(c, e, r, cr), a = g.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .98 }], { duration: X, easing: IN, fill: "forwards" });
    a.finished.then(() => g.remove(), () => g.remove()); anims.push(a);
  }
  if (!still && o.size !== false && Math.abs(cr.height - h0) > .5) {     // one height animation: the list's own edge
    const cs = getComputedStyle(c), pad = cs.boxSizing === "border-box" ? 0
      : ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce((s, k) => s + parseFloat(cs[k]), 0);
    anims.push(st.size = c.animate([{ height: h0 - pad + "px" }, { height: cr.height - pad + "px" }], { duration: D, delay: wait, easing: o.easing ?? EASE, fill: "backwards" }));
  }
  if (fresh.length) anims.push(...enter(fresh, { ...o.enter, delay: still ? 0 : wait + (moved ? D / 2 : 0), duration: still ? 150 : o.enter?.duration }));
  if (o.announce) announce(o.announce);
  return anims;
}

export function enter(els, o = {}) {
  const list = (els instanceof Element ? [els] : [...els]).filter(e => !e.hasAttribute("data-lm-ghost")), n = list.length, still = reduced();
  if (o.duration === 0) return [];
  const step = n > 1 ? Math.min(o.stagger ?? T.stagger, (o.cap ?? T.cap) / (n - 1)) : 0;
  return list.map((e, i) => e.animate(still ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, translate: `0 ${o.y ?? -8}px`, scale: .98 }, { opacity: 1, translate: "0 0", scale: 1 }],
    { duration: still ? 150 : o.duration ?? T.enter, delay: (o.delay ?? 0) + (still ? 0 : i * step), easing: OUT, fill: "backwards" }));
}

export const exit = (e, o) => flip(e.parentElement, () => e.remove(), o);

/* live region: one per page, polite, cleared first so the same words are read again */
let live;
export function announce(text) {
  if (!live) { live = document.createElement("div"); live.setAttribute("role", "status");
    live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap"; document.body.append(live); }
  live.textContent = ""; setTimeout(() => live.textContent = text, 60);
}

/* feeds: rows arriving above the reader keep the reader's row exactly where it is; at the top
   they arrive with flip(). The pill counts what arrived and takes the reader up on click. */
const P = new WeakMap();
export function keepScroll(list, insert, o = {}) {
  let sc = o.scroller ?? list;
  while (sc && sc !== document.body && !(/auto|scroll|overlay/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight)) sc = sc.parentElement;
  if (!sc || sc === document.body) sc = document.scrollingElement;
  const doc = sc === document.scrollingElement, top = () => doc ? 0 : box(sc).top + sc.clientTop, edge = o.threshold ?? 24;
  const was = new Set(kids(list)), count = () => kids(list).filter(e => !was.has(e)).length;
  if (sc.scrollTop <= edge) { const anims = flip(list, insert, o); return Object.assign(anims, { kept: false, added: count() }); }
  const anchor = kids(list).find(e => box(e).bottom > top() + 1), y0 = anchor && box(anchor).top, prev = sc.style.overflowAnchor;
  sc.style.overflowAnchor = "none";                          // ours alone; native anchoring would add to it
  insert();
  const added = count(), pill = o.pill, anims = Object.assign([], { kept: true, added });
  if (pill && added > 0) {
    let p = P.get(pill);
    if (!p) {
      P.set(pill, p = { n: 0 });
      const hide = () => { if (pill.hidden || p.out) return; p.n = 0; p.out = true;
        pill.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced() ? 0 : 160, easing: IN }).finished.then(() => { pill.hidden = true; p.out = false; }); };
      pill.addEventListener("click", () => { (doc ? window : sc).scrollTo({ top: 0, behavior: reduced() ? "instant" : "smooth" }); hide(); });
      (doc ? window : sc).addEventListener("scroll", () => sc.scrollTop <= edge && hide(), { passive: true });
    }
    p.n += added;
    const label = (o.label ?? (n => `${n} new`))(p.n);
    pill.textContent = label; announce(label);
    if (pill.hidden) { pill.hidden = false; anims.push(...enter(pill, { y: -8 })); }
  }
  if (anchor?.isConnected) sc.scrollTop += box(anchor).top - y0;   // after the pill, in case it takes space
  requestAnimationFrame(() => sc.style.overflowAnchor = prev);
  return anims;
}

/* drag and keyboard reordering. The lifted row follows the pointer on `translate`, the others
   part with flip(); Space lifts, arrows move, Space drops, Escape puts it back. Without `move`
   the DOM node is moved; pass move(from, to) to let a framework do it (synchronously). */
export function reorder(c, o = {}) {
  const rows = () => kids(c), at = e => rows().indexOf(e), axis = o.axis ?? "y";
  const name = e => (e.getAttribute("aria-label") || e.textContent).trim().replace(/\s+/g, " ");
  const pos = e => `position ${at(e) + 1} of ${rows().length}`;
  const grip = e => (o.handle && e.querySelector(o.handle)) || e;
  const help = document.createElement("div"); help.id = "lm-help-" + Math.random().toString(36).slice(2); help.hidden = true;
  help.textContent = "Press Space to lift, the arrow keys to move, Space to drop, Escape to cancel."; c.after(help);
  const prep = () => rows().forEach(e => { const g = grip(e); if (g.tabIndex < 0) g.tabIndex = 0; g.setAttribute("aria-describedby", help.id); });
  prep();
  const shift = (e, to, opt) => {
    const from = at(e), n = rows().length; if (to < 0 || to >= n || to === from) return false;
    flip(c, () => {
      if (o.move) return o.move(from, to, e);
      const ref = rows()[to], before = to > from ? ref.nextSibling : ref;
      c.moveBefore ? c.moveBefore(e, before) : c.insertBefore(e, before);  // moveBefore keeps focus
    }, { duration: T.part, easing: OUT, ...opt });
    if (document.activeElement !== grip(e)) grip(e).focus({ preventScroll: true });
    return true;
  };
  const lift = e => { e.setAttribute("data-lm-lifted", ""); if (!reduced()) e.animate([{ scale: 1 }, { scale: 1.02 }], { duration: 160, easing: OUT, fill: "forwards" }); };
  const land = e => { e.removeAttribute("data-lm-lifted"); e.getAnimations().forEach(a => a.effect?.getKeyframes().some(k => "scale" in k) && a.cancel());
    if (!reduced()) e.animate([{ scale: 1.02 }, { scale: 1 }], { duration: T.drop, easing: OUT }); prep(); };
  let kb = null, drag = null;

  const onKey = ev => {
    const e = rows().find(r => r.contains(ev.target));
    if (!e || ev.target !== grip(e) || drag) return;
    const k = ev.key, back = k === "ArrowUp" || k === "ArrowLeft", fwd = k === "ArrowDown" || k === "ArrowRight";
    if (k === " " || k === "Enter") {
      if (!kb) { kb = { e, from: at(e) }; lift(e); announce(`Lifted ${name(e)}, ${pos(e)}. Arrow keys move it, Space drops it, Escape cancels.`); }
      else { const { from } = kb; kb = null; land(e); announce(`Dropped ${name(e)}, ${pos(e)}.`); o.onDrop?.(from, at(e), e); }
    } else if (kb && (back || fwd)) { if (shift(e, at(e) + (back ? -1 : 1))) announce(`${name(e)}, ${pos(e)}.`); }
    else if (kb && k === "Escape") { shift(e, kb.from); kb = null; land(e); announce(`Cancelled. ${name(e)} is back at ${pos(e)}.`); }
    else return;
    ev.preventDefault();
  };
  const onDown = ev => {
    const e = rows().find(r => r.contains(ev.target));
    if (!e || ev.button !== 0 || kb || drag) return;
    if (o.handle ? !ev.target.closest(o.handle) : ev.target.closest("input,textarea,select,button,a,[contenteditable]")) return;
    const r = box(e);
    drag = { e, x: ev.clientX, y: ev.clientY, cx: e.offsetLeft + r.width / 2, cy: e.offsetTop + r.height / 2, from: at(e), on: false, id: ev.pointerId };
  };
  const follow = (ev) => {
    const d = drag, e = d.e, w = e.offsetWidth, h = e.offsetHeight;
    const gx = axis === "y" ? d.cx : d.cx + ev.clientX - d.x, gy = d.cy + ev.clientY - d.y;   // where its centre should be
    const others = rows().filter(r => r !== e), mid = r => [r.offsetLeft + r.offsetWidth / 2, r.offsetTop + r.offsetHeight / 2];
    let to = axis === "y" ? others.filter(r => mid(r)[1] < gy).length
      : others.filter(r => { const [x, y] = mid(r); return y < gy - h / 2 || (Math.abs(y - gy) < h / 2 && x < gx); }).length;
    if (to !== at(e)) shift(e, to, { skip: e });
    e.style.translate = `${gx - (e.offsetLeft + w / 2)}px ${gy - (e.offsetTop + h / 2)}px`;
  };
  const onMove = ev => {
    const d = drag; if (!d || ev.pointerId !== d.id) return;
    if (!d.on) { if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 4) return;
      d.on = true; d.e.setPointerCapture?.(d.id); d.e.style.zIndex = 1e3; if (getComputedStyle(d.e).position === "static") d.e.style.position = "relative"; lift(d.e); }
    ev.preventDefault(); follow(ev);
  };
  const onUp = ev => {
    const d = drag; if (!d || ev.pointerId !== d.id) return; drag = null;
    if (!d.on) return;
    const e = d.e, t = e.style.translate; e.style.translate = ""; e.style.zIndex = "";
    if (!reduced() && ev.type !== "pointercancel") e.animate([{ translate: t }, { translate: "0 0" }], { duration: T.drop, easing: OUT });
    land(e);
    const eat = x => x.stopPropagation();                    // a drag is not a click
    c.addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => c.removeEventListener("click", eat, true));
    announce(`Moved ${name(e)} to ${pos(e)}.`); o.onDrop?.(d.from, at(e), e);
  };
  c.addEventListener("keydown", onKey); c.addEventListener("pointerdown", onDown);
  addEventListener("pointermove", onMove, { passive: false }); addEventListener("pointerup", onUp); addEventListener("pointercancel", onUp);
  return { destroy() { c.removeEventListener("keydown", onKey); c.removeEventListener("pointerdown", onDown); removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", onUp); removeEventListener("pointercancel", onUp); help.remove(); } };
}
