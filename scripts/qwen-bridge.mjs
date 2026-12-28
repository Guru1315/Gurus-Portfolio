// Lets the chat bubble on www.gurucharan.me use the Qwen model on this laptop. Start it with: npm run qwen
//
// It listens on this computer only (127.0.0.1); Tailscale Funnel gives it a public https address. Nobody but the live
// site can use it: every request must carry the pass Vercel signs for this project's production site, checked below
// against Vercel's public keys. It can do one thing, answer a short question, and never exposes Ollama itself.
// Questions are not saved.

import crypto from "node:crypto";
import http from "node:http";

const TEST = process.argv.includes("--test");   // for `npm run dev`: no pass needed, but only from this computer
const PORT = TEST ? 8788 : 8787;
const OLLAMA = "http://127.0.0.1:11434";
const MODEL = process.env.QWEN_MODEL || "qwen3:4b";
const ISSUER = "https://oidc.vercel.com/sail22";
const AUDIENCE = "https://vercel.com/sail22";
const SITE = "owner:sail22:project:my-portfolio:environment:production";
const MAX_BODY = 8000, MAX_WAITING = 2, MAX_PER_HOUR = 60, MAX_SECONDS = 45;

/* ---------- who is asking ---------- */
let keys = [], keysAt = 0;
async function publicKey(kid) {
  if (!keys.some((k) => k.kid === kid) && Date.now() - keysAt > 60_000) {
    keysAt = Date.now();
    const res = await fetch(`${ISSUER}/.well-known/jwks`, { signal: AbortSignal.timeout(5000) });
    keys = (await res.json()).keys;
  }
  const jwk = keys.find((k) => k.kid === kid);
  return jwk && crypto.createPublicKey({ key: jwk, format: "jwk" });
}
async function fromTheSite(req) {
  if (TEST) return !Object.keys(req.headers).some((h) => h.startsWith("tailscale-") || h.startsWith("x-forwarded-"));
  try {
    const [head, body, sig] = (req.headers.authorization ?? "").replace(/^Bearer /, "").split(".");
    const { alg, kid } = JSON.parse(Buffer.from(head, "base64url"));
    const key = alg === "RS256" && (await publicKey(kid));
    if (!key || !crypto.verify("RSA-SHA256", Buffer.from(`${head}.${body}`), key, Buffer.from(sig, "base64url"))) return false;
    const c = JSON.parse(Buffer.from(body, "base64url")), now = Date.now() / 1000;
    return c.iss === ISSUER && c.sub === SITE && [c.aud].flat().includes(AUDIENCE) && c.exp > now && (c.nbf ?? 0) < now + 30;
  } catch {
    return false;
  }
}

/* ---------- Qwen ---------- */
const plain = (s) => String(s ?? "").replace(/<\|[^|]*\|>|<\/?think>/g, "");   // a question can't smuggle in chat markers
// This Qwen thinks aloud before answering, which takes a laptop most of a minute. Handing it a finished thought and
// the answer's first word makes it go straight to the answer.
const prompt = ({ system, user, start }) =>
  `<|im_start|>system\n${plain(system)}<|im_end|>\n<|im_start|>user\n${plain(user)}<|im_end|>\n<|im_start|>assistant\n<think>\nI will write only the short final answer for the visitor.\n</think>\n\n${plain(start)}`;
const options = { temperature: 0.2, num_ctx: 2048, num_predict: 110, stop: ["<|im_end|>", "<|im_start|>"] };
const ollama = (body, signal) =>
  fetch(`${OLLAMA}/api/generate`, { method: "POST", body: JSON.stringify({ model: MODEL, keep_alive: "10m", options, ...body }), signal });

let warmedAt = 0;
function warm() {   // loading the model takes about ten seconds, so do it while the visitor is still typing
  if (Date.now() - warmedAt < 60_000) return;
  warmedAt = Date.now();
  ollama({}).catch(() => {});
}

let line = Promise.resolve(), waiting = 0, answered = [];
async function answer(ask, res) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), MAX_SECONDS * 1000);
  res.on("close", () => stop.abort());   // the visitor left: free the laptop
  try {
    if (res.destroyed) return;
    const out = await ollama({ raw: true, stream: true, prompt: prompt(ask) }, stop.signal);
    if (!out.ok) throw new Error(`Ollama said ${out.status}`);
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.write(ask.start);
    let rest = "";
    const read = new TextDecoder();
    for await (const chunk of out.body) {
      const lines = (rest + read.decode(chunk, { stream: true })).split("\n");
      rest = lines.pop();
      for (const l of lines) if (l) res.write(JSON.parse(l).response ?? "");
    }
    res.end();
  } catch (err) {
    if (err.name !== "AbortError") console.error("No answer:", err.message);
    if (res.headersSent) res.end();
    else res.writeHead(503).end();
  } finally {
    clearTimeout(timer);
  }
}

async function handle(req, res) {
  if (!(await fromTheSite(req))) return res.writeHead(401).end();
  if (req.method === "GET" && req.url === "/up") {
    const ok = await fetch(OLLAMA, { signal: AbortSignal.timeout(1500) }).then((r) => r.ok, () => false);
    if (ok) warm();
    return res.writeHead(ok ? 200 : 503).end();
  }
  if (req.method !== "POST" || req.url !== "/ask") return res.writeHead(404).end();

  let body = "";
  for await (const c of req) if ((body += c).length > MAX_BODY) return res.writeHead(413).end();
  let ask;
  try { ask = JSON.parse(body); } catch { return res.writeHead(400).end(); }

  answered = answered.filter((t) => Date.now() - t < 3_600_000);
  if (waiting > MAX_WAITING || answered.length >= MAX_PER_HOUR) return res.writeHead(429).end();
  answered.push(Date.now());
  waiting++;
  line = line.then(() => answer(ask, res)).finally(() => waiting--);   // one answer at a time
}

http
  // a connection that drops half way must not take the helper down with it
  .createServer((req, res) => handle(req, res).catch(() => res.destroy()))
  .listen(PORT, "127.0.0.1", () => console.log(`${MODEL} is ready for ${TEST ? "testing on this computer" : "www.gurucharan.me"} (port ${PORT}). Close this window to stop.`));
