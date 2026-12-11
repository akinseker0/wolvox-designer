# Bu bilgilerin kaynağı ve doğrulama durumu

Çıkarım tarihi: 2026-12-10. Yöntem: müşterinin canlı kurulumunda yönetici (Süperadmin) hesabıyla yalnızca görüntüleme. Hiçbir kayıt eklenmedi, değiştirilmedi, silinmedi; SMS/e-posta gönderilmedi, test bağlantısı veya kur güncellemesi tetiklenmedi. Formların alanlarını görmek için açılan pencereler kaydedilmeden kapatıldı. Yalnız sitenin kendi arayüzünün yaptığı istekler gözlendi; gizli uç nokta denenmedi.

## Canlı ekranda doğrulananlar (alanlar, sütunlar, süzgeçler, açılır liste değerleri)
- İskelet: sol menü, üst çubuk, açık sayfa sekmeleri, Operasyon Merkezi, detaylı arama (00).
- Müşteriler: yeni/düzenle formu, müşteri kartının tüm bölümleri, liste ve "son işlemler" açılımı, toplu Excel sütunları, harita (01).
- İş emirleri: tüm listeler, yeni/düzenle, detay ekranı (kalem, foto, tahsilat, fatura, atama, tamamlama, geçmiş), servis formu (02).
- Periyodik bakım, görevler, potansiyel müşteriler (listeler, Excel yükleme sütunları, durumlar), profil, canlı takip (04, 05, 18).
- Teklif, mağaza satışı, kiralama, projeler (06–09).
- Ürünler, hizmetler, kategoriler, markalar, birimler, döviz kuru; stok, depolar, hareketler, toplu giriş, eksi stok, partner stoğu (10, 11).
- Fatura listeleri ve Turkcell / Ödeal e-Fatura ayarları (12).
- Finans: özet, kasalar, banka hesabı hareketleri, günlük kasa, alacaklar, kâr, gelir-gider, teknisyen performansı, hakedişler, partner özeti/ekstre (13, 14).
- Santral ve SMS ekranları ile tüm SMS ayar sayfaları (15).
- Ayarlar: genel, şubeler, kullanıcılar, roller ve 72 yetkilik tablo, banka/POS, tüm entegrasyon sayfaları, işlem geçmişi, menü düzeni, partnerler (16, 19).
- Uygulama içi kılavuzun 33 konusu okundu; notlar kendi cümlelerimizle özetlendi (birebir kopya değildir).

## Veri modeli nasıl çıkarıldı
- Veritabanı doğrudan görülmedi. schema.prisma; form alanları, liste sütunları, açılır liste değerleri ve URL'lerde görünen ham enum değerlerinden (SENT, PAID, NO_ANSWER, OPEN, DONE, CANCELLED...) türetildi.
- Tablo adlarının güçlü kanıtı işlem geçmişi ekranı: "Kayıt türü" süzgeci ve "Bu kaydın tüm geçmişi" bağlantısı (?tur=<Model>) gerçek model adlarını veriyor. Böylece doğrulananlar: Setting (firma bilgisi ayrı tablo değil, anahtar/değer), BankAccount (kasadan ayrı), Earning + EarningLine (hakediş satırı ayrı tablo), WorkOrder / WorkOrderItem / WorkOrderPhoto / WorkOrderEvent, Cashbox, CashMovement, Category, Brand, Unit, Product, User, Branch, Project, ProjectItem, StockLevel, StockMovement. İşlem geçmişindeki önce/sonra tablosu bazı alan adlarını da gösterdi (ör. User.uiSkin).
- Diğer tabloların adları ve tüm alan adları önerimizdir; ekrandaki davranışı birebir karşılayacak şekilde seçildi. Şema `prisma validate` ile doğrulandı (sözdizimi ve ilişkiler geçerli).

## Yalnız kılavuzdan bilinenler (canlıda gözlenemedi)
- Teknisyen ve partner rolünün kendi ekranları; /saha iş kartları (yöneticiye atanmış iş yoktu, ekran boş durumda görüldü).
- Fatura kesme formunun dolu hali ve SMS gönderme penceresi: entegrasyonlar bu kurulumda kapalı olduğu için.
- Gelen arama penceresi ve arama sırasındaki davranış; online ödeme akışı (müşteriye giden ödeme sayfası).
- Müşteri portalı içi (/hesabim yalnız giriş ekranı).
- Yapay zekâ yardımcısının cevap davranışı (kurulumda kapalıydı).

## Bilerek açılmayanlar
- /ayarlar/veri-silme ve yedekten geri yükleme: risk nedeniyle açılmadı.
- Entegrasyonların sağlayıcı tarafı API ayrıntıları: yalnız ayar alanları ve uygulama içi davranış görüldü.

## Teknoloji
Arayüz kodu Next.js (App Router, Turbopack) ve Server Actions kullanıldığını doğruladı. cuid kimlikler Prisma'ya işaret ediyor (veritabanı motoru görülmedi). Ayrıntı 22-teknik-altyapi.md ve 23-arayuz-kodu-bulgulari.md.

## Arayüz kodundan doğrulananlar (2026-12)
Sitenin tarayıcıya gönderdiği kod ve sayfa HTML'i okunarak (yalnızca okuma) şunlar birebir doğrulandı; ayrıntı 23-arayuz-kodu-bulgulari.md:
- 154 sunucu işleminin adı ve her formun gönderdiği alan adları (müşteri, adres, cihaz, iş emri, kalem, ücret/pay, kiralama, proje, stok, finans, hakediş, banka, POS, ayarlar, entegrasyon ayar alanları).
- Enum değerleri İngilizce anahtarlarla tutuluyor: iş emri durumu CENTER/ASSIGNED/DONE/COMPLETED/CANCELLED/POSTPONED, fatura NONE/PENDING/SENT/ISSUED, ödeme CASH/CARD/TRANSFER/OPEN, fotoğraf INSTALL/MOUNT/FILTER/OTHER, kasa sahibi CENTER/TECHNICIAN/PARTNER, proje kalemi PRODUCT_SALE/PRODUCT_USE/LABOR/EXPENSE/SUBCONTRACT, rol kodu SUPERADMIN/SALES/TECHNICIAN/PARTNER. Görev ve bakım arama sonuçları ise Türkçe anahtarlı (GORUSULDU, ALACAK, DUSUNECEK...).
- schema.prisma bu bilgilere göre düzeltildi; doğrulanan enum ve alanlar `[KOD]` ile işaretli. İşaretsiz alanlar hâlâ çıkarımdır.
- Hâlâ doğrulanamayan: tabloların veritabanındaki gerçek adları (yalnız işlem geçmişindekiler kesin), ilişki ayrıntıları ve sunucu tarafında çalışan iş kuralları (yalnız istemciye görünen kısmı görüldü). Kod sıkıştırılmış ve kaynak haritası yok, bu yüzden ham dosyalar kopyalanmadı.
