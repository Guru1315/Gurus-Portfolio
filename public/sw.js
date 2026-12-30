// Gives the installed app something to show without a connection. Pages always come from the network, so visitors get
// each new deploy straight away; only when the network fails does offline.html appear. Nothing else is stored.
const CACHE = "offline-v1";   // change the number after editing offline.html
const PAGE = "/offline.html";

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(PAGE, { cache: "reload" }))));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
      await self.registration.navigationPreload?.enable();   // the page is requested while this worker starts, so it costs no time
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate" || e.request.destination !== "document") return;
  e.respondWith(
    (async () => {
      try {
        return (await e.preloadResponse) || (await fetch(e.request));
      } catch {
        return (await caches.match(PAGE)) || Response.error();
      }
    })(),
  );
});
