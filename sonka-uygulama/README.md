# Sonka uygulaması (çalışan kopya) — `sonka-uygulama`

Sonka teknik servis yazılımının çalışan kopyası. Kaynak belge: aynı depodaki `sonka-teknik-servis` eklentisi
(ekran notları, 72 yetkilik rol tablosu, ekran haritası, arayüz kodu bulguları ve çıkarım veri modeli).

Yığın: Next.js 15 (App Router, Server Actions) · TypeScript · Prisma 6 · PostgreSQL. Arayüz Türkçe.

## Kurulum

```bash
cd sonka-uygulama
cp .env.example .env          # DATABASE_URL ve AUTH_SECRET'i doldur
npm install
npm run db:push               # tabloları oluşturur (73 model)
npm run db:seed               # roller, yetkiler, merkez şube/kasa/depo, birimler, süperadmin
npm run dev                   # http://localhost:3000
```

Yerel PostgreSQL yoksa: `docker run -d -p 5432:5432 -e POSTGRES_USER=sonka -e POSTGRES_PASSWORD=sonka -e POSTGRES_DB=sonka postgres:16`

İlk giriş: `.env` içindeki `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. Örnek (uydurma) teknisyen, satışçı ve müşteri
için `SEED_DEMO=1 npm run db:seed` (demo şifresi `demo12345`).

Duman testi (sunucu çalışırken): `node scripts/smoke.mjs http://localhost:3000` — `scripts/routes.txt`'teki
sayfaları süperadmin adına açar.

## Durum

Ayrıntılı tablo: [`DURUM.md`](./DURUM.md) — hangi ekran çalışıyor, hangisi taslak (stub), hangi davranış çıkarım.

## Kurallar

- Repo herkese açık: müşteri verisi, telefon, e-posta, şifre, API anahtarı veya canlı site adresi commit'lenmez.
  Entegrasyon anahtarları yalnız veritabanına (Ayarlar → Entegrasyonlar) girilir.
- Sonka davranışı birebir korunur; müşterinin istediği ek özellikler ayrı modül/bayrak olarak eklenir.
- Para ve stok her zaman hareket kaydıyla değişir (`CashMovement`, `StockMovement`); bakiye hareketlerin toplamıdır.
