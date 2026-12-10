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

## Canlı doğrulama (2026-12-10)

Alt sekmeler: Özet `/finans`, Alacaklar `/finans/alacaklar`, Kasalar `/finans/kasalar`, Günlük kasa `/finans/gunluk-kasa`, Hakedişler `/finans/hakedisler`, Partner özeti `/finans/partner-ozet`, Gelir / Gider `/finans/gelir-gider`, Kâr / Zarar `/finans/kar`, Teknisyen performansı `/finans/teknisyen-performans`.

### /finans — Özet
- "Kasa, tahsilat ve hakediş kontrolü." Butonlar: Kasa detayı, Tahsilat al (→ alacaklar).
- 6 kutu: Merkez kasa (nakit), Bankalar (kart + havale), Teknisyen nakit, Partner kasaları, Müşteri alacakları, Bekleyen hakediş.
- Alt satır: "Bu ay ödenen hakediş: ₺X · Açık iş: n. Açık hesap kasa bakiyesine dahil değildir."
- Kasalar tablosu: Kasa (detaya link `/finans/kasalar/<id>`), Tür (Merkez/Teknisyen/Partner), Bakiye. Hakedişler listesi (personel → bekleyen tutar, "Tümü"). Müşteri alacakları tablosu: Müşteri, İş emri, Kalan.

### /finans/kasalar
- "Nakit, kart ve havale ayrı durur. Dönem seçerek kasaları takip edin; kasa kapatma kasa detayındadır."
- Dönem linkleri: Günlük `?donem=bugun`, Haftalık `?donem=hafta`, Aylık `?donem=ay`, Tarih aralığı `?donem=ozel&bas=yyyy-mm-dd&bit=yyyy-mm-dd`, Tümü. Başlangıç/Bitiş + Göster.
- Merkez kartı: "Kasada duran nakit", alt kırılım Kasada nakit / Bankada (kart + havale) / Açık hesap, "Merkez hareketleri".
- Bankalar bölümü: her banka hesabı/POS bir kart (ad + izlenen bakiye) → `/finans/kasalar/banka/<id>`. Not: bakiye sistemden geçen hareketlerle izlenir, gerçek banka bakiyesi değildir.
- Partner kasaları: Kasada duran; Nakit / Kredi kartı / Havale / Açık hesap kırılımı. Partner işinde tüm ödeme türleri partnere yazılır.
- Teknisyen kasaları: yalnız nakit ("Yalnızca müşteriden alınan nakit."). Kart ve havale merkeze (seçilen banka hesabına) veya partnere gider.
- Kurallar kutusu: iş yerinde alınan nakit teknisyenin/partnerin nakit kasasına düşer; kart/havale firma işinde seçilen banka hesabına, partner işinde partner kasasına; açık hesap para değil alacaktır.
- Katlanır "Kasa transferi": Kaynak kasa, Hedef kasa (+ tutar, açıklama).

### /finans/kasalar/<id> — Kasa detayı
- Başlık kasa adı, alt satır "<sahip> · Kasada ₺X". "Tüm kasalar" linki.
- Teknisyen kasası: tek kutu Nakit + "Teknisyen kasasında yalnızca sahada alınan nakit durur." ; "Merkeze teslim" formu: Tutar (varsayılan tüm bakiye) + "Teslim et" → merkez nakit kasasına geçer.
- Merkez kasa: kutular Kasada nakit / Bankada (kart + havale) / Açık hesap; "Kasa kapat" formu: "<dönem> dönemi kayda alınır. Bakiye sıfırlanmaz; nakit teslimi ayrıdır." alanlar Sayılan nakit (beklenen ₺X) (opsiyonel), Not (Örn. akşam sayımı), "Dönemi kapat". "Kapatılan dönemler" listesi.
- Dönem gezintisi: Önceki dönem / Sonraki dönem okları, "Günlük · gg.aa.yyyy".
- "Dönem özeti": Dönem başı, Giren, Çıkan, Dönem sonu (+ merkezde Nakit / Kart / Havale toplamları).
- Hareket filtresi: Tümü / Nakit `yontem=CASH` / Kart `yontem=CARD` / Havale `yontem=TRANSFER`.
- Hareket tablosu: Tarih, Tür, Tutar, Ödeme, Açıklama (hepsi sıralanabilir).
- Veri modeli: PaymentMethod enum CASH | CARD | TRANSFER (+ açık hesap ayrı: ON_ACCOUNT). CashPeriod { cashboxId, periodType, start, end, expected, counted?, note, closedById, closedAt }.

