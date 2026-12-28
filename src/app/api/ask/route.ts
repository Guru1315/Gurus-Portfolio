import { factsFor } from "@/components/sites/portfolio/chat/knowledge";

// The chat bubble's questions that have no ready answer. They go to Qwen on Guru's laptop through
// scripts/qwen-bridge.mjs, which only accepts this site: Vercel signs a pass for each request (x-vercel-oidc-token).
// When the laptop is off this answers 503 and the bubble falls back to its ready answers.
export const maxDuration = 60;

const BRIDGE =
  process.env.QWEN_BRIDGE_URL ?? (process.env.NODE_ENV === "development" ? "http://127.0.0.1:8788" : "https://laptop.tail62b53f.ts.net:8443");

const SYSTEM = `You are the assistant on Guru Charan's portfolio website. A visitor asks about Guru. Answer in one or two short sentences, in the third person, using only the facts given. If they ask whether he suits a job or can do something, name the most relevant work or skill from the facts. Never guess and never add anything that is not in the facts. Only when the facts say nothing useful, or the question is not about Guru, reply exactly: Guru hasn't shared that here, so it's best to ask him with the Hire me button.`;

const pass = (req: Request) => ({ Authorization: `Bearer ${req.headers.get("x-vercel-oidc-token") ?? ""}` });
const asleep = () => Response.json({ awake: false }, { status: 503 });

// A gentle limit per visitor. Each server keeps its own count, so it is a brake, not a wall; the bridge has the firm one.
const seen = new Map<string, number[]>();
function tooMany(req: Request) {
  const who = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const times = (seen.get(who) ?? []).filter((t) => now - t < 3_600_000);
  if (times.length >= 30 || times.filter((t) => now - t < 60_000).length >= 6) return true;
  if (seen.size > 2000) seen.clear();
  seen.set(who, [...times, now]);
  return false;
}

/** Is Qwen awake? Asked when the bubble opens, which also gives the laptop a head start on loading the model. The first
    connection after a quiet spell can take several seconds. */
export async function GET(req: Request) {
  const awake = await fetch(`${BRIDGE}/up`, { headers: pass(req), cache: "no-store", signal: AbortSignal.timeout(9000) }).then((r) => r.ok, () => false);
  return Response.json({ awake }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return new Response(null, { status: 403 });

  const body: unknown = await req.json().catch(() => null);
  const { question, topic } = (body ?? {}) as { question?: unknown; topic?: unknown };
  if (typeof question !== "string" || !question.trim() || question.length > 300) return new Response(null, { status: 400 });
  if (tooMany(req)) return new Response(null, { status: 429 });

  const facts = factsFor(question, typeof topic === "string" ? topic : undefined);
  const user = `Facts:\n${facts.map((f) => `- ${f}`).join("\n")}\n\nQuestion: ${question.trim()}`;
  try {
    const res = await fetch(`${BRIDGE}/ask`, {
      method: "POST",
      headers: { ...pass(req), "Content-Type": "application/json" },
      body: JSON.stringify({ system: SYSTEM, user, start: "Guru" }),
      cache: "no-store",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(55_000)]),
    });
    if (!res.ok || !res.body) return asleep();
    return new Response(res.body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
  } catch {
    return asleep();
  }
}
