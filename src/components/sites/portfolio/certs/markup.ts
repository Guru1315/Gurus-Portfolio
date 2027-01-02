// The line of certificates as plain HTML, used under "My story" on the home page and on /certifications.
// Each place on the line draws its own stretch of one sagging rope, for every number of places a rope can have
// (desktop, tablet, phone), and line.css shows the right one: that is the whole picture before, or without, script.
// rope.ts then takes over, draws each rope in one piece and makes everything move.
import { CERTS, certPicture } from "./list";
import { SAG, dip } from "./rope";

const r = (v: number) => Math.round(v * 100) / 100;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

type Lines = readonly (readonly ["d" | "t" | "p", number])[];

function stretch(i: number, n: number) {
  const sag = SAG[n] ?? 34, a = (i % n) / n, b = a + 1 / n;
  return `M0 ${r(dip(a, sag))}Q50 ${r(dip(a, sag) + (2 * sag * (1 - 2 * a)) / n)} 100 ${r(dip(b, sag))}`;
}

const rope = (i: number, lines: Lines) =>
  `<svg class="rope" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">${lines.map(([k, n]) =>
    `<g class="on-${k}">${["rope__edge", "rope__body", "rope__twist"].map((c) => `<path class="${c}" d="${stretch(i, n)}"/>`).join("")}</g>`).join("")}</svg><i class="hook hook--l" aria-hidden="true"></i><i class="hook hook--r" aria-hidden="true"></i>`;

const place = (i: number, lines: Lines) => `${lines.map(([k, n]) => `--y-${k}:${r(dip(((i % n) + 0.5) / n, SAG[n] ?? 34))}px`).join(";")};--i:${i}`;

const OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

/** `heading`: the level of each certificate's name, one below the heading above the line. `eager`: load the first rope's pictures at once.
 *  `show`: how many, from the top of the list. */
export function certsMarkup(heading: "h2" | "h3", eager = false, show = CERTS.length): string {
  const N = Math.min(show, CERTS.length), spare = (n: number) => (n - (N % n)) % n, DESK = N < 4 ? N : spare(3) < spare(4) ? 3 : 4;
  const lines: Lines = [["d", DESK], ["t", 2], ["p", 1]];
  const certs = CERTS.slice(0, N).map((c, i) => `
    <li class="cert" style="${place(i, lines)}">${rope(i, lines)}
      <div class="cert__hang"><div class="cert__swing"><span class="cert__peg" aria-hidden="true"></span>
        <button type="button" class="cert__paper" data-cert="${i}" style="--ar:${r(c.w / c.h)}" aria-label="See the ${esc(c.title)} certificate from ${esc(c.by)} up close"><span class="cert__shade" aria-hidden="true"></span><img src="${certPicture(c, true)}" width="${c.w}" height="${c.h}" alt="" loading="${eager && i < 4 ? "eager" : "lazy"}" decoding="async" draggable="false"></button>
      </div></div>
      <div class="cert__about"><${heading}>${esc(c.title)}</${heading}><p>${esc(c.by)}</p><p class="cert__when">${esc(c.date)}</p>${c.verify ? `<a class="cert__verify" href="${esc(c.verify)}" target="_blank" rel="noopener noreferrer" aria-label="Verify ${esc(c.title)} with ${esc(c.by)}">Verify ${OUT}</a>` : ""}</div>
    </li>`);
  // the rest of the last rope, with its pegs ready for the next certificates
  const free = Array.from({ length: Math.max(spare(DESK), spare(2)) }, (_, k) =>
    `<li class="cert cert--free${k < spare(DESK) ? " free-d" : ""}${k < spare(2) ? " free-t" : ""}" style="${place(N + k, lines)}" aria-hidden="true">${rope(N + k, lines)}<div class="cert__hang"><div class="cert__swing"><span class="cert__peg"></span></div></div></li>`);
  return `<div class="certs" data-certs><div class="certs__wall"><svg class="ropes" aria-hidden="true"></svg><ul class="certs__line" data-cols="${DESK}">${certs.join("")}${free.join("")}</ul></div></div>`;
}
