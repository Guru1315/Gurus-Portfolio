"use client";

import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { enquiriesDb } from "@/components/sites/portfolio/content";
import "./admin.css";

export type Status = "new" | "replied" | "won" | "archived";
export type Enquiry = {
  id: string;
  created_at: string;
  updated_at: string | null;
  service: string;
  timeline: string;
  client_type: string;
  name: string;
  email: string;
  phone: string;
  website: string | null;
  project: string;
  fit: "A" | "B" | "C" | null;
  status: Status;
  note: string | null;
};

const STATUSES: { key: Status; label: string }[] = [
  { key: "new", label: "New" },
  { key: "replied", label: "Replied" },
  { key: "won", label: "Won" },
  { key: "archived", label: "Archived" },
];
const COLUMNS = "id, created_at, updated_at, service, timeline, client_type, name, email, phone, website, project, fit, status, note";

// While developing, /admin?preview shows sample enquiries without signing in, to check the layout.
// In a production build this is always false, so the preview (and its sample data) can't be reached on the live site.
const DEV = process.env.NODE_ENV === "development";

let client: SupabaseClient | null = null;
const db = () =>
  (client ??= createClient(enquiriesDb.url, enquiriesDb.key, {
    auth: { storageKey: "gc-admin-auth", persistSession: true, autoRefreshToken: true },
  }));

type View =
  | { kind: "loading" }
  | { kind: "signedOut" }
  | { kind: "notAdmin"; email: string }
  | { kind: "ready"; email: string; preview: boolean };

