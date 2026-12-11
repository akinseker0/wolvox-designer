# Sonka (Teknik Yazılım Teknik Servis) — öğrenme notları
Kaynak: müşterinin canlı Sonka kurulumu (yazılımcı: dveb.com.tr), yönetici hesabıyla salt-okunur gezildi ve uygulama içi kılavuzun 33 konusu okundu, 2026-12-10.
Kayıt verisi (müşteri adı, tel, tutar) NOT ALINMAZ — yalnız yapı.

## Uygulama iskeleti
- Giriş: /login (E-posta + Şifre). Rol: "Süperadmin". Üst çubuk: global arama (Ctrl K, /ara), Kılavuz (? -> /ayarlar/kilavuz?sayfa=<yol>), şube adı, dolar kuru (/urunler/doviz-kuru), Klasik/Modern görünüm, kullanıcı+rol, Çıkış.
- Sayfa sekmeleri: her açılan sayfa/müşteri üstte sekme; tarayıcıda saklanır, en fazla 15.
- Yönetici "... olarak görüntülüyorsunuz" (kullanıcı taklidi) + Geri dön.
- Rol bazlı menü/düğme gizleme (Sil, Excel yetkiye bağlı).
- ID biçimi: cuid (ör. cmw7xe3w0...) => muhtemelen Prisma + Next.js.
- Ana sayfa rol bazlı: teknisyen -> kendi açık işleri kart (Haritada gör, Saha modu internetsiz); finans gören -> "Operasyon Merkezi"; diğer -> karşılama + Müşteri sorgula + bugünkü görevler.

## Sol menü (üst seviye -> yol)
Ana sayfa / ; Müşteriler /musteriler/sorgula ; İş Emirleri /is-emirleri/tum ; Teklifler /teklifler ; Satışlar /satis/yeni ; Görevlerim /gorevler ; Santral /santral ; Canlı Takip /canli-takip ; Projeler /projeler ; Cihaz Kiralama /kiralama ; Periyodik Bakım /periyodik-bakim ; Ürünler ve Hizmetler /urunler ; Stok ve Depolar /stok ; Fatura /fatura/kesilecek ; Finans /finans ; Partner Firmalar /ayarlar/partnerler ; Ayarlar /ayarlar/genel. Menü düzeni: /ayarlar/menu
Ayarlar alt: genel, subeler, kullanicilar, roller, menu, odeme (Banka ve POS), entegrasyonlar/eposta (SMTP), entegrasyonlar, islem-gecmisi, yedekleme, veri-silme, profil, kilavuz. Yapay zeka: /ayarlar/entegrasyonlar/yapay-zeka

## Operasyon Merkezi (/)
Kısa yollar: Yeni müşteri /musteriler/yeni, Tahsilat al /finans/alacaklar, Stok transfer /stok, Yeni iş emri /is-emirleri/yeni.
Grup süzgeci: /?grup=<firmaId|jet> (Tümü, kendi firma işleri, partner firma işleri).
Kutucuklar (?liste=): merkez (Merkezde bekleyen), atanan, yapilan, alacak (Müşteri alacakları · n iş); Teknisyenlerin elindeki nakit, Merkez kasa -> /finans/kasalar.
Son iş emirleri tablosu: İş no, Müşteri, Hizmet, İlçe, Firma, Planlanan, Teknisyen (satırdan "Teknisyen ata" seçimi), Durum (Merkez/Atanan/Tamamlanan...), Tutar, Detay. Excel: /is-emirleri/disa-aktar.
Periyodik bakım · 1 ay içinde: Tarih, Ad Soyad, Telefon, İl, İlçe, Müşteri grubu, Açıklama, Son yapılan işlem.
Kasa özeti: Merkez, Teknisyenler, Partnerler, Müşteri alacağı. Son hareketler (stok): ürün, Giriş/Çıkış · depo · tarih, miktar.
İş no biçimi: YYYY + 4 hane sıra (20260001).

## Genel arama (kılavuz: arama)
- Üst çubuk ortasında arama kutusu; Ctrl K / Cmd K ile her sayfadan açılan komut penceresi (modal).
- Boşken üç grup gösterir: Hızlı işlemler (Yeni müşteri, İş emri oluştur, Görevlerim…), Modüller (menü bölümleri), Kısayollar. Yalnız kullanıcının yetkili olduğu öğeler listelenir.
- En az 2 karakter; telefon boşluklu/boşluksuz eşleşir (normalize edilmiş telefon araması).
- Sonuç grupları: Müşteriler, İş emirleri, Sayfalar ve işlemler. Ok tuşları + Enter ile seçim, Esc ile kapanır.
- Pencere altında "Detaylı arama" → "… için tüm sonuçlar" → /ara?q=… sayfası: solda Müşteriler, sağda İş emirleri, her biri en çok 12 sonuç.
  - Müşteri satırı: müşteri no, telefon, ilçe. İş emri satırı: no, müşteri, hizmet, tarih, durum.
- Arama alanları: Müşteri → ad, müşteri no, ilçe, il, telefon1, telefon2. İş emri → iş emri no, müşteri adı, müşteri telefonu. Sayfalar → menü adları + anahtar kelimeler ("teklif", "kasa", "şifre"…).
- Yetki: müşteri görme yetkisi olmayan (ör. teknisyen) yalnızca kendine atanmış iş emirlerinde arar.
- Sonuç yoksa "Kayıt bulunamadı" + (yetki varsa) "Yeni müşteri ekle" bağlantısı.
