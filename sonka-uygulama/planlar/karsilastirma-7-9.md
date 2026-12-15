# Müşteri istekleri karşılaştırması: bölüm 7, 8, 9

Kaynak: `planlar/musteri-istekleri.md`. Karşılaştırma koda bakılarak yapıldı (`prisma/schema.prisma`, `app/(app)/**`, `app/actions/*.ts`, `lib/*.ts`), 2026-12-15.

- **Var:** kullanıcı bugün arayüzden baştan sona yapabiliyor.
- **Yarım:** bir kısmı var; eksik olan sütunda yazıyor.
- **Yok:** yok.

## Özet

| Bölüm | Var | Yarım | Yok | Toplam |
|---|---|---|---|---|
| 7. Stok ve depo | 16 | 14 | 11 | 41 |
| 8. Satış ve teklif | 8 | 6 | 19 | 33 |
| 9. İrsaliye ve sevkiyat | 0 | 4 | 17 | 21 |
| **Toplam** | **24** | **24** | **47** | **95** |

Alt bölüm sayıları: 7a 5/8/3 · 7b 2/4/0 · 7c 4/1/3 · 7d 5/1/5 · 8a 0/3/2 · 8b 6/2/5 · 8c 0/0/9 · 8d 2/1/3 · 9a 0/1/3 · 9b 0/3/8 · 9c 0/0/6 (Var/Yarım/Yok).

Genel tablo: stok kartı, depo, giriş / çıkış / transfer / sayım, maliyet ve teklif çekirdeği çalışıyor. **Satış siparişi, irsaliye, sevkiyat, stok rezervasyonu, seri / lot ve fiyat listesi modelleri hiç yok.** Bugünkü "satış" (`Sale`) anlık mağaza satışıdır (POS): stok hemen düşer, teslim tarihi, kısmi teslim ya da sipariş durumu yoktur.

---

## 7. STOK VE DEPO YÖNETİMİ

### 7a. Stok Kartı Tanımlamaları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 7a.1 | Hammadde kartı | Yarım | `/urunler/yeni`, `Product`, `createProduct` | Kart türü alanı yok; yalnız "Grubu" (`Category`) ile ayrılabilir |
| 7a.2 | Yarı mamul kartı | Yarım | aynı | Tür alanı yok |
| 7a.3 | Mamul kartı | Yarım | aynı + `Recipe` (reçetesi olan ürün mamul gibi davranır, `/stok/uretim/receteler`) | Tür alanı yok; kartta "mamul" işareti yok |
| 7a.4 | Ticari mal kartı | Yarım | aynı | Tür alanı yok |
| 7a.5 | Yedek parça kartı | Yarım | aynı | Tür alanı yok |
| 7a.6 | Hizmet kartı | Var | `/urunler/hizmetler`, `Service`, `saveService` | Hizmette kod / birim yok (küçük) |
| 7a.7 | Stok kodu | Var | `Product.code` (tekil), ürün formu | — |
| 7a.8 | Ürün adı ve açıklaması | Yarım | `Product.name` | Kartta açıklama alanı yok (Wolvox `ACIKLAMA1-4`) |
| 7a.9 | Marka ve model | Yarım | `Brand`, `/urunler/markalar`, `Product.brandId` | Model alanı yok (Wolvox `MODELI`) |
| 7a.10 | Ürün kategorisi | Var | `Category` ("Grubu"), `/urunler/kategoriler` | Tek seviye; ara / alt grup yok |
| 7a.11 | Ölçü birimi | Var | `Unit`, `/urunler/birimler`, hassasiyet `lib/units.ts` | — |
| 7a.12 | Birim dönüşümü | Yok | — | İkinci birim ve çarpan yok (Wolvox `BIRIMI_2`, satırda `BIRIM_CARPANI`) |
| 7a.13 | Seri ve lot no | Yok | (`CustomerDevice.serialNo`, kiralama satırı seri no: stok dışı) | Stokta seri / lot takibi yok (Wolvox `SERI_NO`, `SERINO_KULLAN`) |
| 7a.14 | Alış ve satış fiyatı | Var | `purchasePrice` (TL/USD), `salePrice`, KDV dahil / hariç | Satış fiyatı yalnız TL, tek fiyat |
| 7a.15 | Görsel ve teknik doküman | Yarım | Resim: `Product.imageUrl`, `uploadProductImage`, `/urunler` sağ panel | Teknik doküman (PDF vb.) ekleme yok (Wolvox `DOKUMAN_KAYIT`) |
| 7a.16 | Min / max stok miktarı | Yok | — | Alan yok (Wolvox `MIKTAR_MINIMUM/MAXIMUM`, depo bazında `STOK_DEPO`) |

