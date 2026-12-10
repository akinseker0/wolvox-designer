# Cihaz kiralama -> /kiralama (sözleşmeler), /kiralama/taksitler, /kiralama/yeni, /kiralama/<id>
Müşteri kartında "Kiralama sözleşmesi ekle".
Liste üstü: aktif sözleşme sayısı, bu ay beklenen kira, bu ay tahsil edilen, geciken ödemeler. Süzgeç: Aktif | Ödemesi geciken | Bakımı gelen | Süresi bitecek (60 gün) | Sona eren / iptal | Tümü.
Yeni: Müşteri* (ad/no/tel). Kiralama koşulları: Başlangıç tarihi*, Kiralama süresi (ay)*, Ödeme günü (ayın kaçı)*, Aylık kira bedeli (TL)*, Depozito, Bakım aralığı (ay). Kiralanan ürünler: ürün (listeden | "Listede yok, elle yaz"), Seri no, Adet. Notlar. Özet kutusu (taksit sayısı + toplam). -> "Sözleşmeyi oluştur" => aylık taksitler otomatik (süre adet, her ay ödeme gününde).
Tahsilat: taksit "Tahsil et" veya sözleşmede "Tahsilat al": Alınan tutar, Ödeme tarihi, Ödeme (nakit | kart [POS] | havale [banka]). Dağıtım: önce seçilen taksit, artan en eski ödenmemişten. Nakit merkez kasa, kart/havale banka.
Sözleşme düğmeleri: Süreyi uzat (ay -> Onayla; yeni taksitler), Sona erdir, İptal et, Yeniden aktif et, Düzenle. Sona erdir/iptalde "Vadesi gelmemiş ve hiç ödenmemiş taksitleri sil" kutusu.
Bakımlar kutusu: "Bakım iş emri aç" (sıradaki bakım listede). Tahsilatlar listesinden silme (geri alır; yönetici). Tahsilatı olan sözleşme silinmez.
Yetki: "kiralama yönetici" (tahsilat, sona erdir, iptal, sil).
Durumlar: AKTIF, SONA_ERDI, IPTAL. Taksit: ODENMEDI, KISMI, ODENDI, GECIKTI(türetilmiş).
