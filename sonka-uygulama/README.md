# Sonka uygulaması (çalışan kopya) — `sonka-uygulama`

Sonka teknik servis yazılımının çalışan kopyası. Kaynak belge: aynı depodaki `sonka-teknik-servis` eklentisi
(ekran notları, 72 yetkilik rol tablosu, ekran haritası, arayüz kodu bulguları ve çıkarım veri modeli).

Yığın: Next.js 15 (App Router, Server Actions) · TypeScript · Prisma 6 · PostgreSQL. Arayüz Türkçe.

## Demo olarak açma (PostgreSQL kurmadan)

Müşteriye göstermek için kendi bilgisayarınızda, örnek verilerle açar. Yalnız **Node.js (LTS)** gerekir: https://nodejs.org

**Windows:**
1. GitHub'da depo sayfasında dalı seçip **Code → Download ZIP** ile indirin.
2. ZIP'i `C:\sonka` gibi Türkçe karakter ve boşluk içermeyen bir klasöre açın.
3. `sonka-uygulama` klasöründeki **`demo-baslat.bat`** dosyasına çift tıklayın.
4. İlk açılışta paketler iner, veritabanı kurulur ve uygulama derlenir (internet hızına göre 5-10 dakika). Sonraki açılışlar birkaç saniye sürer.
5. Hazır olunca tarayıcı `http://localhost:3000` adresinde açılır; giriş bilgisi siyah pencerede yazar. Kapatmak için o pencerede **Ctrl + C**.

**Komutla (Windows, macOS, Linux):** `npm install`, sonra `npm run demo`.

- Veritabanı uygulamanın içinde çalışır (`embedded-postgres` paketi, yalnız demo için; sunucu paketine girmez). Veriler, ayarlar ve rastgele üretilen şifreler `.demo/` klasöründe durur; bu klasör depoya eklenmez.
- Örnek veriler uydurmadır: 12 müşteri, 13 iş emri (havuzda, atanmış, yapılmış, tamamlanmış, ertelenmiş, iptal), ürünler ve stok, tahsilatlar, teklifler, bakım hatırlatmaları.
- Hesaplar: yönetici `demo@sonka.local` (şifresi pencerede yazar), teknisyen ve satış hesapları `teknisyen@ornek.local`, `teknisyen2@ornek.local`, `satis@ornek.local` (şifre `demo12345`).
- Demo SMS, santral ya da konum araması için dışarıya istek göndermez; entegrasyonlarda anahtar yoktur. Yalnız dolar kuru internetten (TCMB) alınır: açılışta hiç kur yoksa ilk dakikada, sonra her gün 10:00 ve 16:00'da. Alınamazsa Ürünler → Dolar kuru sayfasındaki düğme nedenini yazar.
- Baştan başlamak için: `demo-baslat.bat --sifirla` veya `npm run demo -- --sifirla`. Kod güncellendiyse demo kendisi yeniden derler.
- Aynı bilgisayardaki tarayıcıdan açın: oturum çerezi güvenli modda olduğu için başka bir cihazdan ağ adresiyle girişte oturum açılmayabilir.
- Sorun olursa ayrıntılar `.demo/demo.log` dosyasındadır.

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

## Kendi bilgisayarında çalıştırma (Windows)

1. **Node.js 20 veya üstü (LTS)** kur: nodejs.org → "LTS" → kurulumda varsayılanları bırak.
2. **PostgreSQL 16** kur: postgresql.org/download/windows → kurulumda `postgres` kullanıcısına bir şifre ver ve not al, port 5432 kalsın.
   Kurulumla gelen **pgAdmin**'i aç → Servers → PostgreSQL → Databases → sağ tık **Create → Database** → adı `sonka`.
   (Docker Desktop kullanıyorsan bunun yerine yukarıdaki `docker run` satırı yeterli.)
3. Depoyu indir: GitHub'da **Code → Download ZIP** ile indirip aç (ya da `git clone`). Komut İstemi'ni (cmd) aç ve klasöre gir:
   ```bat
   cd C:\Users\<kullanıcı>\Downloads\wolvox-designer-main\sonka-uygulama
   copy .env.example .env
   notepad .env
   ```
