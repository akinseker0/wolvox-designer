# wolvox-designer: depo rehberi

Bu dosya, bu depoda çalışacak her oturumun her şeyi baştan okumadan işe başlayabilmesi için yazıldı.
Ayrıntı her bölümde adı geçen belgelerde; burada yalnız harita, komutlar, kurallar ve verilmiş kararlar var.

## 1. Depo ne içeriyor

Depo iki iş içerir:

1. **Wolvox 9 ERP (AKINSOFT) genişletme bilgisi ve araçları.** Kod değil, çoğunlukla bilgi tabanı, Python
   üreteçleri ve Claude Code eklentileri.
2. **Sonka teknik servis yazılımının çalışan kopyası** (`sonka-uygulama/`). Next.js + Prisma + PostgreSQL ile yazılmış,
   canlıya çıkacak asıl ürün. Canlı Sonka sitesi yalnız gereksinim için bir örnek; asıl ürün bizim kopyamız.

Hedef: Wolvox'taki bazı özellikleri (cari, stok, fatura, servis fişi, teklif mantığı) Sonka kopyasına taşımak.
Bu yüzden iki tarafın da veri modelini bilmek gerekir (bkz. bölüm 5).

```
.claude-plugin/marketplace.json   Claude Code eklenti pazarı tanımı (3 eklenti)
plugin/.claude/                   wolvox-ic-yapi eklentisi: Wolvox iç yapısı, şema, üreteçler, 5 uzman agent
wolvox-uzmani/                    wolvox-uzmani eklentisi: AKINSOFT/Wolvox kullanıcı bilgi tabanı + agent
sonka-teknik-servis/              sonka-teknik-servis eklentisi: Sonka'nın ekran ekran belgesi + sonka-gelistirici agent
sonka-uygulama/                   Sonka'nın çalışan kopyası (Next.js uygulaması)
WolvoxGridEditor/                 Eski masaüstü grid düzenleyici (gui.py) ve eski üreteç kopyaları; günlük işte kullanılmıyor
README.md                         Eklenti kurulumu (not: README "private" diyor, depo artık PUBLIC)
```

## 2. Değişmez kurallar

- **Depo herkese açık (public).** Müşteri verisi, telefon, e-posta, şifre, lisans no, API anahtarı, canlı site adresi,
  `.fdb` / veritabanı dökümü asla commit'lenmez. Şema (DDL, Prisma) eklenebilir, veri eklenemez.
- `.env` asla commit'lenmez (git-ignore'da). Gerçek değerler yalnız `.env`'e; `.env.example` yalnız anahtar adları ve açıklama taşır.
- Koda sır, anahtar, token yazılmaz. Entegrasyon şifreleri veritabanında `DATA_KEY` ile şifreli tutulur (`lib/secret.ts`).
- Belgeler Türkçe yazılır. AKINSOFT ve Sonka kılavuzları birebir kopyalanmaz; kendi cümlelerinle özetle.
- Doğrulanmamış bilgi "doğrulanmadı" diye işaretlenir. Tablo adı, alan adı, API fonksiyonu uydurulmaz.
- `main` dalına birleştirme yalnız kullanıcının açık onayıyla yapılır. İş `claude/...` dalında, PR ile ilerler.
- Yeni npm paketi eklemeden önce kullanıcıya sorulur.
- Kullanıcı Türkçe yazar; ona Türkçe yaz.

## 3. Sonka uygulaması (`sonka-uygulama/`)

### Yığın
Next.js 15.5 (App Router, Server Actions) · React 19 · TypeScript · Prisma 6 · PostgreSQL 16.
Oturum: `jose` ile imzalı `sonka_session` çerezi. PDF: `pdfkit`. Excel: `read-excel-file` / `write-excel-file`.
Bildirim: `web-push`. 2FA: `otpauth`. Arayüz tamamen Türkçe. Saat dilimi Europe/Istanbul.

### Çalıştırma
```bash
cd sonka-uygulama
cp .env.example .env        # DATABASE_URL, AUTH_SECRET, SEED_ADMIN_* doldur
npm install                 # postinstall: prisma generate
npm run db:push             # şemayı veritabanına uygular
npm run db:seed             # roller, yetkiler, merkez şube/kasa/depo, birimler, süperadmin (SEED_DEMO=1 örnek veri ekler)
npm run dev                 # http://localhost:3000
npm run typecheck           # tsc --noEmit; her değişiklikten sonra çalıştır
npm run build && npm start  # üretim
```
Windows kurulumu, cPanel, zamanlayıcı ve yedekleme adımları `sonka-uygulama/README.md`'de.