### 7b. Depo Tanımlamaları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 7b.1 | Birden fazla depo | Var | `/stok/depolar`, `Warehouse`, `saveWarehouse` | — |
| 7b.2 | Hammadde deposu | Yarım | Depo adı serbest ("Hammadde deposu" diye açılabilir) | Depo amacı / türü yok; yeni depo hep `SUBE`; ürün türüne göre varsayılan depo yok |
| 7b.3 | Mamul deposu | Yarım | aynı; reçetede varsayılan depo `Recipe.warehouseId` | Depo amacı yok |
| 7b.4 | Yedek parça deposu | Yarım | aynı | Depo amacı yok |
| 7b.5 | Servis aracı deposu | Var | `WarehouseType.ARAC`, `vanOwnerId` (teknisyen açılınca otomatik) | Araç plakası depoda yok |
| 7b.6 | Raf ve konum | Yarım | `Product.shelf` (tek metin, ürün formunda) | Depo bazında raf / koridor / yer yok (Wolvox `STOK_DEPO.KORIDOR_NO/RAF_NO/YER_NO`) |

### 7c. Stok İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 7c.1 | Stok giriş / çıkış | Var | `/stok/hareketler`, `/stok/toplu`, `stockOperation`, `bulkStock`, `importStock` | — |
| 7c.2 | Depolar arası transfer | Var | aynı, `op=TRANSFER` | Transfer belgesi / numarası / çıktısı yok (bkz. 9b.4) |
| 7c.3 | Stok sayımı | Var | `/stok` satırda "Sayım notu", `/stok/toplu` "Sayım (depodaki miktarı bu sayıya eşitle)" Excel | Ayrı sayım fişi (sayım listesi, sayan, tarih) yok |
| 7c.4 | Sayım farkını işleme | Var | `adjustLevel`, `importStock` COUNT: fark `ADJUST` hareketi | Fark raporu ve fark maliyeti yok (Wolvox `STOK_SAYIM_SONUC_DT.MIKTARI_FARK`) |
| 7c.5 | Fire ve hurda | Yarım | Elle "Stok çıkışı (fire, sayım farkı)" + not; üretimde `Production.scrapQty` | Fire / hurda hareket türü ve nedeni yok; fire raporu yok |
| 7c.6 | Sipariş / projeye stok ayırma | Yok | — | Rezervasyon modeli yok (Wolvox `STOK_BLOKE`); proje kalemi stoğu hemen düşer |
| 7c.7 | Rezervasyon iptali | Yok | — | 7c.6'ya bağlı |
| 7c.8 | Seri no bazında takip | Yok | — | 7a.13'e bağlı |

