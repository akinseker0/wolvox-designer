# Satışlar (mağaza) -> /satis/yeni, /satis (tüm), /satis/<id>
Sepetle satış; ürünler MERKEZ depodan düşer; nakit merkez kasaya, kart/havale bankaya; ödenmeyen = müşteri borcu. Müşteri kartında "Satış yap".
Yeni satış: Müşteri (ad/tel/kod ara) | "Perakende müşteri" | "Yeni müşteri" (sepet korunur). Ürün ekle (barkod okut / ad yaz). Sepet: Miktar (+/-), Birim fiyat, İndirim. Cihaz kategorisindeki ürünlerde "Müşterinin cihazlarına ekle" (işaretliyse müşteri cihazı oluşur -> bakım takibi). Ödeme: Tamamı nakit | Tamamı kart (POS cihazı) | Havale (banka) | "+ Parçalı ödeme ekle". Alt: Alınan, Kalan (müşteri borcu), Not -> "Satışı tamamla" -> satış sayfası.
Satış sayfası: Fiş yazdır (yeni sekme), Montaj iş emri aç (sonra "Montaj işi" bağlantısı), Yeni satış. Ödemeler kutusu: "Kalan bakiyeyi tahsil et" (Tutar + Ödeme) -> Tahsil et. "Satışı iptal et": İptal nedeni -> İptal et (ürün depoya, para iade; yetki). Montaj işi varsa önce o iptal. Faturalı satış: fatura ayrıca iptal/iade; iptal formunda kutu.
Liste: "Kalan bakiyesi olan" süzgeci; üstte bugünkü satış toplamı + müşterilerde kalan bakiye.
Kurallar: perakende müşteriye borç bırakılamaz; stok yetmese de satılır (merkez depo eksiye, stokta kırmızı).

## Doğrulandı (canlı ekran): /satis/yeni ("Mağaza satışı")
- Açıklama satırı şube deposunu gösterir: "Stok şu depodan düşer: Merkez Depo" (şubeye bağlı satış deposu). Sağ üstte "Satışlar" (/satis).
- Sol: Müşteri arama ("Ad, telefon ya da müşteri kodu") + düğmeler "Perakende müşteri", "Yeni müşteri".
- "Ürün ekle": tek kutu "Barkodu okutun ya da ürün / hizmet adını yazın" (açılışta odakta; hizmet de sepete eklenebilir).
- Sepet tablosu sütunları: Ürün / hizmet, Miktar, Birim fiyat, İndirim, Tutar, (sil). Boşken "Sepet boş…".
- Sağ panel: Toplam (KDV dahil); Ödeme düğmeleri "Tamamı nakit", "Tamamı kart" (POS cihazı tanımlı değilse pasif), "Havale"; "+ Parçalı ödeme ekle"; Alınan / Kalan (müşteri borcu); "Satıcı primi (isteğe bağlı)" TL; Not (placeholder "Ör. montaj randevusu cumartesi"); "Satışı tamamla".
- Kılavuzdan farklı/ek: satıcı primi satış ekranında elle girilir (Earning tipi SATICI_PRIMI, saleId ile).
## Doğrulandı: /satis listesi
- Başlık "Satışlar · Mağazadan yapılan satışlar." + "Yeni satış".
- Kutular: "Bugünkü satış (adet)" ₺toplam, "Müşterilerde kalan bakiye" ₺.
- Süzgeç sekmeleri (query param f): Tümü (/satis), Bugün (?f=bugun), Kalan bakiyesi olan (?f=borclu), İptal edilen (?f=iptal). Boşken "Satış yok."
