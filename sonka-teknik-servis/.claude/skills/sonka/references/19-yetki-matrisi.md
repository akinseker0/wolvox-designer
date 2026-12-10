# Roller ve yetki matrisi (canlı ekran /ayarlar/roller'dan doğrulandı)

Varsayılan roller (kod): SUPERADMIN (her şey), SALES (Satış), TECHNICIAN (Teknisyen), PARTNER (yalnız kendi tahsilat ekranı; yetki tablosunda sütun olarak görünmez).
Rol listesi sütunları: Rol, Kod, Açıklama, Kullanıcı sayısı, İşlemler (Düzenle, Yetkiler, Kopyala → /ayarlar/roller/yeni?kopya=<id>). Süperadmin ve Partner kopyalanamaz.
Yetki tablosu: satır = yetki (grup başlıklı), sütun = rol, hücre = checkbox; Süperadmin sütunu sabit "Var". "Yetkileri kaydet" tüm rolleri birlikte kaydeder; değişiklik o roldeki herkese anında uygulanır.
Rol detay: /ayarlar/roller/<id> (tek rolün yetkilerini aç/kapa).

Aşağıda S = Satış varsayılanında açık, T = Teknisyen varsayılanında açık. Önerilen kod adları (anahtar) bizim tahminimizdir.

## Personel türü
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| staff.technician | Saha personeli (teknisyen) | İş emri atanabilir; araç deposu ve kasası açılır; canlı takipte ve teknisyen listelerinde görünür | | ✓ |
| staff.sales | Satış temsilcisi | İş emrinde satıcı, görev sorumlusu ve potansiyel müşteri dağıtımında seçilebilir | ✓ | |

## Müşteriler
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| customers.view | Müşterileri görüntüle | Liste, arama, müşteri kartı, harita | ✓ | |
| customers.edit | Müşteri ekle / düzenle | Adres ve cihaz ekleme dahil | ✓ | |
| customers.delete | Müşteri sil | | | |
| customers.deleteSub | Müşterinin cihazını / ek adresini sil | | | |
| customers.export | Müşteri listesini Excel'e aktar | | | |
| sms.send | SMS gönder | Tek kişiye, toplu, periyodik bakım | | |
| pbx.clickToCall | Santralden müşteriyi ara (tıkla-ara) | Önce kullanıcının cep telefonu çalar, açınca müşteriye bağlanır | | |
| pbx.dialAny | Santral → Numara ile ara | Kayıtlı olmayan numaraları da arar; görüşmede yeni müşteri kaydeder | | |
| pbx.maintenanceCalls | Santral → Bakım aramaları | Bakımı gelenleri sırayla arar, sonucu yazar, randevuyu iş emrine çevirir | | |
| pbx.satisfactionCalls | Santral → Memnuniyet aramaları | İşi tamamlananları arar, memnuniyet/sorun yazar | | |
| pbx.recordings | Santral arama kayıtları ve ses kayıtları | Müşteri/iş emrinde aramalar, süreler, ses kaydı dinleme | | |

## Potansiyel müşteriler (dış arama)
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| leads.callOwn | Kendisine verilen potansiyel müşterileri ara | Sonuç, randevu, müşteriye çevirme | ✓ | |
| leads.manage | Potansiyel müşteri listelerini yönet | Excel yükleme, dağıtma, herkesin aramalarını görme | | |

## İş emirleri
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| workorders.viewAll | Tüm iş emirlerini görüntüle | Liste, detay, harita | ✓ | |
| workorders.export | İş emirlerini Excel'e aktar | | ✓ | |
| workorders.own | Kendine atanan işler | Yalnız kendi açık işlerini görür ve bitirir | | ✓ |
| workorders.create | Yeni iş emri aç | Toplu Excel ile ekleme dahil | | |
| workorders.edit | İş emri düzenle | | ✓ | |
| workorders.assign | Teknisyen ata / merkeze al | Toplu atama, iptal, erteleme dahil | | |
| workorders.items | İş kalemleri ve fiyatları | Kalem ekle/çıkar, fiyat değiştir | | |
| workorders.complete | İşi tamamla / yeniden aç | Teknisyen hakedişini tanımlama | | |
| workorders.fixEarnings | Tamamlanmış işin hakedişini düzelt / sil | Teknisyen hakedişi, firma hakedişi, satıcı primi | | |
| workorders.collect | Tahsilat al | | | |
| workorders.delete | İş emri sil | | | |
| workorders.deletePhoto | İş emri fotoğrafı sil | Teknisyen kendi açık işinde kendi çektiğini her zaman silebilir | | |
| tracking.live | Canlı teknisyen takibi | Son konum ve bugünkü güzergâh | | |

