# Teknisyen iş akışı
Teknisyen yalnız kendine atanmış açık işleri görür. Ana sayfa = Atanan işler kartları (müşteri, tel, adres, hizmet, planlanan tarih, açıklama). /is-emirleri/atanan tablo (planlanan tarihe göre). /saha = internetsiz ekran. "Haritada gör".
Kart düğmeleri: Ara, WhatsApp ("yola çıktım" hazır mesaj), Yol tarifi (Google Haritalar), "Nakil" etiketi (iki adres), İş emrini aç.
Malzeme: Ürün / Hizmet ekle -> Birim fiyat + Miktar -> teknisyen ARAÇ stoğundan düşer; Kaldır.
Foto: tür seç, kamera / Galeriden seç; max 4, min 1; açık işte kendi fotoğrafını silebilir.
İşi Bitir formu (İŞİ BİTİR): Alınan nakit tutar (max = alınacak tutar), Kalan ödeme (Havale | Kredi kartı | Açık hesap; partner işinde partner tahsil eder), Not, "Müşterinin yanındayım, konumunu kaydet" (telefon konumu müşteri adresine yazılır). Nakit -> teknisyen kasası; kalan -> ofis alacağı. Satış montajında satıştan kalan borç da burada alınır. Ayrı düğme: "Buradayım, konumu kaydet".
Ertele (Durum kutusu; sebep + yeni tarih; iş teknisyende kalır). "İşi başka teknisyene devret" -> Devret.
Konum paylaşımı: uygulama açıkken canlı takibe (durağan dakikada 1, hareketliyken daha sık); kapalı/kilitliyken gönderilmez. "Konum izni kapalı" uyarısı.
Telefon bildirimleri: Profil -> Bildirimleri aç, Deneme bildirimi gönder (Web Push; iPhone'da Ana Ekrana Ekle -> PWA). Cihaz başına.
Hakedişler: yetki verilirse teknisyen kendi hakedişlerini görür.

# Saha (internetsiz) ekranı -> /saha (bkz. kılavuz saha)
Amaç: internet yokken iş kapatma. İş listesi telefonda (Service Worker + IndexedDB/localStorage) saklanır; offline kapatılanlar kuyruğa alınır, bağlantı gelince sırayla gönderilir. İnternet varken en az bir kez açılmalı (sayfa önbelleğe alınır).
Ekran: bağlantı durumu ("İnternet var" / "İnternet yok — işleri yine de kapatabilirsiniz"), "Liste: gün/ay saat" + Yenile; her iş: müşteri, adres, hizmet, kalemler, açıklama, Alınacak tutar, nakil yeni adresi; Ara, Yol tarifi, İŞİ BİTİR.
Kapatma formu: Alınan nakit, kalan ödeme (Havale | Kredi kartı | Açık hesap), foto türü + Çek/seç (işte foto yoksa zorunlu), Not, konum kaydet onayı; düğme online "İŞİ BİTİR", offline "Kaydet (internet gelince gönderilir)".
Kuyruk: "Sırada" etiketi + "İnternet gelince otomatik gönderilecek"; gönderilen listeden kalkar + toast; "Gönderilemedi" + sebep + "Telefondan sil".
Saha ekranında ürün eklenemez. Görünürlük: "kendine atanan işler" yetkisi olan saha personeli.

## Doğrulandı (canlı ekran): /saha (yönetici hesabıyla, atanmış iş yok)
- Başlık "Saha" + "İnternet olmasa da işlerinizi görür ve kapatırsınız; bağlantı gelince otomatik gönderilir."
- Durum çubuğu: bağlantı rozeti ("İnternet var"), liste zamanı ("Liste henüz alınmadı" / "Liste: gg.aa ss:dd"), "Yenile" (liste yokken pasif). Boş durum: "İş listesi telefona henüz kaydedilmedi. İnternet varken bu sayfayı bir kez açın."
- Liste istemci tarafında saklanıyor (ilk açılışta sunucudan çekilip yerel depoya yazılıyor); iş kartları ve kapatma formu yönetici hesabında görülemedi, kılavuz notları geçerli.
