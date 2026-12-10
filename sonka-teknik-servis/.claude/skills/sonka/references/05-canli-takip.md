# Canlı takip -> /canli-takip
30 sn'de bir otomatik yenilenir. Sol: teknisyen listesi ("Son konum 5 dk önce" / "Henüz konum gelmedi", "Bugün 2/5 iş"), tazelik noktası: yeşil Canlı (<=10 dk), turuncu Son 1 saat, gri Daha eski. Sağ: harita, tüm son konumlar.
Teknisyen seçince: bugünkü güzergâh mor çizgi; bugünkü işler noktalar (mavi Bekleyen, yeşil Yapılan); telefonu ara, "Konuma git" (Google Haritalar), iş no -> iş emri. Tekrar tıkla = seçimi kaldır.
"Bugünkü işler" = planlanan tarihi bugün veya önce olan açık işler + bugün bitirilenler.
Konum kaynağı: teknisyen uygulaması açıkken dakikada 1 (hareketliyken daha sık) -> LocationPing(userId, lat, lng, at). Yetki: canlı teknisyen takibi.

## Doğrulandı (canlı ekran): /canli-takip
- Başlık + "Teknisyenlerin son konumu ve bugünkü güzergâhı. Sayfa 30 saniyede bir kendiliğinden yenilenir."
- Sol kenar (aside): teknisyen düğmeleri — ad + "Henüz konum gelmedi · Bugün 0/0 iş" (ya da "Son konum n dk önce · Bugün yapılan/toplam iş") + tazelik noktası.
- Sağ: üst bilgi "x/y teknisyenin konumu var" + gösterge: Canlı (son 10 dk), Son 1 saat, Daha eski. Harita: Leaflet + OpenStreetMap karoları (Google anahtarı olmadan). Alt not: konum uygulama açıkken dakikada bir (hareketliyken daha sık); kapalı/kilitliyken gönderilmez, son bilinen yer ve saat gösterilir.
- Veri modeli: LocationPing { id, userId, lat, lng, accuracy?, speed?, at } (indeks userId+at); "bugünkü güzergâh" = o günün ping'leri sırayla.
