// Sound effects, synthesised with the Web Audio API (no audio files to load).
// Off until the visitor turns them on with the speaker button; the choice is kept in localStorage,
// and every page of the site (and the room frame inside the home page) follows it.

export type SfxName = "tick" | "cord" | "creak" | "whoosh" | "thud" | "shimmer" | "flip" | "on";

const KEY = "site-sound";
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
let bus: AudioNode | null = null;   // the current sound's own volume control, between it and the output
let last = 0;
const lastBy: Partial<Record<SfxName, number>> = {};

export const soundOn = (): boolean => {
  try { return localStorage.getItem(KEY) === "on"; } catch { return false; }
};

function audio(): AudioContext | null {
  if (ctx) { if (ctx.state === "suspended") void ctx.resume(); return ctx; }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.ratio.value = 4;   // a safety net for overlapping sounds, not a squeeze
  out = ctx.createGain(); out.gain.value = 0.55;
  out.connect(comp).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

/* ----- building blocks ----- */
function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}
function tone(c: AudioContext, t: number, freq: number, to: number | null, peak: number, attack: number, decay: number, type: OscillatorType = "sine") {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
  env(g, t, peak, attack, decay);
  o.connect(g).connect(bus!);
  o.start(t); o.stop(t + attack + decay + 0.05);
}
function hiss(c: AudioContext, t: number, filter: BiquadFilterType, f0: number, f1: number, q: number, peak: number, attack: number, decay: number) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noise; s.loop = true;
  f.type = filter; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + attack + decay);
  env(g, t, peak, attack, decay);
  s.connect(f).connect(g).connect(bus!);
  s.start(t, Math.random() * 0.5); s.stop(t + attack + decay + 0.05);
}

/* ----- the sounds ----- */
// each sound's level, measured so they all sit at a similar, gentle loudness
// (taps and creaks quieter than the deliberate moments: the cord, a door, the card)
const VOL: Record<SfxName, number> = { tick: 6, cord: 3.5, creak: 10, whoosh: 6, thud: 1.8, shimmer: 2, flip: 6, on: 3 };

const SOUNDS: Record<SfxName, (c: AudioContext, t: number, o: { pitch?: number }) => void> = {
  // a soft, short tap for buttons and links
  tick(c, t) {
    hiss(c, t, "bandpass", 3200, 2400, 1.2, 0.07, 0.002, 0.03);
    tone(c, t, 1450, 900, 0.035, 0.002, 0.05);
  },
  // the lamp's pull switch: the cord's click, then the switch's lower clack
  cord(c, t, o) {
    const p = o.pitch ?? 1;
    hiss(c, t, "bandpass", 4200 * p, 3000 * p, 2, 0.16, 0.001, 0.025);
    tone(c, t, 2200 * p, 1400 * p, 0.05, 0.001, 0.03, "triangle");
    hiss(c, t + 0.07, "bandpass", 1500 * p, 900 * p, 1.5, 0.12, 0.001, 0.05);
    tone(c, t + 0.07, 190 * p, 90 * p, 0.12, 0.003, 0.09);
  },
  // an old hinge: a stick-slip buzz that rises and falls, through two resonances
  creak(c, t) {
    const dur = 0.55 + Math.random() * 0.2;
    const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain();
    const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain();
    const base = 55 + Math.random() * 20;
    o.type = "sawtooth";
    o.frequency.setValueAtTime(base, t);
    o.frequency.linearRampToValueAtTime(base * 1.9, t + dur * 0.55);
    o.frequency.linearRampToValueAtTime(base * 1.3, t + dur);
    lfo.frequency.value = 9 + Math.random() * 5; lg.gain.value = base * 0.18;
    lfo.connect(lg).connect(o.frequency);
    f1.type = "bandpass"; f1.frequency.value = 900 + Math.random() * 300; f1.Q.value = 9;
    f2.type = "bandpass"; f2.frequency.value = 2100 + Math.random() * 400; f2.Q.value = 12;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.08);
    g.gain.setValueAtTime(0.09, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f1).connect(g); o.connect(f2).connect(g); g.connect(bus!);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  },
  // air moving past as a door swings wide and you walk through
  whoosh(c, t) {
    hiss(c, t, "bandpass", 260, 2600, 0.9, 0.22, 0.32, 0.5);
    hiss(c, t + 0.05, "lowpass", 400, 160, 0.7, 0.12, 0.25, 0.55);
  },
  // the door settling shut behind you
  thud(c, t) {
    tone(c, t, 120, 55, 0.22, 0.004, 0.22);
    hiss(c, t, "lowpass", 900, 200, 0.8, 0.12, 0.002, 0.12);
  },
  // the ability card: a little glitter of high bells
  shimmer(c, t) {
    [1318.5, 1661.2, 1975.5, 2637.0, 3322.4].forEach((f, i) => {
      const s = t + i * 0.055;
      tone(c, s, f, null, 0.045, 0.005, 1.1 - i * 0.12);
      tone(c, s, f * 1.004, null, 0.02, 0.005, 0.9 - i * 0.1, "triangle");
    });
    hiss(c, t, "highpass", 6000, 9000, 0.7, 0.03, 0.05, 0.5);
  },
  // the card turning over
  flip(c, t) {
    hiss(c, t, "bandpass", 700, 3200, 1.1, 0.16, 0.06, 0.18);
    tone(c, t + 0.2, 1975.5, null, 0.03, 0.004, 0.5);
  },
  // sound switched on: two rising notes
  on(c, t) {
    tone(c, t, 880, null, 0.06, 0.005, 0.25);
    tone(c, t + 0.09, 1318.5, null, 0.06, 0.005, 0.4);
  },
};

