"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sfx } from "../sfx";
import { CERTS, certPicture } from "./list";
import "./line.css";

// Certificates pegged to a rope. Each place on the line draws its own stretch of one sagging rope, for every number of
// places a rope can have (desktop, tablet, phone); line.css shows the right one, so nothing is measured or moved by script.
const N = CERTS.length;
const spare = (n: number) => (n - (N % n)) % n;
const DESK = N < 4 ? N : spare(3) < spare(4) ? 3 : 4;
const LINES = [
  { k: "d", n: DESK, sag: 34 },
  { k: "t", n: 2, sag: 24 },
  { k: "p", n: 1, sag: 12 },
] as const;
const TOP = 7;   // where the rope meets its hook
const dip = (x: number, sag: number) => TOP + 4 * sag * x * (1 - x);
const r = (v: number) => Math.round(v * 100) / 100;

function stretch(i: number, n: number, sag: number) {
  const a = (i % n) / n, b = a + 1 / n;
  return `M0 ${r(dip(a, sag))}Q50 ${r(dip(a, sag) + (2 * sag * (1 - 2 * a)) / n)} 100 ${r(dip(b, sag))}`;
}

function Rope({ i }: { i: number }) {
  return (
    <>
      <svg className="rope" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
        {LINES.map(({ k, n, sag }) => (
          <g key={k} className={`on-${k}`}>
            {["rope__edge", "rope__body", "rope__twist"].map((c) => <path key={c} className={c} d={stretch(i, n, sag)} />)}
          </g>
        ))}
      </svg>
      <i className="hook hook--l" aria-hidden="true" />
      <i className="hook hook--r" aria-hidden="true" />
    </>
  );
}

const place = (i: number) =>
  ({ ...Object.fromEntries(LINES.map(({ k, n, sag }) => [`--y-${k}`, `${r(dip(((i % n) + 0.5) / n, sag))}px`])), "--i": i } as React.CSSProperties);

const OUT = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
);

