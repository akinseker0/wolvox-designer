# Santral (bulut santral entegrasyonu)
Sayfalar: /santral (Özet ve canlı), /santral/aramalar, /santral/geri-ara, /santral/raporlar, /santral/programdan, /santral/ayarlar (yalnız yönetici).
Yetkiler ayrı: arama kayıtlarını görme; programdan arama (tıkla-ara). Bağlantı kapalıysa düğmeler kimseye görünmez.
Arama kayıtları santralden 5 dakikada bir çekilir (ayarlarda "Şimdi güncelle"). Anlık pencere için webhook: ayarlarda "Olay adresini santrale kaydet".

## /santral
Kutular (bugün): Bugün gelen, Bugün cevapsız, Bugün giden, Bugün konuşma, Geri aranacak (kırmızıysa bekleyen var, tıklanır). "Şu an" (çalan/konuşulan canlı aramalar). "Son aramalar" (son 15) + "Tüm aramalar" linki.

## /santral/aramalar
Filtre: Başlangıç, Bitiş, Yön (Gelen/Giden), Durum (Cevapsız / açılmadı, Ses kaydı olan, Kayıtsız numara ...), Personel, Hat, Müşteri / numara; "Temizle".
Arama detayı (tarih linki): kime çaldı, kim açtı, konuşma süresi, çalma süresi, Ses kaydı oynatıcı, Görüşme notu, "Ses kaydını dinleyenler" (dinleme logu). Kayıtsız numara -> "Müşteri olarak ekle"; kayıtlı -> "Yeni iş emri".

## /santral/geri-ara
Son 7 günde cevapsız gelen aramalar + "beni arayın" talepleri; kaç dakikadır beklediği. "Üstlen"/"Bırak" (çakışmayı önler), "Santralden ara", "Müşteri ekle", "Geri arandı" (listeden düşer). Sonradan zaten görüşüldüyse otomatik kalkar. 30 dk'yı geçen dönülmemiş çağrı kırmızı + sol menüde Santral yanında kırmızı sayaç.

## Arayan müşteri penceresi (sağ alt, canlı)
Durum: Arıyor | Görüşülüyor | Aranıyor (giden). Kayıtlı müşteri: ad, son iş, açık iş emri sayısı, borç, kart notu; "Müşteri kartı", "Yeni iş emri". Kayıtsız: "Yeni müşteri olarak kaydet" (ad, adres).
"Konu / not yaz": konu = Arıza | Randevu | Fiyat sordu | Şikayet | Ödeme | Bilgi / diğer + not -> "Notu kaydet". Bitince "Görüşme bitti" kartı 15 dk açık kalır. Not müşterinin arama geçmişi + kart notlarına eklenir.

## Tıkla-ara ("Santralden ara")
Müşteri kartı, potansiyel müşteri, iş emri detayı, teknisyen iş kartında. Birden çok numara varsa seçim -> "Aramayı başlat": önce personelin cep telefonu çalar (Profil'de cep no zorunlu; yoksa Profil'e yönlendirir), açınca müşteri aranır, müşteri firma hattını görür. /santral/programdan: kim, kimi, hangi işten aradı, başlatılabildi mi.

## /santral/raporlar
Tarih aralığı + Göster: cevaplanma oranı, kaçan çağrılara geri dönüş süresi, görüşme konuları, bakım ve memnuniyet arama sonuçları, personele / güne / hatta / saate göre tablolar, en çok görüşülen numaralar.

# Çağrı merkezi listeleri (Santral altında, ayrı yetkiler: "Numara ile ara", "Bakım aramaları", "Memnuniyet aramaları")
Hepsinde tıkla-ara (önce personelin cebi). Santral kapalı / cep yoksa numaralar düz tel: linki.

## /santral/ara — Numara ile ara
"Aranacak numara" (kayıtlıysa "Bu numara kayıtlı:" + müşteri adı) -> "Santralden ara". Kayıtsızsa arama başlarken "Yeni müşteri olarak kaydet" penceresi: Ad soyad / unvan, adres, Not, İptal; sonra "Müşteri kartı" / "İş emri aç" (müşteri ekleme yetkisi gerekir).

