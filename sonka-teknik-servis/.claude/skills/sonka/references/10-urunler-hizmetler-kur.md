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

## Canlı doğrulama: /urunler (stok kartları) — 2026-12-10

- Alt sekmeler: Ürün listesi `/urunler`, Kategoriler `/urunler/kategoriler`, Markalar `/urunler/markalar`, Birimler `/urunler/birimler`, Hizmetler `/urunler/hizmetler`, Dolar kuru `/urunler/doviz-kuru`.
- Başlık "Stok kartları (n)". Sağ üstte "Dolar kuru: 51,0954 ₺" linki (4 ondalık) ve "Yeni stok kartı" → `/urunler/yeni`.
- Arama kutusu: "Stok adı, kodu veya barkod ara..." + grup seçimi (Tüm gruplar + kategori adları) + Ara.
- Liste sütunları: Kod, Grup (yoksa "—"), Stok adı, Satış F. (₺), Bakiye (tüm depolardaki kendi malı toplamı, eksi olabilir).
- Satıra tıklayınca `/urunler?id=<cuid>`: liste solda kalır, sağda panel açılır (seçili değilse "Düzenlemek için soldan bir stok kartı seçin").

### Sağ panel: Stok bilgileri
- Üstte ad, bakiye "<n> <birim>" ve sahip etiketi "<Firma adı> malı".
- Resim alanı + "Resim ekle".
- Alanlar: Stok adı, Stok kodu, Barkod (+ "Barkod oluştur" butonu), Stok rafı (örn. A-3), Grubu (select: Yok + kategoriler, yanında "Yeni grup ekle" +), Marka (select: Yok + markalar), Alış fiyatı (TL/USD para birimi düğmesi + tutar), Satış fiyatı, Birimi (Adet, Takım, Paket, Kutu, Metre, Kg, Gram, Litre — birimler tablosundan), KDV oranı (%0/%1/%10/%20), Fiyatlara KDV (Dahil/Hariç).
- Hesap satırı: "Birim kâr: ₺X · alış fiyatı girilmemiş" (kâr = satış − alış; alış USD ise kurla TL'ye çevrilir).
- Butonlar: Kaydet, Sil.

### Sağ panel: Stok işlemleri
- Üç sekme düğmesi: Stok girişi, Stok çıkışı, Transfer.
- Giriş formu: Depo (Merkez Depo + araç/personel depoları), Miktar (varsayılan 1), Stok sahibi (Kendi stoğumuz / partner adları — partner malı), Açıklama (örn. "Avrupa yakası stok tamamlama"), "Stok girişi kaydet".
- Transfer: kaynak/hedef depo (gözlem: form aynı panelde; kaydedilmedi).

### Depolardaki miktar
- Liste: depo adı + sahip adı → miktar (depo×sahip kırılımı).

### Stok hareketleri (kartın altında)
- Başlık "Stok hareketleri · <ürün adı>", Başlangıç/Bitiş tarih filtresi + Göster.
- Tablo sütunları: Tarih (gg.aa.yyyy ss:dd), İşlem (Giriş/Çıkış/Transfer), Miktar, Açıklama (otomatik metin örn. "Proje: <proje kodu> · Satılan ürün: <ad>"), Depo, Sahibi, Yapan, (işlem sütunu).
- Alt toplamlar: "<Firma> malı giren", "<Firma> malı çıkan", "<Firma> malı kalan (tüm depolar)".
- Not: proje/satış/iş emri malzeme kullanımı stok hareketi olarak otomatik yazılıyor; StockMovement'ta kaynak bağlantısı (projectId/saleId/workOrderId) + serbest açıklama var.
