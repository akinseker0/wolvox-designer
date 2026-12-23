# Sonka uygulaması (çalışan kopya) — `sonka-uygulama`

Sonka teknik servis yazılımının çalışan kopyası. Kaynak belge: aynı depodaki `sonka-teknik-servis` eklentisi
(ekran notları, 72 yetkilik rol tablosu, ekran haritası, arayüz kodu bulguları ve çıkarım veri modeli).

Yığın: Next.js 15 (App Router, Server Actions) · TypeScript · Prisma 6 · **MySQL 8 / MariaDB 10.6+ (bu dal)**. Arayüz Türkçe.

> **Bu dal (`claude/mysql`) MySQL sürümüdür**: PostgreSQL olmayan paylaşımlı hosting (gcPanel / cPanel, phpMyAdmin) için.
> Ana dal PostgreSQL'dir. Bu dalda farklı olanlar:
> - Türkçe harf düzeni `utf8mb4_turkish_ci`: aramada büyük / küçük harf ve İ/ı, I/i Türkçe kuralla eşleşir, listeler Türkçe abece sırasıyla dizilir.
> - **Doğrudan bağlantı:** ayrı `sonka_ozel` kullanıcısı ve `ozel` şeması yok (paylaşımlı hostingte uygulama kullanıcı açamaz).
>   Veritabanı ve yedek sayfasındaki **phpMyAdmin** düğmesi hosting panelindeki phpMyAdmin'i açar (adres bir kez sayfadan ya da
>   `.env`'deki `PHPMYADMIN_URL` ile girilir). Kendi tablo / view'larınızın adını `ozel_` ile başlatın.
> - **Sorgu ekranı** ayrı kullanıcı istemez: uygulamanın bağlantısıyla, ayrı bir **yalnız okuma oturumunda** çalışır. Gizli
>   tablolar ve gizli sütunlar (şifre özeti, anahtar, kod, entegrasyon ayarı) sorguda adıyla yazılamaz, `SELECT *` ile gelirse
>   maskelenir; dosya okuma / yazma, kilit ve sistem şemaları kapalı. 10 saniye, en çok 500 satır.
> - **SQL olarak indir** MySQL dökümü verir (phpMyAdmin → İçe aktar ile yüklenir). Yedek (`.sonkayedek`) ve geri yükleme aynı çalışır.
> - PostgreSQL sürümünden (demo, eski kurulum) alınmış `.sonkayedek` de bu sürüme **içe aktarılır**; MySQL ↔ MariaDB arasında da taşınır.
> - Bir güncelleme adımı yarıda hata verirse MySQL o adımın yapılan kısmını geri alamaz: güncellemeden önce yedek alın.
> - Demo gömülü **MariaDB** ile açılır, `sunucu/kur.sh` **MySQL 8** kurar (aşağıda).

## Demo olarak açma (veritabanı kurmadan)

Müşteriye göstermek için kendi bilgisayarınızda, örnek verilerle açar. Yalnız **Node.js (LTS)** gerekir: https://nodejs.org

**Windows:**
1. GitHub'da depo sayfasında dalı seçip **Code → Download ZIP** ile indirin.
2. ZIP'i `C:\sonka` gibi Türkçe karakter ve boşluk içermeyen bir klasöre açın.
3. `sonka-uygulama` klasöründeki **`demo-baslat.bat`** dosyasına çift tıklayın.
4. İlk açılışta paketler ve veritabanı programı (MariaDB, yaklaşık 100 MB, bir kez) iner, veritabanı kurulur ve uygulama derlenir
   (internet hızına göre 5-15 dakika). Sonraki açılışlar birkaç saniye sürer.
5. Hazır olunca tarayıcı `http://localhost:3000` adresinde açılır; giriş bilgisi siyah pencerede yazar. Kapatmak için o pencerede **Ctrl + C**.

**Komutla (Windows, macOS, Linux):** `npm install`, sonra `npm run demo`.

