// Servis çalışanı: uygulamanın internetsiz açılması ve telefon bildirimleri.
// İnternet yokken açılmak istenen her sayfa, telefona kaydedilmiş internetsiz ekranla (/cevrimdisi) AYNI adresle açılır;
// o ekran adrese bakıp (ör. /is-emirleri/123, /musteriler/sorgula) telefondaki verilerle ilgili görünümü gösterir
// (app/(app)/cevrimdisi/offline-app.tsx). İnternet varken sayfalar her zamanki gibi sunucudan gelir, önbelleğe alınmaz.
// Ekran ve Next.js dosyaları internetliyken önbelleğe alınır. Çıkışta önbellek silinir (components/offline-sync.tsx).
const CACHE = "sonka-v5";
const SHELL = "/cevrimdisi";
const PRECACHE = ["/offline.html", "/icon-192.png", "/icon-512.png"];
// Uygulama ekranları (app/(app) altındaki sayfalar). Giriş, PDF, müşteri ödeme sayfası gibi diğer adresler internetsiz ekrana çevrilmez.
const APP = /^\/($|(ara|ayarlar|canli-takip|finans|fatura|gorevler|irsaliye|is-emirleri|kiralama|musteriler|periyodik-bakim|personel|projeler|santral|satin-alma|satis|siparisler|stok|teklifler|urunler|saha)(\/|$))/;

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
  if (req.mode !== "navigate") return;
  // İnternetsiz ekranın kendisi: önce ağ (kopyası tazelenir), yoksa önbellek
  if (url.pathname === SHELL) {
    e.respondWith(fetch(req).then((r) => { if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(SHELL, copy)); } return r; })
      .catch(() => caches.match(SHELL).then((r) => r || fallback())));
    return;
  }
  // Diğer sayfalar: önce ağ; ağ yoksa internetsiz ekran aynı adresle açılır
  e.respondWith(fetch(req).catch(async () => {
    if (!APP.test(url.pathname)) return fallback();
    return (await caches.match(SHELL)) || fallback();
  }));
});

function fallback() {
  return caches.match("/offline.html").then((r) => r || new Response("<meta charset=utf-8><p>İnternet yok. İnternet varken uygulamayı bir kez açın; sonra internetsiz de çalışır.</p>", { headers: { "content-type": "text/html; charset=utf-8" } }));
}

// Sayfa "warm" isteği gönderince (internet varken) internetsiz ekran ve kullandığı dosyalar önbelleğe alınır
self.addEventListener("message", (e) => {
  const d = e.data || {};
  if (d.type !== "warm") return;
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    try {
      const r = await fetch(SHELL, { credentials: "same-origin", redirect: "follow" });
      if (!r.ok || r.redirected) return;
      const html = await r.clone().text();
      await c.put(SHELL, r);
      // Adreslerde "(app)" gibi parantez olur; uzantıya kadar alınır. Sayfa verisinde "/_next/" öneki olmayabilir.
      const assets = [...new Set([...html.matchAll(/(?:\/_next\/)?static\/(?:chunks|css|media)\/[^"'\s\\]+?\.(?:js|css|woff2?)/g)].map((m) => "/_next/" + m[0].replace(/^\/_next\//, "")))];
      await Promise.all(assets.map((a) => c.match(a).then((hit) => hit || fetch(a).then((x) => (x.ok ? c.put(a, x) : null)).catch(() => null))));
    } catch { /* internet gitti */ }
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
