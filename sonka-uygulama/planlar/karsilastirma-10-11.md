# Müşteri istekleri karşılaştırması: 10 Teknik servis ve bakım, 11 Proje (2026-12-15)

Kaynak: `planlar/musteri-istekleri.md`. Her madde koddan (şema, sayfa, server action) kontrol edildi.
**Var** = kullanıcı bugün arayüzden baştan sona yapabiliyor · **Yarım** = kısmen var, eksik yazılı · **Yok** = yok.

## Özet

| Bölüm | Var | Yarım | Yok | Toplam |
|---|---|---|---|---|
| 10a Cihaz ve sistem tanımları | 2 | 4 | 4 | 10 |
| 10b Teknik servis işlemleri | 11 | 12 | 2 | 25 |
| 10c Kontrol ve raporlama | 6 | 3 | 1 | 10 |
| **10 toplam** | **19** | **19** | **7** | **45** |
| 11a Proje tanımları | 3 | 1 | 5 | 9 |
| 11b Proje işlemleri | 3 | 8 | 2 | 13 |
| 11c Kontrol ve raporlama | 6 | 1 | 2 | 9 |
| **11 toplam** | **12** | **10** | **9** | **31** |

## 10a. Cihaz ve Sistem Tanımlamaları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 10a.1 | Müşteriye ait cihaz kartı oluşturma | Var | `/musteriler/[id]` "Cihazlar" kartı · `CustomerDevice` · `addCustomerDevice` | Yalnız ad + seri no; düzenleme ve cihaz detay sayfası yok |
| 10a.2 | Su arıtma sistemi kaydı | Yarım | Aynı cihaz kaydı (serbest ad) | Cihaz türü (cihaz / arıtma sistemi), aşama / filtre bileşenleri yok |
| 10a.3 | Marka ve model | Yarım | Ad ürünle eşleşirse `productId` → `Product.brand` | Cihazda marka / model alanı yok, ekranda marka görünmüyor (Wolvox `CARI_SERVIS.MARKASI/MODELI`) |
| 10a.4 | Seri numarası | Var | `CustomerDevice.serialNo`, "Otomatik üret" | — |
| 10a.5 | Kapasite ve teknik özellikler | Yok | — | Kapasite, teknik özellik alanları |
| 10a.6 | Kurulum adresi | Yarım | `CustomerDevice.addressId` (satıştan ana adres, nakilde taşınır) | Ekleme formunda adres seçimi yok, kartta adres gösterilmiyor |
| 10a.7 | Kurulum ve devreye alma tarihi | Yok | Yalnız `createdAt` (kayıt tarihi) | Kurulum / devreye alma tarihi alanları; montaj işi bitince dolması |
| 10a.8 | Garanti başlangıç / bitiş | Yok | — | Cihazda garanti tarihleri (Wolvox `SERVIS_SERINO.GARANTI_TARIHI`) |
| 10a.9 | Bakım periyodu tanımlama | Yarım | `Service.maintenanceMonths`, `RentalContract.maintenanceMonths`; hatırlatma adrese bağlı | Cihaz başına bakım periyodu yok |
| 10a.10 | Teknik doküman ekleme | Yok | `lib/upload.ts` pdf kabul ediyor ama yalnız iş fotoğrafı için | Cihaza dosya eki modeli ve ekranı |

