"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sfx } from "../sfx";
import { CERTS, certPicture } from "./list";
import { certsMarkup } from "./markup";
import { hang } from "./rope";
import "../lightbox.css";
import "./line.css";

const N = CERTS.length;
const html = certsMarkup("h2", true);

/** The whole of /certifications below its heading. */
export function Certs() {
  return (
    <>
      <Cord />
      <section className="certs-in" aria-label="Certificates" dangerouslySetInnerHTML={{ __html: html }} />
      <CertsLive />
    </>
  );
}

/** Brings the line of certificates on this page to life: ropes and sheets that move, and the close-up view. */
export function CertsLive() {
  const [open, setOpen] = useState<number | null>(null);
  const last = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-certs]");
    if (!root) return;
    const drop = hang(root);
    const tap = (e: MouseEvent) => {
      const paper = (e.target as Element).closest<HTMLElement>("[data-cert]");
      if (paper) { last.current = paper; setOpen(Number(paper.dataset.cert)); }
    };
    root.addEventListener("click", tap);
    return () => { root.removeEventListener("click", tap); drop(); };
  }, []);

  return open === null ? null : <Viewer i={open} go={setOpen} close={() => { setOpen(null); last.current?.focus({ preventScroll: true }); }} />;
}

const OUT = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
);

function Viewer({ i, go, close }: { i: number; go: (i: number) => void; close: () => void }) {
  const box = useRef<HTMLDivElement>(null), x = useRef<HTMLButtonElement>(null), from = useRef(0);
  const c = CERTS[i], step = (d: number) => go((i + d + N) % N);

  useEffect(() => {
    const glide = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;   // the home page's smooth scrolling
    document.documentElement.classList.add("rn-lock");
    glide?.stop();
    x.current?.focus();
    return () => { document.documentElement.classList.remove("rn-lock"); glide?.start(); };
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