4. Not Defteri'nde `.env` içinde iki satırı düzenle ve kaydet:
   - `DATABASE_URL="postgresql://postgres:<pgAdmin şifren>@localhost:5432/sonka?schema=public"`
   - `AUTH_SECRET=` en az 32 karakterlik rastgele bir metin (klavyeden karışık yazman yeter).
   - İstersen `SEED_ADMIN_EMAIL` ve `SEED_ADMIN_PASSWORD`'ü kendi giriş bilgilerinle değiştir.
5. Sırayla çalıştır (ilk `npm install` birkaç dakika sürer):
   ```bat
   npm install
   npm run db:push
   set SEED_DEMO=1&& npm run db:seed
   npm run build
   npm start
   ```
   `set SEED_DEMO=1&&` örnek teknisyen, satışçı ve müşteri ekler; boş başlamak için yalnız `npm run db:seed` yaz.
6. Tarayıcıda **http://localhost:3000** aç, `.env`'deki yönetici e-postası ve şifresiyle gir.

- **Aynı ağdaki telefondan (teknisyen uygulaması):** `npm start -- -H 0.0.0.0` ile başlat, telefondan `http://<bilgisayarın IP'si>:3000` aç
  (IP'yi `ipconfig` gösterir; Windows güvenlik duvarı izin sorarsa "Özel ağ"a izin ver).
- **Kapatmak:** komut penceresinde Ctrl + C. Sonraki açılışta yalnız `npm start` yeterli; kodu güncellediysen önce `npm install`, `npm run db:push`, `npm run build`.
- **Santralin olay adresi ve SMS'lerdeki portal bağlantısı** internetten erişilen bir adres ister (`APP_URL`); yalnız evde/ofiste
  çalışan bir bilgisayarda bu iki özellik çalışmaz, diğer her şey çalışır.
- Sık hatalar: `P1001` → PostgreSQL çalışmıyor ya da `DATABASE_URL` şifresi yanlış; `EADDRINUSE` → 3000 portu dolu, `npm start -- -p 3001` dene.

## Zamanlanmış görevler

Santral arama kayıtları 5 dakikada bir çekilir, dolar kuru her gün 10:00 ve 16:00'da TCMB'den alınır, otomatik SMS'ler
(iş emri olayları, periyodik bakım, kaçan çağrı, memnuniyet) kendi saatlerinde gider.

- Sunucu süreci açıkken uygulama bunları kendisi dakikada bir kontrol eder.
- cPanel'de uygulama boşta uyuyabilir; bu yüzden `.env`'e `APP_URL` ve rastgele bir `ZAMANLAYICI_ANAHTARI` (en az 16 karakter) yazıp
  cPanel → Cron Jobs'a şu satırı ekleyin:
  `*/5 * * * * cd $HOME/sonka-uygulama && bash scripts/zamanlayici.sh >> $HOME/sonka-zamanlayici.log 2>&1`
- İkisi aynı anda çalışsa da her görev kendi son çalışma kaydına bakar; SMS iki kez gitmez.

## Yedekleme ve geri yükleme

- **Uygulamadan:** Ayarlar → Yedekleme → bir şifre yazıp "Yedek al". Tüm veritabanı şifreli bir `.sonkayedek` dosyası olarak iner. Şifreyi kaybederseniz dosya açılamaz.
- **Sunucuda her gece:** cPanel → Cron Jobs'a şu satırı ekleyin (yol kendi klasörünüz):
  `15 3 * * * cd $HOME/sonka-uygulama && bash scripts/yedek.sh >> $HOME/sonka-yedek/yedek.log 2>&1`
  Veritabanı ve yüklenen dosyalar `BACKUP_DIR`'a (boşsa `~/sonka-yedek`) yazılır, 14 günden eskiler silinir; `.env`'de `BACKUP_PASSWORD` doluysa şifrelenir. Ara sıra bir yedeği bilgisayarınıza indirin; sunucu giderse yedekler de gider.
- **Uygulamadan geri yükleme:** Ayarlar → Yedekleme → Yedekten geri yükle (yetki `backup.restore`). Dosya incelenir, veri silme şifresi ve "GERİ YÜKLE" onayı istenir, önce şimdiki hâlin yedeği `BACKUP_DIR`'a alınır, sonra tek işlemde yüklenir. Sunucuda `pg_restore` gerekir (yolu farklıysa `.env`'de `PG_RESTORE_PATH`). Uygulamanın eski bir sürümünden alınmış yedekler uygulamadan yüklenmez; aşağıdaki sunucu adımları kullanılır.
- **Veri silme şifresi** unutulursa: `node --env-file=.env scripts/veri-silme-sifresi-sifirla.mjs`, sonra uygulamadan yenisi belirlenir.
- **Sunucuda geri yükleme** (uygulama kapalıyken, boş ya da silinebilecek bir veritabanına):
  ```sh
  node scripts/yedek-ac.mjs sonka-XXXX.sonkayedek                     # şifreyi sorar, .dump çıkarır
  # gece yedeği şifreliyse: openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in X.dump.enc -out X.dump
  pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL_SCHEMASIZ" X.dump
  tar -xzf sonka-dosyalar-XXXX.tar.gz -C <UPLOAD_DIR'in bir üst klasörü>
  ```
  `pg_restore` adresinde `?schema=public` kısmı olmamalı.