### Demo modu (PostgreSQL kurmadan)
`npm run demo` veya Windows'ta `demo-baslat.bat` (çift tıklama). `scripts/demo.mjs`:
gömülü PostgreSQL'i (`embedded-postgres`, yalnız devDependency; standalone sunucu paketine girmez) `.demo/veritabani`'nda kurar,
rastgele ayarları `.demo/ayarlar.json`'a yazar (`.env`'e dokunmaz), `prisma db push` yapar, ilk açılışta `prisma/seed.ts` (SEED_DEMO=1)
ve `prisma/demo-veri.ts`'i (uydurma müşteri, iş emri, stok, tahsilat, teklif) yükler, kod değiştiyse `next build` alır ve
`next start -H 127.0.0.1` ile açar. Zamanlayıcı ve konum araması demo'da kapalı. `--sifirla` baştan kurar, `--derle` yeniden derler.
Demo verisine yeni modül eklenirse `prisma/demo-veri.ts`'e de örnek kayıt ekle; para ve stok yine hareket kaydıyla yazılır.
`next build` `.next`'i ezer: aynı klasörde `next dev` açıksa demoyu başka bir kopyada dene.

### Veritabanı değişikliği (sırası önemli)
1. `prisma/schema.prisma`'yı düzenle.
2. `npm run -s db:adim -- <kisa-ad>` → `prisma/sql/NNNN_<kisa-ad>.sql` adım dosyası yazılır ve şema `prisma/sql/son-sema.prisma`'ya kopyalanır.
   Canlı sunucuda bu SQL adımları sırayla uygulanır; adım dosyalarını elle değiştirme.
3. Yerelde: `npx prisma db push --skip-generate && npx prisma generate`.
4. Çalışan `next dev` varsa yeniden başlat; eski Prisma istemcisi yeni sütunları görmez.

### Klasörler
```
app/(app)/<bölüm>/        Giriş gerektiren ekranlar (musteriler, is-emirleri, saha, stok, urunler, fatura, finans,
                          santral, teklifler, satis, kiralama, projeler, periyodik-bakim, canli-takip, gorevler, ayarlar)
app/actions/*.ts          Server action'lar (her alan için bir dosya: customers, stock, finance, pay, pbx, settings...)
app/api/                  Dış çağrılar: ödeme dönüşleri (odeme, odeal), santral olayları, zamanlayici, saha senkronu, yedek
app/hesabim/              Müşteri portalı (SMS kodlu giriş)       app/partner-ekstre/  Partner ekstresi
app/*-pdf, servis-formu   Yazdırma / PDF sayfaları
components/               ui.tsx (Card, Table, F, Stat, Badge, PageHead), client.tsx (Submit, TrackedLink...), sidenav.tsx
lib/                      İş mantığı: auth, perms (yetki listesi), menu, audit, settings, fx (kur), invoice, sale, wo,
                          finance, ledger, pay/ (ödeme sağlayıcıları), sms/ (SMS sağlayıcıları), pbx (santral), jobs (zamanlayıcı)
prisma/                   schema.prisma (77 model), seed.ts, demo-veri.ts (demo örnek verisi), sql/ (canlı için adım adım SQL)
scripts/                  demo.mjs (demo modu), act.mjs (form testi), tok.mjs (oturum token), smoke.mjs (duman testi), db-adim.mjs, yedek.sh, zamanlayici.sh
cpanel/                   cPanel Node.js kurulum dosyaları
DURUM.md                  Bölüm bölüm ne yapıldı, ne kaldı (her iş grubundan sonra güncellenir)
```

### Kod kalıpları
- Sunucu işlemleri: `requirePerm("a", "b")` (biri yeterli), `can(u, ...)`, sonuçta `done(mesaj, yol?)` veya `fail(mesaj)`;
  beklenen hata `UserError`. Her değişiklik `audit(user, action, entity, { entityId, label, customerId })` ile işlem geçmişine yazılır.
- **Para ve stok her zaman hareket kaydıyla değişir** (`CashMovement`, `StockMovement`); bakiye hareketlerin toplamıdır.
  Bakiye alanını doğrudan güncelleme.