- Veritabanı demoyla birlikte çalışır: MariaDB'nin resmî taşınabilir paketi ilk açılışta `.demo/mariadb`'ye bir kez indirilir
  (sağlama toplamı denetlenir), yalnız bu bilgisayardan bağlanılır, şifre sorulmaz. Veriler (`.demo/mariadb-veri`), ayarlar ve rastgele
  üretilen şifreler `.demo/` klasöründe durur; bu klasör depoya eklenmez. Hazır bir MariaDB / MySQL klasörü kullanmak için
  `SONKA_DEMO_MARIADB=<klasör>`; macOS'ta `brew install mariadb`.
- **Eski (PostgreSQL) demodan geçiş:** eski demonun verisi (`.demo/veritabani`) silinmez. Güncellemeden önce eski demoda Ayarlar →
  Veritabanı ve yedek → **Dışa aktar** ile bir yedek alın; yeni demo açılınca aynı sayfadan **İçe aktar** ile yükleyin. Aynı `.demo`
  klasörü kullanıldığı için yedek şifre sormadan açılır; kayıtlar, fotoğraflar ve kullanıcılar olduğu gibi gelir.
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

Yedeği uygulamanın kendisi alır ve yükler; sunucuda `pg_dump` / `pg_restore` gerekmez (demo, cPanel ve Supabase / Neon gibi
hazır PostgreSQL hizmetlerinde aynı çalışır). Yedek tek bir şifreli `.sonkayedek` dosyasıdır: bütün tablolar, istenirse
fotoğraf ve belgeler, içerik listesi ve her parçanın özeti. Şifre yanlışsa ya da dosya bozuksa açılmaz.

- **Gece yedeği:** Ayarlar → Yedekleme → Gece yedeği: aç, saati, kaç gün saklanacağını ve yedek şifresini seç. Zamanlayıcı
  (aşağıdaki cron satırı ya da uygulamanın kendi sayacı) seçilen saatten sonra günde bir yedeği `BACKUP_DIR`'a alır, süresi
  dolan yedekleri siler (en yeni 3 gece yedeği her durumda kalır). Alınamazsa süper yöneticilere bildirim gider, sayfada uyarı çıkar.
  İsteyen ayrıca `scripts/yedek.sh` ile hemen yedek aldırabilir (aynı ayarlarla).
- **Sunucu dışı kopya:** aynı sayfada süper yönetici bir hedef girer: S3 uyumlu depolama (Amazon S3, Cloudflare R2,
  Backblaze B2, Wasabi) ya da WebDAV (Nextcloud, Yandex Disk, ağ diski). Her gece yedeği oraya da kopyalanır, hedefte de aynı
  saklama süresi uygulanır (yalnız `sonka-gece-*` dosyaları silinir). "Bağlantıyı dene" küçük bir dosya yazıp siler.
- **Bilgisayara:** "Yedeği indir" şu anki hâli indirir; "Sunucudaki yedekler" listesinden de indirilebilir.
- **Geri yükleme** (yetki `backup.restore`): sunucudaki yedeklerden seç ya da dosya yükle, şifreyi yaz, "Dosyayı incele":
  tarih, alan kişi, şimdiki ve yedekteki kayıt sayıları, sürüm uyumu görünür, hiçbir şey değişmez. "Bu yedeği geri yükle" →
  veri silme şifresi + "GERİ YÜKLE": önce şimdiki hâlin yedeği alınır (alınamazsa durur), veri tek işlemde yüklenir (hata olursa
  hiçbir şey değişmez; yabancı anahtarlar yükleme sonunda yeniden denetlenir), sonra fotoğraf ve belgeler kopyalanır. Yedekleme
  ayarları ve veritabanı paneli bağlantısı şimdiki hâliyle kalır. Daha eski sürümden alınmış yedek yüklenir (sonradan eklenen
  alanlar varsayılan değerle dolar); daha yeni sürümün yedeği reddedilir.
