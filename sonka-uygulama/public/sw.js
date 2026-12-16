// Servis çalışanı: saha ve İnternetsiz işlemler ekranlarının internetsiz açılması ve telefon bildirimleri (03-teknisyen-saha.md).
// Bu sayfalar ve Next.js dosyaları ilk (internetli) açılışta önbelleğe alınır. Çıkışta önbellek silinir (components/offline-sync.tsx).
const CACHE = "saha-v4";
const OFFLINE_PAGES = ["/saha", "/cevrimdisi"];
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
  // Saha ve İnternetsiz işlemler sayfaları: önce ağ, yoksa önbellek
  if (req.mode === "navigate" && OFFLINE_PAGES.includes(url.pathname)) {
    e.respondWith(fetch(req).then((r) => { if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(url.pathname, copy)); } return r; })
      .catch(() => caches.match(url.pathname).then((r) => r || fallback())));
    return;
  }
  // Başka bir sayfa internetsiz açılmak istenirse İnternetsiz işlemler (yoksa saha) ekranına gönderilir
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(async () => {
      for (const p of ["/cevrimdisi", "/saha"]) if (await caches.match(p)) return Response.redirect(new URL(p, self.location.origin).href, 302);
      return fallback();
    }));
  }
});

function fallback() {
  return caches.match("/offline.html").then((r) => r || new Response("<meta charset=utf-8><p>İnternet yok. İnternet varken uygulamayı bir kez açın; sonra internetsiz de çalışır.</p>", { headers: { "content-type": "text/html; charset=utf-8" } }));
}

// Sayfa "warm" isteği gönderince (internet varken) internetsiz sayfalar ve kullandıkları dosyalar önbelleğe alınır
self.addEventListener("message", (e) => {
  const d = e.data || {};
  if (d.type !== "warm" || !Array.isArray(d.urls)) return;
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    for (const p of d.urls) {
      if (!OFFLINE_PAGES.includes(p)) continue;
      try {
        const r = await fetch(p, { credentials: "same-origin", redirect: "follow" });
        if (!r.ok || r.redirected) continue;
        const html = await r.clone().text();
        await c.put(p, r);
        const assets = [...new Set([...html.matchAll(/\/_next\/static\/[^"'\s)\\]+/g)].map((m) => m[0]))];
        await Promise.all(assets.map((a) => c.match(a).then((hit) => hit || fetch(a).then((x) => (x.ok ? c.put(a, x) : null)).catch(() => null))));
      } catch { /* internet gitti */ }
    }
  }));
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
