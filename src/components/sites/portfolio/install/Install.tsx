"use client";

import { useEffect, useState } from "react";
import "./install.css";

// The site as an app (manifest.ts), and the card that offers it on the home page and in every room. A browser opens its
// own install box only in answer to a tap, so the card appears by itself and its button opens the box:
//   Chrome and Edge 158+ on a computer   navigator.install(), ready from the first moment
//   Android, and older Chrome and Edge   the beforeinstallprompt event, sent once the visitor has used the page a little
//   iPhone and iPad                      there is no install box, so the card shows where the Share menu's option is

const QUIET_DAYS = 7;   // after "Not now", how long before the card asks this visitor again
const LATER = "install-later", DONE = "install-done";

type InstallEvent = Event & { prompt(): Promise<{ outcome: "accepted" | "dismissed" }> };
declare global {
  interface Window { __install?: InstallEvent }
  interface Navigator { install?: () => Promise<unknown>; standalone?: boolean }
}

// The event can arrive before React does, so this runs with the page and keeps it. preventDefault stops Chrome on
// Android showing its own small bar as well as the card.
const catchEvent = `addEventListener('beforeinstallprompt',function(e){if(window.parent!==window)return;e.preventDefault();window.__install=e;dispatchEvent(new Event('install:ready'))})`;

const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string | null) => {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch {}
};

const appleTouch = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
// the browsers inside these apps can't add anything to the home screen
const insideApp = () => /Instagram|FBAN|FBAV|LinkedInApp|Snapchat|Line\//.test(navigator.userAgent);

type Way = "button" | "ios" | "menu";
function wayToInstall(): Way | null {
  if (window.__install) return "button";   // sent only while the app isn't installed
  if (read(DONE)) return null;
  if (navigator.install) return "button";
  return appleTouch() && !insideApp() ? "ios" : null;
}

export function Install({ room = false }: { room?: boolean }) {
  const [way, setWay] = useState<Way | null>(null);

  useEffect(() => {
    if (window.parent !== window) return;   // a room shown behind its door
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    if (navigator.standalone || matchMedia("(display-mode: standalone)").matches) return write(DONE, "1");   // this is the app

    let timer = 0, settled = false;
    const offer = () => {
      if (!settled || Date.now() - Number(read(LATER)) < QUIET_DAYS * 864e5) return;
      const found = wayToInstall();
      if (found) setWay((now) => now ?? found);
    };
    const installed = () => {
      write(DONE, "1");
      setWay(null);
    };
    // let the page open and settle first
    const start = () => (timer = window.setTimeout(() => { settled = true; offer(); }, 2500));
    if (room || document.body.classList.contains("ready")) start();
    else addEventListener("intro:ready", start, { once: true });
    addEventListener("install:ready", offer);
    addEventListener("appinstalled", installed);
    return () => {
      clearTimeout(timer);
      removeEventListener("intro:ready", start);
      removeEventListener("install:ready", offer);
      removeEventListener("appinstalled", installed);
    };
  }, [room]);

  const later = () => {
    write(LATER, String(Date.now()));
    setWay(null);
  };
  // nothing may be awaited before the browser's box is asked for, or the tap no longer counts
  const install = async () => {
    const event = window.__install;
    try {
      if (event) {
        window.__install = undefined;   // each event opens the box once
        if ((await event.prompt()).outcome !== "accepted") return later();
      } else await navigator.install!();
      write(DONE, "1");
      setWay(null);
    } catch (e) {
      if ((e as Error).name === "AbortError") later();   // they closed the box
      else setWay("menu");
    }
  };

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: catchEvent }} />
      {way && (
        <section className="inst" aria-labelledby="instTitle">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app/icon-192.png" alt="" width={56} height={56} />
          <div role="status">
            <h2 id="instTitle">Install my portfolio</h2>
            {way === "button" && <p>Open it like any other app.</p>}
            {way === "ios" && (
              <p>
                Open the Share menu{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2" /></svg>
                , then choose <b>Add to Home Screen</b>.
              </p>
            )}
            {way === "menu" && <p>Open your browser&apos;s menu, then choose <b>Install</b> or <b>Add to Home screen</b>.</p>}
          </div>
          <div className="inst__acts">
            <button type="button" onClick={later}>{way === "button" ? "Not now" : "Got it"}</button>
            {way === "button" && <button type="button" className="inst__go" onClick={() => void install()}>Install</button>}
          </div>
        </section>
      )}
    </>
  );
}