- **Uygulama hiç açılmıyorsa:** yeni bir kurulum yapın (boş veritabanı + `kurulum`), ilk yöneticiyle girin, Ayarlar → Yedekleme'den
  yedeği yükleyin. Dosyanın içine bakmak için: `node scripts/yedek-ac.mjs sonka-XXXX.sonkayedek` (tabloları JSON, dosyaları
  klasör olarak çıkarır). Eski biçimli (`SONKAYEDEK1`, pg_dump içeren) yedekler aynı betikle `.dump`'a açılır ve `pg_restore` ile yüklenir.
- **Veri silme şifresi** unutulursa: `node --env-file=.env scripts/veri-silme-sifresi-sifirla.mjs`, sonra uygulamadan yenisi belirlenir.
- Testler: `npx tsx --conditions=react-server scripts/yedek-test.ts` (S3 imza örnekleri, sahte S3 / WebDAV).

## Veri görüntüleyici (yalnız süper yönetici)

Ayarlar → Veri görüntüleyici: tablolar ve kayıtlar yalnız okuma; arama, sıralama, sayfalama. Şifre özetleri, doğrulama kodları,
anahtarlar, entegratör ve santral yapılandırmaları gösterilmez. Her açılış ve her sorgu İşlem geçmişine "Görüntüledi" olarak yazılır.
Aynı sayfada canlıda kullanılan veritabanı hizmetinin (Supabase, Neon) web paneli adresi girilirse Ayarlar'da bir bağlantı çıkar.

**[MySQL dalı]** Sorgu ekranı ayrı kullanıcı istemez, kurulum gerekmez: uygulamanın bağlantısıyla ayrı bir yalnız okuma oturumunda çalışır (yukarıdaki MySQL notu). Aşağıdaki `READONLY_DATABASE_URL` adımları yalnız PostgreSQL (ana dal) içindir.

**Sorgu ekranı** ayrı, yalnız okuma yetkili bir veritabanı kullanıcısıyla çalışır; bu kullanıcının gizli sütunlarda okuma izni
hiç yoktur, her sorgu salt okunur işlemde, 10 saniye ve 500 satır sınırıyla ve kendi bağlantısıyla çalışır. Kurulum:

1. `.env`'e ekleyin (kullanıcı adı ve 12+ karakterlik şifre sizin seçiminiz, uygulamanın kendi kullanıcısından farklı olmalı):
   `READONLY_DATABASE_URL="postgresql://sonka_okuma:GUCLU_SIFRE@localhost:5432/veritabani?schema=public"`
