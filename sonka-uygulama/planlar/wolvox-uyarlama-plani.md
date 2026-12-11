# Wolvox'un alış / satış faturası, satış, servis ve üretim yapısını Sonka'ya uyarlama planı

Tarih: 2026-12-11 · Dal: `claude/wolvox-uyarlama-plani` (`claude/sonka-eksikler` üstüne) · Durum: **plan, kod yok**.
Kodlamaya kullanıcı onayından sonra geçilir.

## 0. Kısa cevap

- **Evet, eklenebilir ve çalıştırılabilir.** Wolvox'un tablo yapısı repoda eksiksiz var (422 tablonun alan alan şeması,
  447 formun veri kaynakları, exe içindeki 10.600 SQL parçası). Bunlardan belge başlık/satır yapısı, alan adları, durum
  kodları, belge ile hareket arasındaki bağ ve numara sayaçları okunabiliyor.
- **Tablolarımız Wolvox'a uydurulabilir**, ama birebir kopya önermiyorum: Wolvox'un **modelini** (başlık + satır + hareket +
  cari hesap) aynen alıp alan adlarını Sonka'nın düzenine çeviriyoruz. Wolvox'un 228 alanlı `FATURA` tablosunun çoğu
  (otel, ithalat, SGK, şarj istasyonu, bonus, muhasebe entegrasyonu...) bizim işimize yaramıyor.
- **Repoda Wolvox veritabanı dosyası yok** (`.fdb` / yedek bulunmadı; depo herkese açık olduğu için zaten konmamalı).
  Şema ve SQL'ler var, gerçek kayıt yok. Hesap kuralları (KDV, iskonto sırası, maliyet) Wolvox'ta veritabanında değil
  `werp.exe` içinde; formların sorgu cümleleri bunları göstermez. Bu kuralları Sonka'da `lib/` içinde kendimiz yazacağız.
- **Şu an en ucuz an:** Sonka henüz canlıda değil (yalnız demo verisi). Mevcut tabloları değiştirmek bugün yalnız
  demo verisini dönüştürmek demek; canlıya çıktıktan sonra aynı iş veri taşıma gerektirir.

## 1. Wolvox'un modeli (repodan doğrulanan)

| Kural | Wolvox'ta | Kaynak |
|---|---|---|
| Belge = başlık + satır | `FATURA`↔`FATURAHR`, `IRSALIYE`↔`IRSALIYEHR`, `SIPARIS`↔`SIPARISHR`, `SERVIS`↔`SERVISHR`, `BASIT_URETIM`↔`BASIT_URETIMHR` | şema |
| Fatura türü tek tabloda, `FATURA_DURUMU` ile | 1 satış, 2 satış iade, 5 alış, 6 alış iade, 7 masraf; 3 ve 4 de satış/iade tarafında (adları doğrulanmadı) | exe SQL: `IN(1,5,7) -- Satış, Alış, Masraf`, `=5 ALIS_TUTARI`, `=6 ALIS_IADE` |
| Fatura alt tipi `FATURA_TIPI` | normal / konsinye / proforma / fiyat farkı (4) / kur farkı (5) | exe SQL (`NOT IN(4,5) -- Fiyat Farkı, Kur Farkı`) |
| Cari borç/alacak tek hareket tablosunda | `CARIHR`: `KPB_BTUT` (borç), `KPB_ATUT` (alacak), `_DVZ` döviz karşılıkları, `VADESI`, `ISLEM_TURU` | şema + servis-fatura-modeli.md |
| Stok tek hareket tablosunda | `STOKHR`: `TUTAR_TURU` 1 giriş / 2 çıkış, `KPB_GMIK/CMIK` (giriş/çıkış miktar), `KPB_GTUT/CTUT` (tutar), `KPB_FIYATI`, `DEPO_ADI` | şema + `STOKHR_ONINSERT` trigger'ı |
| Bakiye saklanmaz | cari ve stok bakiyesi hareketlerin toplamı | veritabani.md, demo veride doğrulanmış |
| Belge → hareket bağı | `STOKHR.ENTEGRASYON='FT_<fatura>'` + `BLFHKODU` = satır; `CARIHR.ENTEGRASYON='FTO_<fatura>'`; belge silinince bu hareketler silinir | veritabani.md §3 |
| Belge hareket yazsın mı | başlıkta `CARIHRK_ISLE`, `STOKHRK_ISLE` bayrakları | şema |
| Cari bilgisi belgede kopyalanır | `FATURA.CARIKODU, TICARI_UNVANI, VERGI_NO, ADRESI...` (kart sonra değişse de) | şema |
| Para çifti | her tutar `_KPB` (TL) ve `_DVZ` (döviz) olarak iki kez; `DOVIZ_BIRIMI`, `DOVIZ_ALIS/SATIS` | şema |
| İskonto | satırda `ISK_ORAN_CARI`, `ISK_ORAN_1..3`, `ISK_ORAN_STOK`, `ISK_OZEL`; başlıkta alt iskonto `ISK_ORAN_ALT` | şema (uygulanma sırası doğrulanmadı) |
| KDV | satırda `KDV_ORANI`, `KDV_DURUMU` (dahil/hariç), `KDV_TUTARI`; özet `FATURA_KDV` (oran başına matrah/tutar, tevkifat) | şema |
| Numara | `FATURAFISSAYAC`: sayaç tipi, seri, basamak, başına/sonuna ek; değer `SAYAC_<ÖNEK>_<n>_GEN` generator'ında (`SF00007`, `AF00006`) | veritabani.md §5 |
| Cari tipi | `CARI`'de alıcı/satıcı ayrımı yok; aynı cari hem müşteri hem tedarikçi olabilir | şema |

