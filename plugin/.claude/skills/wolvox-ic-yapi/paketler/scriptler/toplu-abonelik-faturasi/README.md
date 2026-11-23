# Toplu Abonelik Faturası

Abonelik usulü çalışan firmalar için (asansör bakımı, güvenlik, temizlik, aylık hizmet…): aynı carilere
düzenli, sabit tutarlı faturaları **cari kartındaki özel alanlardan tek tuşla toplu kesme** paketi.
(AKINSOFT "Toplu Fatura" tanıtımındaki akışın bizim özelleştirme pipeline'ımızla yapılmış hali.)

## Ne yapar
**Cari Kartları** listesine (`TF_CariKartlarF`) **"Toplu Abonelik Faturası"** toolbar butonu ekler.
Butona basınca:
1. Abone carileri (özel alanları dolu) dönem + tutarla bir listede gösterir; bu dönem **zaten kesilmiş**
   olanları `[KESILMIS]` işaretleyip atlar (mükerrer koruması).
2. **"Toplu Fatura Başlat"** → her abone cariye o dönemin **satış faturasını** keser
   (`FATURA` + `FATURAHR` + cari borç `CARIHR`).
3. Kalem **STOK** ürünüyse stok satırı + **stok çıkışı** (`STOKHR`) işlenir; **HIZMET** ise hizmet satırı
   (stok hareketi **yok**). **Cari borç her iki durumda da** işlenir. KDV oranı STOK/HIZMET kartından okunur.

## Cari kartına önce şu Özel Alanlar tanımlanmalı
**Tanımlar → Özel Alan** (MODÜL = **CARİ**):

| BAŞLIK (birebir) | Tip | Açıklama |
|---|---|---|
| `Abonelik Tutarı` | Ondalıklı Sayı | Dönemlik birim fiyat, **KDV hariç**. `>0` ise cari abonedir. |
| `Abonelik Stok Kodu` | Metin | Faturalanacak `STOK.STOKKODU` **veya** `HIZMET` kodu (`HIZMET.OZEL_KODU`). |
| `Abonelik Açıklaması` | Metin (opsiyonel) | Fatura/satır açıklaması. Boşsa `Abonelik Faturası: <dönem>` yazılır. |

> Alanlar **BAŞLIK'tan otomatik bulunur** (`OZELALANTANIM_<BLKODU>`, `Cari_Q.FindField` ile yalnızca CARİ'de
> olanı seçilir) → sabit alan adına/numarasına bağlı değil, başka müşteride/numarada da çalışır. Alan yoksa
> buton uyarır, iş yapmaz. Carileri abone yapmak: kartı aç → bu alanları doldur.

## Mükerrer / dönem mantığı
- Dönem = sunucu tarihinin **yıl+ay**'ı (`yyyyaa`). Fatura `OZEL_KODU = 'ABF'+<yyyyaa>` ile damgalanır.
- Aynı dönem aynı cariye ikinci fatura **kesilmez** (listede `[KESILMIS]`). Sonraki ay buton tekrar basılır.

## Fatura detayı
- `faturagen.py`'nin **canlı-doğrulanmış** INSERT modeli: fatura no `FATURAFISSAYAC` (`SAYACTIPI='SF'`)
  sayacından; `GM_ENTEGRASYON=0`, `DOVIZ_KULLAN=0`, `EFATURA_DURUM=0`, `KAYDEDEN='ABONELIK'`.
- Fatura **Satış Faturaları** ekranında görünür; personel oradan düzenleyip **e-fatura** kesebilir.
- **Geri alma:** faturayı sil → `CARIHR`/`STOKHR` de silinir (bakiye geri döner).

## Kurulum
1. Wolvox → Tanımlar → **Script Paket İşlemleri → İçe Aktar** → `toplu_abonelik_faturasi.asspack`.
2. Cari kartına yukarıdaki 2 (opsiyonel 3) özel alanı tanımla, birkaç cariyi abone yap.
3. **ÖNCE TEST ŞİRKETTE** dene.

## ⚠️ Canlı test noktaları (yapısal doğrulandı, canlı doğrulanmadı)
- **T1** Buton `TF_CariKartlarF` toolbar'ında geliyor mu; tıklayınca önizleme listesi (TListBox modal) açılıyor mu?
- **T2** Özel alanlar BAŞLIK'tan doğru çözülüyor mu (abone cariler listede görünüyor mu)?
- **T3** Fatura kesilince **Satış Faturaları**'nda görünüyor + toplam/KDV doğru mu; cari bakiyesi artıyor mu;
  stok kaleminde stok düşüyor, hizmette düşmüyor mu?
- **T4** Mükerrer: aynı ay tekrar basınca `[KESILMIS]` ile atlıyor mu?

Sorun olursa: hangi adım + ekran mesajı → iterasyon. Üreteç: `scripts/uretec/toplufaturagen.py`.
