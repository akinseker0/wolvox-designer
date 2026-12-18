# Fatura uygunluk kontrolü (VUK, TTK, GİB) — 2026-12-18

Sonka'nın kestiği satış faturasının yasal alanlarla karşılaştırması. Resmi belge entegratörün düzenlediği e-Fatura / e-Arşiv'dir
(UBL-TR XML; görüntüsü entegratörün ya da Sonka'nın XSLT şablonu). Sonka PDF'i bilgilendirme amaçlıdır ve altında bu yazar.

**Kesin onay**: entegratörün test ortamında deneme faturası kesilmesi ve firmanın mali müşavirinin incelemesi. Bu liste onun yerine geçmez.

## Kaynaklar ve erişim notu
Bu çalışma ortamından mevzuat.gov.tr, gib.gov.tr ve ebelge.gib.gov.tr açılamadı. Okunan kaynaklar:
- VUK md. 230 metni: GİB özelgesi (İstanbul VDB, 06.03.2013, 328 sayılı) içinde aktarılan hâli. Resmî metin: mevzuat.gov.tr 213 sayılı Kanun.
- TTK md. 39/2: lexpera kopyası; faturayı kapsadığı Ticaret Bakanlığı'nın 28.11.2013 duyurusundan (ticaret.gov.tr). Resmî metin: mevzuat.gov.tr 6102 sayılı Kanun.
- 509 sıra no VUK Genel Tebliği (güncel hâli, IV.1.3 e-Fatura ve IV.2.3 e-Arşiv zorunlu bilgileri): alomaliye kopyası.
- GİB Karekod Standardı Kılavuzu v1.0 (Şubat 2023) §2.1–2.2, GİB Elektronik Arşiv Kılavuzu v1.13 §6, e-Arşiv Başvuru Kılavuzu §5.1: TÜRMOB'daki kopyaları.
- UBL-TR şema ve şematron paketi indirilemedi: **örnek XML GİB şemasıyla doğrulanmadı.**

## Alan alan durum

| Gereken | Kaynak | Durum |
|---|---|---|
| Düzenleme tarihi | VUK 230/1, 509 IV.1.3-a | Var (IssueDate, IssueTime) |
| Seri ve sıra no (3 harf + yıl + 9 hane) | VUK 230/1, 231/1; Karekod Kılavuzu §2.1 | Var; numarayı entegratör verir |
| Satıcı adı/unvanı, iş adresi, vergi dairesi, VKN | VUK 230/2, 509-b | Var; canlı kesimde eksikse fatura kesilmez (Ayarlar > Genel) |
| Alıcı adı/unvanı, adresi, varsa vergi dairesi ve no | VUK 230/3, 509-c | Var; vergi no yoksa e-Arşiv'de 11111111111 |
| Malın/işin nevi, miktarı, fiyatı, tutarı | VUK 230/4, 509-ç | Var |
| Vergi türü, oranı, tutarı | 509-ç | Var (oran başına KDV, istisna ve tevkifat kodları) |
| Teslim tarihi ve irsaliye no | VUK 230/5, 509-d | **Eklendi**: irsaliyeden kesilen faturada irsaliye no ve sevk tarihi (UBL DespatchDocumentReference, PDF, şablon). İrsaliyesiz teslimde "irsaliye yerine geçer" ibaresi yok (doğrulanmadı) |
| Karekod | 509-e; Karekod Kılavuzu §2.1–2.2 | **Eklendi**: Sonka XSLT şablonunda, kılavuzdaki anahtarlarla. Entegratörün kendi şablonu kullanılıyorsa karekodu entegratör koyar |
| ETTN | 509, UBL-TR | Var (UUID; PDF ve şablonda seçmeli) |
| Ticaret unvanı, işletme merkezi | TTK 39/2 | Var (firma adı ve adresi) |
| MERSİS no (ticaret sicil no yerine) | TTK 39/2; Ticaret Bakanlığı 28.11.2013 | **Eklendi**: Ayarlar > Genel; UBL (PartyIdentification MERSISNO), PDF ve şablon. Şema kodu doğrulanmadı |
| Ticaret sicil no | TTK 39/2 | **Eklendi** (seçmeli; TICARETSICILNO). Şema kodu doğrulanmadı |
| İnternet sitesi | TTK 39/2 (yalnız bağımsız denetime tabi sermaye şirketleri) | Var (girildiyse) |
| e-Arşiv: "e-Arşiv Fatura" başlığı | — | Var; GİB logosu zorunluluğu okunan kaynaklarda bulunamadı (doğrulanmadı) |
| e-Arşiv: "e-Arşiv izni kapsamında elektronik ortamda iletilmiştir" | e-Arşiv Başvuru Kılavuzu §5.1.3–5.1.4 | **Eklendi**: faturada "e-Arşiv gönderim şekli" (Kâğıt / Elektronik) seçilir; e-Arşiv ve Elektronik ise UBL notuna, PDF altına ve şablona yazılır. Gönderim şeklinin UBL'deki entegratör alanı doğrulanmadı (EDM'de yalnız not) |
| e-Arşiv: düzenleme saati (saat:dakika) | e-Arşiv Başvuru Kılavuzu §5.1.3 | **Eklendi**: e-Arşivde tarih yanında saat:dakika (PDF ve şablon) |
| e-Arşiv internet satışı: web adresi, ödeme şekli/tarihi, gönderim tarihi, taşıyıcı, "Bu satış internet üzerinden yapılmıştır." ibaresi, iade bölümü | 509 IV.2.4.5; Elektronik Arşiv Kılavuzu 3.3.2.13; Başvuru Kılavuzu §5.1.4 | **Eklendi (seçmeli)**: faturada "İnternet satışı" kutusu; işaretlenmezse fatura eskisi gibi. İşaretlenince alanlar zorunlu, ibare ve iade bölümü PDF'e ve şablona yazılır. UBL'de: ibare ve özet not (cbc:Note), web adresi satıcının WebsiteURI'si, taşıyan ve gönderim tarihi cac:Delivery (CarrierParty, ActualDespatchDate), ödeme cac:PaymentMeans (kod 48/42/10/ZZZ, ödeme tarihi). Bu eşleme ve kodlar entegratörle doğrulanmadı; EDM başlığında INTERNETSALES işaretlenir |
| UBL-TR şema / şematron | GİB paketi | Denenmedi (paket indirilemedi) |

