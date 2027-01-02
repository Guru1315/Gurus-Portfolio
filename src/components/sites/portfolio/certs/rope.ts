// Makes the line of certificates physical: each rope is a stretchy string, each certificate a sheet that hangs from its
// peg, and both can be grabbed, pulled, flung and brushed. Everything is a displacement from the drawn layout (markup.ts
// and line.css), so at rest it sits exactly where the page put it, and without script, or with reduced motion, nothing is lost.

/** How far a rope hangs in the middle, by the number of certificates on it. */
export const SAG: Record<number, number> = { 1: 12, 2: 24, 3: 34, 4: 34 };
/** Where the rope meets its hook, from the top of the row. */
export const TOP = 7;
/** The rope's height at x (0 to 1 along it), from the top of the row. */
export const dip = (x: number, sag: number) => TOP + 4 * sag * x * (1 - x);

const PER = 10;            // rope points per certificate
const STEP = 1 / 240;      // seconds per step
const G = 2200;            // gravity, px/s²
const W_PEG = 1 / 3;       // lightness of a peg (a rope point is 1)
const W_BOB = 1 / 2;       // and of the sheet hanging from it
const FAST = 2600;         // speed limit, px/s
const SVG = "http://www.w3.org/2000/svg";

type Dot = { x0: number; y0: number; x: number; y: number; vx: number; vy: number; w: number; ax: number; ay: number };
type Sheet = {
  li: HTMLElement; swing: HTMLElement; paper: HTMLElement | null; shade: HTMLElement | null; strips: HTMLElement[]; lit: number[]; bent: number;
  at: number; len: number; h: number; wide: number; seed: number;
  cut: number[];                                  // where the strips begin
  x: number; y: number; vx: number; vy: number;   // the weight at the end of the pendulum
  a: number; om: number;                          // angle and turning speed
  b: number; bv: number; r: number; rv: number;   // how far the sheet curves, and the ripple in it
  t: number; tv: number;                          // turning towards you
};
type Row = { dots: Dot[]; was: Float64Array; sheets: Sheet[]; paths: SVGPathElement[]; tension: number; reach: number; rest: string; top: number; end: number; on: boolean; seen: boolean };
type Hold = { row: Row; dot: number; sheet: Sheet | null; along: number; side: number; x: number; y: number; tx: number; ty: number; id: number };

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function hang(root: HTMLElement): () => void {
  const list = root.querySelector<HTMLElement>(".certs__line"), svg = root.querySelector<SVGSVGElement>(".ropes");
  if (!list || !svg || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const SLICES = document.documentElement.classList.contains("lite") ? 1 : 12;
  const off = new AbortController(), on = { signal: off.signal }, quiet = { signal: off.signal, passive: true };
  let rows: Row[] = [], hold: Hold | null = null, raf = 0, last = 0, spare = 0, clock = 0, pulled = false, near = false;

  /* ---------- the layout at rest ---------- */
  function measure() {
    const box = list!.getBoundingClientRect(), cells = [...list!.children].filter((c): c is HTMLElement => c instanceof HTMLElement && c.offsetParent !== null);
    const byTop = new Map<number, { li: HTMLElement; r: DOMRect }[]>();
    for (const li of cells) {
      const r = li.getBoundingClientRect(), key = Math.round(r.top - box.top);
      byTop.set(key, [...(byTop.get(key) ?? []), { li, r }]);
    }
    const before = rows;
    svg!.replaceChildren();
    rows = [...byTop.values()].map((group, k) => {
      const cols = group.length, n = cols * PER, sag = SAG[cols] ?? 34, top = group[0].r.top - box.top, left = group[0].r.left - box.left, span = group[cols - 1].r.right - group[0].r.left;
      const dots = Array.from({ length: n + 1 }, (_, i): Dot => ({ x0: left + (span * i) / n, y0: top + dip(i / n, sag), x: 0, y: 0, vx: 0, vy: 0, w: i % PER === PER / 2 ? W_PEG : 1, ax: 0, ay: 0 }));
      const sheets = group.map(({ li, r }, c): Sheet => {
        const swing = li.querySelector<HTMLElement>(".cert__swing")!, paper = li.querySelector<HTMLElement>(".cert__paper");
        const at = c * PER + PER / 2, h = paper?.offsetHeight ?? 0, len = paper ? 0.62 * (h + 12) : 30, seed = [...list!.children].indexOf(li);
        const cut = Array.from({ length: SLICES + 1 }, (_, k) => (k < SLICES ? Math.round((k * h) / SLICES) : h));   // on whole pixels, or the joins would show
        if (paper) slice(paper, h, cut);
        return {
          li, swing, paper, shade: li.querySelector(".cert__shade"), strips: paper ? [...paper.querySelectorAll<HTMLElement>(".cert__strip")] : [], lit: [], bent: NaN,
          cut, at, len, h, wide: r.width, seed, x: dots[at].x0, y: dots[at].y0 + len, vx: 0, vy: 0, a: 0, om: 0, b: 0, bv: 0, r: 0, rv: 0, t: 0, tv: 0,
        };
      });
      const paths = ["rope__shade", "rope__edge", "rope__body", "rope__twist"].map((c) => {
        const p = document.createElementNS(SVG, "path");
        p.setAttribute("class", c);
        return svg!.appendChild(p);
      });
      // a rope of any length swings at about the same pace
      const pace = 2 * Math.PI * (cols > 2 ? 1.5 : cols > 1 ? 1.75 : 2.1), tension = pace ** 2 / (2 * (1 - Math.cos(Math.PI / n)));
      return { dots, was: new Float64Array((n + 1) * 2), sheets, paths, tension, reach: Math.min(150, r2(group[0].r.width * 0.42)), rest: "", top, end: top + group[0].r.height, on: before[k]?.on ?? false, seen: before[k]?.seen ?? false };
    });
    hold = null;
    root.classList.add("is-live");
    look();
    rows.forEach(draw);
  }
  const r2 = (v: number) => Math.round(v * 100) / 100;

  // the picture of a certificate, cut into strips that can slide against each other: that is what lets the sheet bend
  function slice(paper: HTMLElement, h: number, cut: number[]) {
    const img = paper.querySelector("img");
    if (!img) return;
    let box = paper.querySelector<HTMLElement>(".cert__strips");
    if (!box) {
      box = document.createElement("span");
      box.className = "cert__strips";
      box.append(...Array.from({ length: SLICES }, () => Object.assign(document.createElement("span"), { className: "cert__strip" })));
      paper.append(box);
      const ready = () => { if (!off.signal.aborted) paper.classList.add("is-cut"); };
      if (img.complete && img.naturalWidth) ready();
      else img.addEventListener("load", ready, { once: true, signal: off.signal });
    }
    const pad = parseFloat(getComputedStyle(paper).paddingTop), w = paper.offsetWidth;
    [...box.children].forEach((s, k) => {
      (s as HTMLElement).style.cssText = `top:${cut[k]}px;height:${cut[k + 1] - cut[k] + (k < SLICES - 1 ? 2 : 0)}px;background-image:url(${img.getAttribute("src")});background-size:${r2(w - 2 * pad)}px ${r2(h - 2 * pad)}px;background-position:${r2(pad)}px ${r2(pad - cut[k])}px`;
    });
  }

  /* ---------- one step of time ---------- */
  function step(row: Row, held: Hold | null) {
    const { dots, sheets, was, tension: T } = row, n = dots.length - 1, give = T * 0.0026, slow = Math.exp(-1.5 * STEP), air = Math.exp(-0.9 * STEP);
    for (let i = 1; i < n; i++) {
      const d = dots[i], p = dots[i - 1], q = dots[i + 1];
      d.ax = d.w * (T * (p.x + q.x - 2 * d.x) + give * (p.vx + q.vx - 2 * d.vx));
      d.ay = d.w * (T * (p.y + q.y - 2 * d.y) + give * (p.vy + q.vy - 2 * d.vy));
    }
    for (const s of sheets) dots[s.at].ay -= (G * W_PEG) / W_BOB;   // at rest the rope already carries its certificates
    for (let i = 1; i < n; i++) {
      const d = dots[i];
      was[i * 2] = d.x; was[i * 2 + 1] = d.y;
      d.vx = clamp((d.vx + d.ax * STEP) * slow, FAST); d.vy = clamp((d.vy + d.ay * STEP) * slow, FAST);
      d.x += d.vx * STEP; d.y += d.vy * STEP;
    }
    if (held && !held.sheet) {   // the rope itself in your hand
      const d = dots[held.dot];
      d.x += (held.tx - d.x0 - d.x) * 0.5; d.y += (held.ty - d.y0 - d.y) * 0.5;
      tether(d, row.reach);
      d.vx = (d.x - was[held.dot * 2]) / STEP; d.vy = (d.y - was[held.dot * 2 + 1]) / STEP;
    }
    for (const s of sheets) {
      const d = dots[s.at], mine = held?.sheet === s ? held : null;
      // a light draught wandering along the line
      const wind = 44 * Math.sin(clock * 0.83 + s.seed * 1.7) + 26 * Math.sin(clock * 1.37 - s.seed * 0.9);
      s.vx = clamp((s.vx + wind * STEP) * air, FAST); s.vy = clamp((s.vy + G * STEP) * air, FAST);
      const ox = s.x, oy = s.y;
      s.x += s.vx * STEP; s.y += s.vy * STEP;
      for (let k = mine ? 5 : 1; k > 0; k--) {
        if (mine) {
          const px = d.x0 + d.x, py = d.y0 + d.y, t = mine.along / s.len, ca = Math.cos(s.a), sa = Math.sin(s.a);
          const ex = mine.tx - mine.side * ca - (px + (s.x - px) * t), ey = mine.ty - mine.side * sa - (py + (s.y - py) * t);
          const q = 0.55 / (W_PEG * (1 - t) ** 2 + W_BOB * t * t);
          d.x += ex * q * W_PEG * (1 - t); d.y += ey * q * W_PEG * (1 - t);
          s.x += ex * q * W_BOB * t; s.y += ey * q * W_BOB * t;
          tether(d, row.reach);
        }
        const dx = s.x - d.x0 - d.x, dy = s.y - d.y0 - d.y, far = Math.hypot(dx, dy) || 1, q = (far - s.len) / far / (W_PEG + W_BOB);
        d.x += dx * q * W_PEG; d.y += dy * q * W_PEG;
        s.x -= dx * q * W_BOB; s.y -= dy * q * W_BOB;
      }
      d.vx = clamp((d.x - was[s.at * 2]) / STEP, FAST); d.vy = clamp((d.y - was[s.at * 2 + 1]) / STEP, FAST);
      s.vx = clamp((s.x - ox) / STEP, FAST); s.vy = clamp((s.y - oy) / STEP, FAST);

      const a = Math.atan2(-(s.x - d.x0 - d.x), s.y - d.y0 - d.y);
      s.om += (turn(a - s.a) / STEP - s.om) * 0.14;
      s.a = a;
      // the free end trails behind, overshoots and settles; a faster, smaller ripple runs through it
      s.bv += (170 * (clamp(s.om * 0.06 - d.vx * 0.00032, 0.34) - s.b) - 5.6 * s.bv) * STEP; s.b += s.bv * STEP;
      s.rv += (760 * (clamp(-s.bv * 0.021, 0.085) - s.r) - 8 * s.rv) * STEP; s.r += s.rv * STEP;
      const lean = (mine ? clamp(mine.side / s.wide, 0.5) * 0.9 : 0) + clamp(d.vx * 0.0006 - s.om * 0.1, 0.5) + 0.045 * Math.sin(clock * 0.61 + s.seed * 2.3);
      s.tv += (60 * (lean - s.t) - 5 * s.tv) * STEP; s.t += s.tv * STEP;
    }
  }
  const tether = (d: Dot, reach: number) => { const far = Math.hypot(d.x, d.y); if (far > reach) { d.x *= reach / far; d.y *= reach / far; } };

  /* ---------- drawing ---------- */
  function draw(row: Row) {
    const { dots, sheets, paths } = row, n = dots.length - 1, X = (i: number) => dots[i].x0 + dots[i].x, Y = (i: number) => dots[i].y0 + dots[i].y;
    let d = `M${X(0).toFixed(1)} ${Y(0).toFixed(1)}`;
    for (let i = 1; i < n; i++) d += `Q${X(i).toFixed(1)} ${Y(i).toFixed(1)} ${((X(i) + X(i + 1)) / 2).toFixed(1)} ${((Y(i) + Y(i + 1)) / 2).toFixed(1)}`;
    d += `L${X(n).toFixed(1)} ${Y(n).toFixed(1)}`;
    if (d !== row.rest) { row.rest = d; for (const p of paths) p.setAttribute("d", d); }
    for (const s of sheets) {
      // the drawn curve rounds off the corner a pulled peg makes: keep the peg on the curve
      const p = dots[s.at - 1], m = dots[s.at], q = dots[s.at + 1];
      s.swing.style.transform = `translate3d(${((p.x + 6 * m.x + q.x) / 8).toFixed(2)}px,${((p.y + 6 * m.y + q.y) / 8).toFixed(2)}px,0) rotate(${s.a.toFixed(4)}rad)`;
      if (!s.paper) continue;
      s.paper.style.transform = `perspective(900px) rotateY(${s.t.toFixed(3)}rad)`;
      const bent = s.b + 7 * s.r + 0.31 * s.t;
      if (Math.abs(bent - s.bent) < 0.0006) continue;   // as good as still: leave its strips alone
      s.bent = bent;
      const curve = (px: number) => { const v = px / s.h; return s.h * v * v * (s.b + s.r * (3 - 4 * v)); };
      for (let k = 0; k < s.strips.length; k++) {
        const u = curve(s.cut[k]), lean = (curve(s.cut[k + 1]) - u) / (s.cut[k + 1] - s.cut[k]), lit = Math.round(clamp(lean * 0.2 + s.t * 0.1, 0.12) * 400) / 400;
        s.strips[k].style.transform = `matrix(1,0,${lean.toFixed(4)},1,${u.toFixed(2)},0)`;
        if (lit !== s.lit[k]) { s.lit[k] = lit; s.strips[k].style.filter = lit ? `brightness(${1 - Math.abs(lit) * (lit > 0 ? 1 : 0.35)})` : ""; }
      }
      if (s.shade) s.shade.style.transform = `matrix(1,0,${(s.b * 0.8).toFixed(4)},1,0,0)`;
    }
  }

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60), h = hold;
    last = now; spare += dt;
    const steps = Math.floor(spare / STEP), fx = h?.tx ?? 0, fy = h?.ty ?? 0;
    spare -= steps * STEP;
    for (let k = 1; k <= steps; k++) {
      clock += STEP;
      if (h) { h.tx = fx + ((h.x - fx) * k) / steps; h.ty = fy + ((h.y - fy) * k) / steps; }   // the hand moves smoothly between two frames too
      for (const row of rows) if (row.on) step(row, h?.row === row ? h : null);
    }
    for (const row of rows) if (row.on) draw(row);
    wake();
  }
  function wake() { if (!raf && rows.some((r) => r.on)) raf = requestAnimationFrame(frame); }

  // only the ropes on screen move; each one starts with a swing the first time you see it
  function look() {
    const top = list!.getBoundingClientRect().top;
    for (const row of rows) {
      row.on = top + row.end > -60 && top + row.top < innerHeight + 60;
      if (!row.seen && top + row.top + 90 < innerHeight && row.on) {
        row.seen = true;
        row.sheets.forEach((s, k) => { s.vx = (k % 2 ? -1 : 1) * (150 + 60 * Math.sin(s.seed * 2.1)); row.dots[s.at].vy = 150 - 25 * k; });
      }
    }
    if (!raf) last = performance.now();
    wake();
  }

  /* ---------- hands ---------- */
  const spot = (e: PointerEvent) => { const b = list!.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  function ropeAt(x: number, y: number, within: number) {
    let best: { row: Row; dot: number } | null = null, far = within;
    for (const row of rows) for (let i = 1; i < row.dots.length - 1; i++) {
      const d = row.dots[i], h = Math.hypot(d.x0 + d.x - x, d.y0 + d.y - y);
      if (h < far) { far = h; best = { row, dot: i }; }
    }
    return best;
  }
  let down: { x: number; y: number; take: () => Hold | null } | null = null;

  root.addEventListener("pointerdown", (e) => {
    pulled = false;
    if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest("a")) return;
    const p = spot(e), li = (e.target as Element).closest<HTMLElement>(".cert__paper,.cert__peg")?.closest<HTMLElement>(".cert");
    const row = li && rows.find((r) => r.sheets.some((s) => s.li === li)), sheet = row && row.sheets.find((s) => s.li === li);
    if (row && sheet) {
      down = { ...p, take: () => {
        const d = row.dots[sheet.at], dx = p.x - d.x0 - d.x, dy = p.y - d.y0 - d.y, ca = Math.cos(sheet.a), sa = Math.sin(sheet.a);
        return { row, dot: sheet.at, sheet, along: Math.max(0, dy * ca - dx * sa), side: dx * ca + dy * sa, ...p, tx: p.x, ty: p.y, id: e.pointerId };
      } };
      return;
    }
    const rope = ropeAt(p.x, p.y, e.pointerType === "mouse" ? 20 : 30);
    if (!rope) return;
    const on = rope.row.sheets.find((s) => s.at === rope.dot) ?? null;
    down = { ...p, take: () => ({ ...rope, sheet: on, along: 0, side: 0, ...p, tx: p.x, ty: p.y, id: e.pointerId }) };
    if (e.pointerType === "mouse") { hold = down.take(); grabbed(e); }   // a rope has nothing to click: it is yours at once
  }, on);

  function grabbed(e: PointerEvent) {
    pulled = true;
    hold?.sheet?.li.classList.add("is-held");
    root.classList.add("is-pulling");
    try { root.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ }
  }
  let px = 0, py = 0, pt = 0;
  root.addEventListener("pointermove", (e) => {
    const p = spot(e), now = performance.now(), dt = Math.max(0.008, (now - pt) / 1000), vx = clamp((p.x - px) / dt, 1800), vy = clamp((p.y - py) / dt, 1800), fresh = now - pt < 90;
    px = p.x; py = p.y; pt = now;
    if (down && !hold && e.isPrimary && Math.hypot(p.x - down.x, p.y - down.y) > 5) { hold = down.take(); grabbed(e); }
    if (hold) { if (e.pointerId === hold.id) { hold.x = p.x; hold.y = p.y; } return; }
    if (e.pointerType !== "mouse" || down) return;
    // brushing past: the rope gives way, a certificate is carried along a little
    const rope = ropeAt(p.x, p.y, 18), paper = (e.target as Element).closest?.(".cert__paper");
    if (near !== (!!rope && !paper)) { near = !near; root.classList.toggle("is-near", near); }
    if (!fresh) return;
    if (rope) for (let i = -2; i <= 2; i++) {
      const d = rope.row.dots[rope.dot + i], f = 0.2 / (1 + Math.abs(i));
      if (d && rope.dot + i > 0 && rope.dot + i < rope.row.dots.length - 1) { d.vx += vx * f * 0.6; d.vy += vy * f; }
    }
    if (paper) for (const row of rows) for (const s of row.sheets) if (s.paper === paper && Math.abs(vx) > Math.abs(s.vx)) s.vx += (vx * 0.4 - s.vx) * 0.1;
  }, quiet);

  const release = () => {
    hold?.sheet?.li.classList.remove("is-held");
    hold = null; down = null;
    root.classList.remove("is-pulling");
  };
  for (const type of ["pointerup", "pointercancel"] as const) addEventListener(type, release, on);
  root.addEventListener("click", (e) => { if (pulled) { pulled = false; e.stopPropagation(); e.preventDefault(); } }, { ...on, capture: true });   // letting go is not a tap
  root.addEventListener("dragstart", (e) => e.preventDefault(), on);
  root.addEventListener("mousedown", (e) => { if (hold) e.preventDefault(); }, on);

  // the page moving under them shakes the ropes
  let sy = scrollY;
  addEventListener("scroll", () => {
    const d = clamp(scrollY - sy, 70);
    sy = scrollY;
    look();
    for (const row of rows) if (row.on) for (const s of row.sheets) { row.dots[s.at].vy += d * 1.9; s.vx += d * 1.5 * (s.seed % 2 ? 1 : -1); }
  }, quiet);

  let wide = 0;
  const ro = new ResizeObserver(() => { const b = list.getBoundingClientRect(), key = Math.round(b.width * 4) + Math.round(b.height) * 1e5; if (key !== wide) { wide = key; measure(); } });
  ro.observe(list);
  addEventListener("resize", look, on);

  return () => {
    off.abort(); ro.disconnect(); cancelAnimationFrame(raf); raf = 0; rows = [];
    svg.replaceChildren();
    root.classList.remove("is-live", "is-pulling", "is-near");
    for (const e of root.querySelectorAll<HTMLElement>(".cert__swing,.cert__paper,.cert__shade")) e.style.transform = "";
    for (const e of root.querySelectorAll(".cert__strips")) e.remove();
    for (const e of root.querySelectorAll(".is-cut")) e.classList.remove("is-cut");
  };
}