## 10b. Teknik Servis İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 10b.1 | Servis talebi oluşturma | Var | `/is-emirleri/yeni` · `createWorkOrder`; portal "Beni arayın" | — |
| 10b.2 | Modül giriş / işlem yetkisi | Var | `lib/perms.ts` `workorders.*` (16 yetki), `maintenance.*`, `/ayarlar/roller` | — |
| 10b.3 | Arıza kaydı | Var | "Arıza" hizmeti + açıklama; Servis kabulü `faultText` (`servis.tsx`, `saveServiceIntake`) | — |
| 10b.4 | Müşteri şikâyetini kaydetme | Yarım | `faultText` (müşterinin bildirdiği arıza), müşteri notu | Ayrı şikâyet türü / kaydı ve listesi yok |
| 10b.5 | Servis önceliği | Yok | — | `WorkOrder` öncelik alanı, listede süzgeç / sıralama (Wolvox `TEKNIKDESTEK.ONCELIK`) |
| 10b.6 | Servis personeli atama | Var | `assignWorkOrder`, `bulkAssignWorkOrders`, listede satır içi atama | Tek teknisyen; ek personel (Wolvox `SERVIS_FIS_PERSONEL`) yok |
| 10b.7 | Servis randevusu | Yarım | `scheduledAt` yalnız gün (`QuickDate`) | Randevu saati / saat aralığı, takvim görünümü |
| 10b.8 | Başlangıç ve bitiş saati | Yarım | Bitiş `doneAt`; atölyede `receivedAt` / `deliveredAt` | İşe başlama anı (`startedAt`) ve "Başladım" düğmesi yok |
| 10b.9 | Arıza tespiti | Yarım | Serbest "Teknisyen notu" (`closeNote`) | Ayrı tespit alanı (müşteri arızasından ayrı) |
| 10b.10 | Yapılan işlemler | Var | Hizmet kalemleri (`WorkOrderItem` SERVICE) + `closeNote` | — |
| 10b.11 | Kullanılan yedek parça | Var | Ürün kalemi, araç deposundan düşer (`addWorkOrderItem`, `syncItemStock`) | — |
| 10b.12 | Öncesi / sonrası fotoğraf | Yarım | `WorkOrderPhoto` türleri Kurulum / Montaj / Filtre / Diğer, en çok 4 | "Öncesi" / "Sonrası" türü yok; 4 fotoğraf sınırı |
| 10b.13 | Garanti kapsamında işlem | Yarım | `WorkOrder.underWarranty` onay kutusu (servis kabulü) | Fiyata etkisi yok, cihaz garanti tarihinden otomatik gelmiyor |
| 10b.14 | İşçilik bedeli | Yarım | Hizmet kalemi olarak girilebilir | Kalemde parça / işçilik ayrımı yok (Wolvox `TOPLAM_ISCILIK_KPB`) |
| 10b.15 | Ulaşım bedeli | Yarım | "Ulaşım" diye hizmet tanımlanırsa kalem olarak | Hazır tür / ayrı toplam yok |
| 10b.16 | Teknik servis formu | Var | `/servis-formu/[id]` yazdır / PDF (tarayıcı) | Sunucuda PDF dosyası yok; e-posta taslak |
| 10b.17 | Müşteriden dijital imza | Yok | — | İmza alanı, imza çizim bileşeni, formda gösterim |
| 10b.18 | Servis kaydını faturaya dönüştürme | Var | `/fatura/kesilecek` → `/fatura/yeni` (`Invoice.workOrderIds`) | — |
| 10b.19 | Periyodik bakım işlemleri | Var | `/periyodik-bakim`, `app/actions/maintenance.ts` | — |
| 10b.20 | Bakım sözleşmesi oluşturma | Yarım | Kiralama sözleşmesinde bakım aralığı (`RentalContract`) | Kirasız bakım sözleşmesi yok (Wolvox `SERVIS_SOZLESME`) |
| 10b.21 | Bakım tarihlerini planlama | Var | `MaintenanceReminder.dueDate`, `changeReminderDate`, `convertReminder` | — |
| 10b.22 | Ürün değişim tarihleri takibi | Yarım | Hizmet periyoduyla adres başına tek hatırlatma | Parça / filtre başına değişim periyodu ve son değişim tarihi yok |
| 10b.23 | Otomatik bakım hatırlatma | Var | `MaintenanceSmsSetting`, `lib/jobs.ts` `runMaintenanceSms` | SMS sağlayıcısına bağlı (dış servis) |
| 10b.24 | Bakımları cihaz geçmişine işleme | Yarım | İşte `customerDeviceId` seçilebiliyor | Cihaz geçmişi ekranı yok; hatırlatma cihaza değil adrese bağlı |
| 10b.25 | WhatsApp'tan belge paylaşımı | Yarım | `wa.me` metin bağlantıları (teklif, alacak, ödeme linki, "yola çıktım") | Servis formu / fatura için paylaşılabilir belge linki yok |

