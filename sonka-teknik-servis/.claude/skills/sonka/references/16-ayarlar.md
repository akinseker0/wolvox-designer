# Ayarlar

## /ayarlar/genel — yetki "Genel ayarlar ve şubeler"
Bölümler:
- Firma logosu (PDF teklif üstünde; şeffaf PNG önerilir)
- Firma adı
- Telefonlar: "Numara ekle", her biri açıklama (ör. Muhasebe); İLK sıradaki = firma telefonu (teklif, fiş, mesaj, {firmatel})
- E-postalar: "E-posta ekle"; ilk sıradaki = firma e-postası
- Adres alanları
- Teklif bilgileri: Web sitesi, Vergi dairesi, Vergi no, Teklif geçerlilik süresi (gün), Teklif koşulları (her teklifin altına)
- Kaydet
- Giriş güvenliği ("Kullanıcılar" yetkisi; süperadmin hesaplarını yalnız süperadmin): kullanıcı başına iki anahtar
  - SMS kodu: şifreden sonra 6 haneli kod, 5 dk geçerli (aktif SMS sağlayıcı + kullanıcı cep no şart)
  - Doğrulama uygulaması (2FA, TOTP): ilk girişte QR (Google/Microsoft Authenticator); "sıfırla"
  - İkisi açıksa girişte kullanıcı seçer. Değişiklik sonraki girişte geçerli. Hatalı kod ve kodlu girişler İşlem geçmişine.
- Banka hesapları listesi (ekleme/düzenleme ayrı yetki; Ayarlar -> Banka ve POS). Varsayılan TL hesabın IBAN'ı alacak mesajında ve faturada.

## /ayarlar/subeler
"Yeni şube": Şube adı, Sorumlu, Telefon, İkinci telefon, E-posta, adres, Not -> "Şubeyi kaydet". Listede Düzenle / sil. Kullanıcının şubesi Kullanıcılar sayfasında "Şube" alanı. Üst çubukta aktif şube adı (ör. "Merkez") görünür.

## /ayarlar/kullanicilar — yetki "Kullanıcılar"
"Yeni kullanıcı": Ad, E-posta (giriş adı), Telefon (santral tıkla-ara cep no), Rol, Şifre + Şifre (tekrar) (min 8), Partner firma (rol Partner ise), Şube -> "Kullanıcıyı kaydet".
Teknisyen açılınca kasa + araç deposu otomatik ("Kasa / depo" sütunu).
Satır İşlemler: kalem "Kullanıcı düzenle" (ad, e-posta, telefon, rol, partner firma, şube); anahtar "Şifre değiştir" (Yeni şifre x2 -> "Şifreyi kaydet"); çöp = sil (işi/kasa/stok hareketi varsa silinmez, pasif yapılır); giriş simgesi "Bu kullanıcı olarak giriş yap" (süperadmin; üstte "<ad> olarak görüntülüyorsunuz" şeridi + "Geri dön").
Durum sütunu Aktif/Pasif tıklanarak değişir (pasif giriş yapamaz). Kendi hesabını pasif yapamaz/silemez. Süperadmini yalnız süperadmin değiştirir; son süperadmin silinemez.

## /ayarlar/roller — yetki "Roller, yetkiler ve menü düzeni"
"Yeni rol": Rol adı, "Yetkileri şu rolden kopyala", Açıklama -> "Rolü kaydet". Satırda "Yetkiler" -> gruplu checkbox listesi -> "Yetkileri kaydet" (hemen uygulanır). "Bu rolü kopyala", "Sistemin ilk ayarına dön". Altta "Yetki tablosu" (tüm roller yan yana matris). Süperadmin kısıtlanamaz. Partner rolü yalnız partner ekranı. Sistem rolleri silinmez; kullanıcısı olan rol silinmez.

## /ayarlar/menu — Menü düzeni (firma geneli)
"Menüler" listesi: sürükle veya Yukarı/Aşağı, ad kutusu (boş = varsayılan ad), simge seçimi, göz (gizle), "Altına taşı" / "Ana menü yap", yıldız (Favoriler en üstte) -> Kaydet; "Varsayılana dön". Görünürlüğü yine yetkiler belirler.

