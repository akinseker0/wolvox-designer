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

## Canlı doğrulama (2026-12-10; demo ortamda santral entegrasyonu kapalı, kayıt yok)

### /santral (canlı)
- Açıklama "Bugünün aramaları ve şu an süren görüşmeler." Entegrasyon kapalıysa uyarı + "Santral → Ayarlar" linki.
- Kutular: Bugün gelen (alt: "n cevaplandı"), Bugün cevapsız, Bugün giden (alt: "n açıldı"), Bugün konuşma (m:ss), Geri aranacak (alt "son 7 gün", link /santral/geri-ara).
- "Şu an": olay adresi kaydedilmemişse açıklama metni. "Son aramalar" + "Tüm aramalar" linki; boşsa "Henüz arama kaydı yok."

### /santral/ayarlar (canlı)
- "Bağlantı bilgileri": Santral firması (select; tek seçenek "NCVAV Bulut Santral"), API adresi (varsayılan NCVAV API kök adresi), API anahtarı (token; şifre alanı + göster), Karşıda görünen hat (santralde tanımlı numaralardan biri), "Entegrasyon aktif (kapalıyken Santralden ara düğmesi hiç görünmez)" checkbox, Kaydet.
- Açıklama: düğmeyi kimin göreceği rol yetkisi "Santralden müşteriyi ara" ile; arayanın cep numarası Profil'den.
- "Anlık olaylar (arayan müşteri penceresi)": santral her olayı (çalıyor, açıldı, kapandı) webhook ile gönderir; santralde tek olay adresi; durum "Henüz kaydedilmedi."; "Olay adresini santrale kaydet" (entegrasyon kapalıyken pasif).
- "Bağlantıyı test et": kayıtlı anahtarla firma bilgisini okur, arama yapmaz (pasif).
- "Arama kayıtlarını çekme": "Sistemde n arama kaydı var. Son çekme: …"; santral sık sorguya izin vermediği için geçmiş çekme gün başına ~1 dk. Butonlar: Şimdi güncelle, Son 30 günü çek, Son 90 günü çek.
- Veri modeli: PbxSetting { provider NCVAV, apiUrl, token (gizli), callerLine, isActive, webhookRegisteredAt, lastSyncAt }.

### /santral/aramalar (canlı)
- Filtreler: Başlangıç, Bitiş (tarih), Yön (Tümü/Gelen/Giden), Durum (Tümü / Cevaplanan / Cevapsız-açılmadı / Ses kaydı olan / Kayıtlı müşteri / Kayıtsız numara), Personel (Herkes + kullanıcılar), Hat (Tüm hatlar + santral hatları), Müşteri / numara (ad ya da numara). Göster / Temizle.
- Özet şeridi: n arama, n cevaplanan, n cevapsız / açılmadı, Toplam konuşma m:ss. Boşsa "Bu süzgeçle arama yok."

### /santral/raporlar (canlı)
- Varsayılan aralık: ayın 1'i → bugün. Göster.
- Kutular: Gelen (n cevaplandı), Cevaplanma oranı (n cevapsız), Giden (n açıldı), Toplam konuşma (n görüşme), Ortalama görüşme, Ortalama açılma (gelen aramada çalma süresi).
- "Kaçan çağrılara geri dönüş" (ilk kaçan çağrıdan o numarayla ilk görüşmeye ya da "geri arandı" işaretine kadar geçen süre): Kaçan çağrı (numara bazında), Geri dönülen (%), Dönülmeyen, Ortalama geri dönüş (+ ortanca), 30 dk içinde dönülen (%).
- "Personel performansı" (görüştüğü müşterilerden kaçında 7 gün içinde iş emri ya da satış açıldı): Personel, Görüştüğü müşteri, İşe / satışa dönen, Dönüşüm, Kaçan çağrıya dönüş, Ort. dönüş süresi.
- Tablolar: Görüşme konuları (Konu, Görüşme); Bakım aramaları (Sonuç, Adet); Memnuniyet aramaları (Sonuç, Adet); Personele göre (Gelen cevapladı, Gelen çaldı açmadı, Giden açılan/toplam, Toplam konuşma, Ortalama); Gün gün (Gelen, Cevapsız, Giden, Konuşma); Hatlara göre (Hat, Gelen, Cevaplanan, Oran, Giden); Gelen aramalar saate göre (08:00–20:00 çubuk listesi); En çok görüşülen numaralar.
- Veri modeli: Call { externalId, direction IN|OUT, line, fromNumber, toNumber, customerId?, startedAt, ringSeconds, talkSeconds, answered, answeredByUserId?, ringingUserIds, recordingUrl?, topic?, note?, callbackDoneAt?, callbackClaimedById? }, CallRecordingListen { callId, userId, at }.

