# Cihaz kiralama -> /kiralama (sözleşmeler), /kiralama/taksitler, /kiralama/yeni, /kiralama/<id>
Müşteri kartında "Kiralama sözleşmesi ekle".
Liste üstü: aktif sözleşme sayısı, bu ay beklenen kira, bu ay tahsil edilen, geciken ödemeler. Süzgeç: Aktif | Ödemesi geciken | Bakımı gelen | Süresi bitecek (60 gün) | Sona eren / iptal | Tümü.
Yeni: Müşteri* (ad/no/tel). Kiralama koşulları: Başlangıç tarihi*, Kiralama süresi (ay)*, Ödeme günü (ayın kaçı)*, Aylık kira bedeli (TL)*, Depozito, Bakım aralığı (ay). Kiralanan ürünler: ürün (listeden | "Listede yok, elle yaz"), Seri no, Adet. Notlar. Özet kutusu (taksit sayısı + toplam). -> "Sözleşmeyi oluştur" => aylık taksitler otomatik (süre adet, her ay ödeme gününde).
Tahsilat: taksit "Tahsil et" veya sözleşmede "Tahsilat al": Alınan tutar, Ödeme tarihi, Ödeme (nakit | kart [POS] | havale [banka]). Dağıtım: önce seçilen taksit, artan en eski ödenmemişten. Nakit merkez kasa, kart/havale banka.
Sözleşme düğmeleri: Süreyi uzat (ay -> Onayla; yeni taksitler), Sona erdir, İptal et, Yeniden aktif et, Düzenle. Sona erdir/iptalde "Vadesi gelmemiş ve hiç ödenmemiş taksitleri sil" kutusu.
Bakımlar kutusu: "Bakım iş emri aç" (sıradaki bakım listede). Tahsilatlar listesinden silme (geri alır; yönetici). Tahsilatı olan sözleşme silinmez.
Yetki: "kiralama yönetici" (tahsilat, sona erdir, iptal, sil).
Durumlar: AKTIF, SONA_ERDI, IPTAL. Taksit: ODENMEDI, KISMI, ODENDI, GECIKTI(türetilmiş).

## Doğrulandı (canlı ekran): /kiralama/yeni
- Sayfa başlığı (title) "Yeni kiralama sözleşmesi"; açıklama: aylık taksitler otomatik oluşur.
- Müşteri: tek arama kutusu ("Ad, müşteri no ya da telefonla arayın"; açılışta odakta). Müşteri seçilmeden "Sözleşmeyi oluştur" pasif.
- Kiralama koşulları (varsayılanlar): Başlangıç tarihi = bugün (YYYY-AA-GG input date), Kiralama süresi (ay) = 12, Ödeme günü (ayın kaçı) = bugünün günü, Aylık kira bedeli (TL) (placeholder 1.500), Depozito (TL, isteğe bağlı) (placeholder 0), Bakım aralığı (ay, isteğe bağlı) = 6.
- Kiralanan ürünler (tekrarlanan satır): Ürün (select: "Listede yok, elle yaz" [vars.] + katalog ürünleri) + "Ürün / cihaz adı" (elle), Seri no (isteğe bağlı), Adet (vars. 1), "Ürünü kaldır" (tek satırda pasif); "Ürün ekle".
- Notlar (placeholder "Teslim şartları, kurulum adresi, sözleşme notu..."). Buton "Sözleşmeyi oluştur".
- Taksit üretimi: süre kadar taksit; ilk vade = başlangıç ayındaki ödeme günü (geçmişse sonraki ay — doğrulanmadı), sonra her ay aynı gün (ay sonunu aşan gün → ayın son günü varsayımı).
## Doğrulandı: /kiralama listesi
- Title "Cihaz kiralama"; açıklama "Kiralama sözleşmeleri, aylık taksitler, tahsilatlar ve bakımlar."; "Yeni sözleşme".
- Kutular: Aktif sözleşme (adet), Bu ay beklenen kira, Bu ay tahsil edilen, Geciken ödemeler (₺).
- Süzgeç sekmeleri (f): Aktif (vars.), ?f=geciken, ?f=bakim, ?f=bitecek (60 gün), ?f=kapali (sona eren/iptal), ?f=tumu. Arama: "Müşteri, sözleşme no, cihaz, seri no" + Ara → sözleşmenin numarası (contractNo) ve ürün/seri no aranabilir alanlar.
- Demo veride sözleşme yok; detay sayfası (/kiralama/<id>) bu yüzden canlıda görülemedi.
