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

## Canlı doğrulama (2026-12-10)

Demo firmada Turkcell e-Fatura bağlantısı pasif; bu yüzden fatura formu açılmıyor ve tüm listeler boş. Alan adları ve durumlar aşağıdaki gibi gözlendi.

### /fatura → /fatura/kesilecek (yönlendirme)
- Başlık "Fatura kesilecekler": iş emirleri ve mağaza satışlarında faturalanacak işaretlenenler; tek tek ya da aynı müşterinin işleri/satışları seçilip tek faturada kesilebilir.
- Bağlantı pasifse uyarı: "Turkcell e-Fatura bağlantısı pasif; fatura kesilemez."
- Arama "İş no, müşteri, iş…" + seçim özeti "<n> iş · ₺<toplam>".
- Tablo: İş emri / satış, Müşteri, İş, Durum, Tutar, İşaretleyen, (seç). Boş metin: iş emrinde "+ Fatura", mağaza satışında "Fatura kesilecek" ile işaretlenenler listelenir.

### /fatura/yeni — Yeni e-Fatura
- Açıklama: alıcı GİB e-Fatura listesindeyse e-Fatura, değilse e-Arşiv kesilir. Stoktaki ürünler seçilen depodan düşer; fatura müşterinin hesabına alacak yazmaz (alacak iş emri/satıştan gelir).
- Üst linkler: Taslak faturalar `/fatura/taslaklar`, Kesilen faturalar `/fatura/giden`.
- Bağlantı yoksa form yerine: "Turkcell e-Fatura bağlantısı kurulmadı ya da pasif." + link `/ayarlar/entegrasyonlar/turkcell`. Form alanları bu yüzden canlıda görülemedi (kılavuzdaki alanlar geçerli).

### /fatura/taslaklar
- "Kaydedilmiş ama henüz kesilmemiş faturalar. Açıp kontrol edin, doğruysa 'Faturayı kes'."
- Tablo: Alıcı, Bağlı kayıt (iş emri/satış), Tutar, Hazırlayan, Son değişiklik, (aç). Boş: "Taslak yok."

### /fatura/giden — Giden e-Faturalar ve /fatura/e-arsiv — Giden e-Arşivler
- Aynı kalıp. e-Fatura: e-Fatura mükellefi alıcılara; e-Arşiv: mükellef olmayan alıcılara (şahıs ve şirket). Başlıkta "Ortam: TEST" / "CANLI".
- Üst linkler: Gelen faturalar, Yeni fatura.
- Arama "Alıcı, fatura no, vergi / TC no" + Ara. Durum filtresi linkleri: Tümü, Gönderilen `?durum=SENT`, Hatalı `?durum=ERROR`, İptal `?durum=CANCELLED`.
- Tablo: Tarih, Fatura no, Alıcı, Tür, Tutar, Durum. Boş: "Henüz fatura yok."
- Veri modeli ipucu: InvoiceStatus enum en az DRAFT, SENT, ERROR, CANCELLED (URL'de ham değer görünüyor); InvoiceKind EFATURA | EARSIV; environment TEST | LIVE.

### /fatura/gelen — Gelen e-Faturalar
- "Firmanıza Turkcell üzerinden gelen e-Faturalar." Butonlar: "Turkcell'den yenile" (`?bas=<yyyy-mm-dd>&bit=<yyyy-mm-dd>&yenile=1`), Kesilen faturalar.
- Filtre: Başlangıç (varsayılan bugün − 90 gün), Bitiş (bugün), Ara (Gönderici, VKN, fatura no), Listele.
- Tablo: Fatura no (tıklayınca PDF), Gönderici, Geliş, Düzenleme, Senaryo / tip, Durum, Ödenecek, Yanıt (Kabul/Ret).
- Not: ticari faturalar 8 gün içinde kabul/ret edilebilir, süre dolunca kabul sayılır.
- Gelen faturalar entegratörden tarih aralığıyla çekilip listeleniyor (yerel önbellek tablosu: IncomingInvoice { uuid, number, senderName, senderVkn, receivedAt, issuedAt, scenario, type, status, payableAmount, response }).

### /fatura/diger — Elle / Ödeal ile kesilenler
- Turkcell dışında faturalanan işler: fatura no elle girilenler ve Ödeal POS cihazında kesilenler. Boş: "Elle ya da Ödeal ile faturalanmış iş yok."
- Veri modeli: iş emri/satışta invoiceMethod TURKCELL | MANUAL | ODEAL + manualInvoiceNo.

### /ayarlar/entegrasyonlar/turkcell — Turkcell e-Fatura ayarı
- "Nasıl çalışır": test API anahtarı gir, ortam Test, kaydet → "Bağlantıyı test et" GİB e-Fatura mükellef listesini indirir (her gece kendiliğinden yenilenir) → test faturaları dene (resmi değil, kontör harcamaz) → canlı anahtar, ortam Canlı, yüklenen kontör sayısı.
- Kontör kuralı: Turkcell kontör bitince engellemez, aşım ücretler; bu yüzden kalan kontör uygulamada sayılır ve sıfırlanınca fatura kesilmez.
- Form: Ortam (Test (deneme, resmi değil) / Canlı (resmi fatura)), Test API anahtarı (gizli alan + göster), Canlı API anahtarı (gizli + göster), Yüklenen toplam kontör (canlı) (0), "Kalan kontör bu sayının altına inince uyar" (50), Aktif onay kutusu, Kaydet.
- "GİB e-Fatura listesi": durum metni ("Henüz indirilmedi. İndirilmeden fatura kesilemez."), "Bağlantıyı test et / listeyi indir" (liste büyük, birkaç dakika sürebilir).
- "Kontör (canlı)": "Yüklenen X · kullanılan Y · kalan Z"; yeni kontörde toplam üzerine eklenir (1000 + 500 = 1500).
- Veri modeli: TurkcellSetting { environment, testApiKey (şifreli), liveApiKey (şifreli), creditsLoaded, creditsUsed, lowCreditThreshold, isActive, gibListDownloadedAt }, GibTaxpayer { vkn unique, title, alias, ... } (gece cron ile yenilenen mükellef listesi).