### /santral/geri-ara, /santral/bakim-aramalari, /santral/memnuniyet (canlı, boş)
- Geri aranacak: açıklama kılavuzla aynı; boşsa "Geri aranacak çağrı yok."
- Bakım ve memnuniyet aramaları: üç sekme düğmesi "Bugün aranacak (n)", "Sonra aranacak (n)", "Bugün sonuçlanan (n)"; boşsa "Bugün aranacak kimse kalmadı." Memnuniyette ulaşılamayan ertesi gün döner, 3. denemede kapanır.
- Veri modeli: CallTask { kind MAINTENANCE|SATISFACTION, customerId, workOrderId?, dueAt, attempts, result? APPOINTMENT|CALL_LATER|UNREACHABLE|DECLINED|SATISFIED|PROBLEM|REFUSED, score 1–5?, note?, nextCallAt?, closedAt?, userId }.

### /santral/sms (canlı)
- Sağlayıcı yoksa form yerine uyarı: "SMS entegrasyonu aktif değil" + sağlayıcı listesi ve SMS ayarları linki.

### /santral/sms/ayarlar (canlı)
- Açıklama: aynı anda tek sağlayıcı aktif; tek kişi, toplu, periyodik bakım, otomatik iş bildirimi, ödeme linki ve giriş kodu SMS'lerinin hepsi bu sağlayıcıdan.
- "Şu an: hiçbiri (SMS gönderilmiyor)". Radyo listesi; her satırda durum rozeti ("Kurulmadı"), kısa not ve ayar linki; kurulmamış sağlayıcı seçilemez (radyo pasif):
  - Öztekcell → /santral/sms/ayarlar/oztek (günde 10 hatalı sorguda IP 24 saat kilitlenir)
  - NetGSM → /ayarlar/entegrasyonlar/netgsm (İYS süzgeçli ticari ileti destekler)
  - Verimor → /ayarlar/entegrasyonlar/verimor (sunucu IP'si izinli listede olmalı)
  - Posta Güvercini → /ayarlar/entegrasyonlar/postaguvercini (hesaptaki başlıkla gider; İYS süzgeci yok)
  - İleti Merkezi → /ayarlar/entegrasyonlar/iletimerkezi (İYS süzgeçli; panelde API erişimi açık olmalı)
  - Hiçbiri (SMS gönderimini kapat)
- "Seçimi kaydet". Seçim değişince diğerleri kapanır, bilgileri silinmez.

### /ayarlar/entegrasyonlar/netgsm (canlı; diğer sağlayıcı sayfaları aynı kalıpta)
- "Bağlantı bilgileri": Abone numarası (850xxxxxxx), Alt kullanıcı şifresi (API kullanıcısı türünde alt kullanıcı; gizli alan), Mesaj başlığı (gönderici adı), "Aktif (tüm SMS'ler NetGSM'den gider; diğer sağlayıcılar kapanır)", Kaydet. Not: API IP kısıtı varsa sunucu IP'si izinli olmalı.
- "Bağlantıyı test et" (başlıkları ve bakiyeyi gösterir, SMS gitmez), "Test SMS'i gönder" (numara + Gönder, 1 kredi).
- "Son gönderimler" listesi (boşsa "Henüz SMS gönderilmedi.").
- Veri modeli: SmsProviderSetting { provider OZTEK|NETGSM|VERIMOR|POSTAGUVERCINI|ILETIMERKEZI, username, password (gizli), sender, isActive } (tek aktif); SmsLog { provider, kind, to, message, status, error?, customerId?, workOrderId?, sentById?, createdAt }.

### /santral/sms/otomatik (canlı)
- Entegrasyon kapalıysa uyarı (açık mesajlar da gönderilmez).
- "Ne zaman SMS gitsin?" (tek Kaydet): altı olay, her biri: checkbox, "Müşteri grubu:" checkbox listesi (kendi müşterilerimiz + her partner; varsayılan hepsi işaretli), metin kutusu, değişken düğmeleri ({musteri} {firma} {isno} {tarih} {teknisyen} {hizmet} {tutar} {odenen} {kalan} {tahsilat} {hesabim}), sayaç "n karakter · n SMS (değişkenler dolunca değişebilir)". Müşterinin cep telefonu yoksa SMS gitmez.
  - Olaylar ve varsayılan metinlerin özü: Servis kaydı açıldığında (kayıt no ve planlanan tarih), Teknisyen atandığında (tarih + teknisyen adı), Servis ertelendiğinde (iş no + yeni tarih), İşlem tamamlandığında (tutar, ödenen, kalan + portal linki), Ödeme alındığında (tahsilat tutarı + kalan borç), Servis iptal edildiğinde (iş no).
- "Periyodik bakım SMS'i" (ayrı Kaydet): "Otomatik gönderim açık"; "Ne zaman gitsin?" çoklu: 1 ay kala (vars. işaretli), 15 gün kala, 1 hafta kala (vars. işaretli), 3 gün kala, 1 gün kala, Bakım günü, 1 hafta geçince; Gönderim saati 08:00–20:00 (vars. 10:00); Mesaj (değişkenler {musteri} {firma} {firmatel} {hesabim} {bakimtarihi}); bilgi "Seçili zamanlara göre bugün n müşteriye gidecek". Her zaman dilimi için bir kez; yalnız kendi müşterilerimiz. Bu metin periyodik bakım listesindeki ve müşteri sayfasındaki SMS düğmesinde de hazır gelir.
- "Kaçan çağrı SMS'i": "Kaçan çağrılara SMS gönderilsin"; Mesai başlangıcı (00–23, vars. 09:00), Mesai bitişi (01–24, vars. 18:00), "Cumartesi mesai dışı", "Pazar mesai dışı" (vars. işaretli); Mesai içinde metni, Mesai dışında metni ({musteri} {firma} {firmatel} {hesabim}). Kurallar: 3 dk içinde geri dönülürse veya müşteri tekrar arayıp görüşülürse gitmez; aynı numaraya 12 saatte en fazla bir; kayıtsız numarada {musteri} = "müşterimiz"; yalnız cep numaraları, personel numaralarına gitmez.
- "Memnuniyet SMS'i": checkbox, Gönderim saati (vars. 11:00), Mesaj ({musteri} {firma} {firmatel} {hesabim} {isno}). İş tamamlanınca ertesi gün bir kez, partner müşterileri hariç, aynı müşteriye günde bir; SMS kapalı olsa da müşteri memnuniyet arama listesine düşer.
- "Alacak hatırlatma mesajı (WhatsApp)": metin ({musteri} {tutar} {isno} {iban} {firma} {firmatel}); IBAN Ayarlar → Genel'den; IBAN yoksa {iban} geçen satır gönderilmez. Finans → Müşteri Alacakları'ndaki WhatsApp düğmesinde hazır gelir.
- "Müşteri portalı deneme girişi": portal (/hesabim) girişi SMS koduyla; buraya yazılan cep numaraları (her satıra bir, en fazla 20, kayıtlı müşteriye ait) sabit deneme koduyla girer. "Deneme numaralarını kaydet".
- Veri modeli: AutoSmsRule { event WO_CREATED|TECH_ASSIGNED|POSTPONED|COMPLETED|PAYMENT_RECEIVED|CANCELLED, enabled, customerGroupIds[], template }; MaintenanceSmsSetting { enabled, offsets[] (-30,-15,-7,-3,-1,0,+7 gün), hour, template }; MissedCallSmsSetting { enabled, workStart, workEnd, saturdayOff, sundayOff, templateIn, templateOut }; SatisfactionSmsSetting { enabled, hour, template }; Company.whatsappReminderTemplate; PortalTestNumber { phone }.

### /santral/sms/sablonlar (canlı)
- Açıklama: tek kişiye, toplu ve periyodik bakım SMS'lerinde seçilebilen metinler; {bakimtarihi} yalnız periyodik bakım listesinden gönderimde dolar.
- Her kayıt kendi formu: Başlık, Metin (değişken düğmeleri {musteri} {firma} {firmatel} {hesabim} {bakimtarihi} + karakter/SMS sayacı), Kaydet, "Bu metni sil". Demo kayıtlar: "Filtre değişim zamanı", "Bayram kutlaması".
- "Yeni hazır metin": Başlık (Ör. Yılbaşı kutlaması), Metin, Ekle.
- Veri modeli: SmsTemplate { title, body }.

### /santral/sms/gecmis (canlı)
- "Gönderilen son 300 SMS (otomatik, toplu, tek kişi, periyodik bakım)". Tablo: Tarih, Tür, Alıcı, Mesaj, Durum, Gönderen.

### SMS karakter/SMS sayacı
- Her metin kutusunun altında "n karakter · n SMS". Görülen değerler: 155 karakter = 1 SMS, 157 karakter = 2 SMS, 172 = 2 SMS → Türkçe karakterli metinlerde tek SMS sınırı ~155 (Türkçe tek kaydırmalı GSM kodlaması; uzun mesajda parça başı ~152). Uygulamada: GSM-7 + Türkçe single-shift tablosuna göre say; UCS-2 gerekiyorsa 70/67.

### /santral/programdan (canlı, boş)
- "Santralden ara" ile başlatılan aramalar listesi; boşsa "Henüz santralden arama yapılmadı." Veri modeli: ClickToCall { userId, customerId?, workOrderId?, number, startedOk, error?, createdAt }.
