# Finans (menü: Finans)
Para akışı: sahada nakit -> teknisyen kasası; kart + havale -> banka hesapları; partner işlerinin tahsilatı -> partner kasası. Teknisyen nakdi merkeze teslim eder; merkez/partner kasası dönem dönem kapatılır.
Teknisyen menüde "Finans" görür -> doğrudan kendi kasası (yalnız nakit). Tüm kasalar için yetki "Tüm kasalar ve bankalar".

Kasa türleri (grup): Merkez (nakit), Bankalar (kart + havale hesapları), Partner kasaları, Teknisyen kasaları. "Açık hesap" = henüz alınmamış alacak (kasa değil).

## /finans (Özet)
Kutular: Merkez kasa (nakit), Bankalar (kart + havale), Teknisyen nakit, Partner kasaları, Müşteri alacakları, Bekleyen hakediş.
Altta: kasa bakiyeleri, bekleyen hakedişler, en büyük müşteri alacakları. Düğmeler: "Kasa detayı", "Tahsilat al".

## /finans/kasalar
Dönem düğmeleri: Günlük | Haftalık | Aylık | Tarih aralığı | Tümü + önceki/sonraki okları.
Kasa tıkla -> hareketler; merkez/partner kasada Nakit | Kart | Havale süzgeci.
- Teknisyen kasasında "Merkeze teslim": Tutar (kasadaki tamamı hazır gelir) -> "Teslim et" -> merkez nakit kasasına geçer.
- Altta açılır "Kasa transferi": Kaynak, Hedef, Tutar -> "Aktar".
- Merkez/partner kasasında "Kasa kapat" (Tümü seçiliyken yok): Sayılan nakit (ops., beklenen yanında), Not -> "Dönemi kapat". "Kapatılan dönemler" tablosu: dönem, beklenen, sayılan, fark, "Geri al".

## /finans/gunluk-kasa
Bir gün için her teknisyen: topladığı nakit, merkeze teslim, gün sonu elinde kalan. Gün okları, "Bugün", "Excel'e aktar" (yetki).

## /finans/alacaklar
Alacak = iş kapatılırken iş tutarından az alınan kısım (+ ödemesi tamamlanmamış mağaza satışları).
Bölümler: "Toplam müşteri alacağı"; "Müşteriler" (müşteri bazında kalan, telefon yanında WhatsApp hatırlatma şablonu, "Ödeme linki"); "İş emirleri" (İşlem tutarı, Alınan, Kalan, "Tahsil et", "Link"); "Mağaza satışlarından kalan"; "Açık ödeme linkleri" (son gün, iptal düğmesi).
Tahsil et formu: Alınan tutar, Ödeme (Nakit | Kredi kartı | Havale / EFT | Diğer), Kredi kartında POS cihazı, havalede "Havale yapılan banka", Açıklama -> "Tahsilatı kaydet" (alacaktan düşer, ilgili kasa/bankaya yazılır). Yetki "Tahsilat al".
Online ödeme linki penceresi: "Ödeme nereden alınsın?" (birden çok sağlayıcı varsa), "Kopyala", Telefon, Mesaj -> "SMS gönder" veya WhatsApp. Müşteri sayfası: açık borçlar + tutar, "Kartla öde"; tutar link açıldığı anda güncel alacaktan hesaplanır; doğrulanınca alacaktan düşer, banka hesabına yazılır; bekleme ekranı "Ödemeniz kontrol ediliyor". Linkin süresi var. Partner işlerinde link yok. Yetki "Online ödeme linki gönder"; Ayarlar -> Entegrasyonlar'dan açılır.

