# Müşteri istekleri karşılaştırması: bölüm 5, 6, 12, 13 (2026-12-15)

Kaynak: `planlar/musteri-istekleri.md`. Her madde koddan (Prisma şeması, sayfalar, server action'lar, `lib/`) okunarak değerlendirildi.
Var = kullanıcı bugün arayüzden baştan sona yapabiliyor · Yarım = bir kısmı var · Yok = hiç yok.
Yollar `sonka-uygulama/` altına göredir; `app/(app)/` sayfa yollarında `(app)` kısaltılmadı.

## Özet

| Bölüm | Var | Yarım | Yok | Toplam |
|---|---|---|---|---|
| 5. Kredi kartı ve POS | 1 | 2 | 17 | 20 |
| 6. Fatura ve e-belge | 16 | 13 | 11 | 40 |
| 12. Gelir ve gider | 10 | 7 | 7 | 24 |
| 13. Personel | 0 | 10 | 8 | 18 |
| **Toplam** | **27** | **32** | **43** | **102** |

Kısa tablo: şirket kredi kartı modülü hiç yok; POS yalnız "tahsilatı hangi banka hesabına yaz" seçimi. Fatura tarafı TL satış / alış / iade ve
e-Fatura / e-Arşiv gönderiminde güçlü; döviz, tevkifat, istisna, ihracat, proje ve masraf merkezi yok. Gelir / gider tek bir aylık kalem listesi;
kategori, masraf merkezi, bütçe ve rapor yok. Personel yalnız giriş hesabı (`User`) ve iş / satış bazlı hakediş olarak var.

---

## 5. KREDİ KARTI VE POS YÖNETİMİ

Bugün: `BankAccount` (tür alanı yok) ve `PosDevice` (ad, banka hesabı, terminal no). Kartla tahsilat `paymentTarget` (`lib/ledger.ts`) ile
POS'un bağlı olduğu banka hesabına aynı gün, brüt tutarla `CashMovement` olarak yazılır. Şirketin kendi kredi kartları için model, sayfa, işlem yok.

### 5a. Kart Tanımları
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 5a.1 | Şirket kartları tanımlama | Yok | — (`BankAccount` yalnız vadesiz hesap / POS hesabı) | Kart hesabı türü ya da ayrı model, tanım ekranı |
| 5a.2 | Kart limiti tanımı | Yok | — | Limit alanı (Wolvox `BANKA_HESAP.KREDI_LIMITI`) |
| 5a.3 | Hesap kesim, son ödeme tarihi | Yok | — | Kesim günü, son ödeme günü alanları |
| 5a.4 | Kart kullanıcı tanımlama | Yok | — | Kartı kullanan personel bağı (`userId`) |

### 5b. Kart İşlemleri
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 5b.1 | Taksitli harcama kaydetme | Yok | — | Kart harcama hareketi + taksit satırları |
| 5b.2 | Ekstre işleme | Yok | — | Dönem ekstresi, ekstre içe aktarma / eşleştirme |
| 5b.3 | Borç ödeme kaydı | Yok | — (banka hareketi elle yazılabilir ama karta bağlanmaz) | Banka → kart ödeme hareketi |
| 5b.4 | Harcamayı gider / masraf / proje ile eşleştirme | Yok | — | Harcamada kategori, masraf merkezi, proje alanları |
| 5b.5 | İlgili faturalarla eşleştirme | Yok | — | Harcama ↔ alış / masraf faturası bağı |
| 5b.6 | Kredi kartı iade işlemleri | Yok | — | İade hareketi (kart borcunu azaltır) |

### 5c. POS İşlemleri
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 5c.1 | Müşteri tahsilatı | Var | İş emri, saha, satış, kiralama, `/finans/alacaklar`: "Kredi kartı" + POS seçimi (`Payment.posDeviceId`, `lib/ledger.ts paymentTarget`); online ödeme linki (`PaymentLink`) | Cari ekstreden doğrudan kartla tahsilat yok (`app/actions/cari.ts` yalnız kasa / havale) |
| 5c.2 | Komisyon kaydetme | Yok | — (`PosDevice`'ta oran yok) | Komisyon oranı, valör günü, taksit oranları; komisyon gideri hareketi |
| 5c.3 | İlgili faturalarla eşleştirme | Yarım | Tahsilat iş emrine / satışa bağlı; fatura da aynı iş emrine / satışa bağlı (`Invoice.workOrderIds`, `saleId`) | Doğrudan `Payment` ↔ `Invoice` bağı; elle kesilen faturaya tahsilat |
| 5c.4 | İade, iptal işlemleri | Yarım | İş emri yeniden açma (`reopenWorkOrder`) ve satış iptali (`cancelSale`) tahsilatı `IADE` ters kaydıyla geri alır | Tek tahsilatı / kısmi tutarı iade etme; online ödeme iadesi sağlayıcı panelinden |

### 5d. Kontrol ve Raporlama
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 5d.1 | Güncel kart borç durumu | Yok | — | Kart bakiyesi (hareket toplamı) |
| 5d.2 | Kullanılabilir kart limiti | Yok | — | Limit − borç |
| 5d.3 | Gelecek aylara ait taksitler | Yok | — | Taksit takvimi raporu |
| 5d.4 | Son ödeme tarihi takibi | Yok | — | Liste + ana sayfa uyarısı / bildirim |
| 5d.5 | Kart bazında harcama raporu | Yok | — | Kart × dönem × kategori raporu |
| 5d.6 | POS alacakları ve komisyon raporu | Yok | Kart tahsilatı banka bakiyesine brüt düşer; banka hareketlerinde (`/finans/kasalar/banka/[id]`) yöntem süzgeci yok | Valörde bekleyen POS alacağı, POS bazında brüt / komisyon / net raporu |

---

## 6. FATURA VE E BELGE YÖNETİMİ

Bugün: `Invoice` + `InvoiceLine` (TL, satır indirimi, KDV 0/1/10/20), `DocCounter` sayaçları, satış (`/fatura/yeni`), alış / alış iade / masraf
(`/fatura/alis`), e-Fatura / e-Arşiv gönderimi BirFatura ve EDM ile (`lib/einvoice/`), gelen kutusu ve Kabul / Red. `Invoice`'ta para birimi,
proje, masraf merkezi, tevkifat alanı yok.

### 6a. Fatura Tanımlamaları
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 6a.1 | Fatura seri ve numara tanımlama (2 adet) | Yarım | `/ayarlar/belge-numaralari`, `DocCounter` (seri, önek, basamak, yıllık); aynı türde birden çok sayaç açılabilir | Fatura formunda sayaç / seri seçimi yok, hep varsayılan kullanılır (`takeDocNo` `counterId` alır ama `issueInvoice` geçmiyor) |
| 6a.2 | KDV oranı tanımlama | Yarım | Ürün kartında KDV %; oran listesi kodda sabit (`lib/quoteCalc.ts VAT_RATES = [0,1,10,20]`) | Ayarlardan oran ekleme / kapatma |
| 6a.3 | Tevkifat oranı tanımlama | Yok | — | Tevkifat kodu / oranı tablosu (Wolvox `FATURAHR.TEVKIFAT_ORANI_1/2`) |
| 6a.4 | İstisna kodu tanımlama | Yarım | Tek genel ayar: "KDV %0 satırlarda istisna kodu" (`EFATURA.zeroVatCode`, vars. 351) | Kod listesi; ürün ve satır bazında kod (Wolvox `STOK.KDV_ISTISNA_KODU`, `FATURAHR.ISTISNA_KODU`) |
| 6a.5 | Fatura tasarımı oluşturma | Yarım | Sabit PDF şablonu (`lib/pdfDocs.ts invoicePdf`); resmi görünüm entegratörün | Tasarım / şablon ayarı; e-Arşiv için XSLT yükleme |
| 6a.6 | Logo ve banka bilgisinin faturaya eklenmesi | Yarım | Sonka PDF'inde firma logosu (Ayarlar > Genel) ve varsayılan TL IBAN | Birden çok banka hesabı; resmi UBL'de banka bilgisi (`PaymentMeans`) ve logo yok |

### 6b. Fatura İşlemleri
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 6b.1 | Alış faturası | Var | `/fatura/alis/yeni` (ALIS), `lib/purchase.ts` (stok girişi, cari alacak, AF sayacı) | Dövizli alış; e-Fatura gelen kutusundan alışa çevirme |
| 6b.2 | Satış faturası | Var | `/fatura/yeni`, `/fatura/kesilecek`, `app/actions/invoices.ts issueInvoice` | — |
| 6b.3 | Alış iade faturası | Var | `/fatura/alis/yeni` (ALIS_IADE, stoktan çıkış, cari borç) | — |
| 6b.4 | Satış iade faturası | Var | `/fatura/yeni` tip "İade" (iade edilen fatura no / tarih zorunlu, SI sayacı) | — |
| 6b.5 | Hizmet faturası | Var | Stoksuz satır yazılabilir; iş emrinden hizmetli fatura | Ayrı "hizmet" tipi yok (gerek de yok) |
| 6b.6 | İhracat faturası | Yok | — ("İhraç kayıtlı" tipi farklı bir şey ve AKTİF'te reddediliyor) | İHRACAT senaryosu, döviz, GTİP, teslim şartı, gümrük bilgisi |
| 6b.7 | Tevkifatlı fatura | Yarım | Tip "Tevkifat" seçilir (`InvoiceType.TEVKIFAT`) | Oran / kod ve tutar hesabı yok; entegratöre gönderim reddedilir (`invoices.ts` 192. satır) |
| 6b.8 | İstisnalı fatura | Yarım | Tip "İstisna" seçilir; %0 satıra genel istisna kodu yazılır | Satır bazında kod; ISTISNA tipi entegratöre gönderilemez |
| 6b.9 | Kur farkı faturası | Yok | — (`AccountMovement`'ta döviz alanları var, kullanılmıyor) | Dövizli cari hareketten kur farkı hesaplayıp fatura açma |
| 6b.10 | Dövizli fatura | Yok | — (`Invoice`'ta para birimi / kur yok; UBL'de `currency: "TRY"` sabit) | Para birimi, kur, döviz tutarları (Wolvox `DOVIZ_BIRIMI`, `_DVZ` alanları) |
| 6b.11 | Satıra iskonto | Var | Satış ve alış formunda "İnd. %" (`InvoiceLine.discountPct`) | Tutar olarak iskonto, çoklu iskonto (Wolvox ISK_1..3) |
| 6b.12 | Fatura geneline iskonto | Yok | — | Alt iskonto oranı / tutarı (Wolvox `ISK_ORAN_ALT`, `TOPLAM_ISK_FAT`) |
| 6b.13 | Ödeme vadesi | Var | Satış ve alış formunda vade (`Invoice.dueDate`), cari harekete geçer | Taksitli vade planı |
| 6b.14 | Faturaya proje kodu | Yok | — (`Project.code` var, faturaya bağ yok) | `Invoice.projectId` |
| 6b.15 | Faturaya masraf merkezi | Yok | — | Masraf merkezi tanımı + satır alanı (Wolvox `FATURAHR.MASRAF_MERKEZI`) |
| 6b.16 | TCMB kurlarını otomatik alma | Yarım | Yalnız USD, günde iki kez (`lib/fx.ts`, `/urunler/doviz-kuru`, `ExchangeRate`) | EUR / GBP; faturada kullanılmıyor |
| 6b.17 | Manuel döviz kuru girme | Yarım | `/urunler/doviz-kuru` elle USD kuru (`saveManualRate`) | Diğer dövizler; fatura bazında kur girme |

### 6c. E-belge İşlemleri
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 6c.1 | E-Fatura gönderme ve alma | Var | Kesim + gönderim `lib/einvoice/` (BirFatura, EDM; PASİF modda taklit), gelen kutusu `/fatura/gelen` (`fetchIncoming`) | Yalnız Satış / İade tipi gönderilir; canlı kullanım kullanıcının entegratör hesabına bağlı |
| 6c.2 | E-Arşiv fatura | Var | Alıcı GİB listesinde değilse e-Arşiv (`/fatura/e-arsiv`) | — |
| 6c.3 | E-İrsaliye gönderme ve alma | Yok | — (irsaliye modeli de yok) | İrsaliye modeli, UBL DespatchAdvice, entegratör çağrısı |
| 6c.4 | Alışlarda gider ve proje seçme | Yok | — (`purchase-form.tsx`'te alan yok) | Gider kategorisi, proje, masraf merkezi seçimi |
| 6c.5 | Satışlarda vade belirtme | Var | `/fatura/yeni` "Vade tarihi" | — |
| 6c.6 | Gelen faturayı onaylama / reddetme | Var | `/fatura/gelen` Ticari senaryoda 8 gün içinde Kabul / Red (`answerIncoming`) | — |
| 6c.7 | İptal ve itiraz süreçleri takibi | Yarım | Sonka'da iptal; canlı gönderilmişse "Portaldan iptal ettim" onayı (`cancelInvoice`) | Entegratörden iptal çağrısı; itiraz kaydı ve durumu |
| 6c.8 | Gönderim durumunu görme | Var | `einvStatus`, "Durumu sorgula" (`refreshInvoiceStatus`), "Yeniden gönder", listede "Gönderilemedi" | — |
| 6c.9 | XML ve PDF saklama | Yarım | Resmi PDF / UBL entegratörden anlık indirilir (`app/fatura-pdf/[id]/entegrator`) | Gönderimden sonra dosyaların Sonka'da arşivlenmesi |

### 6d. Kontrol ve Raporlama
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 6d.1 | Alış faturaları listesi | Var | `/fatura/alis` (tür, durum, tarih, arama, toplamlar) | Excel |
| 6d.2 | Satış faturaları listesi | Var | `/fatura/giden`, `/fatura/e-arsiv` (`list.tsx`) | Tek birleşik liste, tarih süzgeci, Excel |
| 6d.3 | İade faturaları listesi | Yarım | Alış iade sekmesi var; satış iadeleri giden listesinde "Tür" sütunuyla karışık | Satış iade süzgeci / birleşik iade listesi |
| 6d.4 | KDV tutarları raporu | Yok | — (`InvoiceLine.vatRate`, `vat` hazır) | Dönem × oran × alış / satış KDV raporu (Wolvox `TF_FaturaKDVAnaliziF`) |
| 6d.5 | Gönderilemeyen faturalar | Var | Giden listelerde "Hatalı" sekmesi (`einvStatus = HATA`) | — |
| 6d.6 | Onay bekleyen faturalar | Yarım | `/fatura/gelen` satırında Kabul / Red düğmesi | "Yanıt bekleyen" süzgeci / sayacı |
| 6d.7 | İptal edilen faturalar | Var | "İptal" sekmesi (giden), alışta durum süzgeci | — |
| 6d.8 | Faturalanmamış irsaliyeler | Yok | — (irsaliye yok; benzeri "Fatura kesilecekler" iş emri / satış için) | İrsaliye modülü (bölüm 9) |

---

## 12. GELİR VE GİDER YÖNETİMİ

Bugün: `/finans/gelir-gider` aylık ekran, `LedgerItem` (tür, başlık, tutar, ay, son ödeme, tekrarlı, ödendi + kasa). Kalem adı serbest metin
(öneri listesi: kira, elektrik, su, doğalgaz, internet, telefon, SGK, yakıt...). `category` alanı ekranda "Açıklama" olarak serbest metin.
Masraf faturası (`/fatura/alis`, MASRAF) ayrı yaşar, gelir / gider ekranına girmez.

### 12a. Gelir ve Gider Tanımlamaları
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 12a.1 | Gelir kategorileri | Yarım | Serbest metin kalem + öneri listesi (`INC_SUGGEST`) | Tanımlı kategori tablosu ve ekranı |
| 12a.2 | Gider kategorileri | Yarım | Serbest metin kalem + öneri listesi (`EXP_SUGGEST`) | Tanımlı kategori tablosu ve ekranı |
| 12a.3 | Masraf merkezi tanımlama | Yok | — | Masraf merkezi modeli ve ekranı |
| 12a.4 | Düzenli gelir / gider kalemleri | Var | "Her ay tekrarlanır" işareti (`LedgerItem.recurring`) | — |
| 12a.5 | Aylık gider bütçesi | Yok | — | Bütçe modeli (ay × kategori) |

### 12b. Gider İşlemleri
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 12b.1 | Personel giderleri | Yarım | Hakediş ödemesi (`/finans/hakedisler`); serbest kalem "Ek maaş", "SGK primi" | Personele bağlı maaş / SGK gideri (bkz. 13) |
| 12b.2 | Yemek ve ulaşım | Var | `/finans/gelir-gider` serbest kalem | Kategori olmadığı için raporlanamaz |
| 12b.3 | Kira | Var | Aynı ekran (öneride "İşyeri kirası") | Aynı |
| 12b.4 | Elektrik, su, doğalgaz | Var | Aynı ekran (önerilerde var) | Aynı |
| 12b.5 | Araç ve yakıt | Var | Aynı ekran ("Yakıt", "Araç kirası") | Araç bağı yok; kategori yok |
| 12b.6 | Telefon ve internet | Var | Aynı ekran | Aynı |
| 12b.7 | Pazarlama ve reklam | Var | Aynı ekran (serbest metin) | Aynı |
| 12b.8 | Sigorta | Var | Aynı ekran (serbest metin) | Aynı |
| 12b.9 | Bakım ve onarım | Var | Aynı ekran (serbest metin) | Aynı |
| 12b.10 | Belge / fiş görseli ekleme | Yok | — (`LedgerItem`'da dosya alanı yok; `lib/upload.ts` hazır) | Ek dosya alanı ve yükleme |
| 12b.11 | Giderleri projelere dağıtma | Yarım | Proje sayfasında projeye özel "Masraf" kalemi (`ProjectItem` EXPENSE) | Genel gideri bir / birkaç projeye oranla dağıtma |
| 12b.12 | Düzenli giderde otomatik kayıt | Yarım | "Bu aya aktar" düğmesi (`copyRecurringItems`) elle | Zamanlayıcıyla ay başında kendiliğinden açma (`lib/jobs.ts`) |

### 12c. Kontrol ve Raporlama
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 12c.1 | Günlük gelir / gider raporu | Yarım | `/finans/gunluk-kasa` (yalnız nakit kasa hareketleri) | Gün bazında tüm gelir / gider |
| 12c.2 | Aylık gelir / gider raporu | Var | `/finans/gelir-gider?ay=` (işlerden kâr + proje + diğer gelir − gider) | Excel |
| 12c.3 | Yıllık gelir / gider raporu | Yarım | `/finans/kar` tarih aralığı alır ama yalnız iş / satış kârı | Gider kalemleri dahil yıllık / ay ay özet |
| 12c.4 | Gider kategorisi bazında rapor | Yok | — | Kategori tablosu + rapor |
| 12c.5 | Masraf merkezi bazında rapor | Yok | — | Masraf merkezi + rapor |
| 12c.6 | Bütçe / gerçekleşen karşılaştırması | Yok | — | Bütçe + rapor |
| 12c.7 | Önceki dönem karşılaştırması | Yok | Yalnız ay ileri / geri gezinme | Yan yana dönem karşılaştırma |

---

## 13. PERSONEL YÖNETİMİ

Bugün: personel = giriş hesabı (`User`: ad, e-posta, cep, şube, rol, aktif). Teknisyene otomatik kasa ve araç deposu açılır. Ücret tarafında
yalnız iş / satış bazlı hakediş (`Earning`, `EarningLine`; `/finans/hakedisler`). Wolvox'ta da personel kartı `SIRKET.FDB PERSONEL`
(ad, soyad, sicil no, telefon, cep, e-posta, adres, banka adı, banka no) ile sınırlı; bordro / izin tablosu şemada yok (İK modülü ayrı olabilir, doğrulanmadı).

### 13a. Personel Tanımlamaları
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 13a.1 | Personel kartı | Yarım | `/ayarlar/kullanicilar` (kullanıcı = personel) | Girişi olmayan personel açılamaz (şifre zorunlu); özlük kartı yok |
| 13a.2 | İletişim bilgileri | Yarım | E-posta (giriş adı), cep | Adres, ev telefonu, acil durum kişisi |
| 13a.3 | Departman ve görev | Yarım | Şube (`Branch`) ve rol (`Role`, yetki grubu) | Departman ve görev unvanı |
| 13a.4 | İşe giriş / çıkış tarihi | Yok | — (yalnız `createdAt`, `isActive`) | Giriş / çıkış tarihleri |
| 13a.5 | Maaş bilgisi | Yok | — | Maaş tutarı, tür (net / brüt), geçerlilik tarihi |
| 13a.6 | Banka bilgileri | Yok | — | Banka, IBAN (Wolvox `BANKA_ADI`, `BANKA_NO`) |
| 13a.7 | Özlük belgeleri / görsel | Yok | — | Belge yükleme ve saklama |

### 13b. Personel İşlemleri
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 13b.1 | Maaş ödemesi | Yarım | Hakediş ödemesi kasadan / bankadan (`payEarnings`); serbest gider kalemi | Maaş tahakkuku ve personele bağlı ödeme |
| 13b.2 | Personel avansı | Yok | — | Avans hareketi, maaştan mahsup |
| 13b.3 | Personel masrafı | Yarım | İş emri hakedişinde "yol" gibi özel satır (`EarningLine`) | Ayrı masraf fişi (personelin cebinden yaptığı harcama) |
| 13b.4 | Prim ve ek ödeme | Yarım | İş, satıcı, satış primi otomatik (`Earning`); Excel'den hakediş yükleme (`/finans/hakedisler/yukle`) | İşe bağlı olmayan tek ek ödemeyi ekrandan girme |
| 13b.5 | Fazla mesai | Yarım | Hakediş özel alanına "fazla mesai" tutarı yazılabilir | Saat × ücret kaydı |
| 13b.6 | Yıllık izin takibi | Yok | — | İzin kaydı, hak ediş |
| 13b.7 | Kullanılan / kalan izin | Yok | — | İzin bakiyesi ekranı |
| 13b.8 | Zimmet kaydı | Yarım | Teknisyen araç deposu (stok zimmeti gibi çalışır) | Demirbaş zimmeti (veriliş / iade tarihi, seri no) |

### 13c. Kontrol ve Raporlama
| No | Madde | Durum | Bugün nerede | Eksik olan |
|---|---|---|---|---|
| 13c.1 | Personel bazında ödeme geçmişi | Yarım | `/finans/hakedisler` personel + ay + durum süzgeci, Excel | Maaş, avans, masraf dahil tek geçmiş |
| 13c.2 | Personel avans bakiyesi | Yok | — | Avans modeli + bakiye |
| 13c.3 | Aylık personel maliyeti | Yarım | Hakediş aylık toplamı (personel bazında) | Maaş + SGK + prim + mesai toplamı |

---

## Yapılacaklar

Kurallar: para her zaman hareketle (`CashMovement`, `AccountMovement`), her şema değişikliği `npm run -s db:adim` ile SQL adımı, yeni ekranlarda
`requirePerm` + `audit`. Dış servis gerektirenler yalnız **pasif bağlantı noktasına** kadar yapılır (veri modeli, ekran, UBL / dosya üretimi,
sağlayıcı arayüzü ve sahte yanıtla test); canlı çağrı kullanıcı ayar girip açınca.

### A. Kredi kartı ve POS (5a–5d)
1. `BankAccount`'a `kind` (`VADESIZ` | `KREDI_KARTI`) ve kart alanları: `creditLimit`, `statementDay`, `dueDay`, `cardHolderUserId`, `last4`
   (yalnız son 4 hane; kart numarası asla saklanmaz). Wolvox `BANKA_HESAP.HESAP_TURU`, `KREDI_LIMITI`. Ekran: `/ayarlar/odeme` kart formu. → 5a.1–5a.4
2. Yeni `CardTransaction` (Wolvox `KREDI_KARTI`: `TARIHI`, `TUTARI`, `TUTAR_BORC/ALACAK`, `SONODEME_TARIHI`, `BAG_NO`): `bankAccountId`, `date`,
   `kind` (HARCAMA | ODEME | IADE | FAIZ_MASRAF), `amount`, `groupNo` + `installmentNo/Count`, `statementMonth`, `dueDate`, `categoryId`,
   `costCenterId`, `projectId`, `invoiceId`, `ledgerItemId`, `note`, `attachmentUrl`. Taksitli harcama tek formda N satır açar. → 5b.1, 5b.4–5b.6
3. Sayfalar `/finans/kredi-kartlari` (kart listesi: borç, limit, kullanılabilir, son ödeme) ve `/finans/kredi-kartlari/[id]` (dönem ekstresi,
   harcama / iade / ödeme formları, "Ekstreyi kapat"). Borç ödemesi: banka hesabından `CashMovement` (kind `KK_ODEME`) + kart hareketi. Action dosyası `app/actions/cards.ts`. → 5b.2, 5b.3, 5d.1–5d.5
4. Ekstre içe aktarma: Excel'den (`read-excel-file`, mevcut `lib/sheetRead*.ts`) eşleştirme önizlemesi. **Banka API'si dış servis**: yalnız içe aktarma arayüzü. → 5b.2
5. Son ödeme takibi: ana sayfa kartı + `lib/jobs.ts`'e günlük kontrol, web-push bildirimi. → 5d.4
6. `PosDevice`'a `commissionRate`, `valorDays`, taksit oranı tablosu `PosRate` (taksit sayısı, oran, gün) (Wolvox `BANKA_POS_DETAY`: `VADE_ORANI`,
   `VADE_GUNU`, `TAKSIT_SAYISI`; `BANKA_POS_DETAY_VADE`). Kart tahsilatında brüt tutar banka yerine "POS alacağı" olarak bekler, valör günü
   gelince (zamanlayıcı) net tutar bankaya, komisyon gider hareketi olarak yazılır. → 5c.2, 5d.6
7. `Payment`'a `invoiceId` (isteğe bağlı) ve faturadan tahsilat; tek tahsilatı / kısmi tutarı iade eden `refundPayment` action (`IADE` ters kaydı).
   Online ödemenin sağlayıcıda iadesi **dış servis** (Ödeal / PayTR / iyzico iade API'si): yalnız "sağlayıcıda iade edildi" işareti. → 5c.3, 5c.4
8. Rapor `/finans/pos`: POS × dönem brüt / komisyon / net, valörde bekleyen; Excel. → 5d.6

### B. Fatura ve e-belge (6a–6d)
1. Tanımlar: `VatRate` (oran, aktif) ya da ayar (`VAT_RATES` sabitini kaldır); `WithholdingCode` (GİB tevkifat kodu, oran pay / payda) ve
   `ExemptionCode` (KDV istisna kodu, açıklama). Kod listeleri GİB kod listesinden girilir; içerik **doğrulanmadı** işaretiyle. Ekran `/ayarlar/fatura-tanimlari`. → 6a.2–6a.4
2. `Product.vatExemptionCode` (Wolvox `STOK.KDV_ISTISNA_KODU`); `InvoiceLine`'a `exemptionCode`, `withholdingCode`, `withholdingRate`, `withholdingAmount`
   (Wolvox `FATURAHR.ISTISNA_KODU`, `TEVKIFAT_ORANI_1/2`), `costCenterId` (`FATURAHR.MASRAF_MERKEZI`), `projectId`. Formlarda (`invoice-form.tsx`,
   `purchase-form.tsx`) alanlar ve canlı hesap (`lib/quoteCalc.ts lineCalc` tevkifatlı). → 6b.7, 6b.8, 6b.14, 6b.15, 6c.4
3. `Invoice`'a `currency`, `fxRate`, `fxDate`, döviz toplamları (Wolvox `DOVIZ_BIRIMI`, `_DVZ` alanları), `projectId`, `counterId` (seri seçimi),
   genel iskonto `discountPct` / `discountAmount` (Wolvox `ISK_ORAN_ALT`, `TOPLAM_ISK_FAT`). Cari hareket `AccountMovement.fx*` alanlarına yazılır. → 6a.1, 6b.10, 6b.12
4. `ExchangeRate`'e `currency` sütunu; TCMB'den USD + EUR + GBP (`lib/fx.ts`), fatura tarihine göre kur önerisi, faturada elle kur. → 6b.16, 6b.17
5. Kur farkı faturası: dövizli faturanın tahsilatındaki kur farkını hesaplayıp satış / alış faturası taslağı açan action (`app/actions/invoices.ts`). → 6b.9
6. UBL (`lib/einvoice/ubl.ts`, `build.ts`): `WithholdingTaxTotal`, satır istisna kodu, `DocumentCurrencyCode` + `PricingExchangeRate`, genel iskonto
   (`AllowanceCharge`), `PaymentMeans` (IBAN), İHRACAT profili (GTİP, teslim şartı, gümrük). TEVKIFAT / ISTISNA / IHRACAT tiplerinin engelini kaldır.
   **Entegratör (BirFatura / EDM) dış servis**: sahte yanıtla test (`scripts/efatura-test.ts`), canlı doğrulama kullanıcıda. → 6b.6–6b.8, 6a.6
7. Fatura tasarımı: Ayarlar'da PDF seçenekleri (logo konumu, renk, gösterilecek banka hesapları, alt not) `lib/pdfDocs.ts`; e-Arşiv XSLT dosyası yükleme
   ve UBL'e ekleme (**entegratör tarafı**). → 6a.5, 6a.6
8. e-İrsaliye: `Despatch` + `DespatchLine` modeli (Wolvox `IRSALIYE` / `IRSALIYEHR`; bölüm 9 ile ortak), irsaliyeden fatura, UBL DespatchAdvice
   üretimi ve sağlayıcı arayüzüne `sendDespatch` / `fetchIncomingDespatch` (**entegratör dış servis**, pasif). → 6c.3, 6d.8
9. İptal / itiraz: sağlayıcı arayüzüne e-Arşiv iptal çağrısı (pasif), `Invoice`'a `objectionAt`, `objectionNote`, `objectionStatus`; "İtirazlar" sekmesi. → 6c.7
10. Arşiv: gönderim başarılı olunca resmi PDF + UBL XML'i `uploads/fatura/` altına indirip `Invoice.pdfUrl`, `xmlUrl` olarak sakla (yalnız AKTİF'te çalışır). → 6c.9
11. Listeler ve raporlar: giden listeye tarih süzgeci + Excel ve birleşik satış listesi; "İadeler" sekmesi (IADE + ALIS_IADE); gelen kutusunda "Yanıt bekleyen"
    sekmesi; yeni `/fatura/kdv-raporu` (`InvoiceLine` dönem × oran × alış / satış, tevkifat dahil; Excel). → 6d.2–6d.4, 6d.6
12. Gelen e-Faturayı alış belgesine çevirme (DURUM'da bekleyen iş): gelen kutusundan `docType = ALIS` taslağı, cari ve satır eşleştirme. → 6c.1, 6c.4

### C. Gelir ve gider (12)
1. `FinanceCategory` (kind GELIR | GIDER, ad, üst kategori, aktif; Wolvox `MM_GIDER`: `GIDER_KODU`, `GIDER_TANIMI` örneği) ve müşterinin başlıklarıyla
   ilk kurulum: personel, yemek ve ulaşım, kira, elektrik-su-doğalgaz, araç ve yakıt, telefon ve internet, pazarlama ve reklam, sigorta, bakım ve onarım.
   `LedgerItem.categoryId` (eski `category` metni korunur). Ekran `/finans/tanimlar`. → 12a.1, 12a.2, 12b.1–12b.9
2. `CostCenter` (kod, ad, aktif); `LedgerItem`, `InvoiceLine`, `CardTransaction` bağlanır. → 12a.3
3. `LedgerAllocation` (ledgerItemId, projectId | costCenterId, oran / tutar); gider formunda "Projelere dağıt"; proje sayfasında dağıtılan giderler kâra girer. → 12b.11
4. `LedgerItem.attachmentUrl` (ya da genel `Attachment` modeli: entity, entityId, url) `lib/upload.ts saveUpload(..., "image+pdf")` ile. → 12b.10
5. Tekrarlanan kalemler: `recurringDay` alanı ve `lib/jobs.ts` aylık görevi (`copyRecurringItems` mantığı). → 12b.12
6. `Budget` (ay, kategori, isteğe bağlı masraf merkezi, tutar) ve bütçe ekranı. → 12a.5
7. Rapor `/finans/gelir-gider/rapor`: gün / ay / yıl, kategori ve masraf merkezi kırılımı, bütçe ↔ gerçekleşen, önceki dönem ve geçen yıl aynı ay;
   kaynaklar `LedgerItem` + işlenmiş MASRAF faturaları + hakediş ödemeleri + kart harcamaları + maaş (D); Excel `lib/csv.ts sheetResponse`. → 12c.1–12c.7

### D. Personel (13)
1. `Employee` (Wolvox `SIRKET.FDB PERSONEL` alanları: ad, soyad, sicil no, telefon, cep, e-posta, adres, banka adı, IBAN) + `department`, `title`,
   `startDate`, `endDate`, `annualLeaveDays`, isteğe bağlı `userId` (giriş hesabı olmayan personel de açılır). `Department` tablosu.
   Ekranlar `/personel`, `/personel/[id]`; yeni yetkiler `hr.view`, `hr.manage`, `hr.salary` (maaş görünürlüğü ayrı). → 13a.1–13a.4, 13a.6
2. `EmployeeSalary` (tutar, net / brüt, geçerlilik başlangıcı) geçmişli. Bordro / SGK hesabı yapılmaz; brüt-net ve SGK işveren payı elle girilir
   (**SGK / e-Bildirge dış servis**, kapsam dışı). → 13a.5
3. `EmployeeDocument` (tür, dosya, geçerlilik sonu) `uploads/personel/`, yalnız `hr.manage` görür. → 13a.7
4. `EmployeeMovement` (personel carisi): MAAS_TAHAKKUK, MAAS_ODEME, AVANS, AVANS_MAHSUP, MASRAF, PRIM, EK_ODEME, FAZLA_MESAI (saat, ücret);
   ödeme olanlar `CashMovement` ile kasadan / bankadan; bakiye hareket toplamı. Hakediş ödemeleri bu geçmişte de görünür. Gider tarafı C1'deki
   "personel" kategorisine yansır. → 13b.1–13b.5, 12b.1
5. `LeaveRecord` (tür: yıllık, mazeret, rapor, ücretsiz; başlangıç, bitiş, gün) ve kalan izin = hak − kullanılan (yasal hak tablosu **doğrulanmadı**,
   gün sayısı elle girilir). → 13b.6, 13b.7
6. `AssetAssignment` (demirbaş adı, seri no, isteğe bağlı ürün, veriliş / iade tarihi, not). → 13b.8
7. Raporlar: personel ödeme geçmişi, avans bakiyeleri, aylık personel maliyeti (maaş + prim + hakediş + mesai + SGK); Excel. → 13c.1–13c.3

### Dış servis gerektirenler (yalnız pasif bağlantı noktası)
- e-Fatura / e-Arşiv / e-İrsaliye entegratörü (BirFatura, EDM): yeni tipler, iptal, e-İrsaliye, XSLT, arşiv indirme (B6–B10).
- Banka: kredi kartı ekstresi ve POS hesap hareketi API'si (A4, A6). Önce Excel içe aktarma.
- Online ödeme sağlayıcısı iadesi (Ödeal, PayTR, iyzico) (A7).
- SGK / e-Bildirge, bordro (D2): kapsam dışı, elle giriş.
- WhatsApp bu bölümlerde gerekmiyor; son ödeme hatırlatması web-push ile yapılır.