export function AdminApp() {
  const [view, setView] = useState<View>({ kind: "loading" });

  useEffect(() => {
    if (DEV && new URLSearchParams(location.search).has("preview")) {
      queueMicrotask(() => setView({ kind: "ready", email: "preview (sample data)", preview: true }));
      return;
    }
    const auth = db().auth;
    // the database decides who is an admin (public.admins), so a signed-in stranger still sees nothing
    const check = async (session: Session | null) => {
      if (!session) return setView({ kind: "signedOut" });
      const email = session.user.email ?? "";
      const { data, error } = await db().rpc("is_admin");
      setView(!error && data === true ? { kind: "ready", email, preview: false } : { kind: "notAdmin", email });
    };
    auth.getSession().then(({ data }) => check(data.session));
    // Supabase advises against calling it from inside this callback, so the check runs just after it
    const { data: sub } = auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") setTimeout(() => void check(session), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signOut = () => void db().auth.signOut();

  return (
    <div className="adm">
      <header className="adm__bar">
        <Link className="adm__brand" href="/">
          Guru Charan <span>· Admin</span>
        </Link>
        {(view.kind === "ready" || view.kind === "notAdmin") && (
          <>
            <span className="adm__who" title={view.email}>
              {view.email}
            </span>
            {!(view.kind === "ready" && view.preview) && (
              <button className="btn" type="button" onClick={signOut}>
                Sign out
              </button>
            )}
          </>
        )}
      </header>
      <main className="adm__main">
        {view.kind === "loading" && <p className="adm__wait">Loading…</p>}
        {view.kind === "signedOut" && <SignIn />}
        {view.kind === "notAdmin" && (
          <section className="panel">
            <h1>No access</h1>
            <p>This account isn&apos;t allowed into the dashboard. Sign out and sign in with your admin login.</p>
            <button className="btn btn--solid" type="button" onClick={signOut}>
              Sign out
            </button>
          </section>
        )}
        {view.kind === "ready" && <Dashboard preview={view.preview} />}
      </main>
    </div>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await db().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (!error) return; // the auth listener moves on to the dashboard
    setError(
      error.status === 400
        ? "That email and password don't match."
        : error.status === 429
          ? "Too many tries. Wait a minute, then try again."
          : "Couldn't sign in. Check your connection and try again.",
    );
  }

  return (
    <form className="panel signin" onSubmit={submit}>
      <h1>Sign in</h1>
      <p className="muted">Your enquiries from the Hire me form.</p>
      <label className="field">
        Email
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="field">
        Password
        <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn--solid" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function Dashboard({ preview }: { preview: boolean }) {
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    if (DEV && preview) {
      const { SAMPLE } = await import("./sample");
      setItems(SAMPLE);
      return;
    }
    const { data, error } = await db().from("enquiries").select(COLUMNS).order("created_at", { ascending: false }).limit(1000);
    setLoadError(!!error);
    if (!error) setItems(data as Enquiry[]);
  }, [preview]);

  useEffect(() => {
    void load();
    // pick up new enquiries when you come back to the tab
    const onShow = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, [load]);

  const save = useCallback(
    async (id: string, patch: Partial<Pick<Enquiry, "status" | "note">>) => {
      if (DEV && preview) {
        setItems((xs) => xs?.map((x) => (x.id === id ? { ...x, ...patch, updated_at: new Date().toISOString() } : x)) ?? xs);
        return true;
      }
      const { data, error } = await db().from("enquiries").update(patch).eq("id", id).select("status, note, updated_at").single();
      if (error || !data) return false;
      setItems((xs) => xs?.map((x) => (x.id === id ? { ...x, ...data } : x)) ?? xs);
      return true;
    },
    [preview],
  );

  const counts = useMemo(() => {
    const c: Record<Status | "all", number> = { all: 0, new: 0, replied: 0, won: 0, archived: 0 };
    for (const x of items ?? []) {
      c.all++;
      c[x.status]++;
    }
    return c;
  }, [items]);

  const thisMonth = useMemo(() => {
    const now = new Date();
    return (items ?? []).filter((x) => {
      const d = new Date(x.created_at);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;
  }, [items]);

  const q = query.trim().toLowerCase();
  const shown = (items ?? []).filter(
    (x) =>
      (filter === "all" || x.status === filter) &&
      (!q ||
        [x.name, x.email, x.phone, x.service, x.client_type, x.timeline, x.project, x.website ?? "", x.note ?? ""].some((v) =>
          v.toLowerCase().includes(q),
        )),
  );

  return (
    <>
      <div className="adm__head">
        <h1>Enquiries</h1>
        <button className="btn" type="button" onClick={() => void load()}>
          Refresh
        </button>
      </div>

      <ul className="stats" aria-label="Totals">
        <li className="stat">
          <b>{counts.new}</b>
          <span>New, waiting for a reply</span>
        </li>
        <li className="stat">
          <b>{counts.replied}</b>
          <span>Replied</span>
        </li>
        <li className="stat">
          <b>{counts.won}</b>
          <span>Won</span>
        </li>
        <li className="stat">
          <b>{thisMonth}</b>
          <span>This month</span>
        </li>
        <li className="stat">
          <b>{counts.all}</b>
          <span>All time</span>
        </li>
      </ul>

      <div className="tools">
        <div className="tabs" role="group" aria-label="Show">
          {([{ key: "all", label: "All" }, ...STATUSES] as { key: Status | "all"; label: string }[]).map((t) => (
            <button key={t.key} type="button" className="tab" aria-pressed={filter === t.key} onClick={() => setFilter(t.key)}>
              {t.label}
              <small>{counts[t.key]}</small>
            </button>
          ))}
        </div>
        <label className="search">
          <span className="sr-only">Search enquiries</span>
          <input type="search" placeholder="Search name, email, project…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {loadError && (
        <div className="panel" role="alert">
          <p>Couldn&apos;t load your enquiries. Check your connection and try again.</p>
          <button className="btn btn--solid" type="button" onClick={() => void load()}>
            Try again
          </button>
        </div>
      )}
      {!loadError && items === null && <p className="adm__wait">Loading enquiries…</p>}
      {items !== null && items.length === 0 && (
        <p className="empty">No enquiries yet. They appear here as soon as someone sends the Hire me form.</p>
      )}
      {items !== null && items.length > 0 && shown.length === 0 && <p className="empty">No enquiries match.</p>}

      <div className="list">
        {shown.map((e) => (
          <Card key={e.id} e={e} onSave={save} />
        ))}
      </div>
    </>
  );
}

function Card({ e, onSave }: { e: Enquiry; onSave: (id: string, patch: Partial<Pick<Enquiry, "status" | "note">>) => Promise<boolean> }) {
  const [note, setNote] = useState(e.note ?? "");
  const [state, setState] = useState<"" | "saving" | "saved" | "error">("");
  const dirty = note.trim() !== (e.note ?? "");
  const site = siteUrl(e.website);

  const run = async (patch: Partial<Pick<Enquiry, "status" | "note">>) => {
    setState("saving");
    setState((await onSave(e.id, patch)) ? "saved" : "error");
  };

  return (
    <article className={`aq${e.status === "new" ? " aq--new" : ""}`} aria-labelledby={`n-${e.id}`}>
      <header className="aq__top">
        <div>
          <h2 className="aq__name" id={`n-${e.id}`}>
            {e.name}
          </h2>
          <p className="aq__meta">
            {e.service} · starts {e.timeline.toLowerCase()} · {e.client_type}
          </p>
        </div>
        <div className="aq__when">
          <time dateTime={e.created_at} title={fullDate(e.created_at)}>
            {ago(e.created_at)}
          </time>
          {e.fit && (
            <span className={`grade grade--${e.fit}`} title="Lead grade: A is a real business with a bigger project, starting soon">
              Grade {e.fit}
            </span>
          )}
        </div>
      </header>

      <p className="aq__project">{e.project}</p>

      <ul className="aq__contact">
        <li>
          <a href={`mailto:${encodeURIComponent(e.email).replace("%40", "@")}?subject=${encodeURIComponent(`Re: your ${e.service} enquiry`)}`}>
            {e.email}
          </a>
        </li>
        <li>
          <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}>{e.phone}</a>
        </li>
        {e.website && (
          <li>
            {site ? (
              <a href={site} target="_blank" rel="noopener noreferrer nofollow">
                {e.website}
              </a>
            ) : (
              e.website
            )}
          </li>
        )}
      </ul>

      <div className="aq__ctl">
        <label className="field">
          Status
          <select value={e.status} onChange={(ev) => void run({ status: ev.target.value as Status })}>
            {STATUSES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Private note
          <textarea
            rows={2}
            maxLength={2000}
            placeholder="Only you can see this"
            value={note}
            onChange={(ev) => {
              setNote(ev.target.value);
              setState("");
            }}
          />
        </label>
        <button className="btn" type="button" disabled={!dirty || state === "saving"} onClick={() => void run({ note: note.trim() || null })}>
          Save note
        </button>
        <p className={`aq__saved${state === "error" ? " err" : ""}`} role="status">
          {state === "saving" ? "Saving…" : state === "saved" ? "Saved" : state === "error" ? "Couldn't save. Try again." : ""}
        </p>
      </div>
    </article>
  );
}

// a company site typed into the form: link it only if it's a plain web address
function siteUrl(raw: string | null) {
  if (!raw) return null;
  const s = raw.trim();
  if (/\s/.test(s)) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".") ? u.href : null;
  } catch {
    return null;
  }
}

function fullDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function ago(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (s < 60) return "just now";
  if (s < 3600) return rtf.format(-Math.round(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.round(s / 3600), "hour");
  if (s < 86400 * 14) return rtf.format(-Math.round(s / 86400), "day");
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