## /finans/kar (Kâr / Zarar) — yetki "Raporlar"
Başlangıç/Bitiş (işin/satışın yapıldığı gün) + Göster. Kutular: Ciro, Ürün alış maliyeti, Brüt kâr, Teknisyen hakedişi, Satıcı primi, Net kâr (+ kâr oranı).
Tablolar: Müşteri grubuna göre, Hizmete göre, Satılan / kullanılan ürünler, İşler ve satışlar. "Excel'e aktar".
Kural: partner işlerinde ciro = firmanın o işten aldığı hakediş; partner malı ürün maliyeti düşülmez. Uyarı "Alış fiyatı girilmemiş ürün var".
Formül (çıkarım): Brüt kâr = Ciro − Ürün alış maliyeti; Net kâr = Brüt kâr − Teknisyen hakedişi − Satıcı primi.

## /finans/gelir-gider — yetki "Gelir / gider tablosu"
Ay okları. Kutular: işlerden kâr, projelerden kâr, diğer gelirler, giderler, "Ay sonu bize kalan" = iş kârı + proje kârı + gelirler − giderler.
Bölümler: "Giderler / borçlar" ("Gider / borç ekle") ve "Diğer gelirler / alacaklar" ("Gelir / alacak ekle").
Kalem formu: Kalem (ör. İşyeri kirası), Tutar (₺), Açıklama, Ay, Son ödeme tarihi (gelirde Beklenen tarih), "Her ay tekrarlanır", "Ödendi" (gelirde "Tahsil edildi") + kasa/banka.
Durum sütunu "Ödenmedi"/"Bekliyor" tıkla -> "Nereden ödendi?"/"Nereye girdi?" (kasa/banka veya "Kasaya / bankaya işleme, yalnızca işaretle") -> Ödendi/Tahsil edildi. Geri almak için tekrar tıkla (tutar kasaya geri). Gecikenler "gecikti". Kasaya işlenmiş kalem silinirse kasa hareketi geri alınır.
Yeni ayda önceki ayın tekrarlanan kalemleri için uyarı -> "Bu aya aktar".

## /finans/teknisyen-performans — yetki "Raporlar"
Tarih aralığı + Göster. Sütunlar: Biten iş, Ort. süre (atanma -> bitiş), Tekrar gelen (aynı müşteriye 30 gün içinde yeni iş), Erteleme, İş tutarı, Tahsil edilen, Tahsilat oranı, Hakediş.

## /finans/hakedisler (Hakedişler)
Finans menüsü olmayan personel menüde doğrudan "Hakedişler" görür (yalnız kendi: tarih, müşteri, hizmet, tutar, ödendi mi; ay okları).
Hakediş türleri: İş emri (teknisyen hakedişi), Satış (satıcı primi = işi getiren), Satış primi (mağaza satışında primli ürün -> otomatik).
Oluşum: iş "Yapıldı" -> yetkili iş emrinde "Teknisyen hakedişi" kartı: Hizmet + Hakediş (TL) satırları (listede yoksa "Özel alan": yol, fazla mesai...), "Hizmet / özel alan ekle", toplam; "Satıcı primi": Satıcı + Prim (TL) (boşsa yok); partner işinde partner payı zorunlu -> "Tamamlandı olarak işaretle" -> hakedişler "Bekleyen".
Liste: ay okları; durum Tümü | Bekleyen | Ödenen; "Personel" seçimi + Göster (herkesi görme yetkisi). Kutular: Ödenecek, Bu ay ödenen, Kayıt. Personel bazında gruplu satırlar: tarih, müşteri, tür, hizmetler, tutar.
Ödeme: personel kartında kaynak = merkez kasa (nakit) | banka (havale) | "Kendi kasasından mahsup" (teknisyenin nakdinden). "<Ad> için <tutar> öde" (ayın tüm bekleyenleri) veya satırda "Öde". Uyarı "Ödeme yapılacak kasa veya banka yok".
Düzelt (bekleyen): Tutar, Personel, Düzeltme sebebi -> Kaydet. "Hakedişi sil": Silme sebebi -> "Kalıcı olarak sil". Ödenmişte önce "Geri al" (Sebep zorunlu).
Yetkiler: "Hakediş öde / düzelt", iş emrinden "Tamamlanmış işin hakedişini düzelt / sil".
