# Canlı takip -> /canli-takip
30 sn'de bir otomatik yenilenir. Sol: teknisyen listesi ("Son konum 5 dk önce" / "Henüz konum gelmedi", "Bugün 2/5 iş"), tazelik noktası: yeşil Canlı (<=10 dk), turuncu Son 1 saat, gri Daha eski. Sağ: harita, tüm son konumlar.
Teknisyen seçince: bugünkü güzergâh mor çizgi; bugünkü işler noktalar (mavi Bekleyen, yeşil Yapılan); telefonu ara, "Konuma git" (Google Haritalar), iş no -> iş emri. Tekrar tıkla = seçimi kaldır.
"Bugünkü işler" = planlanan tarihi bugün veya önce olan açık işler + bugün bitirilenler.
Konum kaynağı: teknisyen uygulaması açıkken dakikada 1 (hareketliyken daha sık) -> LocationPing(userId, lat, lng, at). Yetki: canlı teknisyen takibi.