### /finans/kasalar/banka/<id> — Banka hareketleri
- Kutular: İzlenen bakiye, Giren (tahsilat, diğer gelir), Çıkan (hakediş, gider ödemesi, düzeltme). Aynı hareket tablosu.
- Veri modeli: BankAccount ayrı varlık (adı ör. "<Banka> POS"); CashMovement bankAccountId veya cashboxId taşır.

### /finans/gunluk-kasa — Günlük kasa raporu
- "<tarih gün adı> · teknisyenlerin topladığı nakit, merkeze teslim ettiği ve elinde kalan." Excel: `/finans/gunluk-kasa/disa-aktar?tarih=yyyy-mm-dd`.
- Gezinti: Önceki gün, tarih kutusu + Göster, Sonraki gün, Bugün.
- 3 kutu: Teknisyenlerin bugün topladığı nakit, Merkeze teslim edilen, Gün sonunda teknisyenlerin elinde.
- Tablo: Kasa (teknisyen adı + "<n> işten tahsilat"; merkez kasa da satır), Gün başı, Tahsilat (+), Teslim edilen (−), Gelen teslim (+), Hakediş ödemesi (−), Diğer, Gün sonu.
- Bu sütunlar CashMovement türlerini veriyor: COLLECTION, HANDOVER_OUT, HANDOVER_IN, EARNING_PAYMENT, OTHER (+ TRANSFER, EXPENSE, INCOME, ADJUSTMENT, PARTNER_SETTLEMENT).

### /finans/hakedisler
- "İş tamamlanınca veya satışta oluşan hak. Öderken paranın çıkacağı kasa veya banka seçilir; tutar oradan düşülür."
- Butonlar: "Excel'den yükle" `/finans/hakedisler/yukle`, "Excel'e aktar" `/finans/hakedisler/disa-aktar?month=yyyy-mm`.
- Ay gezintisi `?month=yyyy-mm`; durum linkleri Tümü / Bekleyen `status=PENDING` / Ödenen `status=PAID`; Personel select (Tüm personel + kullanıcılar) + Göster.
- Kutular: Ödenecek, Bu ay ödenen, Kayıt.
- Personel kartları: ad, "Ödenecek ₺X", toplu ödeme: "Ödemenin yapılacağı yer" select (Merkez Kasa · nakit (bakiye), <Banka> · havale (bakiye), teknisyende ek seçenek "Kendi kasasından mahsup (bakiye)") + "<Rol> için ₺X öde". "<n> kayıt" açılır listesi.
- Kayıt satırı: tarih, kaynak türü (İş emri / Satış), müşteri, iş no linki (örn. 20260002 → `/is-emirleri/<id>`) · hizmet adı, tutar, durum (Bekliyor/Ödendi), "Düzelt", tekil ödeme (yer seçimi + Öde).
- Veri modeli: Earning { userId, sourceType WORK_ORDER|SALE|PROJECT, workOrderId?, saleId?, amount, status PENDING|PAID, paidAt, paidFromCashboxId?/bankAccountId?, offsetFromOwnCashbox Boolean }.
- İş emri numarası biçimi: yıl + 4 hane sıra (20260002).

### /finans/partner-ozet — Partner hesap özeti ve cari
- Filtre: Partner, Ay (yyyy-mm), Göster. Çıktılar: "PDF / Yazdır" `/partner-ekstre/<partnerId>?ay=yyyy-mm` (yazdırma sayfası), Excel `/finans/partner-ozet/disa-aktar?partner=<id>&ay=yyyy-mm`, "E-posta hazırla" (mailto: konu "<Firma> · <Ay> hesap özeti", gövdede iş sayısı, toplam iş tutarı, tahsil edilen, kalan alacak, firma hakedişi, güncel bakiye). Partnerin e-postası yoksa uyarı + partner ayarlarına link.
- Bakiye kutusu: "Hesap kapalı (borç / alacak yok)" veya borç/alacak; formül: teknisyenimizin partner işlerinde aldığı nakit (+) − firma hakedişleri (−) ± ödeşmeler.
- Kutular: Firma hakedişi, Bizim tahsil ettiğimiz, Partnerin tahsil ettiği; ay için iş sayısı, toplam iş tutarı, müşterilerden tahsil edilen, kalan alacak.
- İş tablosu: Tarih, İş, Müşteri, İlçe, Hizmet / işlemler, Tutar, Biz aldık, Partner aldı, Kalan, Firma hakedişi.
- "Cari hareketler · <Ay>": Dönem başı / sonu; Tarih, Hareket, Açıklama, Borcumuz (+) / alacağımız (−).
- "Ödeşme kaydı": İşlem (<Partner> firmasına ödeme yaptık / firmasından ödeme aldık), Tutar, Kasa / banka, Açıklama (Örn. Ekim mahsubu), Kaydet.

