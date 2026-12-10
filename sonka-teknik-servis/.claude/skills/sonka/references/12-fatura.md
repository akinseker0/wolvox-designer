# Fatura (menü: Fatura) — yetki "Fatura kes / iptal et"
Entegrasyon: Turkcell e-Fatura / e-Arşiv. Alıcı GİB e-Fatura mükellef listesindeyse otomatik e-Fatura, değilse e-Arşiv. Ayrıca Ödeal (POS cihazı) ve "elle" faturalama.
Test ortamı: resmi değil, kontör harcamaz, stoktan düşmez. Canlı: resmi, 1 kontör/fatura.
Fatura müşteri hesabına alacak YAZMAZ; alacak iş emri tahsilatından gelir.

Sayfalar:
- /fatura/kesilecek — Fatura kesilecekler (işaretlenmiş iş emirleri + mağaza satışları)
- /fatura/yeni — boş fatura formu (iş emri olmadan)
- /fatura/taslaklar — kaydedilmiş ama kesilmemiş
- /fatura/diger — Elle / Ödeal ile kesilenler (üstte Ödeal onayı bekleyenler)

## İşaretleme
İş emri "Fatura" kartı: "Faturalanacak olarak işaretle" -> listeye düşer. Satışta "Fatura kesilecek" işareti. Geri alma: iş emrinde "Bu iş faturalanmayacak" ya da listede "Faturalanmayacak".

## Kesilecekler listesi
Arama (iş no, müşteri, iş). Satır: "Fatura kes" (taslak varsa "Taslağı aç"). Çoklu seçim -> "Seçilenleri faturalandır" (yalnız aynı müşteri birleşir).
Form iş kalemleriyle dolu açılır: alıcı, adres, vergi no/TCKN, fatura tipi, satırlar; "Stoktaki ürünler bu depodan düşer" depo seçimi.
Akış: "Taslak olarak kaydet" (her zaman önce taslak) -> onay kutusu "Alıcı bilgilerini ve tutarları kontrol ettim" -> "Faturayı kes (e-Fatura)" / "Faturayı kes (e-Arşiv)". "Önizleme" düğmesi. Taslak sil: listede "Sil" ya da açıkken "Taslağı sil".

## Yeni fatura formu bölümleri
- Alıcı: kayıtlı müşteri ara veya elle yaz (seçilmezse yeni müşteri oluşur)
- Fatura bilgileri: tip = Satış | İade | İstisna | Tevkifat | İhraç kayıtlı
- Mal / hizmet bilgileri: ürün seç/yaz, "Satır ekle"

## İş emri Fatura kartında diğer seçenekler
- "Ödeal ile fatura kes": ödeme şekli -> "Ödeal cihazına gönder"; cihazda onaylanınca fatura no iş emrine yazılır.
- "Elle işaretle": fatura no -> "Faturalandı".
Bağlantı pasifse uyarı: "Turkcell e-Fatura bağlantısı pasif" (Ayarlar -> Turkcell e-Fatura).

# Kesilen ve gelen faturalar
- /fatura/giden — Giden e-Faturalar (e-Fatura mükellefi alıcılar)
- /fatura/e-arsiv — Giden e-Arşivler (şahıs / mükellef olmayan)
- /fatura/gelen — Gelen faturalar (başka firmalardan gelen e-Fatura)
Liste: arama (alıcı, fatura no, VKN/TCKN), durum düğmeleri Gönderilen | Hatalı | İptal; TEST etiketi (test ortamı). Detay: "Görüntüle", "PDF indir", "Durumu sorgula" (Turkcell). Müşteri kartında "Faturalar" bölümü.
İptal:
- e-Arşiv: onay kutusu + "e-Arşiv iptal et" (yalnız onaylanmış; Turkcell'de resmi iptal; stok hareketi geri alınır, ürünler aynı depoya döner).
- e-Fatura: sistemden iptal edilemez (alıcı reddi veya GİB iptal portalı) -> sonra onay kutusu + "İptal olarak işaretle" (stok geri).
- Hatalı (Turkcell'de oluşmamış): "Kapat". "Turkcell'den cevap alınamadı" uyarısı: "Oluşmadı, kapat".
Gelen: Başlangıç/Bitiş + "Listele", "Turkcell'den yenile". Ticari faturada "Yanıt" sütunu "Yanıt bekliyor · X gün" (8 gün süre) -> "Kabul et" veya "Ret gerekçesi" + "Reddet" (yetki: Fatura kes / iptal et).