## /santral/bakim-aramalari — Bakım aramaları
Kapsam: filtre/bakım tarihine 7 gün kalan + tarihi geçmiş KENDİ müşterilerimiz (partner hariç).
Sekmeler: Bugün aranacak | Sonra aranacak | Bugün sonuçlanan. "Sıradakini ara" veya satırda "Aç": müşteri adı, adres, son iş, son not; "Santralden ara".
Görüşme sonucu:
- Randevu verildi: Randevu tarihi + Hizmet + not -> "İş emri aç ve kaydet" (iş emri otomatik açılır)
- Tekrar ara: "Ne zaman tekrar aransın?" tarih+saat -> Kaydet (o gün listeye döner)
- Ulaşılamadı: tek tık, ertesi gün tekrar
- İstemiyor: neden -> Kaydet; hatırlatma kapanır
Kayıttan sonra sıradaki açılır; "Atla, sıradaki".

## /santral/memnuniyet — Memnuniyet aramaları
Kapsam: işi tamamlanan müşteriler iş bittikten sonraki gün düşer (partner müşterileri hariç). "Sıradakini ara".
Sonuç: Memnun (puan 1-5 ops. + not) | Sorun var ("Sorun ne?" zorunlu -> müşteri kartına not, "yeni iş emri açın" linki) | Ulaşılamadı (ertesi gün; 3. denemede kapanır) | Görüşmek istemedi (kapanır).
Sonuçlar Santral -> Raporlar'da ayrı tablolarda.

# SMS (Santral altında)
Tek sağlayıcı aktif: Öztekcell | NetGSM | Verimor | Posta Güvercini | İleti Merkezi | Hiçbiri (/santral/sms/ayarlar, "Seçimi kaydet"; her sağlayıcının kendi hesap ayarları linki). Hiçbiri seçiliyse uyarı "SMS entegrasyonu aktif değil". Firmanın gönderici başlığıyla gider.
Yetkiler: SMS gönderme; otomatik SMS + ayarlar için entegrasyon yetkisi.
Sayfalar: /santral/sms (gönder), /santral/sms/sablonlar (hazır metinler), /santral/sms/gecmis, /santral/sms/otomatik (yönetici), /santral/sms/ayarlar (yönetici).

## /santral/sms
Mod: Tek kişiye | Toplu (seçerek) | Tüm müşterilere.
- Tek kişi: Müşteri (ops.; ad/telefon/müşteri no ile ara) veya Cep telefonu; müşteri seçiliyse "Farklı numara"; Hazır metin listesi veya "Boş mesaj (kendim yazacağım)"; Mesaj; karakter + SMS sayısı göstergesi; "SMS gönder".
- Toplu: Müşteri grubu (kendi müşterilerimiz / bir partner), İl, İlçe -> "Alıcıları listele" (sayı + ilk birkaç alıcı; yalnız geçerli cep, numara başına bir kez) -> metin + onay kutusu -> "N kişiye gönder". İYS uyarısı (ticari ileti).
- Değişken düğmeleri: {musteri}, {firma}, {firmatel}, {hesabim} (müşteri portalı linki); {bakimtarihi} yalnız periyodik bakım listesinden.

## /santral/sms/sablonlar
Var olanlar: Başlık, Metin -> Kaydet / "Bu metni sil". Altta "Yeni hazır metin" -> Ekle.

## /santral/sms/gecmis
Son 300 SMS: tarih, tür (Otomatik, Toplu, Tek kişi, Periyodik bakım, Kaçan çağrı, Memnuniyet, Ödeme linki...), alıcı, mesaj, durum ("Gönderilemedi" + hata nedeni), gönderen.

## /santral/sms/otomatik (her bölüm kendi Kaydet'i)
- "Ne zaman SMS gitsin?": Servis kaydı açıldığında, Teknisyen atandığında, Servis ertelendiğinde, İşlem tamamlandığında, Ödeme alındığında, Servis iptal edildiğinde — her biri: işaret, müşteri grubu seçimi, metin.
- Periyodik bakım SMS'i: "Otomatik gönderim açık"; zamanlar (çoklu): 1 ay kala, 15 gün kala, 1 hafta kala, 3 gün kala, 1 gün kala, Bakım günü, 1 hafta geçince; "Gönderim saati".
- Kaçan çağrı SMS'i: cevapsız aramada birkaç dk içinde; mesai içi ve mesai dışı iki metin.
- Memnuniyet SMS'i: iş tamamlanınca ertesi gün seçilen saatte.
- Alacak hatırlatma mesajı (WhatsApp): alacak listesindeki WhatsApp şablonu.
- Müşteri portalı deneme girişi: SMS beklemeden portala girebilecek deneme numaraları.