## Fatura
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| invoice.mark | İşleri faturalanacak olarak işaretle | Listede "+ Fatura", iş emrinde Faturalanacak/Faturalanmayacak; Kesilecekler listesini görür | ✓ | |
| invoice.view | Faturaları görüntüle / indir | Kesilecekler, giden e-Fatura/e-Arşiv, gelen, PDF; müşteri kartında Faturalar. Kesemez, iptal edemez | | |
| invoice.draft | Taslak fatura hazırla | Taslak kaydeder; kesmek için ayrıca "Fatura kes" gerekir | | |
| invoice.issue | Fatura kes / iptal et | Turkcell e-Fatura/e-Arşiv keser, iptal eder, gelen ticari faturaya kabul/ret; stoktan düşer | | |
| invoice.manual | Ödeal ile fatura / fatura no elle gir | İş emrinden Ödeal cihazına gönderme, dışarıda kesilen faturanın numarasını yazma | | |

## Görevler, bakım, teklif, kiralama, proje
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| tasks.own | Görevler ve hatırlatmalar | Kendi görevleri; müşteriye görev ekleme | ✓ | |
| tasks.all | Herkesin görevlerini gör ve yönet | | | |
| tasks.export | Görevleri Excel'e aktar | | ✓ | |
| maintenance.manage | Periyodik bakım | Liste, not, tarih değiştirme, iş emrine dönüştürme | ✓ | |
| maintenance.export | Periyodik bakım listesini Excel'e aktar | | | |
| quotes.manage | Teklifler | Oluştur, düzenle, PDF, e-posta | ✓ | |
| quotes.delete | Teklif sil | | | |
| rentals.manage | Kiralama sözleşmeleri | Oluştur, düzenle, uzat | ✓ | |
| rentals.close | Kiralama: bitir / sil / tahsilat | | | |
| projects.manage | Projeler | Proje aç; ürün/işçilik/masraf/taşeron ekle; tahsilat al | | |
| projects.delete | Proje ve proje kalemi sil | Stok ve para hareketleri geri alınır | | |

## Ürünler ve stok
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| catalog.manage | Ürün ve hizmet kataloğu | Ürün, hizmet, kategori, marka, resim | ✓ | |
| catalog.delete | Ürün, hizmet, kategori, marka sil | Ürün resmini kaldırma dahil | | |
| sales.pos | Mağaza satışı yap | Sepet, ödeme, satışları görme, kalan bakiye tahsilatı | ✓ | |
| sales.cancel | Mağaza satışını iptal et | Stok ve para geri döner | | |
| fx.manual | Dolar kurunu elle gir | | | |
| stock.viewAll | Tüm stok ve depolar | Durum, hareketler, partner stoğu | | |
| stock.export | Stok listelerini Excel'e aktar | | | |
| stock.manage | Stok hareketi / depo yönetimi | Giriş, transfer, sayım, toplu giriş | | |
| stock.ownVan | Kendi araç deposu | | | ✓ |

## Finans
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| finance.summary | Finans özeti ve ana sayfa rakamları | | | |
| finance.allCash | Tüm kasalar ve bankalar | Kasa hareketleri, teslim, transfer | | |
| finance.ownCash | Kendi kasası | Kendi kasasını görür, gün sonu kapatır | | ✓ |
| finance.receivables | Müşteri alacakları | | | |
| finance.payLink | Online ödeme linki gönder | Ödeal / PayTR / iyzico kartla ödeme linki (SMS / WhatsApp) | | |
| finance.reports | Raporlar | Günlük kasa, kâr/zarar, partner özeti, teknisyen performansı | | |
| finance.incomeExpense | Gelir / gider tablosu | Kira, fatura, Bağ-Kur gibi giderler, borçlar, ay sonu kalan | | |
| finance.export | Finans raporlarını Excel'e aktar | | | |
| earnings.all | Herkesin hakedişleri | | | |
| earnings.own | Kendi hakedişleri | | ✓ | ✓ |
| earnings.pay | Hakediş öde / düzelt | | | |

## Ayarlar
| Anahtar | Yetki | Açıklama | S | T |
|---|---|---|---|---|
| partners.manage | Partner firmalar | Partner ekleme, tahsilat, hesap özeti | | |
| settings.general | Genel ayarlar ve şubeler | | | |
| users.manage | Kullanıcılar | Ekle, düzenle, şifre (süperadmin hesaplarına dokunamaz) | | |
| settings.bankPos | Banka hesapları ve POS cihazları | | | |
| settings.integrations | Entegrasyonlar | SMS, e-posta, e-Fatura, Ödeal, PayTR, iyzico, santral, Google Haritalar | | |
| data.bulkDelete | Toplu veri silme | | | |
| backup.create | Yedek alma | Tüm verilerin şifreli yedeği (müşteri bilgileri dahil) | | |
| backup.restore | Yedekten geri yükleme | Tüm veriyi yedekteki hâline çevirir; ayrıca işlem şifresi istenir | | |
| roles.manage | Roller, yetkiler ve menü düzeni | Rol ekler/siler/yetki verir; kendi rolüne de yetki verebilir (uyarı) | | |
| audit.view | İşlem geçmişi (log) | Kim ne zaman neyi ekledi/değiştirdi/sildi; girişler | | |

Toplam: 2 personel türü + 72 yetki (74 anahtar).
