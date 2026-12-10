# Ürünler -> /urunler (+ sekmeler: Kategoriler, Markalar, Birimler, Hizmetler, Dolar kuru /urunler/doviz-kuru)
Yeni stok kartı: Ürün adı*, Stok kodu, Barkod (yanında barkod üret), Birimi, Grup (yanında + ile hızlı grup), Stok rafı, Marka, Alış fiyatı (TL | $ USD), Satış fiyatı, KDV oranı, Fiyatlara KDV (Dahil | Hariç) -> "Ürünü kaydet".
Liste: arama (ad/kod/barkod), grup süzgeci; tıklayınca sağda "Stok bilgileri" kartı (düzenle + Kaydet, ürün resmi yükle). Kartta toplam stok, "Depolardaki miktar", "Stok hareketleri"; yetki varsa "Stok işlemleri": Stok girişi, Stok çıkışı, Transfer.
USD alış: kur güncellenince TL alış fiyatı otomatik yeniden hesaplanır.
Kategoriler/Markalar: Yeni kategori/marka, Düzenle. "cihaz" geçen kategori adlı ürünler mağaza satışında müşteri cihazı olarak eklenebilir (isim tabanlı kural!).
Birimler: Birim adı + Miktar hassasiyeti (tam sayı | n ondalık) -> Ekle; Pasif yapılabilir; ad değişince ürünlere yansır (FK). Kullanan ürün varsa silinmez.
Silme: ürün/kategori/marka/birim silme yetkisi; kullanılmış ürün soft-delete (geçmiş korunur).

# Hizmetler -> /urunler/hizmetler
Yeni hizmet: Hizmet adı*, Varsayılan fiyat, Periyodik bakım (ay) (boş = hatırlatma yok), KDV oranı (faturada), "Yeni adres istesin (nakil / devir)" -> "Hizmeti kaydet". Satırda Düzenle / sil (yetki).

# Dolar kuru -> /urunler/doviz-kuru
TCMB döviz SATIŞ kuru her gün 10:00 ve 16:00 otomatik (cron). Sayfa: güncel kur, "Günlük kur geçmişi", "Dolarla alınan ürünler". "TCMB'den şimdi güncelle". "Kuru elle gir": 1 USD (TL) + not -> Kuru kaydet (yetki). Üst çubukta kur gösterilir. Kur yoksa USD ürünlerin TL karşılığı hesaplanamaz.
