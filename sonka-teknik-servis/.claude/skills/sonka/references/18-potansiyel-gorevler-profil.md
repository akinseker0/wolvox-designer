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

## Doğrulandı (canlı ekran): /gorevler
- Başlık "Görevlerim" + açıklama; düğmeler "Yeni görev" (dialog), "Excel" (/gorevler/disa-aktar).
- Sekmeler (sayaçlı, URL ?durum=): Yapılacaklar (vars.), Geciken (GECIKEN), Bugün (BUGUN), Tüm açık (OPEN), Tamamlanan (DONE), Silinen (CANCELLED, sayaçsız). → Task.status OPEN|DONE|CANCELLED (silme = yumuşak, CANCELLED).
- "Kimin görevleri" select: Benim görevlerim / Herkes / kişi; arama ("Müşteri, telefon, görev, not...") + Ara.
- "Gelişmiş filtre (tarih, kaynak, görüşme sonucu)" açılır: Kaynak (Tümü / Periyodik bakımdan / Elle eklenen), Görüşme sonucu (Tümü / Görüşüldü / Ulaşılamadı / açmadı / Meşgul, tekrar aranacak / Düşünecek / Olumlu (iş/satış) / Olumsuz / istemiyor), tarih aralığı.
- Gövde bölümleri: (Gecikenler), Bugün (n) ("Bugün için görev yok. 🎉"), Yaklaşanlar (n).
- "Yeni görev" dialogu: "Kimi, ne zaman, ne için arayacağınızı yazın..."; adım 1 Müşteri arama (Ad, telefon veya müşteri no); seçince Ne yapılacak, Ne zaman (+ hızlı düğmeler), Kime, Not (müşteri kartındaki formla aynı).
- Veri modeli: Task { id, customerId?, title, dueAt, assigneeId, createdById, source MANUAL|MAINTENANCE|LEAD_APPOINTMENT, maintenanceReminderId?, leadId?, status OPEN|DONE|CANCELLED, note?, completedAt? }; TaskActivity { taskId, userId, result TALKED|NO_ANSWER|BUSY_CALLBACK|THINKING|POSITIVE|NEGATIVE, note, postponedTo?, createdAt }.

## Doğrulandı (canlı ekran): /musteriler/potansiyel ve /yukle
- Liste ekranı: başlık + "Excel'den yüklenen arama listeleri..." ; düğmeler Listeler (/musteriler/potansiyel/listeler), Excel yükle (/musteriler/potansiyel/yukle).
- Sekmeler ve durum kodları (?durum=): Aranacaklar (vars., yeni/bekleyen), Ulaşılamadı NO_ANSWER, Tekrar aranacak CALLBACK, İlgilenmiyor NOT_INTERESTED, Yanlış numara WRONG_NUMBER, Randevu verildi APPOINTMENT, Müşteri oldu CUSTOMER, Tümü TUMU.
- Süzgeç: metin ("Firma, telefon, ilçe, kategori"), liste select ("Tüm listeler"), arayan select (Herkes / Kimseye verilmemiş / kişi) + Ara.
- Tablo: Firma, Telefon, İlçe, Durum, Son arama, Arayan, Deneme (arama sayısı). Boş: "Henüz liste yüklenmedi. Excel yükle ile başlayın."
- Yükleme formu: Excel dosyası (.xlsx) — gerekli sütunlar Firma adı (ya da Ad Soyad) + Telefon; isteğe bağlı Kategori, Diğer telefonlar, E-posta, Web sitesi, Adres, Mahalle, İlçe, İl, Enlem, Boylam. Liste adı (boşsa dosya adı). "Kimler arayacak?" kullanıcı checkbox'ları (eşit bölünür). "Yükle ve dağıt" (dosya yokken pasif).
- Veri modeli: LeadList { id, name, createdById, createdAt }; Lead { id, listId, companyName, phone, otherPhones?, email?, website?, category?, address?, neighborhood?, district?, province?, lat?, lng?, assigneeId?, status NEW|NO_ANSWER|CALLBACK|NOT_INTERESTED|WRONG_NUMBER|APPOINTMENT|CUSTOMER, attempts Int, lastCallAt?, callbackAt?, customerId? }; LeadActivity { leadId, userId, result, note, at }.

## Doğrulandı (canlı ekran): /ayarlar/profil
- Başlık "Profil ayarları" + rol adı. Alanlar: Ad, E-posta (pasif), Telefon (placeholder örnek cep no), Mevcut şifre (şifre değiştirecekseniz), Yeni şifre (boş bırakılırsa değişmez, en az 8 karakter), Yeni şifre (tekrar) — her şifre kutusunda "Şifreyi göster"; Kaydet.
- "Telefon bildirimleri" kutusu: "Size iş atandığında bu cihaza bildirim gelir. Her telefon için ayrı açılır." + "Bildirimleri aç". → PushSubscription { userId, endpoint, p256dh, auth, userAgent, createdAt }.
