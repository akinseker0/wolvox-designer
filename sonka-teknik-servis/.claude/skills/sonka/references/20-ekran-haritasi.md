# Ekran haritası (rota → ekran → yetki → not dosyası)

Rotalar canlı sitede görüldüğü gibidir. Yetki sütunu 19-yetki-matrisi.md anahtarlarıdır. "Not" sütunu ayrıntının bulunduğu dosyadır.

| Rota | Ekran | Yetki | Not |
|---|---|---|---|
| /login | Giriş (e-posta + şifre; isteğe bağlı SMS kodu / TOTP) | — | 16 |
| / | Ana sayfa: rol bazlı (teknisyen kartları / Operasyon Merkezi / karşılama) | finance.summary → Operasyon Merkezi | 00 |
| /ara?q= | Detaylı arama (müşteri + iş emri, 12'şer) | customers.view veya workorders.own | 00 |
| /musteriler/sorgula | Müşteri listesi, süzgeç, harita, toplu SMS, Excel | customers.view, customers.export, sms.send | 01 |
| /musteriler/yeni | Yeni müşteri formu (doğrulandı) | customers.edit | 01 |
| /musteriler/<id>/duzenle | Müşteri düzenle (yeni formla aynı alanlar) | customers.edit | 01 |
| /musteriler/harita | Müşteri haritası (Leaflet + OSM, adres konumları) | customers.view | 01 |
| /musteriler/toplu (+ /ornek) | Excel ile toplu müşteri; örnek dosya indirme | customers.edit | 01 |
| /musteriler/disa-aktar | Müşteri Excel çıktısı | customers.export | 01 |
| /musteriler/<id> | Müşteri kartı (sekme; notlar, cihaz, adres, iş, bakım, görev, kiralama, satış, proje, fatura, aramalar) | customers.view | 01 |
| /musteriler/potansiyel | Potansiyel müşteriler (dış arama, liste yükle/dağıt) | leads.callOwn, leads.manage | 18 |
| /musteriler/potansiyel/listeler, /musteriler/potansiyel/yukle | Arama listeleri; Excel yükle ve arayanlara eşit dağıt | leads.manage | 18 |
| /is-emirleri/tum, /merkez, /atanan, /yapilan, /tamamlanan, /ertelenen, /iptal | İş emri listeleri (sayaçlı) | workorders.viewAll / workorders.own | 02 |
| /is-emirleri/yeni | Yeni iş emri (doğrulandı) | workorders.create | 02 |
| /is-emirleri/toplu | Excel ile toplu iş emri | workorders.create | 02 |
| /is-emirleri/disa-aktar | Excel çıktısı | workorders.export | 02 |
| /is-emirleri/<id> | İş detayı: kalem, foto, tahsilat, fatura, atama, tamamla, düzeltme, geçmiş | çeşitli workorders.* | 02, 03 |
| /is-emirleri/<id>/duzenle | İş emri düzeltme formu | workorders.edit | 02 |
| /servis-formu/<id> | Yazdırılabilir servis formu (A4) | workorders.view | 02 |
| /saha | İnternetsiz saha ekranı (PWA, kuyruk) | workorders.own + staff.technician | 03 |
| /canli-takip | Canlı teknisyen haritası | tracking.live | 05 |
| /periyodik-bakim | Bakım hatırlatmaları | maintenance.manage | 04 |
| /periyodik-bakim/disa-aktar | Bakım listesi Excel çıktısı | maintenance.manage | 04 |
| /gorevler | Görevlerim / herkesin görevleri | tasks.own, tasks.all | 18 |
| /gorevler?durum=GECIKEN, BUGUN, OPEN, DONE, CANCELLED | Görev sekmeleri (URL'de ham durum değeri) | tasks.own, tasks.all | 18 |
| /gorevler/disa-aktar | Görev Excel çıktısı | tasks.all | 18 |
| /teklifler, /teklifler/yeni, /teklifler/<id> | Teklif listesi, oluştur, PDF/mail | quotes.manage | 07 |
| /satis/yeni, /satis, /satis/<id> | Mağaza satışı (sepet), satış listesi, fiş | sales.pos, sales.cancel | 08 |
| /kiralama, /kiralama/taksitler, /kiralama/yeni, /kiralama/<id> | Cihaz kiralama sözleşmeleri ve taksitler | rentals.manage, rentals.close | 09 |
| /projeler, /projeler/yeni, /projeler/<id> | Projeler (gelir/gider/kâr) | projects.manage | 06 |
| /urunler | Ürünler (+ kategoriler, markalar, birimler sekmeleri) | catalog.manage | 10 |
| /urunler/birimler | Birimler (ondalık basamak 0–3, aktif/pasif) | catalog.manage | 10 |
| /urunler/hizmetler | Hizmet tanımları | catalog.manage | 10 |
| /urunler/doviz-kuru | Dolar kuru (TCMB + elle) | fx.manual | 10 |
| /stok | Stok durumu | stock.viewAll / stock.ownVan | 11 |
| /stok/depolar, /stok/hareketler, /stok/toplu, /stok/eksi, /stok/partner | Depo, hareket, toplu giriş/sayım, eksi stok/ödünç, partner stoğu | stock.manage, stock.viewAll | 11 |
| /fatura/kesilecek, /fatura/yeni, /fatura/taslaklar, /fatura/diger | Kesilecekler, yeni fatura, taslaklar | invoice.mark, invoice.draft, invoice.issue | 12 |
| /fatura/giden, /fatura/e-arsiv, /fatura/gelen | Kesilen ve gelen faturalar | invoice.view | 12 |
| /finans | Finans özeti | finance.summary | 13 |
| /finans/kasalar | Kasalar, teslim, transfer, dönem kapatma | finance.allCash / finance.ownCash | 13 |
| /finans/kasalar/banka/<id> | Banka hesabı hareketleri (her banka hesabı bir bakiye) | finance.allCash | 13 |
| /finans/gunluk-kasa | Teknisyen günlük kasa raporu | finance.reports | 13 |
| /finans/alacaklar | Müşteri alacakları, tahsilat, ödeme linki | finance.receivables, finance.payLink | 13 |
| /finans/kar | Kâr / zarar | finance.reports | 13 |
| /finans/gelir-gider | Gelir / gider tablosu | finance.incomeExpense | 13 |
| /finans/teknisyen-performans | Teknisyen performansı | finance.reports | 13 |
| /finans/hakedisler | Hakedişler | earnings.own, earnings.all, earnings.pay | 13 |
| /finans/partner-ozet | Partner hesap özeti, ödeşme | partners.manage / finance.reports | 14 |
| /partner-ekstre/<id> | Partner ekstresi (yazdırılabilir) | partners.manage | 14 |
| /ayarlar/partnerler | Partner firmalar | partners.manage | 14 |
| /ayarlar/partnerler/yeni, /ayarlar/partnerler/<id> | Partner formu | partners.manage | 14 |
| /santral, /santral/aramalar, /santral/geri-ara, /santral/raporlar, /santral/ayarlar, /santral/programdan | Bulut santral | pbx.* | 15 |
| /santral/ara, /santral/bakim-aramalari, /santral/memnuniyet | Çağrı merkezi listeleri | pbx.dialAny, pbx.maintenanceCalls, pbx.satisfactionCalls | 15 |
| /santral/sms, /sablonlar, /gecmis, /otomatik, /ayarlar | SMS gönderim, şablon, geçmiş, otomatik SMS | sms.send, settings.integrations | 15 |
| /ayarlar/genel | Firma bilgileri, teklif bilgileri, giriş güvenliği, bankalar | settings.general | 16 |
| /ayarlar/subeler | Şubeler | settings.general | 16 |
| /ayarlar/subeler/yeni | Şube formu (sorumlu, telefonlar, yapılandırılmış adres) | settings.general | 16 |
| /ayarlar/kullanicilar | Kullanıcılar (taklit et dahil) | users.manage | 16 |
| /ayarlar/kullanicilar/yeni, /ayarlar/kullanicilar/<id> | Kullanıcı formu (rol, şube, partner, SMS kodu, TOTP) | users.manage | 16 |
| /ayarlar/roller, /roller/yeni (?kopya=<rolId>), /roller/<id> | Roller ve yetki tablosu (doğrulandı) | roles.manage | 19 |
| /ayarlar/menu | Menü düzeni | roles.manage | 16 |
| /ayarlar/odeme | Banka hesapları ve POS cihazları | settings.bankPos | 16 |
| /ayarlar/odeme/banka/yeni, /ayarlar/odeme/pos/yeni | Banka hesabı ve POS cihazı formları | settings.bankPos | 16 |
| /ayarlar/entegrasyonlar | Entegrasyon kartları | settings.integrations | 16 |
| /ayarlar/entegrasyonlar/online-tahsilat, /odeal-tahsilat, /paytr, /iyzico | Online tahsilat: varsayılan sağlayıcı, son ödemeler, sağlayıcı ayarları | settings.integrations | 16 |
| /ayarlar/entegrasyonlar/turkcell, /odeal-efatura | e-Fatura sağlayıcıları | settings.integrations | 12, 16 |
| /ayarlar/entegrasyonlar/google-haritalar, /yapay-zeka, /eposta | Harita anahtarları, yapay zekâ yardımcısı (+ sorulan sorular ?filtre=olumsuz/hata), SMTP | settings.integrations | 16 |
| /ayarlar/islem-gecmisi (?tur=<Model>&kayit=<id>&musteri=<id>) | İşlem geçmişi (audit): süzgeç, satır açınca önce/sonra tablosu | audit.view | 16 |
| /ayarlar/yedekleme | Yedek al / geri yükle (açılmadı) | backup.create, backup.restore | 16 |
| /ayarlar/veri-silme | Toplu veri silme (açılmadı) | data.bulkDelete | 16 |
| /ayarlar/profil | Profil, bildirimler (Web Push) | — | 18 |
| /hesabim | Müşteri portalı girişi (telefon + SMS kodu) | — | 17 |
| /ayarlar/kilavuz, /ayarlar/kilavuz/<konu> | Uygulama içi kılavuz + "Sisteme sor" | — | 17 |

## Dışarıdan çağrılan uç noktalar (sağlayıcı geri bildirimleri)
| Yol | Ne için | Not |
|---|---|---|
| /api/odeme/paytr/bildirim | PayTR ödeme sonucu bildirimi | 16 |
| /api/odeal/* | Ödeal e-Fatura / tahsilat webhook'ları (ayar ekranındaki "webhook'ları kaydet" ile sağlayıcıya bildirilir) | 12, 16 |
| /api/santral/canli | Santral canlı çağrı akışı (koddan doğrulandı) | 15 |
| /api/santral/kayit/<id> | Çağrı ses kaydı (koddan doğrulandı) | 15 |
| /api/konum | Teknisyen konum gönderimi (koddan doğrulandı) | 05 |
| /api/saha/isler | Saha uygulaması iş listesi (koddan doğrulandı) | 03 |
| /api/saha/kapat | Sahadan iş kapatma (koddan doğrulandı) | 03 |
| (santral webhook) | Bulut santral arama olayları; adres santral ayarında kaydedilir | 15 |

## Ortak arayüz davranışları
- Üst çubuk: menü düğmesi, genel arama (Ctrl K), bağlamsal Kılavuz bağlantısı (?sayfa=<rota>), şube adı, güncel dolar kuru, Görünüm (Klasik/Modern), kullanıcı adı + rol, Çıkış.
- "Açık sayfalar" sekme çubuğu: açılan her sayfa sekme olur, kapatılabilir, tarayıcıda saklanır (en fazla 15).
- Tablolarda sütun başlığından sıralama, altta "n kayıt" sayacı; Excel düğmeleri ayrı yetkiye bağlı.
- Sil, Excel ve yönetim düğmeleri yetkisi olmayana hiç gösterilmez.
- Alt bilgi: yazılımcı ve destek bağlantıları.