- Ayarlar: `getSetting` / `setSetting` (`lib/settings.ts`). Yetkiler: `lib/perms.ts` (rol başına 72+ yetki).
- Excel dışa aktarma `lib/csv.ts` `sheetResponse` ile gerçek xlsx; tutarlar sayı olarak yazılır.
- Liste tabloları `<Table sort>` ile sıralanabilir.
- Dış istekler `lib/net.ts` üzerinden; yerel ağ adreslerine istek varsayılan kapalı.

### Test yöntemi (tarayıcısız)
```bash
node --env-file=.env scripts/tok.mjs admin@ornek.local          # oturum token'ı
curl -b "sonka_session=$T" localhost:3000/<sayfa>                # sayfa durumu; React metni <!-- --> ile böler, grep'ten önce sil
node scripts/act.mjs http://localhost:3000 <sayfa> "<formdaki metin>" alan=değer [--as=email]   # formu gönderir
```
Test için açılan kayıtlar iş bitince silinir.

### Bekleyen dış bağımlılıklar
- **e-Fatura:** Turkcell stub'ı kaldırıldı; yerine BirFatura (REST/JSON) ve EDM (SOAP) geldi (`lib/einvoice/`, ayar anahtarı
  `EFATURA`). Mimari kullanıcının kendi ERP'sinden (masaüstü `kadir` klasörü) alındı, kod kopyalanmadı. Gerçek kullanıcı
  bilgileri kullanıcıda; canlı servise istek yalnız kullanıcı ayarları girip "Bağlantıyı test et" ya da "Faturayı kes" dediğinde
  gider. Testler yalnız sahte yanıtla (`npx tsx scripts/efatura-test.ts`). Alanlar kadir ERP'siyle karşılaştırıldı; kalan
  doğrulanmamış noktalar `sonka-uygulama/DURUM.md` Fatura bölümünde.