## 10c. Kontrol ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 10c.1 | Açık servis kayıtları | Var | `/is-emirleri/merkez`, `/atanan`, `/ertelenen`, `/atolye` | — |
| 10c.2 | Bekleyen servis talepleri | Var | `/is-emirleri/merkez` (atanmamış), atölyede bekleyen | — |
| 10c.3 | Tamamlanan servisler | Var | `/is-emirleri/yapilan`, `/tamamlanan` + Excel | — |
| 10c.4 | Geciken servisler | Yarım | Plan tarihi süzgeci (`lib/wo.ts` `filterWhere`) ile elle | "Geciken" sekmesi / rozeti yok |
| 10c.5 | Yaklaşan bakım tarihleri | Var | `/periyodik-bakim`, ana sayfa "1 ay içinde bakım" | — |
| 10c.6 | Garantisi dolacak cihazlar | Yok | — | Garanti tarihi olmadığı için rapor da yok |
| 10c.7 | Müşteri bazında servis geçmişi | Var | Müşteri kartı iş emirleri, `/musteriler/sorgula`, iş detayında "geçmiş işler" | — |
| 10c.8 | Cihaz bazında arıza geçmişi | Yarım | Atölye listesinde seri no ile arama | Cihaza göre iş listesi / cihaz sayfası yok |
| 10c.9 | Personel bazında servis raporu | Var | `/finans/teknisyen-performans`, `/finans/hakedisler` | — |
| 10c.10 | Servis maliyet ve kârlılık | Yarım | `/finans/kar` (`lib/profit.ts`: ciro − alış − hakediş − prim) | Dış servis ücreti (`WorkOrderExternal.cost`) kâra girmiyor; parça / işçilik ayrımı yok |

## 11a. Proje Tanımlamaları

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 11a.1 | Proje kartı oluşturma | Var | `/projeler/yeni` · `createProject` | — |
| 11a.2 | Proje kodu ve adı | Yarım | Ad var; `Project.code` şemada var, aranıyor ve gösteriliyor | Kod formda girilmiyor, otomatik de verilmiyor |
| 11a.3 | Projeye müşteri | Var | `Project.customerId`, müşteri kartından "Proje oluştur" | — |
| 11a.4 | Proje sorumlusu | Yok | Yalnız `createdById` | Sorumlu personel alanı |
| 11a.5 | Başlangıç ve bitiş tarihi | Var | `startDate`, `endDate` (yeni + düzenle) | — |
| 11a.6 | Sözleşme bedeli | Yok | — | Sözleşme bedeli alanı |
| 11a.7 | Proje bütçesi | Yok | — | Bütçe satırları (gider türüne göre) |
| 11a.8 | Proje aşamaları | Yok | — | Aşama modeli (ad, sıra, plan / gerçek tarih, durum, yüzde) |
| 11a.9 | Sözleşme ve teknik doküman ekleme | Yok | — | Projeye dosya eki |

## 11b. Proje İşlemleri

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 11b.1 | Projeye bağlı satış teklifi | Yarım | Teklif modülü var (`Quote`) | `Quote.projectId` yok; projeden teklif açılmıyor |
| 11b.2 | Projeye bağlı satın alma siparişi | Yok | Satın alma siparişi modülü hiç yok (yalnız alış faturası) | Sipariş modeli + proje bağı |
| 11b.3 | Projeye bağlı üretim emri | Yarım | Basit üretim var (`Production`, `/stok/uretim`) | `Production.projectId` yok |
| 11b.4 | Projeye özel stok rezervasyonu | Yok | — | Rezervasyon modeli, kullanılabilir stok hesabı |
| 11b.5 | Kullanılan malzemeler | Var | Kalem "Kullanılan ürün" / "Satılan ürün", stoktan düşer (`addProjectItem`) | — |
| 11b.6 | İşçilik giderleri | Yarım | Yalnız "Masraf" / "Taşeron" serbest başlıkla | "İşçilik" kalemi gelir sayılıyor (`lib/project.ts`); işçilik gideri türü yok |
| 11b.7 | Montaj giderleri | Yarım | "Masraf" / "Taşeron" serbest başlıkla | Gider türü (montaj) yok |
| 11b.8 | Nakliye giderleri | Yarım | "Masraf" serbest başlıkla | Gider türü (nakliye) yok |
| 11b.9 | Diğer giderler | Var | "Masraf", ödendi → kasa / banka hareketi | — |
| 11b.10 | Hakediş oluşturma | Yarım | Tahsilat notu ("1. hakediş") | Hakediş belgesi (no, dönem, tutar / yüzde, kesinti, faturaya bağ) |
| 11b.11 | Proje avansları | Yarım | Tahsilat olarak girilebilir (`ProjectCollection`) | Avans türü ve hakedişten mahsup yok |
| 11b.12 | Proje faturaları | Yarım | Proje geliri cariye yazılıyor (`syncCari` "Project") | `Invoice.projectId` yok, projede fatura listesi yok |
| 11b.13 | Proje tahsilatları | Var | `addProjectCollection` / `deleteProjectCollection`, kasa / banka | — |

