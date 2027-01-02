"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Action } from "./knowledge";
import "./chat.css";

// The chat bubble at the bottom of the home page and every room. Common questions are answered from knowledge.ts,
// right in the browser; the rest go to Qwen on Guru's laptop (/api/ask) when it is awake.

type Msg = { from: "me" | "bot"; text: string; topic?: string; actions?: Action[]; qwen?: boolean };

const KEEP = "gc-chat";   // the conversation, kept in this tab only so it survives walking between rooms
const HELLO: Msg = { from: "bot", text: "Hi! Ask me anything about Guru: his projects, skills, experience or how to work with him." };
const HIRE: Action = { label: "Hire me", contact: true };
const knowledge = () => import("./knowledge");

const load = (): Msg[] => {
  try {
    const kept: unknown = JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
    return Array.isArray(kept) && kept.length ? (kept as Msg[]) : [HELLO];
  } catch {
    return [HELLO];
  }
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Qwen has a length limit; if it was cut off mid-sentence, end at the last full one
const whole = (s: string) => {
  const t = s.trim();
  return /[.!?…)"”]$/.test(t) ? t : (t.match(/^[\s\S]*[.!?](?=\s)/)?.[0] ?? (t && `${t}…`));
};

export function Chat({ room = false }: { room?: boolean }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [starters, setStarters] = useState<string[]>([]);
  const [busy, setBusy] = useState<"" | "typing" | "qwen">("");
  const [awake, setAwake] = useState<boolean | null>(null);
  const [draft, setDraft] = useState("");
  const [atTop, setAtTop] = useState(!room);
  const [greet, setGreet] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const checking = useRef<Promise<boolean>>(Promise.resolve(false));

  useEffect(() => {
    // show the latest question at the top of the view, so a long answer reads from its start
    const box = log.current, asked = box?.querySelectorAll<HTMLElement>(".gcc__m--me");
    if (box && asked?.length) box.scrollTo({ top: asked[asked.length - 1].offsetTop - 16 });
  }, [msgs, busy, open]);

  // over the hero the robot sits on the line of the status strip; further down it drops to the corner
  useEffect(() => {
    const strip = document.querySelector(".hero__bar");
    if (!strip) return;
    const io = new IntersectionObserver(([e]) => setAtTop(e.isIntersecting));
    io.observe(strip);
    return () => io.disconnect();
  }, []);

  // on the home page the robot says what it is for, once, after the page has opened
  useEffect(() => {
    if (room) return;
    const timers = [setTimeout(() => setGreet(true), 4500), setTimeout(() => setGreet(false), 10000)];
    return () => timers.forEach(clearTimeout);
  }, [room]);

  const save = (next: Msg[]) => {
    setMsgs(next);
    try {
      sessionStorage.setItem(KEEP, JSON.stringify(next.slice(-40)));
    } catch {}
  };

  const show = () => {
    setMsgs(load());
    setOpen(true);
    void knowledge().then((k) => setStarters(k.STARTERS));
    checking.current = fetch("/api/ask")
      .then((r) => r.json())
      .then((d: { awake?: boolean }) => d.awake === true, () => false);
    void checking.current.then(setAwake);
    // on a phone, focusing the box would throw the keyboard over the conversation
    if (matchMedia("(hover: hover)").matches) setTimeout(() => input.current?.focus(), 60);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    if (refocus) setTimeout(() => button.current?.focus({ preventScroll: true }), 30);   // once the button is back on screen
  };

  const ask = async (text: string) => {
    const question = text.trim().slice(0, 300);
    if (!question || busy) return;
    setDraft("");
    const before: Msg[] = [...msgs, { from: "me", text: question }];
    save(before);
    setBusy("typing");
    const lastTopic = msgs.findLast((m) => m.from === "bot" && m.topic)?.topic;
    const { reply } = await knowledge();
    const found = reply(question, lastTopic);

    if (found?.sure) {
      await wait(350);
      save([...before, { from: "bot", text: found.topic.say, topic: found.topic.id, actions: found.topic.actions }]);
      return setBusy("");
    }

    setBusy("qwen");
    let failed = !(await checking.current);
    if (!failed) {
      let said = "";
      const topic = found?.close ? found.topic.id : lastTopic;
      try {
        const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, topic: lastTopic }) });
        if (!res.ok || !res.body) throw new Error(String(res.status));
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        for (let part = await reader.read(); !part.done; part = await reader.read()) {
          said += part.value;
          if (said.trim().length > 5) setMsgs([...before, { from: "bot", text: said, qwen: true }]);
        }
      } catch {}
      said = whole(said);
      failed = said.length < 12;
      if (!failed) save([...before, { from: "bot", text: said, topic, qwen: true, actions: /hire me/i.test(said) ? [HIRE] : found?.close ? found.topic.actions : undefined }]);
    }
    if (failed) {
      save([
        ...before,
        found?.close
          ? { from: "bot", text: `I'm not certain what you mean, but this may help.\n\n${found.topic.say}`, topic: found.topic.id, actions: found.topic.actions }
          : { from: "bot", text: "I don't have an answer for that one. Guru can tell you himself: press Hire me and ask away.", actions: [HIRE] },
      ]);
    }
    setBusy("");
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    void ask(draft);
  };
  const last = msgs.at(-1);

  return (
    <div className={room ? "gcc gcc--room" : "gcc"} data-open={open || undefined} data-top={atTop || undefined} data-greet={greet || undefined}>
      {open && (
        <section className="gcc__panel" role="dialog" aria-label="Ask about Guru" onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), hide())}>
          <header className="gcc__head">
            <div>
              <h2>Ask about Guru</h2>
              <p data-awake={awake || undefined}>{awake ? "Instant answers, plus Qwen AI" : "Instant answers from his site"}</p>
            </div>
            <button type="button" className="gcc__x" aria-label="Close chat" onClick={() => hide()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </header>

          <div className="gcc__log" ref={log} role="log" aria-live="polite" aria-busy={busy !== ""} tabIndex={0} aria-label="Conversation" data-lenis-prevent>
            {msgs.map((m, i) => (
              <div key={i} className={`gcc__m gcc__m--${m.from}`}>
                <p>{m.text}</p>
                {m.qwen && <small>Written by Qwen, an AI on Guru&apos;s laptop. It can make mistakes.</small>}
                {!!m.actions?.length && (
                  <div className="gcc__acts">
                    {m.actions.map((a) => (
                      <Go key={a.label} a={a} done={() => hide(false)} />
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && last?.from === "me" && (
              <div className="gcc__m gcc__m--bot gcc__wait">
                <span aria-hidden="true"><i /><i /><i /></span>
                {busy === "qwen" ? "Asking Qwen, this can take a moment" : <b className="gcc__sr">Typing</b>}
              </div>
            )}
            {msgs.length === 1 && (
              <div className="gcc__acts gcc__start">
                {starters.map((s) => (
                  <button key={s} type="button" onClick={() => void ask(s)}>{s}</button>
                ))}
              </div>
            )}
          </div>

          <form className="gcc__form" onSubmit={send}>
            <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={300} placeholder="Type a question" aria-label="Your question" autoComplete="off" enterKeyHint="send" />
            <button type="submit" aria-label="Send" disabled={!draft.trim() || busy !== ""}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </button>
          </form>
        </section>
      )}

      <button ref={button} type="button" className="gcc__btn" aria-expanded={open} aria-label={open ? "Close chat" : "Ask about Guru"} onClick={() => (open ? hide() : show())}>
        <Robot />
        <span className="gcc__tip" aria-hidden="true">Ask about me</span>
      </button>
    </div>
  );
}

/** The button's face: a small robot that blinks, tilts its head and watches the cursor; it smiles when you point at it. */
function Robot() {
  const eyes = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const look = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = eyes.current?.ownerSVGElement?.getBoundingClientRect();
        if (!box?.width) return;
        const x = e.clientX - box.left - box.width / 2, y = e.clientY - box.top - box.height / 2;
        const far = Math.hypot(x, y) || 1, reach = Math.min(far / 60, 1) * 3.2;   // how far the eyes move, in the drawing's units
        eyes.current!.style.transform = `translate(${((x / far) * reach).toFixed(2)}px, ${((y / far) * reach * 0.8).toFixed(2)}px)`;
      });
    };
    addEventListener("pointermove", look, { passive: true });
    return () => {
      removeEventListener("pointermove", look);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg className="gcc__bot" viewBox="0 0 64 60" fill="none" strokeLinecap="round" aria-hidden="true">
      <g className="gcc__head-tilt">
        <path d="M32 13V7" stroke="#B9AFA8" strokeWidth="2.6" />
        <circle className="gcc__lamp" cx="32" cy="5.5" r="3.6" fill="#F2A14A" />
        <rect x="4" y="28" width="7" height="14" rx="3.5" fill="#A4552C" />
        <rect x="53" y="28" width="7" height="14" rx="3.5" fill="#A4552C" />
        <rect x="8" y="12" width="48" height="43" rx="17" fill="#FBF7F2" />
        <path d="M8 40v-1c4 7 13 10 24 10s20-3 24-10v1c0 9-7 15-17 15H25C15 55 8 49 8 40Z" fill="#E2D7CD" />
        <rect x="13.5" y="19" width="37" height="26" rx="12" fill="#1D1A1A" />
        <path d="M19 23c4-2 11-2.5 17-2" stroke="#fff" strokeOpacity=".22" strokeWidth="1.8" />
        <g ref={eyes} className="gcc__eyes">
          <g className="gcc__open" fill="#FFC46B">
            <rect x="21.5" y="26.5" width="6.6" height="10" rx="3.3" />
            <rect x="35.9" y="26.5" width="6.6" height="10" rx="3.3" />
          </g>
          <path className="gcc__happy" d="M20.8 33.5c1.6-5 6.4-5 8 0M35.2 33.5c1.6-5 6.4-5 8 0" stroke="#FFC46B" strokeWidth="3" />
        </g>
        <path d="M28.5 40.5c2 1.8 5 1.8 7 0" stroke="#FFC46B" strokeWidth="1.9" />
      </g>
    </svg>
  );
}

/** A button under an answer. Doors, the story and the form use the page's own routing (data-door/-go/-contact on the home page, data-nav in a room). */
function Go({ a, done }: { a: Action; done: () => void }) {
  if (a.contact) return <button type="button" data-contact="" data-nav="contact" onClick={done}>{a.label}</button>;
  if (a.go) return <a href={`/#${a.go}`} data-go={a.go} data-nav={a.go} onClick={done}>{a.label}</a>;
  if (a.door !== undefined) return <a href={a.href} data-door={a.door} data-nav={`door:${a.door}`} onClick={done}>{a.label}</a>;
  return <a href={a.href} target={a.href?.startsWith("mailto:") ? undefined : a.href?.startsWith("/") ? "_top" : "_blank"} rel="noopener">{a.label}</a>;
}
