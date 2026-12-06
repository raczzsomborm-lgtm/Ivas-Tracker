/* Másnapló service worker: az app héját offline is elérhetővé teszi.
   Saját fájlok: előbb hálózat, ha nincs net, a mentett példány (így a frissítések mindig megjönnek).
   Firebase könyvtárak és betűtípusok: verziózott, változatlan fájlok, ezért előbb a mentett példány.
   Emlékeztetők (v17): a Firebase Cloud Messaging üzenetét („push”) értesítésként mutatja; koppintásra megnyitja az appot. */
const CACHE = "masnaplo-v17";
const SHELL = [
  "./", "./index.html", "./app.js?v=17", "./backend.js?v=17", "./config.js", "./manifest.webmanifest",
  "./icons/masnaplo-192.png", "./icons/masnaplo-512.png", "./icons/masnaplo-apple-180.png",
  "./icons/kocsma/01-koccinto-korsok.svg", "./icons/kocsma/02-sorcsap.svg", "./icons/kocsma/03-hordo.svg",
  "./icons/kocsma/04-harom-kupica.svg", "./icons/kocsma/05-tequila.svg", "./icons/kocsma/06-martini.svg",
  "./icons/kocsma/07-bor-es-pohar.svg", "./icons/kocsma/08-koccinto-borospoharak.svg", "./icons/kocsma/09-diszkogomb.svg",
  "./icons/kocsma/10-ejszakai-sor.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req)
          .then((hit) => hit || caches.match(req, { ignoreSearch: true }))
          .then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined))
          .then((hit) => hit || new Response("", { status: 504 })))
    );
    return;
  }

  const cacheFirst = (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/"))
    || url.hostname === "fonts.gstatic.com";
  if (cacheFirst) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
  }
});

// Emlékeztető egy buli előtt. Az üzenet adatai (a küldő program, tools/emlekezteto): title, body, code, url, tag.
self.addEventListener("push", (e) => {
  let msg = {};
  try { msg = e.data ? e.data.json() : {}; } catch (err) { msg = {}; }
  const d = (msg && msg.data) || {};
  const n = (msg && msg.notification) || {};
  const title = String(d.title || n.title || "Másnapló");
  const code = /^[a-z0-9-]{3,40}$/.test(d.code || "") ? d.code : "";
  e.waitUntil(self.registration.showNotification(title, {
    body: String(d.body || n.body || ""),
    tag: String(d.tag || (code ? "buli-" + code : "masnaplo")),
    icon: "./icons/masnaplo-192.png",
    badge: "./icons/masnaplo-192.png",
    lang: "hu",
    data: { code, url: code ? "./?buli=" + code : "./" },
  }));
});

// Koppintásra: ha az app nyitva van, előre hozzuk, és megüzenjük neki a buli kódját; különben megnyitjuk a buli linkjével.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const data = e.notification.data || {};
  const url = new URL(data.url || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const own = wins.find((c) => c.url.startsWith(self.registration.scope));
    if (own) {
      try { await own.focus(); } catch (err) {}
      if (data.code) own.postMessage({ type: "masnaplo-open", code: data.code });
      return;
    }
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
