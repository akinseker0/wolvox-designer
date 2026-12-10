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

### /urunler/yeni (Yeni stok kartı)
- Alanlar: Ürün adı, Stok kodu, Barkod (+Barkod oluştur), Birimi (aktif birimler, varsayılan Adet), Grup (Yok + kategoriler, "Yeni grup ekle" +), Stok rafı (Örn. A-3), Marka (Yok + markalar), Alış fiyatı (₺ TL / $ USD düğmesi + tutar, varsayılan 0), Satış fiyatı (0), KDV oranı (%0/%1/%10/%20, varsayılan %20), Fiyatlara KDV (Dahil varsayılan / Hariç).
- Butonlar: Vazgeç (→ /urunler), "Ürünü kaydet". "Ürün listesine dön" linki.
- Not: arayüzde "Grup" = Kategori tablosu (aynı liste).

### /urunler/kategoriler
- Başlık "Kategoriler", alt yazı "Ürün kategorilerini görüntüleyin ve yönetin", "Yeni kategori" → /urunler/kategoriler/yeni.
- Tablo: Kategori (sıralanabilir), Ürün (o kategorideki ürün sayısı, sıralanabilir), İşlemler (Düzenle, Sil). Altta "<n> kayıt".
- Yeni kategori formu: tek alan "Kategori adı" + Vazgeç / "Kategoriyi kaydet".

### /urunler/markalar
- Aynı kalıp: "Markalar" / "Ürün markalarını görüntüleyin ve yönetin", "Yeni marka" → /urunler/markalar/yeni. Tablo: Marka, Ürün (sayı), İşlemler (Düzenle, Sil). Form: Marka adı (kategoriyle aynı yapıda).

### /urunler/birimler
- Başlık "Birimler": ürünlerin ölçü birimi ve kaç ondalıkla yazılacağı.
- Üstte satır içi "Yeni birim" formu: Birim adı (Ör. Kg, Metre, Rulo), Miktar/ondalık select: Tam sayı (1, 2, 3) / 1 basamak (1,5) / 2 basamak (3,25) / 3 basamak (0,125); Ekle. Açıklama: ondalık seçilirse iş emri, satış ve stokta kesirli miktar yazılabilir.
- Liste: her satır düzenlenebilir — Birim adı, Ondalık, "<n> ürün" sayacı, Aktif onay kutusu, Kaydet; kullanılmayan birimde Sil (kullanılan birimde Sil yok).
- Varsayılan birimler ve ondalıkları: Adet 0, Takım 0, Paket 0, Kutu 0, Metre 2, Kg 3, Gram 0, Litre 2.
- Kurallar: pasif birim yeni üründe seçilemez, kullanan ürünler etkilenmez; birim adı değişirse kullanan ürünler de yeni adı alır (ürün birime id ile bağlı).
- Veri modeli: Unit { name, decimals Int 0..3, isActive Boolean }. Miktar alanları Decimal olmalı.

### /urunler/hizmetler
- Başlık "Hizmetler" / "Montaj, bakım, arıza gibi iş kalemlerini yönetin", "Yeni hizmet" → /urunler/hizmetler/yeni.
- Tablo sütunları: Hizmet, Fiyat, Periyodik bakım (ay, yoksa —), KDV (%), Yeni adres (nakil/devir işareti, yoksa —), İşlemler (Düzenle, Sil). Hepsi sıralanabilir.
- Yeni hizmet formu: Hizmet adı, Varsayılan fiyat (0), Periyodik bakım (ay) sayı (boş bırakılabilir — doluysa tamamlanınca bakım hatırlatması üretir), KDV oranı (faturada) (%20 varsayılan / %10 / %1 / %0), onay kutusu "Yeni adres istesin (nakil / devir)" — iş emrinde cihazın götürüleceği yeni adres de sorulur. Vazgeç / "Hizmeti kaydet".

### /urunler/doviz-kuru
- Açıklama: TCMB döviz satış kuru her gün 10:00 ve 16:00'da otomatik kontrol edilir; dolarla alınan ürünlerin TL alış fiyatı her yeni kurda kendiliğinden güncellenir. Buton "TCMB'den şimdi güncelle" (basılmadı).
- Güncel kur kartı: "Güncel kur (1 USD)" 4 ondalık satış kuru; "TCMB <gg.aa.yyyy> bülteni · alış <kur>"; "Kayıt: <tarih saat> · Son TCMB kontrolü: <tarih saat>".
- "Kuru elle gir" formu: 1 USD (TL) (Örn. 49,7892), Not (isteğe bağlı, örn. Banka kuru), "Kuru kaydet". Elle kur, bir sonraki TCMB bültenine kadar kullanılır.
- "Günlük kur geçmişi": gün adıyla tarih, kaynak etiketi ("TCMB <bülten tarihi>" — hafta sonu önceki bülten), satış kuru. Günde bir kayıt.
- "Dolarla alınan ürünler (n)": alış para birimi USD olan ürünlerin listesi; boşsa yönlendirme metni.
- Veri modeli: ExchangeRate { date (gün, unique), sellRate Decimal(4), buyRate, source TCMB|MANUAL, bulletinDate, note, createdAt, lastCheckedAt }. Product { purchaseCurrency TRY|USD, purchasePriceUsd, purchasePrice (TL, kurla yeniden hesaplanır) }. Zamanlanmış görev (cron) 10:00 ve 16:00.
