# Potansiyel müşteriler (dış arama / telesatış) -> /musteriler/potansiyel
Menü: Müşteriler -> Potansiyel müşteriler. Yöneticiler (yetki: potansiyel müşteri listelerini yönetme) ayrıca "Listeler" ve "Excel yükle" görür; diğerleri yalnız kendine atanan firmaları.
Sekmeler (sayaçlı): Aranacaklar | Ulaşılamadı | Tekrar aranacak | İlgilenmiyor | Yanlış numara | Randevu verildi | Müşteri oldu | Tümü.
Arama: firma, telefon, ilçe, kategori + liste seçimi -> Ara. Telefonu bir müşteride kayıtlıysa "Kayıtlı müşteri" etiketi.
Firma ekranı: "Sıradakini ara" veya satır tıkla; telefonlar yanında "Telefondan ara" (+ santral tıkla-ara) ve WhatsApp.
"Arama sonucu": Ulaşılamadı | Tekrar ara (tarih/saat) | Randevu oluştur (tarih+saat) | Müşteri olarak kaydet | İlgilenmiyor | Yanlış numara; "Görüşme notu"; "Kaydet ve sıradakine geç". "Yalnızca not ekle". "Geçmiş" (tüm arama/sonuç/not). "Arayan" bölümü (tek firmanın atanan kişisini değiştir). Sonuç sonradan değiştirilebilir.
Dönüşüm: Randevu oluştur -> müşteri kaydı açılır (telefonu kayıtlı müşteri varsa ona bağlanır) + randevu arayanın Görevlerim listesine düşer. Müşteri olarak kaydet -> müşteri kaydı + müşteri kartına yönlendirme.
Excel yükle: .xlsx; zorunlu Firma adı (veya Ad Soyad) + Telefon; opsiyonel Kategori, Diğer telefonlar, E-posta, Web sitesi, Adres, Mahalle, İlçe, İl. Liste adı (boş = dosya adı). "Kimler arayacak?" (rolünde "satış temsilcisi" işaretli personel; çoklu seçimde eşit bölünür) -> "Yükle ve dağıt" -> sonuç: yüklenen sayı, kişi başı dağılım, atlanan satırlar (geçersiz telefon, dosyada tekrar, başka listede hâlâ bekleyen numara).
Listeler ekranı: liste başına aranacak / randevu / müşteri oldu / ilgilenmiyor sayıları + kişi bazında dağılım; "Yeniden dağıt" (aranmamışları), "Sil" (dönüşen müşteri ve görevler kalır).

# Görevlerim -> /gorevler
Arama/takip işleri. Kaynak: Elle eklenen | Periyodik bakımdan (sonuç bakım kaydına da işlenir) | potansiyel müşteri randevusu.
Menü sayacı: bugün + geciken. Ana sayfada "Bugünkü görevlerim" kutusu.
Sekmeler: Yapılacaklar (geciken + bugün) | Geciken | Bugün | Tüm açık | Tamamlanan | Silinen. Süzgeçsizken 3 bölüm: Gecikenler (kırmızı), Bugün, Yaklaşanlar.
Arama (müşteri, telefon, görev, not). "Gelişmiş filtre": görev tarihi, kaynak, görüşme sonucu; "Filtreyi temizle". Excel (ayrı yetki). Herkesi görme yetkisi varsa kişi seçimi: Benim görevlerim | Herkes | kişi.
"Yeni görev": Müşteri (ad/telefon/no ile ara), Ne yapılacak (serbest veya hazır: Müşteriyi tekrar ara, Bakım için ara, Teklif için ara, Tahsilat için ara, Memnuniyet araması), Ne zaman, Kime, Not -> "Görevi ekle". Müşteri kartında "Görevler ve hatırlatmalar" -> "Görev ekle".
Görev kartı: telefon (tel:), "Görüşmeyi kaydet" -> "Görüşme nasıl geçti?": Görüşüldü | Ulaşılamadı / açmadı | Meşgul, tekrar aranacak | Düşünecek | Olumlu (iş/satış) | Olumsuz / istemiyor; not; "Kaydet ve bitir" veya erteleme düğmeleri Yarın | 2 gün sonra | 1 hafta sonra. "+1 gün". Üç nokta: Detay / düzenle, Sil. Biten: "Yeniden aç".
Detay sayfası: "Görüşme ve işlem geçmişi", müşteri bilgileri, "Görevi düzenle" (Ne yapılacak, Ne zaman, Kime, Açıklama), üstte "Tamamlandı", "Müşteri kartı".
Başkasının görevinde işlem yalnız herkesin görevlerini yönetme yetkisiyle.

# Profil -> /ayarlar/profil
Ayarlar alt başlıklarını görmeyenler menüde doğrudan "Ayarlar" görür -> profil. Genel aramada "Profilim". Üstte rol adı.
Alanlar: Ad, Telefon (santral tıkla-ara için cep), E-posta (salt okunur); Mevcut şifre, Yeni şifre (min 8), Yeni şifre (tekrar) (boşsa şifre değişmez) -> Kaydet ("Kaydedildi."). Hatalar: "Mevcut şifre hatalı", "Şifreler eşleşmiyor".
"Telefon bildirimleri" kutusu (Web Push, cihaz başına): "Bildirimleri aç" -> tarayıcı izni -> "Bu cihazda açık", "Deneme bildirimi gönder", "Kapat". iPhone: Safari Paylaş -> Ana Ekrana Ekle (PWA) sonra aç. Hatalar: "Bildirim izni bu cihazda engellenmiş", "Bu tarayıcı bildirimleri desteklemiyor". Bildirim tetikleyici: kişiye iş atanınca.