## cPanel'e yükleme (kısa)

Hosting paketinde **Setup Node.js App** ve **PostgreSQL** veritabanı olmalı (MySQL yetmez). Node.js 20 ya da 22 seçin.

1. Kendi bilgisayarınızda: `npm install`, sonra `npm run paket` → `paket/sonka-paket.zip` çıkar (derleme bilgisayarda yapılır, sunucuda bellek gerekmez).
2. cPanel → PostgreSQL Databases: veritabanı ve kullanıcı açın, kullanıcıyı tüm yetkilerle veritabanına ekleyin.
3. cPanel → Setup Node.js App → Create: Application mode `Production`, Application root `sonka` (public_html dışında), Application URL alan adınız, Startup file `app.js`. "Run NPM Install"a gerek yok; her şey pakette.
4. File Manager → `sonka` klasörüne zip'i yükleyip Extract. `.env.example`'ı `.env` adıyla kopyalayıp doldurun:
   `DATABASE_URL="postgresql://kullanici:sifre@localhost:5432/veritabani?schema=public"` (şifrede @ : / # gibi işaret varsa % kodlu yazın), `AUTH_SECRET`, `DATA_KEY` (ikisi de 32+ karakter rastgele), `APP_URL="https://alanadiniz"`, ilk giriş için `SEED_ADMIN_EMAIL` ve en az 10 karakterlik `SEED_ADMIN_PASSWORD`.
5. Setup Node.js App → **Run JS script** → `kurulum` (ya da Terminal'de sayfanın üstündeki `source …` komutundan sonra `npm run kurulum`). Tabloları kurar, ilk yöneticiyi açar. Sonra **Restart**.
6. SSL: cPanel → SSL/TLS Status → AutoSSL. Gece yedeği: yukarıdaki cron satırı (`cd $HOME/sonka && bash scripts/yedek.sh …`).
7. **Güncelleme:** yeni paketteki `uygulama` klasörünü ve `app.js`'i eskisinin yerine koyun (`.env` ve `dosyalar` klasörü kalsın), `kurulum`u tekrar çalıştırın, Restart. Yüklenen fotoğraf ve belgeler `sonka/dosyalar` altında durur.

Geliştirirken şema (`prisma/schema.prisma`) değişirse `npm run db:adim -- kisa-ad` sunucu için SQL adımını yazar; `npm run paket` adım eksikse durur.

## Durum

Ayrıntılı tablo: [`DURUM.md`](./DURUM.md) — hangi ekran çalışıyor, hangisi taslak (stub), hangi davranış çıkarım.

## Kurallar

- Repo herkese açık: müşteri verisi, telefon, e-posta, şifre, API anahtarı veya canlı site adresi commit'lenmez.
  Entegrasyon anahtarları yalnız veritabanına (Ayarlar → Entegrasyonlar) girilir.
- Sonka davranışı birebir korunur; müşterinin istediği ek özellikler ayrı modül/bayrak olarak eklenir.
- Para ve stok her zaman hareket kaydıyla değişir (`CashMovement`, `StockMovement`); bakiye hareketlerin toplamıdır.