## XSLT kod ekranı (2026-12-18)
- Ayarlar > Fatura tasarımı altında: şablonu kodla değiştirme, yanında örnek faturaya uygulanmış önizleme (e-Arşiv, internet satışı, e-Fatura örnekleri; satıcı Ayarlar > Genel'den).
- İki ekran: "Hazır şablon kullan" (seçenekler) ve "XSLT tasarım" (kod). Birden fazla XSLT tasarımı kaydedilir; "Tasarımlar"dan biri faturada kullanılır (indirilen dosya ve "faturaya göm" onu kullanır). Hiçbiri seçili değilse hazır şablon kullanılır.
- XSLT kodu ayrı yetkiye bağlı (`invoice.xslt`) ve telefondan açılmaz.
- Karekod, ETTN, fatura no, tarih, taraflar, satırlar, KDV, ödenecek tutar ve notlar şablonda yoksa uyarı verir (kayıt engellenmez). Varsayılan şablonda hepsi var.

## Eklenenlerin yeri
- İnternet satışı / gönderim şekli: `lib/saleInfo.ts` (alanlar, ibareler, kaynak notları), `lib/invoiceRead.ts` readSaleInfo (denetim), `app/(app)/fatura/invoice-form.tsx`, `lib/einvoice/build.ts` saleNotes, `lib/einvoice/ubl.ts` internetDelivery / internetPayment, `lib/einvoice/xslt.ts`, `lib/invoiceView.ts`.
- XSLT kod ekranı: `app/(app)/ayarlar/fatura-tasarimi/xslt-editor.tsx`, denetim `lib/einvoice/xsltCheck.ts`, önizleme motoru `lib/einvoice/xsltEngine.ts`, kayıtlı tasarımlar `lib/einvoice/xsltData.ts`, yetki ve telefon denetimi `lib/einvoice/xsltAccess.ts`, `lib/phone.ts`.
- MERSİS / sicil no: `app/(app)/ayarlar/genel`, `lib/company.ts`, `lib/einvoice/manager.ts` (companyParty), `lib/einvoice/ubl.ts`, `lib/quoteData.ts` (PDF'ler).
- İrsaliye: `lib/waybill-core.ts` despatchRefs (fatura satırının "WB:" kaynağı), `lib/einvoice/manager.ts` outFor, `lib/invoiceView.ts`.
- Karekod: `lib/einvoice/xslt.ts`; betik `lib/einvoice/qrcodeJs.ts`, `scripts/karekod-paket.mjs` ile mevcut qrcode paketinden üretilir.
  Karekod tarayıcıda betikle çizilir; entegratör görüntüleyicisi betik çalıştırmıyorsa çıkmaz (entegratör testinde bakılmalı).