## 2. Modül modül eşleştirme

### 2.1 Cari hesap (bütün modüllerin temeli)

Alış faturası tedarikçiye borç, satış faturası müşteriye alacak yazar. Sonka'da bugün **cari hesap hareketi yok**:
müşterinin borcu iş emri / satış toplamından ödemeler çıkarılarak belge belge hesaplanıyor; tedarikçi hiç yok.

| Wolvox | Sonka bugün | Gereken |
|---|---|---|
| `CARI` | `Customer` | `Customer`'a `isCustomer`, `isSupplier` (varsayılan müşteri), `code` (cari kodu), `currency`, `paymentTermDays`, `discountPct` (cari iskontosu). Tablo adı değişmez, arayüzde "Cari" denir. |
| `CARIHR` | yok | **Yeni `AccountMovement`**: `customerId`, `date`, `dueDate`, `debit`, `credit` (TL), `fxDebit`/`fxCredit`, `currency`, `rate`, `docType` (INVOICE, WORK_ORDER, SALE, PAYMENT, MANUAL...), `docId`, `docNo`, `note`, `userId`. Bakiye = toplam(borç) − toplam(alacak). |

Etkisi: Alacaklar ekranı, müşteri kartı bakiyesi, müşteri portalı "açık bakiye", partner ekstresi ve iş bitirme
akışı bakiyeyi bugün belge belge hesaplıyor (yaklaşık 40 dosya). İki yol var:
- **Önerdiğim:** her borç doğuran belge (iş emri tamamlama, satış, fatura) ve her tahsilat `AccountMovement` yazar;
  bakiye tek yerden okunur. Wolvox'un yaptığı budur. Demo verisi için bir kerelik dolum betiği yazılır.
- Alternatif: yalnız faturalar `AccountMovement` yazar, eski hesap da durur. İki ayrı "doğru" oluşacağı için önermiyorum.

### 2.2 Satış faturası ve alış faturası