- **e-İrsaliye:** aynı bağlantı ayarında (`EFATURA`, "e-İrsaliye" alanları). `lib/einvoice/despatch.ts` (UBL DespatchAdvice),
  `despatchManager.ts`; EDM'de ayrı servis (`EIrsaliyeEDM.svc`, Wolvox'taki EIrsaliyeServis_EDM). Yetki `waybills.edespatch`.
  Testler yalnız sahte yanıtla (`npx tsx scripts/eirsaliye-test.ts`); doğrulanmamış noktalar DURUM.md "e-İrsaliye" bölümünde.
  Görünüm (XSLT) tasarımları faturadan ayrı: Ayarlar > Fatura tasarımı > e-İrsaliye, anahtarlar `despatch.*` (`lib/einvoice/xsltKeys.ts`),
  hazır şablon `lib/einvoice/despatchXslt.ts`; `checkXslt(text, "irsaliye")` aynı güvenlik denetimi, farklı uyarılar.
  Aynı ekranda e-Arşiv (`earsiv.*`, seçilmezse faturanınki) ve servis fişi (`service.*`; iş emrinden `lib/serviceDoc.ts` XML'i,
  sunucuda `lib/xsltServer.ts` ile, iş parçacığında ve süre sınırıyla çizilir; çıktı CSP sandbox'lı yollarda açılır) tasarımları var.
  Tasarımlı servis PDF'i `lib/pdfBrowser.ts` (puppeteer, isteğe bağlı; tarayıcı yoksa yazdırma sayfası). Kodda `sonka:firma-logo`
  yer tutucusu güncel firma logosuyla doldurulur (`fillLogo`); dış adresten içerik yükleme `checkXslt`'te hata.
- Gerçek SMS, santral, ödeme ve e-posta anahtarları kullanıcıda; kodda örnek veya sahte anahtar yok.
- "Sisteme sor" yapay zeka yardımcısı kullanıcı isteğiyle kaldırıldı (2026-12-15); geri eklenmez.
- Ağ kısıtı olan ortamlarda TCMB adresi engelli olabilir; başka kaynak aranmaz.

## 4. Wolvox tarafı

### Wolvox nedir, nerede
AKINSOFT Wolvox 9 ERP: Delphi/VCL masaüstü program (`werp.exe`) + **Firebird 2.5** veritabanı (MSSQL sürümü de var).
İş mantığı (fatura toplamı, KDV, cari bakiye, stok düşümü) **exe'nin içinde**, veritabanında değil (yalnız 11 trigger).

Veritabanı dosyaları (Windows, varsayılan kurulum):
```
C:\AKINSOFT\Wolvox9\Database_FB\SIRKET.FDB                     şirketler, kullanıcılar, yetkiler, script paketleri (SCRIPT tablosu)
C:\AKINSOFT\Wolvox9\Database_FB\<ŞİRKET>\<YIL>\WOLVOX.FDB      o yılın verisi: 422 tablo, her yıl ayrı dosya
C:\AKINSOFT\Wolvox9\Database_FB\DOSYA.FDB                      kayıtlara eklenmiş dosyalar
```
Karakter seti WIN1254. Bağlantı: Firebird 2.5 istemcisi 32-bit; Python'da `fdb` + `fbclient.dll` (32-bit Python),
MSSQL'de `pyodbc`. Ayrıntı ve örnek uygulama: `plugin/.claude/skills/wolvox-ic-yapi/references/harici-rapor-uygulamasi.md`.

### Veri modeli kuralları (özet; tamamı `references/veritabani.md`)
- Hiç FOREIGN KEY yok. Birincil anahtar `BLKODU BIGINT`, değeri `<TABLO>_GEN` generator'ından.
- Yabancı anahtar sütunları `BL<kısaltma>KODU`: `BLCRKODU`→CARI, `BLSTKODU`→STOK, `BLFTKODU`→FATURA, `BLSRKODU`→SERVIS...
- Ana/satır deseni: `FATURA`↔`FATURAHR`, `TEKLIF`↔`TEKLIFHR`, `SERVIS`↔`SERVISHR`, `IRSALIYE`↔`IRSALIYEHR`.
- Belge kaydedilince hareket yazılır ve kaynağı `ENTEGRASYON` metninde tutulur: `STOKHR.ENTEGRASYON='FT_<FATURA.BLKODU>'`,
  `CARIHR.ENTEGRASYON='FTO_<FATURA.BLKODU>'`. Fatura silinince bu metne uyan hareketler silinir; bu önekleri taklit etme.
- Belge numaraları `SAYAC_<ÖNEK>_<n>_GEN` generator'larında. Tutarlar `_KPB` (yerel para) / `_DVZ` (döviz) çiftleri.
- Fatura türü `FATURA.FATURA_DURUMU` (1 satış, 2 satış iade...). Servis fişi → fatura modeli: `references/servis-fatura-modeli.md`.

### Wolvox araçları (`plugin/.claude/skills/wolvox-ic-yapi/`)
- `SKILL.md`: giriş noktası; Wolvox işinden önce bunu oku.
- `scripts/wv.py`: 447 form, 935 grid, 422 tablo için sorgu aracı (`python scripts/wv.py tablo CARI`, `ara <kelime>`, `form TK_FaturaF`).
- `data/`: makine-okur şema (`wolvox_sema.json`, `sirket_sema.json`), form/grid dökümleri, gözlenen JOIN'ler (`iliskiler.json`),
  tabloyu yazan birimler (`tablo_yazanlar.json`).
- `data/werp-index/`: exe içindeki gömülü SQL, generator adları, metot sembolleri, Türkçe mesajlar (grep ile ara). SQL yazmadan önce buraya bak.
- `scripts/uretec/`: Wolvox'a içe aktarılabilir `.asspack` script paketi üreteçleri (buton, reçete, fatura, maliyet, native hook).
- `references/`: ekran özelleştirme, Pascal Script API, e-Fatura UBL, native hook, notlar.
- Agent'lar (`plugin/.claude/agents/`): `script-uzmani` (Pascal Script / .asspack), `arp-uzmani` (.arp rapor tasarımı),
  `harici-uzmani` (Wolvox DB'ye salt-okunur bağlanan bağımsız uygulama), `rea-uzmani` (tersine mühendislik), `yazi-editoru`.
- Kullanıcı tarafı bilgi (menüler, kurulum, SDK, e-Dönüşüm): `wolvox-uzmani/.claude/skills/wolvox/references/`.
- Wolvox'ta asla önerilmez: `werp.exe` yamalamak, lisans/koruma atlatmak, ikili form dosyası yazmak. Veri değişikliği önce yedek ve test şirkette.

## 5. Sonka ile Wolvox nerede örtüşüyor

Özellik taşırken önce Wolvox'ta nasıl tutulduğuna (`wv.py tablo <TABLO>`), sonra Sonka'daki karşılığına bak.

| Konu | Wolvox (WOLVOX.FDB) | Sonka (Prisma modeli) | Not |
|---|---|---|---|
| Müşteri / cari | `CARI`, `CARI_ADRES`, `CARI_YETKILI`, `CARI_NOTLAR` | `Customer`, `CustomerAddress`, `CustomerNote` | Sonka'da cari bakiye `CashMovement`/`Payment` toplamından |
| Cari hareket | `CARIHR` (`ENTEGRASYON` ile belgeye bağlı) | `CashMovement`, `Payment`, `LedgerItem` | Sonka'da ayrı cari hesap tablosu yok |
| Stok kartı | `STOK`, `STOK_BARKOD`, `STOK_BIRIMLERI`, `STOK_FIYAT` | `Product`, `Unit`, `Category`, `Brand` | |
| Depo / stok hareketi | `STOK_DEPO`, `STOKHR` | `Warehouse`, `StockLevel`, `StockMovement` | İkisinde de miktar hareketten gelir |
| Kasa | `KASA`, `KASAHR` | `Cashbox`, `CashMovement`, `CashPeriod` | |
| Banka | `BANKA_ADI`, `BANKA_HESAP` | `BankAccount`, `PosDevice` | |
| Çek / senet | `CEK_SENET`, `CEK_SENET_DT`, `CEK_SENET_BORDRO`, `BANKA_CEKSENET` | `Cheque`, `ChequeMovement`, `ChequeBordro`, `ChequeBook` | Cari etkisi `AccountMovement` (refType `Cheque`), para etkisi `CashMovement`; `lib/cheque.ts` |
| Fatura | `FATURA`, `FATURAHR`, `FATURA_KDV`, `EFATURA_*` | `Invoice` (satırlar `lines` JSON, alıcı bilgisi faturada saklı), `GibTaxpayer` | e-Fatura: `lib/einvoice/` (BirFatura, EDM) |
| Servis fişi | `SERVIS`, `SERVISHR`, `SERVIS_ISLEM`, `SERVIS_FIS_PERSONEL`, `CARI_SERVIS` | `WorkOrder`, `WorkOrderItem`, `WorkOrderEvent`, `CustomerDevice`, `Earning` | Sonka'nın çekirdeği iş emri |
| Servis sözleşmesi | `SERVIS_SOZLESME`, `SERVIS_SOZLESME_URUN` | `RentalContract`, `MaintenanceReminder` | Birebir değil |
| Teklif | `TEKLIF`, `TEKLIFHR`, `TEKLIF_ODEME` | `Quote`, `QuoteLine` | |
| Satış | Fatura / irsaliye ile | `Sale`, `SaleLine` | |
| Döviz kuru | Wolvox kur tabloları | `ExchangeRate` (TCMB, alış/satış, bülten tarihi) | |
| Kullanıcı / yetki | `SIRKET.FDB`: `PERSONEL`, `PERSONEL_YETKI` | `User`, `Role`, `RolePermission` | |

Fark: Wolvox'ta kimlik `BLKODU` sayısı ve hesaplar exe'de; Sonka'da kimlik `cuid` metni ve hesaplar `lib/` içinde, sunucu tarafında.
Wolvox'tan veri aktarımı gerekirse doğrudan bağlanan salt-okunur bir okuyucu (harici uygulama deseni) en güvenli yol; Wolvox'a yazma yapılmaz.

## 6. Belgeler: nerede ne var

- Sonka gereksinimleri: `sonka-teknik-servis/.claude/skills/sonka/references/` (00-genel-iskelet ... 23-arayuz-kodu-bulgulari,
  19-yetki-matrisi, 21-dogrulama-durumu, schema.prisma çıkarım modeli). Sonka işinden önce `SKILL.md`'yi oku.
- Sonka kopyasının durumu: `sonka-uygulama/DURUM.md`. Kurulum: `sonka-uygulama/README.md`.
- Wolvox iç yapı: `plugin/.claude/skills/wolvox-ic-yapi/SKILL.md` ve `references/veritabani.md`.
- Wolvox kullanıcı bilgisi: `wolvox-uzmani/.claude/skills/wolvox/SKILL.md`.
- Alt klasörlerin kendi `CLAUDE.md`'leri (`sonka-teknik-servis/`, `wolvox-uzmani/`) o klasöre özgü kuralları taşır.

## 7. Git ve çalışma düzeni

- Dal adı `claude/<konu>`; iş bitince PR açılır, `main`'e birleştirme kullanıcı onayıyla.
- Commit mesajları Türkçe, kısa başlık + gerekirse açıklama.
- Her iş grubundan sonra: `npm run typecheck`, ilgili sayfaları dene, `DURUM.md`'yi güncelle, commit, push.
- Büyük çıktıları (dökümler, `.fdb`, yedekler, `node_modules`, `uploads/`) commit'leme.