## /ayarlar/odeme — Banka ve POS (yetki "Banka hesapları ve POS cihazları")
- Bankalar -> "Yeni banka": Banka adı, Şube, Hesap sahibi, Hesap türü (para birimi), Hesap no, IBAN, "Belgelerde göster" (teklif/alacak mesajı/fatura), "Varsayılan hesap" -> "Bankayı kaydet". Havale tahsilatında alıcı banka bu listeden. Her banka hesabı = bir kasa (Bankalar grubu).
- POS cihazları -> "Yeni POS": POS adı, Banka (bağlı), Terminal no, Not -> "POS cihazını kaydet". Kart tahsilatında seçilir; tutar POS'un bağlı olduğu bankaya yazılır (çıkarım).

## /ayarlar/entegrasyonlar/eposta — SMTP (yetki "Entegrasyonlar")
SMTP sunucusu, Port, Güvenlik, Kullanıcı adı, Şifre (yaygın sağlayıcı örnekleri), Gönderen adı, Gönderen e-posta, "E-posta gönderimi aktif" -> Kaydet. "Deneme e-postası gönder": adres -> Gönder. Teklif ve servis formu e-postaları buradan.

## /ayarlar/entegrasyonlar
Her bağlantı satır: Aktif/Pasif ("Bilgiler girili, pasif" durumu da var), "Düzenle", aktifse ilgili ekrana kısa yol.
- SMS: Öztekcell, NetGSM, Verimor, Posta Güvercini, İleti Merkezi (tek aktif, Santral -> SMS ayarlarından seçilir)
- Turkcell e-Fatura (e-Fatura + e-Arşiv; test/canlı)
- Ödeal e-Fatura (POS cihazında fatura)
- Online tahsilat: Ödeal, PayTR, iyzico (çoklu açık olabilir; "Varsayılan seçimi" -> "Varsayılanı kaydet")
- Santral (tıkla-ara + kayıtlar; ayarları /santral/ayarlar)
- E-posta (SMTP)
- Google Haritalar (adres önerisi + otomatik konum)
- Yapay zeka yardımcısı (/ayarlar/entegrasyonlar/yapay-zeka)
Gizli alanlar kaydedildikten sonra gösterilmez: "Kayıtlı · değiştirmek için yazın" (boş bırakılırsa değişmez).

## /ayarlar/islem-gecmisi — Audit log (ayrı yetki)
Süzgeç: Kim (kişi | "Sistem (otomatik)"), İşlem, Kayıt türü, Başlangıç, Bitiş, Ara (iş no, müşteri, IP...) -> Göster; "Temizle". Sayfalama "Daha eski →" / "← Daha yeni".
Satır açılınca: her değişen Alan için Önce / Sonra, cihaz (user agent), sayfa. Giriş, hatalı giriş, çıkış da loglanır. Kayıtlar değiştirilemez/silinemez (append-only).

## /ayarlar/yedekleme (yedek alma ve geri yükleme ayrı yetkiler)
- "Yedek al": Yedek şifresi + tekrar (min 8) -> "Yedeği indir" -> tüm veri tek şifreli .jwyedek dosyası (fotoğraf/logo hariç; bunlar bulut depoda). Sunucuda her gece otomatik yedek.
- "Yedekten geri yükle": dosya (.jwyedek) + şifre -> "Dosyayı incele" (tarih, kim aldı, kayıt sayıları) -> "Bu yedeği geri yükle" -> pencere: "İşlem şifresi (veri silme şifresi)" + onay kutusuna "GERİ YÜKLE" yaz -> "Geri yükle". Öncesinde otomatik sunucu yedeği. Tüm veriyi siler ve değiştirir.
- "Son yedek işlemleri" listesi.

## /ayarlar/veri-silme (ayrı yetki + firma "veri silme şifresi", giriş şifresinden farklı)
Gruplar (açıklama + kayıt sayısı): İş emirleri, Müşteriler (bağlı iş emri + satışları da siler), Satışlar, Ürünler, Teklifler, Kasa ve banka hareketleri, SMS geçmişi, diğerleri.
"Tamamen sil" -> şifre -> "Devam" -> önizleme liste+sayı, "Numaraları baştan başlat" (0001'den) -> "Evet, kalıcı olarak sil". Öncesinde DB yedeği.
(Bu sayfa canlı sitede AÇILMADI — yalnız kılavuzdan.)