export function Certs() {
  const [open, setOpen] = useState<number | null>(null);
  const last = useRef<HTMLElement | null>(null);

  // a passing pointer sets the certificate swinging from its peg
  const nudge = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = e.movementX < 0 ? -1 : 1;
    e.currentTarget.animate([0, 5, -3.4, 2, -0.9, 0].map((a) => ({ rotate: `${a * d}deg` })), { duration: 1500, easing: "cubic-bezier(.35,0,.35,1)" });
  };

  return (
    <>
      <Cord />
      <section className="certs" aria-label="Certificates">
        <ul className="certs__line" data-cols={DESK}>
          {CERTS.map((c, i) => (
            <li key={c.file} className="cert" style={place(i)}>
              <Rope i={i} />
              <div className="cert__hang">
                <div className="cert__swing" onPointerEnter={nudge}>
                  <span className="cert__peg" aria-hidden="true" />
                  <button
                    type="button"
                    className="cert__paper"
                    style={{ "--ar": r(c.w / c.h) } as React.CSSProperties}
                    aria-label={`See the ${c.title} certificate from ${c.by} up close`}
                    onClick={(e) => { last.current = e.currentTarget; setOpen(i); }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={certPicture(c, true)} width={c.w} height={c.h} alt="" loading={i < 4 ? "eager" : "lazy"} decoding="async" />
                  </button>
                </div>
              </div>
              <div className="cert__about">
                <h2>{c.title}</h2>
                <p>{c.by}</p>
                <p className="cert__when">{c.date}</p>
                {c.verify && <a className="cert__verify" href={c.verify} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${c.title} with ${c.by}`}>Verify {OUT}</a>}
              </div>
            </li>
          ))}
          {/* the rest of the last rope, with its pegs ready for the next certificates */}
          {Array.from({ length: Math.max(spare(DESK), spare(2)) }, (_, k) => (
            <li key={k} className={`cert cert--free${k < spare(DESK) ? " free-d" : ""}${k < spare(2) ? " free-t" : ""}`} style={place(N + k)} aria-hidden="true">
              <Rope i={N + k} />
              <div className="cert__hang"><span className="cert__peg" /></div>
            </li>
          ))}
        </ul>
      </section>
      {open !== null && <Viewer i={open} go={setOpen} close={() => { setOpen(null); last.current?.focus(); }} />}
    </>
  );
}

function Viewer({ i, go, close }: { i: number; go: (i: number) => void; close: () => void }) {
  const box = useRef<HTMLDivElement>(null), x = useRef<HTMLButtonElement>(null), from = useRef(0);
  const c = CERTS[i], step = (d: number) => go((i + d + N) % N);

  useEffect(() => {
    document.documentElement.classList.add("rn-lock");
    x.current?.focus();
    return () => document.documentElement.classList.remove("rn-lock");
  }, []);

  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Tab") {   // stay inside while it is open
      const all = [...box.current!.querySelectorAll<HTMLElement>("a,button")].filter((n) => n.offsetParent), end = e.shiftKey ? all[0] : all.at(-1);
      if (document.activeElement === end) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0])?.focus(); }
    }
  };

  return (
    <div ref={box} className="lb open certv" role="dialog" aria-modal="true" aria-label={`${c.title}, ${c.by}`} onKeyDown={keys}
      onTouchStart={(e) => { from.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - from.current; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }}>
      <div className="lb__top">
        <p className="lb__t">{c.title}<span>{c.by}, {c.date}</span></p>
        <div className="certv__acts">
          {c.verify && <a className="cert__verify" href={c.verify} target="_blank" rel="noopener noreferrer">Verify {OUT}</a>}
          <button ref={x} type="button" className="lb__x" aria-label="Close" onClick={close}>×</button>
        </div>
      </div>
      <div className="lb__stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <button type="button" className="lb__nav prev" aria-label="Previous certificate" onClick={() => step(-1)}>←</button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={c.file} src={certPicture(c)} width={c.w} height={c.h} alt={`${c.title} certificate from ${c.by}, awarded to Guru Charan`} style={{ background: `#fff url(${certPicture(c, true)}) center/100% 100%` }} />
        <button type="button" className="lb__nav next" aria-label="Next certificate" onClick={() => step(1)}>→</button>
      </div>
      <div className="lb__dots" aria-hidden="true">{CERTS.map((d, k) => <i key={d.file} className={k === i ? "on" : undefined} />)}</div>
    </div>
  );
}

// The lamp cord from the home page, in a lighter form: pull it and the lights change here and on every other page.
const watchMode = (changed: () => void) => {
  const o = new MutationObserver(changed);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => o.disconnect();
};
function Cord() {
  const dark = useSyncExternalStore(watchMode, () => document.documentElement.dataset.mode === "dark", () => false);
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pull = (e: React.MouseEvent<HTMLElement>) => {
    if (!still()) e.currentTarget.animate([{ translate: "0 0" }, { translate: "0 18px", offset: 0.34 }, { translate: "0 -5px", offset: 0.68 }, { translate: "0 0" }], { duration: 520, easing: "ease-out" });
    setTimeout(() => {
      const root = document.documentElement, to = root.dataset.mode === "dark" ? "light" : "dark";
      const set = () => {
        if (to === "dark") root.dataset.mode = "dark";
        else delete root.dataset.mode;
        try { localStorage.setItem("site-mode", to); } catch {}
      };
      sfx("cord", { pitch: to === "light" ? 1.12 : 0.85 });
      if (document.startViewTransition && !still()) document.startViewTransition(set);
      else set();
    }, 170);
  };
  return (
    <button type="button" className="pcord" role="switch" aria-checked={dark} aria-label="Dark mode (pull the cord)" data-nosfx="" onClick={pull}>
      <i /><b />
    </button>
  );
}