| Wolvox | Sonka bugün | Gereken |
|---|---|---|
| `FATURA` (başlık) | `Invoice`: e-Fatura odaklı; `direction` GIDEN/GELEN, `type` GİB profili, satırlar ve toplamlar **JSON** | `Invoice`'a: `docType` (SATIS, SATIS_IADE, ALIS, ALIS_IADE, MASRAF = `FATURA_DURUMU`), `series`, `number`, `date`, `dueDate`, `currency`, `rate`, `vatIncluded`, `headerDiscountPct`, toplam sütunları (`subtotal`, `discountTotal`, `vatTotal`, `grandTotal`, döviz karşılıkları), `postAccount`, `postStock` (`CARIHRK_ISLE`/`STOKHRK_ISLE`), `supplierInvoiceNo` (alışta karşı firmanın numarası). Mevcut e-Fatura alanları (`kind`, `type`, `uuid`, `status`...) kalır; alış faturası e-Fatura'ya gönderilmez. |
| `FATURAHR` (satır) | `Invoice.lines` JSON | **Yeni `InvoiceLine`**: `invoiceId`, `lineNo`, `productId` / `serviceId`, `name`, `unit`, `quantity`, `unitPrice`, `discount1..3Pct`, `vatRate`, `vatAmount`, `lineNet`, `lineTotal`, `warehouseId`, döviz fiyatı, `tevkifatCode`, `istisnaCode`, `source` (WO:/SALE: bağı). |
| `FATURA_KDV` | `Invoice.totals` JSON | Ayrı tablo gerekmez; oran başına özet satırlardan hesaplanır (PDF ve e-Fatura için). |
| `FATURAFISSAYAC` + generator | `lib/numbering.ts` (en büyük + 1, taban `Setting`'de) | **Yeni `DocCounter`**: `docType`, `series`, `prefix`, `digits`, `next`; numara satır kilidiyle alınır (aynı anda iki fatura aynı numarayı alamaz). |
| `STOKHR` (`FT_` bağı) | `StockMovement` (refType/refId var, fiyat yok) | `StockMovement`'a `unitCost`, `amount`, `currency`, `docLineId` (= `BLFHKODU`), `date` (belge tarihi; `createdAt` kayıt anı). Alış: giriş + `Product.purchasePrice` son alış fiyatıyla güncellenir. Satış: çıkış. İadeler ters yön. |
| `CARIHR` (`FTO_` bağı) | yok | Satış faturası cariye borç, alış faturası alacak; iadeler tersi. Fatura iptal/silinince bu hareketler geri alınır (Wolvox'taki gibi belgeye bağlı silinir). |

Mevcut tablolara etkisi: `Invoice.lines` ve `Invoice.totals` JSON'dan tabloya taşınır (demo verisi için dönüşüm adımı);
`lib/invoice.ts`, `app/actions/invoices.ts`, fatura PDF'i ve portal faturaları yeni satır tablosunu okur (7 dosya).
İş emri ve satıştan fatura kesmede stok yine iki kez düşmez (bugünkü kural korunur).

### 2.3 Satış

Wolvox'ta "satış" ayrı bir tablo değil: sipariş (`SIPARIS`) → irsaliye (`IRSALIYE`, `STOKHRK_ISLE` ile stok) → fatura
zinciri ya da doğrudan satış faturası. Sonka'da `Sale` mağaza satışı (perakende fiş) olarak çalışıyor.

**Varsayımım:** "satış" ile satış faturası ve onun cari/stok akışı kastediliyor. Plan: `Sale` perakende fiş olarak kalır
(tahsilatı, montaj işi, primi zaten çalışıyor), `AccountMovement` yazar ve bugünkü gibi satış faturasına dönüşür.
Sipariş ve irsaliye (`SIPARIS`, `IRSALIYE` aynı başlık/satır deseninde) istenirse aynı kalıpla sonra eklenir;
bu planın ilk adımlarında yok.

### 2.4 Servis

Sonka'nın çekirdeği iş emri (saha servisi). Wolvox `SERVIS` ise atölye servis fişi (cihaz gelir, onarılır, teslim edilir).
İş emrini değiştirmeden Wolvox'un servis alanlarını ekliyoruz:

| Wolvox `SERVIS` / `SERVISHR` | Sonka | Gereken |
|---|---|---|
| `BLCRKODU`, cari kopyası | `WorkOrder.customerId`, `addressSnapshot` | var |
| `URUN_ADI, MARKASI, MODELI, SERI_NO`, `CARI_SERVIS` | `CustomerDevice` | var (cihaz kartı) |
| `GELIS_TARIHI/PERSONEL/MUSTERI`, `TESLIM_TARIHI/PERSONEL/MUSTERI` | yok | `receivedAt`, `receivedById`, `receivedFrom`, `deliveredAt`, `deliveredById`, `deliveredTo` |
| `MUSTERI_ARIZA`, `EK_PARCALAR`, `GARANTI_DURUMU` | `description` | `faultText`, `accessories`, `underWarranty` |
| `DIS_*` (dış servise gönderme), `SERVIS_DISSRV` | yok | dış servis: tedarikçi cari, gidiş/dönüş tarihi, maliyet (tedarikçiye alacak yazılır) |
| `SERVIS_FISDURUMU` (tanımlanabilir durumlar, renk, sıra) | `WorkOrderStatus` enum | sabit durumlar kalır; isteğe bağlı alt durum tablosu (`ServiceStage`: ad, renk, sıra) |
| `TOPLAM_PARCA_KPB`, `TOPLAM_ISCILIK_KPB`, iskonto, KDV toplamları | `totalAmount` | parça / işçilik / KDV ayrımı satırlardan hesaplanır |
| `SERVISHR` (parça satırı) | `WorkOrderItem` | `vatRate`, `discountPct`, `warehouseId`, `unit` eklenir |
| `SERVIS_FIS_ISLEMLERI` (yapılan işlem, süre, saat ücreti) | `WorkOrderItem` kind=SERVICE | var; süre/saat ücreti alanı isteğe bağlı |
| `SERVIS_FIS_PERSONEL` | `technicianId` + `Earning` | var |
| `CARIHRK_ISLE` / `STOKHRK_ISLE` | iş emri stoğu zaten düşürüyor | iş tamamlanınca `AccountMovement` (borç) yazılır |

Servis fişinin hangi önekle `STOKHR`/`CARIHR` yazdığı repoda bulunamadı (önek exe'de çalışma anında birleştiriliyor);
Sonka'da bağ zaten `refType='WorkOrder'` ile tutulduğu için buna ihtiyaç yok.

### 2.5 Üretim

Wolvox'ta iki üretim var: **Basit Üretim** (reçete + üretim fişi, 5 tablo) ve **MRP** (iş emri, operasyon, makine, fason,
Gantt, kalite: 34 tablo). Önerim Basit Üretim ile başlamak; MRP ayrı ve büyük bir iş.

| Wolvox | Sonka | Gereken |
|---|---|---|
| `BASIT_URETIM` `DURUMU=1` (reçete): `BLSTKODU` mamul, `URETIM_KODU` (benzersiz), `MIKTARI`, `DIGER_MALIYETLER`, `DEPO_ADI`; mamul başına tek reçete | yok | **Yeni `Recipe`**: `productId` (benzersiz), `code`, `name`, `baseQty`, `otherCosts`, `warehouseId`, `note` |
| `BASIT_URETIMHR` (malzeme): `BLSTKODU`, `MIKTARI`, `FIRE_MIKTARI`, `SABIT_MIKTARMI`, `MALIYET_TIPI`, `BLHZMKODU` (hizmet de olabilir) | yok | **Yeni `RecipeLine`**: `productId` / `serviceId`, `quantity`, `scrapQty`, `fixedQty`, `warehouseId` |
| `BASIT_URETIM` `DURUMU=2/3` (fiili üretim): `S_URETIM_MIKTARI`, `S_FIRE_MIKTARI`, `S_*_MALIYET` alanları, `S_URETIM_TARIHI` | yok | **Yeni `Production`**: `recipeId`, `quantity`, `scrapQty`, `date`, `warehouseId`, maliyet özeti (malzeme, diğer, fire, birim), `cancelledAt` |
| üretimin stok hareketleri | `StockMovement` | malzemeler çıkış, mamul giriş (birim maliyetle); `refType='Production'` |
| `BASIT_URETIM_PRC*` (parçalama: bir üründen çok ürün) | yok | sonra; aynı kalıpla `Production` tersine |
| `MRP_*` (34 tablo) | yok | bu planda yok |

Wolvox reçete ile fiili üretimi aynı tabloda `DURUMU` ile ayırıyor; Sonka'da iki ayrı tablo öneriyorum (okuması kolay,
alanlar aynı). Wolvox'ta üretim stok hareketinin öneki `UR_` olabilir; doğrulanmadı ve bize gerekmiyor.

## 3. Önerim: Wolvox modelini alalım, alan adlarını uyarlayalım

1. **Birebir alınacaklar:** başlık + satır deseni, tek cari hareket ve tek stok hareket tablosu, bakiyenin hareketlerden
   gelmesi, belgenin hareketlerine bağlı olması (silinince/iptalde geri alınması), fatura türünün tek alanla ayrılması,
   cari bilgisinin belgeye kopyalanması, TL + döviz çifti, belge sayacı, mamul başına tek reçete.
2. **Uyarlanacaklar:** `BLKODU` sayısı yerine Sonka'nın `cuid`'i; `DEPO_ADI` metni yerine `warehouseId`; Wolvox'un
   kullanmadığımız alanları (otel, ithalat, SGK, muhasebe kodları, bonus, offline) alınmaz; hesaplar `lib/` içinde.
3. **Wolvox'tan veri aktarımı ileride istenirse:** yeni tablolara boş bırakılabilir bir `wolvoxRef` alanı koyarız;
   aktarım Wolvox veritabanına salt-okunur bağlanan bir betikle yapılır (repodaki "harici uygulama" deseni).

## 4. Sıralama (onaydan sonra, her adım ayrı commit ve dal içinde)

1. Cari hesap: `Customer` bayrakları + `AccountMovement` + mevcut belgelerin hareket yazması + demo dolumu.
2. Belge sayacı (`DocCounter`).
3. Fatura: `InvoiceLine`, başlık sütunları, satış faturası ve satış iade; JSON'dan dönüşüm.
4. Alış faturası ve alış iade (tedarikçi seçimi, stok girişi + son alış fiyatı, tedarikçiye alacak); masraf faturası.
5. Stok hareketine maliyet alanları; ortalama maliyet raporu.
6. Servis alanları (geliş/teslim, arıza, garanti, dış servis).
7. Basit Üretim: reçete, üretim fişi, stok ve maliyet.

Her adımda `prisma/sql/NNNN_*.sql` adım dosyası üretilir (CLAUDE.md'deki sıra), demo örnekleri eklenir (bölüm 5),
`npm run typecheck` ve ekranlar denenir.

## 5. Demo modu (eklenen her şey demoya dahil)

Kullanıcı isteği: Wolvox'tan eklenen her bölüm demo modunda (`demo-baslat.bat` / `npm run demo`, gömülü PostgreSQL)
örnek veriyle açılır ve çalışır.

Bugünkü durum (`scripts/demo.mjs`): her açılışta `prisma db push --accept-data-loss` çalışır; örnek veri yalnız
**ilk açılışta** yüklenir (`.demo/veri-yuklendi` işareti), `prisma/demo-veri.ts` de iş emri varsa hiçbir şey yapmaz.
Yani yeni bölüm eklendiğinde daha önce kurulmuş bir demo, yeni tabloları alır ama **örnek kayıtları almaz**.

Yapılacaklar:
1. `demo-veri.ts` bölümlere ayrılır (`demoCari`, `demoFatura`, `demoAlis`, `demoServis`, `demoUretim`...). Her bölüm yalnız
   kendi tablosuna bakar ("bu bölümün kaydı varsa atla"), böylece iki kez çalışması kayıt çoğaltmaz.
2. `demo.mjs` örnek veri adımını her açılışta çalıştırır (ya da bir sürüm numarasıyla yalnız yeni bölümleri yükler);
   eski kurulumlar `--sifirla`'ya gerek kalmadan yeni örnekleri alır.
3. Örnek kayıtlar uygulamanın kendi işlem fonksiyonlarıyla yazılır (stok `StockMovement`, para `CashMovement`/`Payment`,
   cari `AccountMovement`, numara `DocCounter`), böylece bakiyeler ve raporlar demoda tutarlı görünür.
4. Bölüm başına örnekler (hepsi uydurma; adlar, 555 010 xx xx telefonlar, example.com e-postalar):
   - **Cari:** 2 tedarikçi (biri hem müşteri hem tedarikçi), açılış bakiyeleri, bir tahsilat ve bir tedarikçi ödemesi.
   - **Alış faturası:** 2 alış (biri dövizli), 1 alış iade, 1 masraf faturası; stok girişleri ve son alış fiyatı güncellenmiş ürünler.
   - **Satış faturası:** iş emrinden, mağaza satışından ve elle kesilmiş 3 taslak/kesilmiş fatura, 1 satış iade; iskontolu ve
     farklı KDV oranlı satırlar.
   - **Servis:** gelişi kaydedilmiş, dış servise gönderilmiş, garantili ve teslim edilmiş birer servis kaydı.
   - **Üretim:** 2 reçete (biri hizmet satırlı), 1 tamamlanmış üretim (malzeme çıkışı, mamul girişi, maliyet), 1 iptal edilmiş üretim.
5. JSON'dan tabloya geçen alanlar (`Invoice.lines` → `InvoiceLine`) için `db push` veri kaybettirmesin diye önce yeni tablo
   eklenir, dönüşüm betiği çalışır, eski sütun sonraki adımda kaldırılır. Aynı sıra canlıdaki SQL adım dosyalarında da uygulanır.
6. Her bölümün bitişinde demo baştan (`--sifirla`) ve mevcut bir demonun üstüne olmak üzere iki kez açılıp denenir.

## 6. Doğrulanamayanlar

- Repoda Wolvox veritabanı dosyası yok; gerçek kayıtla kontrol yapılamadı (servis-fatura notundaki 17 faturalık yerel
  kontrol eski bir oturumda yapılmış).
- `FATURA_DURUMU` 3 ve 4'ün adı (satış ve iade tarafında oldukları SQL'den belli).
- İskontoların uygulanma sırası (cari → 1 → 2 → 3 → stok → özel → alt sırası tahmin), `KDV_DURUMU` değerlerinin anlamı,
  yuvarlama (`SAYIYUVARLA`) ayarları ve stok maliyet yöntemi (ortalama / FIFO): bunlar `werp.exe` içinde, sorgularda yok.
- Servis fişinin ve basit üretimin hareket öneki.
- "Satış" isteğinin sipariş/irsaliye zincirini de kapsayıp kapsamadığı (yukarıda varsayım yazıldı).