### /finans/gelir-gider
- Açıklama: işlerden/satışlardan net kâra bu ayın proje kârı ve iş dışı gelirler eklenir; kira, elektrik, su, Bağ-Kur, fatura, ek maaş gibi giderler düşülür. Ödenmemiş gider borç, tahsil edilmemiş gelir alacak görünür. "Ödendi" işaretlenen gider seçilen kasadan/bankadan düşer; tahsil edilen gelir girer.
- Ay gezintisi `?ay=yyyy-mm`.
- Kutular: İşlerden kâr · n iş / satış (ay devam ediyorsa "bugüne kadar"), + Projelerden kâr · n proje (Gelir/gider), + Diğer gelirler, − Giderler, = Ay sonu bize kalan.
- "Giderler / borçlar": Toplam · ödenmemiş; tablo Kalem, Son ödeme, Tutar, Durum. "Gider / borç ekle" diyaloğu: Kalem (öneri listeli kutu, örn. İşyeri kirası), Tutar (₺), Açıklama, Ay (yyyy-mm), Son ödeme tarihi, Not, "Ödendi" (işaretlenirse kasa/banka seçimi), "Her ay tekrarlanır (sonraki aya tek tıkla aktarılır)", Kaydet.
- "Diğer gelirler / alacaklar": tablo Kalem, Beklenen, Tutar, Durum; "Gelir / alacak ekle" (aynı yapıda).
- Veri modeli: LedgerItem { kind EXPENSE|INCOME, category, amount, description, month, dueDate, note, isPaid, paidAt, cashboxId?/bankAccountId?, isRecurring }.

### /finans/kar — Kâr / Zarar
- Açıklama: yapılan işler ve mağaza satışları. Partner işinde ciro = firma hakedişi, ürün partner malı olduğundan maliyet düşülmez. Kâr = ciro − ürün alış maliyeti − teknisyen hakedişi − satıcı primi. Tarih işin/satışın yapıldığı gün. Satıştan açılan montaj işinde ürün cirosu ve maliyeti satışta sayılır.
- Filtre Başlangıç (ay başı) / Bitiş (bugün); Excel `/finans/kar/disa-aktar?bas=&bit=`.
- Kutular: Ciro · n iş, n satış; Ürün alış maliyeti; Brüt kâr; Teknisyen hakedişi; Satıcı primi; Net kâr + Kâr oranı %.
- Tablolar: Müşteri grubuna göre ve Hizmete göre (İş, Ciro, Maliyet, Hakediş + prim, Net kâr); Satılan / kullanılan ürünler (Ürün, Miktar, Satış, Alış maliyeti, Kâr); İşler ve satışlar (Tarih, İş / satış, Müşteri, Hizmet, Ciro, Maliyet, Hakediş, Prim, Net).
- Not: ürün maliyeti için iş/satış satırında o anki alış fiyatının kopyası (unitCost) tutulmalı.

### /finans/teknisyen-performans
- "Seçilen aralıkta bitirilen işler. Süre: teknisyene atandığı andan işi bitirdiği ana kadar. Tekrar gelen: aynı müşteriye 30 gün içinde yeniden iş açılması."
- Tablo: Teknisyen, Biten iş, Ort. süre, Tekrar gelen, Erteleme, İş tutarı, Tahsil edilen, Tahsilat oranı, Hakediş.
- Renk kuralı: tekrar gelen oranı %15 üstü kırmızı, tahsilat oranı %80 altı turuncu.
- Veri gereksinimi: WorkOrder.assignedAt, completedAt, postponeCount (veya WorkOrderEvent'ten sayım).

### /finans/alacaklar
- "Teknisyen işi kapatırken kalem toplamından az aldıysa kalan tutar burada durur."
- Kutular: Toplam müşteri alacağı; Ödeme sözü geçmiş (tutar + iş sayısı); 7 gün içinde ödeyecek (tutar + iş sayısı).
- "Müşteriler" tablosu: (seç), Müşteri, Telefon, Müşteri grubu, İş emri (sayı), Kalan alacak, Ödeme sözü.
- "İş emirleri" tablosu: (seç), No, Tarih, Müşteri, Telefon, Müşteri grubu, İşlem tutarı, Alınan, Kalan, Ödeme sözü, İşlem (tahsilat al / ödeme linki).
- Veri modeli: WorkOrder.paymentPromiseDate (ödeme sözü tarihi).
