# Teknik altyapı (canlı siteden gözlenen)

## Çerçeve
- Next.js: statik dosyalar /_next/static/ altında (servis çalışanı bunu önbelleğe alıyor). Sayfa geçişleri istemci tarafı; kimlikler cuid → Prisma ORM tahmini güçlü.
- Sayfalar sunucuda üretiliyor (App Router / Server Components). Tarayıcıdan görülebilen ayrı bir REST/JSON API yok gibi; form kayıtları büyük olasılıkla Server Action ile yapılıyor. Bu yüzden veritabanı tabloları dışarıdan görünmez; veri modeli ekran alanlarından ve kurallardan çıkarıldı (schema.prisma).

## Servis çalışanı (/sw.js, sürüm "v3")
- Önbellekler: `jet-static-v3` (statik: /offline.html, /icon-192.png, /icon-512.png + /_next/static/* ve png/svg/ico/woff), `jet-saha-shell` (yalnız /saha sayfası).
- Sayfa açılışları her zaman ağdan (oturuma özel veri önbelleğe yazılmaz). Ağ yoksa: önbellekte /saha kabuğu varsa o, yoksa /offline.html.
- /saha veri içermeyen bir kabuk: işler telefondaki kopyadan (IndexedDB/localStorage) okunur; çevrimdışı kapatılan işler kuyrukta bekler ve bağlantı gelince gönderilir.
- Statik dosyalar "önce önbellek" (cache-first), sürüm değişince eski `jet-*` önbellekleri silinir; skipWaiting + clients.claim.
- Web Push: sunucu `{ title, body, url, tag }` gönderir; bildirim başlığı varsayılan "Teknik Servis", simge /icon-192.png; aynı tag yeniden bildirim (renotify). Dokununca açık pencereye geçip url'yi açar, yoksa yeni pencere.
- PWA: iPhone'da "Ana Ekrana Ekle" ile bildirim alınır (kılavuz).

## Kopyada önerilen karşılıklar
- Next.js 15 App Router + Server Actions, Prisma + PostgreSQL, Auth (e-posta/şifre + isteğe bağlı SMS kodu ve TOTP), web-push (VAPID), sw.js birebir mantık, cron: TCMB kuru 10:00 ve 16:00, otomatik SMS zamanlayıcıları, kiralama taksit gecikme durumu.