## 11c. Kontrol ve Raporlama

| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 11c.1 | Devam eden projeler | Var | `/projeler` durum süzgeci "Devam ediyor" | — |
| 11c.2 | Tamamlanan projeler | Var | `/projeler` süzgeç "Tamamlandı" | — |
| 11c.3 | Proje bazında malzeme maliyeti | Yarım | Proje sayfasında kalem satırları | Türe göre ara toplam / rapor yok |
| 11c.4 | Proje bazında işçilik maliyeti | Yok | — | İşçilik gideri türü olmadığından hesaplanamıyor |
| 11c.5 | Proje bazında toplam gider | Var | `/projeler`, `/projeler/[id]` "Gider" (`projectTotals`) | — |
| 11c.6 | Proje bazında toplam gelir | Var | Aynı yerde "Gelir" | — |
| 11c.7 | Proje bazında kalan alacak | Var | Aynı yerde "Kalan alacak" | — |
| 11c.8 | Bütçe ve gerçekleşen karşılaştırması | Yok | — | Bütçe olmadığı için yok |
| 11c.9 | Proje bazında kâr / zarar | Var | `/projeler` "Kâr" sütunu, `/projeler/[id]`, `/finans/gelir-gider` proje kârı | Excel çıktısı yok |

## Yapılacaklar

Wolvox notu: servis tarafında birebir karşılıklar var (`CARI_SERVIS`, `SERVIS_SERINO`, `SERVIS_SOZLESME`, `SERVIS_SOZLESME_URUN`,
`SERVIS_FIS_ISLEMLERI`, `SERVIS_FIS_PERSONEL`, `TEKNIKDESTEK`). Proje tarafında Wolvox'ta proje tablosu yok (yalnız CRM menüsünde
"Proje ve Satış Takip" ekranları; tabloları şemada bulunamadı); proje modeli Sonka'nın kendi yapısıyla büyütülür.

### A. Cihaz kartı (10a.1-10, 10b.24, 10c.8)
- `CustomerDevice`'a ekle (Wolvox `CARI_SERVIS`: `URUN_ADI`, `MARKASI`, `MODELI`, `SERI_NO`, `BLSTKODU`, `AKTIF`): `kind` (CIHAZ | ARITMA_SISTEMI),
  `brand`, `model`, `capacity`, `specs` (metin), `installedAt`, `commissionedAt`, `warrantyStart`, `warrantyEnd`, `maintenanceMonths`, `active`, `note`.
- `updateCustomerDevice` action; ekleme formunda kurulum adresi seçimi; montaj işi bitince (`lib/finishWork.ts`) kurulum tarihi boşsa doldurulsun.
- Cihaz sayfası `/musteriler/[id]/cihaz/[deviceId]`: bilgiler, o cihazın iş emirleri (`customerDeviceId`), bakımlar, dokümanlar, bileşenler.
- Yeni `DeviceComponent` (cihaz, ürün, ad, değişim periyodu ay, son değişim, sıradaki tarih): arıtma aşamaları / filtreler. İşte o ürün kalemi
  "Yapıldı" olunca son değişim güncellenir (10a.2, 10b.22). Hatırlatma isteğe bağlı olarak cihaza bağlanır (`MaintenanceReminder.deviceId`).
