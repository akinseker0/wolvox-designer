// Servis çalışanı: saha ekranının internetsiz açılması ve telefon bildirimleri (03-teknisyen-saha.md).
// Saha sayfası ve Next.js dosyaları ilk (internetli) açılışta önbelleğe alınır.
const CACHE = "saha-v2";
const PRECACHE = ["/offline.html", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Next.js derlenmiş dosyaları: önce önbellek
  if (url.pathname.startsWith("/_next/static/") || /\.(png|svg|ico|woff2?)$/i.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(req)) || fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; })));
    return;
  }
  // Saha sayfası: önce ağ, yoksa önbellek
  if (req.mode === "navigate" && url.pathname === "/saha") {
    e.respondWith(fetch(req).then((r) => { if (r.ok && !r.redirected) caches.open(CACHE).then((c) => c.put("/saha", r.clone())); return r; })
      .catch(() => caches.match("/saha").then((r) => r || caches.match("/offline.html"))));
    return;
  }
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("/saha").then((r) => r || caches.match("/offline.html")).then((r) => r || new Response("<meta charset=utf-8><p>İnternet yok. Saha ekranı için <a href=/saha>/saha</a> sayfasını açın.</p>", { headers: { "content-type": "text/html; charset=utf-8" } }))));
  }
});

// Telefon bildirimi (Web Push). Sunucu tarafı: lib/push.ts (iş atanınca teknisyene).
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Teknik Servis", { body: d.body || "", icon: "/icon-192.png", badge: "/icon-192.png", tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || "/" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const raw = (e.notification.data && e.notification.data.url) || "/";
  const url = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  // Açık bir pencere varsa ona geçip adresi açar; yoksa yeni pencere açar.
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (ws) => {
    const w = ws.find((x) => new URL(x.url).origin === self.location.origin);
    if (w) { try { await w.focus(); if ("navigate" in w) await w.navigate(url); return; } catch {} }
    return self.clients.openWindow(url);
  }));
});