/** Play a sound if sound is on. `gap` keeps a sound from stacking up (ms since that same sound last played). */
export function sfx(name: SfxName, opts: { pitch?: number; gap?: number } = {}) {
  if (!soundOn()) return;
  const now = performance.now();
  if (opts.gap && now - (lastBy[name] ?? -1e9) < opts.gap) return;
  const c = audio();
  if (!c) return;
  lastBy[name] = last = now;
  try {
    const g = c.createGain();
    g.gain.value = VOL[name];
    g.connect(out!);
    bus = g;
    SOUNDS[name](c, c.currentTime + 0.005, opts);
  } catch (err) {
    // audio is a nicety: never let it break the page (but say so while developing)
    if (process.env.NODE_ENV !== "production") console.warn("sfx", name, err);
  }
}

/** ms since any sound last played, so a generic tap can stay quiet when a specific sound just played */
export const sinceLast = () => performance.now() - last;

const ICON_ON = '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>';
const ICON_OFF = '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/>';

/** The speaker button(s): show the current state, toggle on click, and follow changes made in other tabs or frames. */
export function bindSoundButtons(btns: Iterable<HTMLElement>) {
  const list = [...btns].filter((b) => !b.dataset.soundBound);
  list.forEach((b) => (b.dataset.soundBound = "1"));
  if (!list.length) return;
  const paint = () => {
    const on = soundOn();
    for (const b of list) {
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Sound on: turn sound off" : "Sound off: turn sound on");
      b.title = on ? "Sound on" : "Sound off";
      const svg = b.querySelector("svg");
      if (svg) svg.innerHTML = on ? ICON_ON : ICON_OFF;
    }
  };
  for (const b of list) b.addEventListener("click", () => {
    const on = !soundOn();
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* private mode: still works for this page */ }
    paint();
    if (on) sfx("on");
  });
  addEventListener("storage", (e) => { if (e.key === KEY) paint(); });
  paint();
}

/** A soft tap for every button and link the visitor clicks, unless that click already made its own sound. */
export function tapSounds(doc: Document = document) {
  const d = doc as Document & { __tapSounds?: boolean };
  if (d.__tapSounds) return;
  d.__tapSounds = true;
  doc.addEventListener("click", (e) => {
    const el = (e.target as Element | null)?.closest?.('button, a[href], [role="button"], label, summary');
    if (!el || el.closest("[data-nosfx]")) return;
    setTimeout(() => { if (sinceLast() > 150) sfx("tick"); }, 0);
  });
  // the AudioContext may only start after a gesture: wake it on the first one if sound was left on
  const wake = () => { if (soundOn()) audio(); };
  doc.addEventListener("pointerdown", wake, { once: true, capture: true });
  doc.addEventListener("keydown", wake, { once: true, capture: true });
}