2. Uygulamanın veritabanı kullanıcısının rol açma izni varsa (Supabase'de `postgres`, demo) kullanıcıyı uygulama kendisi açar.
   Yoksa (cPanel) bir kez veritabanı yöneticisiyle çalıştırın: `CREATE ROLE sonka_okuma LOGIN PASSWORD 'GUCLU_SIFRE' NOINHERIT;`
3. Sorgu ekranı ilk açılışta izinleri kurar (yalnız gizli olmayan sütunlara SELECT) ve şema değişince yeniler. Kullanıcı süper
   kullanıcıysa, rol açabiliyorsa ya da başka rollere üyeyse ekran açılmaz.

## Doğrudan bağlantı (pgAdmin, DBeaver)

**[MySQL dalı]** Bu bölüm PostgreSQL (ana dal) içindir. MySQL sürümünde kutu sunucu, port ve veritabanı adını gösterir.
Paylaşımlı hostingte kullanıcı ve şifre panelde açtığınız MySQL kullanıcısıdır, bağlantı phpMyAdmin'le yapılır. Kendi sunucuda
(`sunucu/kur.sh`) `sonka_ozel` kullanıcısı ve `ozel` veritabanı betikle açılır (yukarıdaki kurulum bölümü, 4. adım).

Ayarlar → Veritabanı ve yedek → "Doğrudan bağlantı" kutusu sunucu, port, veritabanı, kullanıcı ve şifreyi gösterir (yalnız süper yönetici).
Bu kullanıcı (`sonka_ozel`, `.env`'de `VERITABANI_OZEL_KULLANICI` ile değişir) uygulamanın kendi kullanıcısı değildir:

- Sonka tablolarını okur ve yazar (SELECT, INSERT, UPDATE, DELETE). Tabloların sahibi olmadığı için yapılarını değiştiremez.
- `User`, `Setting` ve `AuditLog` yalnız okunur; `User` tablosunda şifre özeti ve doğrulama anahtarı sütunları okunmaz.
- Sonka tablolarına trigger kuramaz: trigger işlevi satırı yazanın yetkisiyle çalışır, Sonka yazınca bu uygulamanın tam yetkili kullanıcısıdır. Kendi tablolarında (`ozel` şeması) trigger kurabilir.
- Kendi view, işlev ve tablolarını `ozel` şemasında açar. Sonka'nın `kurulum` adımları bu şemaya dokunmaz.
- Daha önce Sonka tablosuna kurulmuş bir trigger'ı `SELECT ozel.trigger_sil('Tablo', 'ad');` ile siler.
- Uygulama her açılışta kullanıcıyı (yoksa) açar, şifresini üretip DATA_KEY ile şifreli saklar ve izinleri yeniler. Uygulamanın
  veritabanı kullanıcısının rol açma izni yoksa (cPanel) bir kez veritabanı yöneticisiyle açın, sonra kutudaki "Yeniden kur"a basın:
  `CREATE ROLE sonka_ozel LOGIN PASSWORD 'GUCLU_SIFRE' NOINHERIT;` (bu durumda şifreyi uygulama bilmez; uygulamaya rol açma izni verilirse
  kendisi yeniler.)

**Dış bağlantı güvenliği (canlı kurulumda bir kez):** veritabanı internete açık bırakılmaz. İki yoldan biri:

1. **IP izni:** veritabanı hizmetinde (Supabase / Neon: "Network restrictions", kendi sunucunuzda `pg_hba.conf` + güvenlik duvarı)
   yalnız ofisinizin sabit IP adresine izin verin; `.env`'e `VERITABANI_DIS_ADRES` (dışarıdan görünen adres) ve gerekirse
   `VERITABANI_DIS_PORT` yazın, kutuda bu adres görünür.
2. **SSH tüneli:** veritabanı yalnız sunucunun içinden dinler; pgAdmin / DBeaver'da "SSH tunnel" sekmesine sunucunun SSH bilgileri
   girilir, veritabanı adresi `localhost` kalır.

## Kendi sunucunuza kurulum (Türkiye'de sanal sunucu)

Önerilen sunucu: 2 işlemci, 4 GB RAM, en az 40 GB SSD, **Ubuntu 24.04** (ya da 22.04), Türkiye lokasyonlu, root erişimi.

1. Alan adının DNS ayarında bir **A kaydı** açın: `sonka.firmaniz.com` → sunucunun IP adresi.
2. Sunucuya bağlanın (`ssh root@SUNUCU_IP`) ve çalıştırın:
   ```sh
   curl -fsSL https://raw.githubusercontent.com/akinseker0/wolvox-designer/main/sonka-uygulama/sunucu/kur.sh -o kur.sh
   bash kur.sh --alan-adi sonka.firmaniz.com --eposta siz@firmaniz.com
   ```
   Betik (10-15 dakika): sistem paketleri, Node.js 22, MySQL 8 (Türkçe harf düzeni, yalnız sunucunun içinden erişilir), Sonka (`/opt/sonka`),
   web sunucusu, Let's Encrypt SSL, güvenlik duvarı (yalnız SSH, 80, 443), otomatik güvenlik güncellemeleri, PDF tarayıcısı,
   her gece iki yedek (uygulamanın yedeği 03:00 ve veritabanı kopyası 03:30, 14 gün; `/var/lib/sonka`). Demo verisi yok.
3. Giriş bilgileri `/root/sonka-bilgiler.txt` dosyasındadır (ilk yönetici şifresi, doğrudan bağlantı bilgileri, `DATA_KEY`). `DATA_KEY`'i
   sunucu dışında da saklayın: yedekler onsuz açılmaz. Sunucu dışı kopya için Ayarlar → Yedekleme'de bir hedef girin.
4. **HeidiSQL / DBeaver / MySQL Workbench:** MySQL internete kapalıdır. Betik `sonka_ozel` kullanıcısını ve kendi tablolarınız için
   `ozel` veritabanını açar; şifre `/root/sonka-bilgiler.txt`'de. Bağlantı: sunucu `127.0.0.1`, port 3306, SSH tüneli açık (sunucu IP'si,
   kullanıcı `root`). Tünel istemezseniz `bash kur.sh ... --veritabani-ip SIZIN_IP` veritabanını yalnız o IP'ye (SSL zorunlu) açar.
   Bu kullanıcı Sonka tablolarını okur ve yazar, yapılarını değiştiremez ve trigger kuramaz; `User` (şifre özeti hariç), `Setting`,
   `AuditLog` yalnız okunur; `ozel` veritabanında tablo, view, trigger ve işlev açabilir. Gece veritabanı kopyası `ozel`'i de içerir.
   **PostgreSQL'le kurulmuş bir sunucuda** betik tekrar çalıştırılırsa MySQL'e geçer (PostgreSQL verisi silinmez): önce eski Sonka'dan
   Dışa aktar ile yedek alın, sonra yeni Sonka'da İçe aktar ile yükleyin.
5. **Güncelleme:** `bash /opt/sonka/kaynak/sonka-uygulama/sunucu/guncelle.sh` (önce veritabanı kopyası alır; derleme sırasında
   birkaç dakika kapalıdır). Betiği tekrar çalıştırmak da güvenlidir; DNS sonradan hazır olursa SSL'i o zaman alır.

## gcPanel / cPanel'e yükleme (MySQL)

Hosting paketinde **Setup Node.js App** (Node.js 20 ya da 22) ve **MySQL / MariaDB** veritabanı olmalı. 2 GB RAM yeter: derleme
sunucuda değil, bilgisayarda yapılır.

1. Kendi bilgisayarınızda (bu dal): `npm install`, sonra `npm run paket` → `paket/sonka-paket.zip` çıkar.
2. gcPanel → **MySQL Veritabanları**: bir veritabanı ve kullanıcı açın, kullanıcıyı **tüm yetkilerle** veritabanına ekleyin.
   Harf düzeni (collation) `utf8mb4_turkish_ci` olsun; panel sormazsa phpMyAdmin → veritabanı → İşlemler → Harf düzeni'nden seçin
   (tablolar zaten bu düzenle kurulur).
3. **Setup Node.js App** → Create: Application mode `Production`, Application root `sonka` (public_html dışında), Application URL
   alan adınız, Startup file `app.js`. "Run NPM Install"a gerek yok; her şey pakette.
4. Dosya Yöneticisi → `sonka` klasörüne zip'i yükleyip çıkarın. `.env.example`'ı `.env` adıyla kopyalayıp doldurun:
   `DATABASE_URL="mysql://kullanici:sifre@localhost:3306/veritabani"` (şifrede @ : / # gibi işaret varsa % kodlu yazın), `AUTH_SECRET`,
   `DATA_KEY` (ikisi de 32+ karakter rastgele), `APP_URL="https://alanadiniz"`, ilk giriş için `SEED_ADMIN_EMAIL` ve en az 10 karakterlik `SEED_ADMIN_PASSWORD`.
5. Setup Node.js App → **Run JS script** → `kurulum` (ya da Terminal / SSH'de sayfanın üstündeki `source …` komutundan sonra
   `npm run kurulum`). Tabloları kurar, ilk yöneticiyi açar. Sonra **Restart**. Script çalıştırma da SSH de yoksa: phpMyAdmin →
   İçe aktar → `uygulama/sql/0001_baslangic.sql`, sonra uygulama ilk açılışta başlangıç verisini kendisi eklemez; bu durumda
   hosting desteğinden bir kez `node uygulama/kurulum.cjs` çalıştırmasını isteyin.
6. SSL: panel → SSL/TLS → AutoSSL (Let's Encrypt). `.env`'e `APP_URL` ve en az 16 karakterlik rastgele `ZAMANLAYICI_ANAHTARI`
   yazın, panel → **Cron Jobs**'a şu satırı ekleyin (uygulama boştayken uyuduğu için gece yedeği ve zamanlanmış işler bununla çalışır):
   `*/5 * * * * cd $HOME/sonka && bash scripts/zamanlayici.sh >> $HOME/sonka-zamanlayici.log 2>&1`
   Yedekler `$HOME/sonka-yedek` klasörüne (public_html dışında) alınır; başka yer için `BACKUP_DIR`. Fotoğraflar `sonka/dosyalar`'da.
   phpMyAdmin düğmesi için `.env`'e `PHPMYADMIN_URL="https://..."` (panelde phpMyAdmin'i açınca adres çubuğundaki adres).
7. **PDF:** paylaşımlı hostingte Chrome genelde çalışmaz; PDF yerine aynı tasarımla "Yazdır / PDF kaydet" sayfası açılır.
8. **Güncelleme:** önce yedek alın. Yeni paketteki `uygulama` klasörünü ve `app.js`'i eskisinin yerine koyun (`.env` ve `dosyalar`
   klasörü kalsın), `kurulum`u tekrar çalıştırın, Restart.

Geliştirirken şema (`prisma/schema.prisma`) değişirse `npm run db:adim -- kisa-ad` sunucu için SQL adımını yazar; `npm run paket` adım eksikse durur.

## Servis fişi PDF'i (tasarımla)

Servis fişinde XSLT tasarımı kullanılıyorsa "PDF indir" ve WhatsApp bağlantısı PDF'i o tasarımla üretir (puppeteer, isteğe bağlı paket).
`npm install` ilk kurulumda yalnız küçük tarayıcıyı (chrome-headless-shell) indirir; boyut yaklaşık 100 MB indirme, açılınca birkaç
yüz MB (yaklaşık, doğrulanmadı); `%USERPROFILE%\.cache\puppeteer` (Linux'ta `~/.cache/puppeteer`) altına. Tam Chrome indirilmez (`.puppeteerrc.cjs`). İndirme başarısız olursa kurulum durmaz.
Tarayıcı yoksa ya da açılamazsa PDF yerine aynı tasarımla "Yazdır / PDF kaydet" sayfası açılır.

- Tarayıcıyı `scripts/tarayici-kur.mjs` indirir: `npm install` sonunda (postinstall) ve demo her açılışta (yalnız eksikse) çalışır;
  npm'in betik politikası puppeteer'ın kendi kurulum betiğini atlasa da tarayıcı gelir. Elle: `node scripts/tarayici-kur.mjs`.
- **Demo:** `demo-baslat.bat` paketleri yalnız ilk açılışta kurar. Var olan demoda puppeteer paketi için bir kez `npm install`
  çalıştırın; tarayıcıyı demo kendisi indirir. Paket yoksa yazdırma sayfası açılır. puppeteer 26 Node.js 22.12 ve üstünü ister.
- **cPanel:** paket bilgisayarda (Windows) hazırlandığından içindeki tarayıcı Linux sunucuda çalışmaz. Sunucuda Chromium varsa
  `.env`'e `PDF_CHROME_PATH` yazın (SSH varsa `npx puppeteer browsers install chrome-headless-shell` ile de kurulabilir; paylaşımlı
  sunucularda gerekli sistem kütüphaneleri eksik olabilir). Yoksa yazdırma sayfası kullanılır.

## Durum

Ayrıntılı tablo: [`DURUM.md`](./DURUM.md) — hangi ekran çalışıyor, hangisi taslak (stub), hangi davranış çıkarım.

## Kurallar

- Repo herkese açık: müşteri verisi, telefon, e-posta, şifre, API anahtarı veya canlı site adresi commit'lenmez.
  Entegrasyon anahtarları yalnız veritabanına (Ayarlar → Entegrasyonlar) girilir.
- Sonka davranışı birebir korunur; müşterinin istediği ek özellikler ayrı modül/bayrak olarak eklenir.
- Para ve stok her zaman hareket kaydıyla değişir (`CashMovement`, `StockMovement`); bakiye hareketlerin toplamıdır.