### 7d. Kontrol ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 7d.1 | Güncel stok | Var | `/stok`, `/urunler` "Bakiye", `StockLevel` | — |
| 7d.2 | Depo bazında stok | Var | `/stok?depo=…`, `/stok/depolar` | — |
| 7d.3 | Kullanılabilir stok | Yok | — | Rezervasyon olmadığı için ayrı sütun yok (eldeki − rezerve) |
| 7d.4 | Rezerve stok | Yok | — | 7c.6'ya bağlı |
| 7d.5 | Kritik stok | Yok | Yalnız "Sadece eksi stok" süzgeci (`/stok`, `/stok/eksi`) | Min miktar olmadığı için kritik liste yok |
| 7d.6 | Stok hareket geçmişi | Var | `/stok/hareketler` (tarih, depo, işlem süzgeci, Excel), ürün kartında hareketler | — |
| 7d.7 | Alış fiyatı geçmişi | Yarım | Hareketlerde birim maliyet sütunu (`StockMovement.unitCost`), `/fatura/alis` | Ürün başına alış fiyatı geçmişi ekranı yok; kartta elle fiyat değişimi kaydedilmiyor |
| 7d.8 | Satış fiyatı geçmişi | Yok | Veri satırlarda var (`SaleLine`, `InvoiceLine`, `QuoteLine`) | Ekran yok; kart fiyatı değişimi saklanmıyor (`updateProduct` audit'i fark yazmıyor) |
| 7d.9 | Hareketsiz stoklar | Yok | — | Son hareket tarihine göre rapor yok |
| 7d.10 | Stok maliyet raporu | Var | `/stok/maliyet`, `lib/stock-cost.ts` (ağırlıklı ortalama) | FIFO / dövizli maliyet yok |
| 7d.11 | Toplam stok değeri | Var | `/stok/maliyet` "Stok değeri (KDV hariç)", tarihe kadar | Partner malı hariç (bilinçli) |

---

## 8. SATIŞ VE TEKLİF YÖNETİMİ

### 8a. Satış Tanımlamaları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 8a.1 | Müşteriye özel fiyat listesi | Yok | — | Fiyat listesi modeli yok (Wolvox `STOK_FIYAT_LISTE` / `_DT`, `CARI_BLKODU`) |
| 8a.2 | İskonto tanımlama | Yarım | Satırda indirim % (teklif, fatura), satış satırında TL indirim, teklifte genel indirim | Tanımlı iskonto yok: müşteri / ürün / grup iskontosu (Wolvox `CARI ISK`, `STOK SATIS_ISKONTO_ORANI`) |
| 8a.3 | TL ve dövizli fiyat listesi | Yok | Yalnız alış fiyatı USD olabiliyor (`purchaseCurrency`) | Satış fiyatı tek ve TL; liste yok |
| 8a.4 | Teklif şablonu | Yarım | Ayarlar > Genel: "Teklif koşulları" ve geçerlilik günü varsayılanı | Satırlı şablon / teklifi kopyalama yok |
| 8a.5 | Ödeme ve teslimat koşulları | Yarım | Aynı serbest koşul metni (`quoteTerms`), teklifte `notes` | Ayrı ödeme (vade) ve teslimat (süre) alanı yok |

### 8b. Teklif İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 8b.1 | Teklif oluşturma | Var | `/teklifler/yeni`, `Quote`, `QuoteLine`, `saveQuote` | — |
| 8b.2 | Dövizli teklif | Yok | — | `Quote` para birimi / kur alanı yok; PDF "TL" yazar |
| 8b.3 | Teklife ürün görseli | Yok | Ürün resmi var ama teklif PDF'i kullanmıyor (`lib/pdf.ts` yalnız logo) | Satırda görsel gösterimi |
| 8b.4 | Teknik açıklama | Var | `QuoteLine.description`, PDF'te çıkar | Ürün kartından otomatik açıklama gelmez (kartta açıklama yok) |
| 8b.5 | Garanti koşulları | Yarım | Serbest "Notlar ve koşullar" metnine yazılabilir | Ayrı garanti alanı / hazır metin yok |
| 8b.6 | Montaj ve nakliye bedeli | Var | "Özel satır" ya da hizmet satırı olarak | Ayrı alan yok (gerek de yok) |
| 8b.7 | Geçerlilik süresi | Var | `Quote.validUntil`, ayardan gün sayısı | Süresi geçenin otomatik işaretlenmesi yok |
| 8b.8 | Teklif revizyonu | Yok | Yalnız yerinde düzenleme (eski hali kaybolur) | Revizyon no, önceki sürümü saklama |
| 8b.9 | Eski revizyonları görme | Yok | İşlem geçmişinde yalnız "güncellendi" satırı | 8b.8'e bağlı |
| 8b.10 | PDF | Var | `/teklif-pdf/[id]/indir`, önizleme | — |
| 8b.11 | E-posta, WhatsApp gönderme | Yarım | WhatsApp: `wa.me` hazır mesaj (PDF elle eklenir). E-posta: `mailQuote` her zaman "henüz bağlı değil" döner | E-posta gönderimi; WhatsApp'ta PDF eki ve gönderim kaydı (`sentAt` yazılmıyor) |
| 8b.12 | Onay / ret kaydı | Var | `/teklifler/[id]` dört durum düğmesi, `setQuoteStatus` | Ret nedeni, onay tarihi yok (Wolvox `ONAY_TARIHI`) |
| 8b.13 | Onaylanan teklifi siparişe dönüştürme | Yok | Sayfada "Teklif satışa veya iş emrine kendiliğinden dönüşmez" yazıyor | Sipariş modeli yok |

### 8c. Satış Siparişi İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 8c.1 | Satış siparişi | Yok | (`Sale` anlık mağaza satışıdır, sipariş değil) | `SalesOrder` modeli, ekranları |
| 8c.2 | Teslim tarihi | Yok | — | Wolvox `SIPARIS.TESLIM_TARIHI` |
| 8c.3 | Sipariş stok rezervasyonu | Yok | — | 7c.6 ile birlikte |
| 8c.4 | Siparişe bağlı üretim talebi | Yok | Üretim var (`/stok/uretim`) ama siparişe bağı yok | Siparişten üretim fişi açma |
| 8c.5 | Sipariş avansı | Yok | (Satışta parçalı ödeme var, siparişte yok) | Siparişe bağlı tahsilat |
| 8c.6 | Kısmi sevkiyat | Yok | — | Satırda teslim / kalan miktar (Wolvox `MIKTARI_TESLIM/KALAN`) |
| 8c.7 | Siparişi irsaliyeye dönüştürme | Yok | — | İrsaliye yok |
| 8c.8 | Siparişi faturaya dönüştürme | Yok | (İş emri ve mağaza satışı faturaya dönüşüyor) | Sipariş yok |
| 8c.9 | Sipariş iptal / iade | Yok | (Mağaza satışı iptali var: `/satis/[id]`) | Sipariş yok |

### 8d. Kontrol ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 8d.1 | Açık teklifler | Yarım | `/teklifler?durum=…` tek durum süzgeci | Taslak + Gönderildi birlikte, süresi geçenlerin ayrımı yok |
| 8d.2 | Onaylanan teklifler | Var | `/teklifler?durum=ACCEPTED` | — |
| 8d.3 | Bekleyen teklifler | Var | `/teklifler?durum=SENT` | Toplam tutar özeti yok |
| 8d.4 | Açık satış siparişleri | Yok | — | Sipariş yok |
| 8d.5 | Teslimatı geciken siparişler | Yok | — | Sipariş yok |
| 8d.6 | Faturalandırılmayan teklifler | Yok | — | Teklif → sipariş / fatura bağı yok |

---

## 9. İRSALİYE VE SEVKİYAT YÖNETİMİ

### 9a. Sevkiyat Tanımlamaları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 9a.1 | Sevkiyat adresi | Yarım | Müşteride çoklu etiketli adres (`CustomerAddress`) | Belgede sevk adresi seçimi yok (irsaliye / sipariş yok) |
| 9a.2 | Araç ve plaka | Yok | (Teknisyen araç deposu var, plakasız) | Araç tanımı (Wolvox `SERVIS_ARAC.PLAKA`, `DORSE_PLAKA`) |
| 9a.3 | Sürücü bilgisi | Yok | — | Wolvox `SERVIS_ARAC.SOFOR_ADI/SOFOR_TEL`, `IRSALIYE.SOFOR_*` |
| 9a.4 | Teslimat türü | Yok | — | Kendi araç / kargo / müşteri teslim alır (Wolvox `KARGO_FIRMASI`, `KARGO_NO`) |

### 9b. İrsaliye ve Sevkiyat İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 9b.1 | Alış irsaliyesi | Yarım | Alış faturası işlenince stok girer (`/fatura/alis`, `lib/purchase.ts`); elle stok girişi | Faturasız irsaliyeli giriş belgesi, sonra faturaya bağlama |
| 9b.2 | Satış irsaliyesi | Yok | (Satış faturası ve mağaza satışı stok düşürür) | İrsaliye belgesi |
| 9b.3 | İade irsaliyesi | Yarım | Alış iade faturası (`ALIS_IADE`) ve satış iade faturası (`IADE`) stoğu hareket ettirir | İade irsaliyesi belgesi |
| 9b.4 | Depolar arası sevk irsaliyesi | Yarım | Transfer hareketi var (`stockOperation` TRANSFER) | Numaralı, yazdırılabilir sevk belgesi; araç / sürücü |
| 9b.5 | Siparişe bağlı irsaliye | Yok | — | Sipariş ve irsaliye yok |
| 9b.6 | Projeye bağlı irsaliye | Yok | Proje kalemi stoğu belgesiz düşürür (`ProjectItem`) | İrsaliye ve proje bağı |
| 9b.7 | Kısmi sevkiyat | Yok | — | 8c.6 ile birlikte |
| 9b.8 | Sevk edilenin stoktan düşmesi | Yok | Stok düşme altyapısı hazır (`applyStock`, `refType`) | Sevk belgesi olmadığı için yok |
| 9b.9 | Teslimat tarihi | Yok | (Yalnız atölye iş emrinde `WorkOrder.deliveredAt`) | Sevkiyat için yok |
| 9b.10 | Teslim alan kişi | Yok | (Yalnız atölye iş emrinde `deliveredTo`) | Sevkiyat için yok |
| 9b.11 | Teslimat belgesi görüntü | Yok | (İş emri fotoğrafı var: `WorkOrderPhoto`) | İrsaliyeye imzalı belge / fotoğraf ekleme |

### 9c. Kontrol ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 9c.1 | Sevk bekleyen siparişler | Yok | — | Sipariş / irsaliye yok |
| 9c.2 | Tamamlanan sevkiyatlar | Yok | — | aynı |
| 9c.3 | Kısmi sevkiyatlar | Yok | — | aynı |
| 9c.4 | Teslimatı bekleyen ürünler | Yok | — | aynı |
| 9c.5 | Sevkiyat geçmişi | Yok | — | aynı |
| 9c.6 | Faturalanmamış irsaliyeler | Yok | ("Fatura kesilecekler" deseni iş emri / satış için var: `/fatura/kesilecek`) | İrsaliye yok |

---

## Yapılacaklar

Sıra bağımlılığa göre. Her grup bir veritabanı adımı (`npm run -s db:adim -- <ad>`) ve `DURUM.md` güncellemesi ister.
Para ve stok yine hareketle yazılır; belgeden doğan stok hareketi `refType` / `refId` ile belgeye bağlanır (Wolvox `ENTEGRASYON` mantığı, önekleri taklit etmeden).
Wolvox kod değerlerinin (ör. `IRSALIYE_DURUMU`, `SIPARIS_DURUMU`, `TEKLIF_DURUMU` sayıları) anlamı **doğrulanmadı**; Sonka'da okunur enum adıyla tutulmalı.

### 1. Stok kartı genişletme (7a.1-5, 7a.8, 7a.9, 7a.12, 7a.15, 7a.16)
- `Product`: `kind` enum (HAMMADDE, YARI_MAMUL, MAMUL, TICARI_MAL, YEDEK_PARCA; Wolvox `STOK`'ta tür alanı görünmüyor, Sonka tasarımı), `description` (Wolvox `ACIKLAMA1-4`), `model` (`MODELI`), `minQty` / `maxQty` (`MIKTAR_MINIMUM/MAXIMUM`), `serialTracking` (`SERINO_KULLAN`), `saleCurrency` + `salePriceFx`.
- Yeni `ProductUnit` (ikinci / ek birim ve çarpan; Wolvox `BIRIMI_2`, satırda `BIRIM_CARPANI`; `BIRIMLER` blob biçimi doğrulanmadı). Belge satırlarında birim seçilince miktar ana birime çevrilir (`lib/units.ts`).
- Yeni `ProductDocument` (dosya yolu, ad, tür; Wolvox `DOKUMAN_KAYIT`), yükleme `lib/upload.ts` ile.
- Ekran: `app/(app)/urunler/product-form.tsx`, `urunler/page.tsx` (tür süzgeci, belge listesi); eylem: `app/actions/catalog.ts` (`productData`, yeni `uploadProductDocument`). Excel yüklemede tür sütunu.
- Fiyat değişimi geçmişi için `updateProduct` audit'ine `changes` (alış / satış fiyatı önce-sonra) ya da ayrı `ProductPriceHistory` (Wolvox `STOK_FIYAT.FIYAT_DEG_TARIHI`).

### 2. Depo amacı ve konum (7b.2-4, 7b.6)
- `Warehouse.purpose` (GENEL, HAMMADDE, MAMUL, YEDEK_PARCA, SERVIS_ARACI) ve ürün türüne göre varsayılan depo.
- Yeni `ProductLocation` (productId, warehouseId, koridor, raf, yer, depo bazında min/max; Wolvox `STOK_DEPO`). `Product.shelf` geçişte varsayılan konum olarak kalır.
- Ekran: `stok/depolar/page.tsx` (tür seçimi), ürün kartında depo bazında konum tablosu; eylem: `saveWarehouse`, yeni `saveLocation` (`app/actions/stock.ts`).

### 3. Fire / hurda ve sayım fişi (7c.5, 7c.3-4 iyileştirme)
- `StockMoveKind`'a `SCRAP` ve `StockMovement.reason` (fire, hurda, kırık, son kullanma). `stock-ops.tsx` ve `stok/toplu/bulk.tsx` seçenekleri; `/stok/hareketler`'de süzgeç; fire raporu.
- İsteğe bağlı sayım fişi: `StockCount` + `StockCountLine` (sistem, sayılan, fark, birim maliyet; Wolvox `STOK_SAYIM_SONUC` / `_DT`); onaylanınca fark `ADJUST` hareketi.

### 4. Seri / lot takibi (7a.13, 7c.8)
- Yeni `SerialNumber` (productId, serialNo, lotNo, durum, warehouseId, giriş belgesi, çıkış belgesi, customerId, garanti bitiş, son kullanma; Wolvox `SERI_NO`: `SERINO`, `ISLEM_TURU`, `GARANTI_TARIHI`, `SON_KULLANMA_TARIHI`, `DEPO_ADI`).
- `serialTracking` ürünlerinde stok girişi, alış faturası, satış, fatura, iş emri kalemi, irsaliye satırında seri no seçimi zorunlu; satışta `CustomerDevice.serialNo` bu kayıttan dolar.
- Ekran: `/stok/seri` (arama, ürün geçmişi). Eylemler `stock.ts`, `sales.ts`, `invoices.ts`, `purchases.ts`, `workorders.ts`.

### 5. Stok rezervasyonu ve raporlar (7c.6-7, 7d.3-5, 7d.7-9)
- Yeni `StockReservation` (productId, warehouseId, miktar, kaynak türü SalesOrder / Project / Quote, kaynak satırı, geçerlilik tarihi, durum, iptal eden; Wolvox `STOK_BLOKE`: `GECERLILIK_TARIHI`, `MODUL`, `EVRAK_NO`, `GIREN_MIKTAR`, `CIKAN_MIKTAR`, `DEPO_ADI`).
- Kullanılabilir = `StockLevel` − açık rezervasyon (hesap, saklanmaz). `lib/stockQuery.ts`'e yardımcı.
- `/stok`: Eldeki / Rezerve / Kullanılabilir sütunları; yeni sekmeler: Kritik stok (kullanılabilir < min), Hareketsiz stok (son hareket N günden eski, seçilebilir), Fiyat geçmişi (alış: maliyetli hareketler + alış fatura satırları; satış: `SaleLine` / `InvoiceLine` / kart fiyat geçmişi). Projeye ayırma için `projeler/[id]` "Ayır" düğmesi.

### 6. Fiyat listesi ve iskonto (8a.1-3, 8a.2)
- Yeni `PriceList` (ad, para birimi, başlangıç / bitiş, müşteri ya da müşteri grubu, aktif) + `PriceListLine` (productId, fiyat, iskonto %); Wolvox `STOK_FIYAT_LISTE` / `STOK_FIYAT_LISTE_DT`.
- `Customer.discountPct` ve `priceListId`; `Product.saleDiscountPct` (Wolvox `SATIS_ISKONTO_ORANI`).
- Fiyat çözümü tek yerde: `lib/pricing.ts` (müşteri listesi → genel liste → kart fiyatı, sonra iskonto). Teklif, sipariş, mağaza satışı, fatura formları bunu kullanır.
- Ekran: `/urunler/fiyat-listeleri`, müşteri kartında liste ve iskonto alanı.

### 7. Teklif iyileştirmeleri (8a.4-5, 8b.2-3, 8b.5, 8b.7-9, 8b.11-13, 8d.1, 8d.6)
- `Quote`: `currency`, `fxRate`, `fxDate` (Wolvox `DOVIZ_KULLAN`, `DOVIZ_BIRIMI`, `KPBDVZ`, `_DVZ` toplamları; kur `ExchangeRate`'ten), `paymentTerms`, `deliveryTerms`, `warrantyTerms` (Wolvox `VADE_GUNU`, satırda `ETK_TESLIM_SURESI`), `showImages`, `approvedAt`, `rejectReason`, `revisionNo`, `rootQuoteId` (revizyon zinciri; Wolvox `TEKLIF`'te revizyon alanı görünmüyor, Sonka tasarımı).
- "Revizyon oluştur": eski teklifi salt okunur bırakıp kopyasını `revisionNo + 1` ile açar; teklif sayfasında revizyon listesi.
- `QuoteTemplate` (ad, satırlar, koşullar) ya da "Bu tekliften kopyala"; ayarlarda ödeme / teslimat / garanti hazır metinleri.
- PDF (`app/teklif-pdf`, `lib/pdf.ts`): döviz simgesi, satır görseli, koşul bölümleri.
- Liste: "Açık" (taslak + gönderildi + süresi geçmemiş), "Süresi geçmiş", "Siparişe / faturaya dönmemiş onaylı" süzgeçleri; toplam tutar.
- "Siparişe dönüştür" (Grup 8'e bağlı): satırlar siparişe kopyalanır, `SalesOrder.quoteId` (Wolvox `SIPARIS.TEKLIF_NO`).
- **E-posta (dış servis):** `mailQuote` yalnız pasif bağlantı noktasına kadar: `lib/mail.ts` arayüzü, SMTP ayarı (`IntegrationSetting` `SMTP`) PASİF iken gönderim taklit edilip kayıt düşülür, `sentAt` ve durum Gönderildi olur; gerçek gönderim kullanıcı ayarı girip açınca. Yeni paket gerekirse önce kullanıcıya sorulur.
- **WhatsApp (dış servis):** bugünkü `wa.me` bağlantısı kalır; `IntegrationSetting` `WHATSAPP` (PASİF / AKTİF) ve `lib/whatsapp.ts` arayüzü eklenir, PASİF'te yalnız gönderim kaydı. PDF ekiyle gerçek gönderim WhatsApp Business API sağlayıcısı seçilince.

### 8. Satış siparişi (8c.1-9, 8d.4-5)
- Yeni `SalesOrder` (orderNo / `docNo` belge sayacından "SP", customerId, tarih, `deliveryDate`, durum AÇIK / KISMİ / TAMAMLANDI / İPTAL, para birimi, sevk adresi `CustomerAddress` + anlık kopya, quoteId, projectId, warehouseId, not) + `SalesOrderLine` (productId / serviceId, miktar, `deliveredQty`, `cancelledQty`, kalan hesaplanır, birim fiyat, KDV, iskonto, depo). Wolvox `SIPARIS` / `SIPARISHR` (`TESLIM_TARIHI`, `SIPARIS_DURUMU`, `MIKTARI_TESLIM`, `MIKTARI_IPTAL`, `MIKTARI_KALAN`, `DEPO_ADI`, `STOK_BLOKE`).
- Kayıtta satırlar için `StockReservation` açılır; irsaliye / fatura teslim ettikçe rezervasyon düşer; iptalde kalkar.
- Avans: siparişe bağlı tahsilat `Payment` / `CashMovement` + cari satırı (`AccountMovement`, refType `SalesOrder`); faturada mahsup.
- Üretim talebi: satırdan "Üret" → `Production` taslağı / `/stok/uretim/yeni` ön dolu, `Production.salesOrderLineId` (Wolvox `SIPARISHR_URETIM_DETAY`).
- Dönüşümler: "İrsaliye oluştur" (kalan miktarlarla, kısmi), "Fatura oluştur" (`InvoiceLine.source = "ORDER:<satırId>"`; irsaliyeden gelmeyen satırda stok faturada düşer).
- İptal / iade: kalan miktar iptali; teslim edilmiş kısım için iade irsaliyesi / iade faturası.
- Ekranlar: `/siparisler` (Açık, Geciken = teslim tarihi geçmiş ve kalanı olan, Kısmi, Tamamlanan), `/siparisler/yeni`, `/siparisler/[id]`, PDF. Eylem: yeni `app/actions/orders.ts`, `lib/order.ts`. Yetkiler `lib/perms.ts` (`orders.manage`, `orders.delete`), menü `lib/menu.ts`, demo verisi `prisma/demo-veri.ts`.

### 9. İrsaliye ve sevkiyat (9a.1-4, 9b.1-11, 9c.1-6, 7c.2 belge)
- Yeni `Vehicle` (plaka, dorse plakası, tanım, varsayılan sürücü adı / telefonu, isteğe bağlı `warehouseId` araç deposu; Wolvox `SERVIS_ARAC`). Sürücü: kullanıcı seçimi ya da elle ad / telefon.
- `DeliveryMethod` enum ya da tablo (KENDI_ARAC, KARGO, MUSTERI_TESLIM_ALIR, NAKLIYECI).
- Yeni `Waybill` (docNo sayaçtan: alış "AİR", satış "SİR", transfer "TİR" gibi; `type` ALIS / SATIS / ALIS_IADE / SATIS_IADE / TRANSFER; Wolvox `IRSALIYE_DURUMU` / `IRSALIYE_TIPI` kodları doğrulanmadı), customerId, tarih, `shipDate` (`SEVK_TARIHI`), sevk adresi id + kopya (`SEVK_ADRESI/ILI/ILCESI`), kaynak / hedef depo (`TRS_KAYNAK_DEPO`, `TRS_HEDEF_DEPO`), vehicleId + plaka / sürücü kopyası (`SOFOR_ADI_SOYADI`, `SOFOR_ARAC_PLAKA`, `DORSE_PLAKA`), teslimat türü, kargo firması / takip no (`KARGO_FIRMASI`, `KARGO_NO`), `deliveredAt`, `receivedBy`, salesOrderId, projectId, `invoiceId` / faturalandı (`FATURALANDI`, `FATURA_NO`), durum + `WaybillLine` (sipariş satırı bağı, ürün, miktar, birim, fiyat, seri no; Wolvox `IRSALIYEHR`) + `WaybillPhoto` (`WorkOrderPhoto` deseni, teslim belgesi görüntüsü).
- Stok: irsaliye kesilince `applyStock` (refType `Waybill`); transfer irsaliyesi iki bacak; iptal ters kayıt. İrsaliyeden kesilen faturada stok tekrar düşmez (`InvoiceLine.source = "WB:<satırId>"`, `invoiceStock` atlar); alış faturası irsaliyeden açılınca `lib/purchase.ts` stoğa dokunmaz.
- Proje: `projeler/[id]`'den irsaliye ile ürün gönderme (`ProjectItem` ↔ `WaybillLine`).
- Raporlar: `/irsaliye` sekmeleri Sevk bekleyen siparişler, Kısmi, Tamamlanan, Teslim bekleyen (sevk edildi, teslim alınmadı), Sevkiyat geçmişi, Faturalanmamış irsaliyeler (`/fatura/kesilecek` deseniyle, seçip toplu faturalandırma).
- Ekranlar: `/irsaliye`, `/irsaliye/yeni`, `/irsaliye/[id]` (teslim et: tarih, teslim alan, fotoğraf), yazdırma / PDF, `/ayarlar` altında araçlar. Eylem: yeni `app/actions/waybills.ts`, `lib/waybill.ts`; yetkiler, menü, demo verisi.
- **e-İrsaliye (dış servis):** yalnız pasif bağlantı noktasına kadar. `Waybill`'e `einvProvider`, `einvStatus`, `einvUuid`, `einvNo`, `einvSentAt`, `errorMessage` (Wolvox `EIRSALIYE_DURUM`, `EIRSALIYE_GUID`, `EIRSALIYE_IRSALIYENO`, `EIRSALIYE_GOND_TARIHI`); `lib/einvoice/` sağlayıcı arayüzüne `sendDespatch` imzası, PASİF modda e-Fatura'daki gibi simülasyon. BirFatura / EDM e-İrsaliye uçları ve UBL-TR DespatchAdvice alanları **doğrulanmadı**; canlı istek kullanıcı ayarı girip açınca. Sürücü TC kimlik no yalnız e-İrsaliye zorunlu kılarsa ve şifreli saklanmalı.

### Dış servis gerektirenler (özet)
| İş | Servis | Bu aşamada |
|---|---|---|
| Teklif e-postası (8b.11) | SMTP | Pasif bağlantı noktası + gönderim kaydı |
| Teklif WhatsApp (8b.11) | WhatsApp Business API sağlayıcısı | `wa.me` kalır; pasif arayüz + kayıt |
| e-İrsaliye (9b.1-4) | BirFatura / EDM | Alanlar + sağlayıcı arayüzü + PASİF simülasyon |
| Dövizli teklif kuru (8b.2) | TCMB (mevcut `ExchangeRate`) | Var olan kur kullanılır, yeni servis yok |