- Genel `Attachment` modeli (refType, refId, ad, url, tür, yükleyen); `lib/upload.ts` ile pdf / resim. Cihaz ve projede kullanılır (10a.10, 11a.9).

### B. Garanti (10b.13, 10c.6)
- İş açılırken seçilen cihazın `warrantyEnd` ≥ bugün ise `underWarranty` kendiliğinden işaretlensin.
- `WorkOrderItem.warranty` (bool): garantili kalem müşteriye 0, maliyeti kâr raporunda gider olarak kalır.
- Rapor: "Garantisi dolacak cihazlar" (ör. `/musteriler/cihazlar?garanti=60`), Excel.

### C. İş emri alanları (10b.4, 10b.5, 10b.7, 10b.8, 10b.9, 10b.12, 10c.4)
- `WorkOrder`: `priority` enum (DUSUK / NORMAL / YUKSEK / ACIL; Wolvox `TEKNIKDESTEK.ONCELIK`), `requestType` (TALEP / ARIZA / SIKAYET / BAKIM),
  `appointmentAt` + `appointmentEnd` (saatli randevu; Wolvox `RANDEVU_DURUMU`), `startedAt` (Wolvox `SERVIS_FIS_ISLEMLERI.BSL_TARIHI`), `diagnosis` (tespit).
- Yeni / düzenle formu, liste süzgeci ve sıralama (`lib/wo.ts`); detayda ve saha ekranında "İşe başladım" düğmesi (`woEvent` STARTED).
- İş emirleri menüsüne "Geciken" listesi (`LISTS`): plan tarihi geçmiş açık işler; ana sayfa sayacı.
- `PhotoType`'a `BEFORE` / `AFTER`; fotoğraf sınırı ayardan (varsayılan 4 kalsın).
- Servis formunda öncelik, randevu, başlama / bitiş, tespit.

### D. Kalem türü ve servis kârlılığı (10b.14, 10b.15, 10c.10)
- `Service.kind` (ISCILIK / ULASIM / DIGER) ya da `WorkOrderItem.costType`; seed'e "İşçilik" ve "Ulaşım" hizmetleri.
- Servis formu ve iş detayında parça / işçilik / ulaşım ara toplamları (Wolvox `TOPLAM_PARCA_KPB`, `TOPLAM_ISCILIK_KPB`).
- `lib/profit.ts`: dış servis ücreti (`WorkOrderExternal.cost`) maliyete eklensin; kâr raporunda parça / işçilik ayrımı.

### E. Dijital imza (10b.17), dış servis gerekmez
- `WorkOrder.signatureUrl`, `signedName`, `signedAt`; imza PNG'si `lib/upload.ts` ile saklanır.
- İmza çizim bileşeni (canvas, yeni npm paketi olmadan) iş bitirme formuna (`/is-emirleri/[id]` ve `/saha`) ve servis formuna; saha ekranında internetsiz sıraya girer.

### F. Bakım sözleşmesi (10b.20)
- Yeni `MaintenanceContract` (Wolvox `SERVIS_SOZLESME`: `SOZLESME_NO`, `BASLAMA_TARIHI`, `BITIS_TARIHI`, `SORUMLU_PERSONEL`, `TEKNIK_PERSONEL`, `TUTAR`,
  `PERIYODIK_RAKAM` / `PERIYODIK_ZAMAN`, `DURUMU`, `GELECEK_BAKIM_TARIHI`) + `MaintenanceContractDevice` (Wolvox `SERVIS_SOZLESME_URUN` → cihaz).
- `WorkOrder.maintenanceContractId` (Wolvox `SERVIS.BLSOZKODU`); sözleşmeden bakım işi ve hatırlatma üretimi; iş bitince sıradaki bakım tarihi ilerler.
- Ücret cariye: `lib/cari-core.ts` yeni refType `MaintenanceContract`; numara `DocCounter` ("BS").
- Ekranlar: `/periyodik-bakim/sozlesmeler` (liste, yeni, detay), müşteri kartında kutu; yetki `maintenance.manage`.

