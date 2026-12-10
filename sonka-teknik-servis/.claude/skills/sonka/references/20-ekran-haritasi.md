# Ekran haritası (rota → ekran → yetki → not dosyası)

Rotalar canlı sitede görüldüğü gibidir. Yetki sütunu 19-yetki-matrisi.md anahtarlarıdır. "Not" sütunu ayrıntının bulunduğu dosyadır.

| Rota | Ekran | Yetki | Not |
|---|---|---|---|
| /login | Giriş (e-posta + şifre; isteğe bağlı SMS kodu / TOTP) | — | 16 |
| / | Ana sayfa: rol bazlı (teknisyen kartları / Operasyon Merkezi / karşılama) | finance.summary → Operasyon Merkezi | 00 |
| /ara?q= | Detaylı arama (müşteri + iş emri, 12'şer) | customers.view veya workorders.own | 00 |
| /musteriler/sorgula | Müşteri listesi, süzgeç, harita, toplu SMS, Excel | customers.view, customers.export, sms.send | 01 |
| /musteriler/yeni | Yeni müşteri formu (doğrulandı) | customers.edit | 01 |
| /musteriler/<id> | Müşteri kartı (sekme; notlar, cihaz, adres, iş, bakım, görev, kiralama, satış, proje, fatura, aramalar) | customers.view | 01 |
| /musteriler/potansiyel | Potansiyel müşteriler (dış arama, liste yükle/dağıt) | leads.callOwn, leads.manage | 18 |
| /is-emirleri/tum, /merkez, /atanan, /yapilan, /tamamlanan, /ertelenen, /iptal | İş emri listeleri (sayaçlı) | workorders.viewAll / workorders.own | 02 |
| /is-emirleri/yeni | Yeni iş emri (doğrulandı) | workorders.create | 02 |
| /is-emirleri/toplu | Excel ile toplu iş emri | workorders.create | 02 |
| /is-emirleri/disa-aktar | Excel çıktısı | workorders.export | 02 |
| /is-emirleri/<id> | İş detayı: kalem, foto, tahsilat, fatura, atama, tamamla, düzeltme, geçmiş | çeşitli workorders.* | 02, 03 |
| /saha | İnternetsiz saha ekranı (PWA, kuyruk) | workorders.own + staff.technician | 03 |
| /canli-takip | Canlı teknisyen haritası | tracking.live | 05 |
| /periyodik-bakim | Bakım hatırlatmaları | maintenance.manage | 04 |
| /gorevler | Görevlerim / herkesin görevleri | tasks.own, tasks.all | 18 |
| /teklifler, /teklifler/yeni, /teklifler/<id> | Teklif listesi, oluştur, PDF/mail | quotes.manage | 07 |
| /satis/yeni, /satis, /satis/<id> | Mağaza satışı (sepet), satış listesi, fiş | sales.pos, sales.cancel | 08 |
| /kiralama, /kiralama/taksitler, /kiralama/yeni, /kiralama/<id> | Cihaz kiralama sözleşmeleri ve taksitler | rentals.manage, rentals.close | 09 |
| /projeler, /projeler/yeni, /projeler/<id> | Projeler (gelir/gider/kâr) | projects.manage | 06 |
| /urunler | Ürünler (+ kategoriler, markalar, birimler sekmeleri) | catalog.manage | 10 |
| /urunler/hizmetler | Hizmet tanımları | catalog.manage | 10 |
| /urunler/doviz-kuru | Dolar kuru (TCMB + elle) | fx.manual | 10 |
| /stok | Stok durumu | stock.viewAll / stock.ownVan | 11 |
| /stok/depolar, /stok/hareketler, /stok/toplu, /stok/eksi, /stok/partner | Depo, hareket, toplu giriş/sayım, eksi stok/ödünç, partner stoğu | stock.manage, stock.viewAll | 11 |
| /fatura/kesilecek, /fatura/yeni, /fatura/taslaklar, /fatura/diger | Kesilecekler, yeni fatura, taslaklar | invoice.mark, invoice.draft, invoice.issue | 12 |
| /fatura/giden, /fatura/e-arsiv, /fatura/gelen | Kesilen ve gelen faturalar | invoice.view | 12 |
| /finans | Finans özeti | finance.summary | 13 |
| /finans/kasalar | Kasalar, teslim, transfer, dönem kapatma | finance.allCash / finance.ownCash | 13 |
| /finans/gunluk-kasa | Teknisyen günlük kasa raporu | finance.reports | 13 |
| /finans/alacaklar | Müşteri alacakları, tahsilat, ödeme linki | finance.receivables, finance.payLink | 13 |
| /finans/kar | Kâr / zarar | finance.reports | 13 |
| /finans/gelir-gider | Gelir / gider tablosu | finance.incomeExpense | 13 |
| /finans/teknisyen-performans | Teknisyen performansı | finance.reports | 13 |
| /finans/hakedisler | Hakedişler | earnings.own, earnings.all, earnings.pay | 13 |
| /finans/partner-ozet | Partner hesap özeti, ödeşme | partners.manage / finance.reports | 14 |
| /ayarlar/partnerler | Partner firmalar | partners.manage | 14 |
| /santral, /santral/aramalar, /santral/geri-ara, /santral/raporlar, /santral/ayarlar, /santral/programdan | Bulut santral | pbx.* | 15 |
| /santral/ara, /santral/bakim-aramalari, /santral/memnuniyet | Çağrı merkezi listeleri | pbx.dialAny, pbx.maintenanceCalls, pbx.satisfactionCalls | 15 |
| /santral/sms, /sablonlar, /gecmis, /otomatik, /ayarlar | SMS gönderim, şablon, geçmiş, otomatik SMS | sms.send, settings.integrations | 15 |
| /ayarlar/genel | Firma bilgileri, teklif bilgileri, giriş güvenliği, bankalar | settings.general | 16 |
| /ayarlar/subeler | Şubeler | settings.general | 16 |
| /ayarlar/kullanicilar | Kullanıcılar (taklit et dahil) | users.manage | 16 |
| /ayarlar/roller, /roller/yeni, /roller/<id> | Roller ve yetki tablosu (doğrulandı) | roles.manage | 19 |
| /ayarlar/menu | Menü düzeni | roles.manage | 16 |
| /ayarlar/odeme | Banka hesapları ve POS cihazları | settings.bankPos | 16 |
| /ayarlar/entegrasyonlar (+ /eposta, /yapay-zeka) | Entegrasyonlar, SMTP, yapay zekâ | settings.integrations | 16 |
| /ayarlar/islem-gecmisi | İşlem geçmişi (audit) | audit.view | 16 |
| /ayarlar/yedekleme | Yedek al / geri yükle | backup.create, backup.restore | 16 |
| /ayarlar/veri-silme | Toplu veri silme (açılmadı) | data.bulkDelete | 16 |
| /ayarlar/profil | Profil, bildirimler (Web Push) | — | 18 |
| /ayarlar/kilavuz, /ayarlar/kilavuz/<konu> | Uygulama içi kılavuz + "Sisteme sor" | — | 17 |
| (müşteri portalı) | Müşterinin telefonla OTP girişli hesabı | — | 17 |

## Ortak arayüz davranışları
- Üst çubuk: menü düğmesi, genel arama (Ctrl K), bağlamsal Kılavuz bağlantısı (?sayfa=<rota>), şube adı, güncel dolar kuru, Görünüm (Klasik/Modern), kullanıcı adı + rol, Çıkış.
- "Açık sayfalar" sekme çubuğu: açılan her sayfa sekme olur, kapatılabilir, tarayıcıda saklanır (en fazla 15).
- Tablolarda sütun başlığından sıralama, altta "n kayıt" sayacı; Excel düğmeleri ayrı yetkiye bağlı.
- Sil, Excel ve yönetim düğmeleri yetkisi olmayana hiç gösterilmez.
- Alt bilgi: yazılımcı ve destek bağlantıları.
