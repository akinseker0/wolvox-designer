# Projeler -> /projeler, /projeler/yeni, /projeler/<id>
Büyük işler (ör. binaya arıtma kurulumu) için gelir-gider-kâr-kalan alacak takibi. Müşteri kartında "Proje oluştur".
Liste: üstte Toplam gelir, Toplam gider, Kâr, Kalan alacak. Süzgeç: Ara (proje/müşteri adı), Durum (Devam ediyor | Tamamlandı | İptal). Sütunlar: proje, müşteri, başlangıç, durum, gelir, gider, kâr, kalan alacak.
Yeni: Ana müşteri*, Proje adı*, Başlangıç tarihi*, Bitiş tarihi, Proje detayları -> "Projeyi oluştur".
Kalem türleri (ProjectItemType):
- URUN_SAT: gelir; ürün seçilen depodan düşer. Alanlar: Ürün, "Hangi depodan düşsün?", Adet, Birim satış fiyatı (boşsa ürün satış fiyatı).
- URUN_KULLAN: ücretlendirilmeyen ürün; maliyeti gider, stoktan düşer.
- ISCILIK: gelir.
- MASRAF: gider (konaklama, yol, yemek).
- TASERON: gider; taşeron firma/kişi adı zorunlu.
Diğerleri: açıklama, Miktar, tutar. Ortak: Tarih, Not. Masraf/taşeron: "Ödendi (kasadan / bankadan düşsün)" + "Nereden ödendi?". Ödenmemişte "Ödenmedi · öde" -> kaynak -> Ödendi; geri alınabilir (para kasaya geri).
Düğme metinleri: "Satılan ürünü ekle", "Masraf ekle" vb.
Tahsilatlar: Tutar, Tarih, "Nereye girdi?" (kasa/banka), Not ("1. hakediş") -> Tahsilat ekle.
"Proje bilgileri ve detaylar": ad, tarihler, Durum, detay -> Kaydet.
Silme: kalem/tahsilat Sil (proje silme yetkisi; stok+para hareketleri geri alınır). Proje yalnız kalemsiz+tahsilatsızsa silinir.
Hesap: gelir = URUN_SAT + ISCILIK; gider = URUN_KULLAN maliyeti + URUN_SAT maliyeti(?) + MASRAF + TASERON; kâr = gelir - gider; kalan alacak = gelir - tahsilat.

## Doğrulandı (canlı ekran): /projeler/yeni
- Açıklama: ana müşteri seçilir; ürün, işçilik, masraf ve tahsilat proje sayfasından eklenir. "Listeye dön".
- Alanlar: Ana müşteri (arama "Müşteri adı, telefon veya müşteri no"), Proje adı (placeholder "Ör. Antalya otel tesisat işi"), Başlangıç tarihi (vars. bugün), Bitiş tarihi (isteğe bağlı), Proje detayları (textarea "Yapılacak işler, adres, yetkili kişi, notlar…"). Düğmeler: Vazgeç (/projeler), "Projeyi oluştur".