### G. WhatsApp ile belge paylaşımı (10b.25), dış servis: yalnız pasif bağlantı noktasına kadar
- Servis formu ve fatura için sunucuda PDF (`lib/pdfDocs.ts` kalıbı) ve süreli, imzalı paylaşım linki (`PaymentLink` / portal token deseni).
- Bugünkü gibi `wa.me` ile metin + link (API gerekmez); `PaymentLink.sharedAt` gibi "son paylaşım" işareti.
- WhatsApp Business API için `lib/whatsapp/` arayüzü ve `IntegrationSetting` anahtarı (`WHATSAPP`) kapalı olarak eklenir; SMS sağlayıcı kalıbıyla aynı,
  canlı servise istek kullanıcı anahtar girip açana kadar gitmez.
- Otomatik bakım SMS'i (10b.23) mevcut SMS sağlayıcılarıyla çalışıyor; dokunulmaz.

### H. Proje kartı (11a.2, 11a.4, 11a.6, 11a.7, 11a.8, 11a.9)
- Formda `code` (boşsa `DocCounter` "PRJ" ile), `managerId` (User), `contractAmount`, para birimi.
- Yeni `ProjectBudgetLine` (proje, gider türü, tutar, not) ve `ProjectPhase` (ad, sıra, plan / gerçek başlangıç-bitiş, durum, yüzde);
  kalemler isteğe bağlı aşamaya bağlanır (`ProjectItem.phaseId`).
- Proje sayfasına Bütçe, Aşamalar, Dokümanlar (A'daki `Attachment`) bölümleri.

### I. Belgelere proje bağı (11b.1, 11b.3, 11b.12)
- `projectId` alanı: `Quote`, `Production`, `Invoice`, `LedgerItem` (gelir / gider) ve J'deki sipariş.
- Proje sayfasında "Teklif oluştur", "Üretim fişi aç", "Fatura kes" düğmeleri (proje ve müşteri seçili açılır) ve bağlı belge listeleri.
- Faturalanmış proje geliri cariye iki kez yazılmasın: iş emri / satışta olduğu gibi `syncCari` kuralı.

### J. Satın alma siparişi (11b.2)
- Yeni `PurchaseOrder` + `PurchaseOrderLine` (Wolvox `SIPARIS` / `SIPARISHR`, alış türü `SIPARIS_TURU` ile), `projectId`; siparişten alış faturasına (`lib/purchase.ts`) dönüşüm.
- 8c (satış siparişi) ve 9 (irsaliye) ile ortak tasarlanmalı.

### K. Stok rezervasyonu (11b.4)
- Yeni `StockReservation` (ürün, depo, miktar, proje, durum, tarih); stok ve ürün ekranlarında "rezerve" ve "kullanılabilir" miktar.
- Projede "Kullanılan ürün" eklenince rezervasyondan düşülür; proje kapanınca kalan rezervasyon bırakılır.

### L. Proje gider türleri ve raporu (11b.6-9, 11c.3, 11c.4, 11c.8)
- `ProjectItemType`'a `LABOR_COST`, `INSTALL`, `TRANSPORT`, `OTHER` (ya da `EXPENSE` için `expenseType`); mevcut `LABOR` "İşçilik geliri" diye yeniden adlandırılır. `lib/project.ts` hesapları güncellenir.
- Proje sayfasında türe göre ara toplamlar; `/projeler/rapor`: proje başına malzeme, işçilik, montaj, nakliye, diğer, toplam gider, gelir, kalan alacak, kâr,
  bütçe ve fark; Excel (`sheetResponse`).

### M. Hakediş ve avans (11b.10, 11b.11)
- Yeni `ProjectProgressBill` (no, dönem, tutar ya da yüzde, avans mahsubu, teminat kesintisi, durum, `invoiceId`); numara `DocCounter` ("HK").
- `ProjectCollection.type` (AVANS / HAKEDIS / DIGER) ve hakedişe bağ; proje sayfasında "Avans bakiyesi".
- Hakediş ödemesi cariye `syncCari` ile; mevcut `Earning` (teknisyen hakedişi) ile karıştırılmaması için ad "Proje hakedişi".

Her şema değişikliği `npm run -s db:adim -- <ad>` ile SQL adımına yazılır; demo verisine (`prisma/demo-veri.ts`) örnek eklenir.
