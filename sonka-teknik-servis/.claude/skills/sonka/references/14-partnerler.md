# Partner firmalar
Partner = müşterilerine bizim teknisyenlerimizle hizmet verdiğimiz iş ortağı. Partner müşterisindeki işte müşterinin ödediği para partnerin; firma o işten pay (hakediş) alır. Her partnerin kasası + deposu (otomatik) ve cari hesabı vardır.
Bir müşteri, kartında "Müşteri grubu" = partner seçilerek partner müşterisi olur -> işleri partner işi.

Sayfalar: /ayarlar/partnerler (menü "Partner Firmalar"), /finans/partner-ozet (Finans -> Partner özeti).
Yetkiler: "Partner firmalar" (ekle/düzenle + özet), "Raporlar" (özet).

## Yeni partner
Firma adı, İl, Telefon, E-posta (hesap özeti için), Not -> "Partneri kaydet". Düzenlemede ek: "Otomatik stok transferi" (işaretliyse partner işinde teknisyen bizim ürünümüzü kullanınca aynı ürün partner deposundan merkez depoya geçer).

## Para akışı (partner işi)
- Teknisyenin aldığı NAKİT -> partnere borcumuz (cari +).
- Kart / havale / açık hesap -> partner kasasına yazılır, partner kendisi tahsil eder.
- İş tamamlanırken "Bu işten partnerden alacağımız pay" (zorunlu) -> partnerin bize borcu (cari −).
- Cari bakiye = Σ partner işlerinde alınan nakit (+) − Σ firma hakedişleri (−) ± ödeşmeler.
- Kâr/Zarar'da ciro = bu pay; ürün maliyeti düşülmez.

## /finans/partner-ozet
Partner + Ay + Göster. Üstte güncel cari: "size borcumuz" / "bize borcunuz". Kutular: firmamızın hakedişi, Bizim tahsil ettiğimiz, Partnerin tahsil ettiği, iş sayısı, toplam iş tutarı, müşterilerden kalan alacak.
İş tablosu (pay girilmemişse "girilmedi"). Düğmeler: "PDF / Yazdır", "Excel" (yetki), "E-posta hazırla" (mailto, partner e-postası).
"Ödeşme kaydı": İşlem ("<partner> firmasına ödeme yaptık" | "<partner> firmasından ödeme aldık"), Tutar, Kasa / banka, Açıklama -> Kaydet.

## Partner ekranı (Partner rolü)
Kullanıcı Ayarlar -> Kullanıcılar'da Partner rolü + "Partner firma" seçilerek açılır. Menü: Özet, Tahsilat (tahsil etmesi gerekenler, "Ödeme alındı"), İşler (Tüm işler, Yeni iş), Müşteriler, Cari hesap, Stok, Toplu ekle (Excel). Partnerin açtığı iş MERKEZ'e düşer, teknisyeni firma atar. Firma hakedişi partnere gösterilmez.

## Doğrulandı (canlı ekran): /ayarlar/partnerler ve /yeni
- Liste: başlık "Partner firmalar" + "Kayıtta otomatik kasa ve depo açılır. Müşteri grubu olarak seçilir."; "Yeni partner". Tablo (sıralanabilir): Firma, İl, Kasa ("<ad> Kasası · ₺bakiye"), Depo ("<ad> Deposu"), İşlemler (Düzenle — satır içi/dialog, Sil). Altta "n kayıt".
- Yeni partner firma formu: Firma adı, İl (serbest metin), Telefon, E-posta (hesap özeti için), Not; Vazgeç / "Partneri kaydet". (Düzenlemede "Otomatik stok transferi" seçeneği — kılavuza göre.)
- Veri modeli: Partner { id, name, province (metin), phone?, email?, note?, autoStockTransfer Boolean, cashBoxId (otomatik), warehouseId (otomatik), createdAt }. Müşteri grubu = Partner; Customer.partnerId? (null = kendi firma).
