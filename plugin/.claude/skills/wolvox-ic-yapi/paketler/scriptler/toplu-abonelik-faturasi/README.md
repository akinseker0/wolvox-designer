# Toplu Abonelik Faturası

Abonelik usulü çalışan firmalar için (asansör bakımı, güvenlik, temizlik, aylık hizmet…): aynı carilere
düzenli, sabit tutarlı faturaları **cari kartındaki özel alanlardan tek tuşla toplu kesme** paketi.
(AKINSOFT "Toplu Fatura" tanıtımındaki akışın bizim özelleştirme pipeline'ımızla yapılmış hali.)

## Ne yapar
**Cari Kartları** listesine (`TF_CariKartlarF`) **"Toplu Abonelik Faturası"** toolbar butonu ekler.
Butona basınca bir **tarih seçim formu** açılır:
1. **Fatura Tarihi** takvim bileşeninden (`TsDBDateEdit`) seçilir (varsayılan: sunucunun bugünü).
   Seçilen tarihin **ayı = dönem** (`yyyyaa`); faturaların **tarihi ve vadesi = seçilen tarih**.
2. **"Faturaları Kes"** → abone carilerin her abonelik kalemi için fatura önizlemesi (metin + Evet/Hayır).
3. Onaylanınca her kaleme **satış faturası** kesilir (`FATURA` + `FATURAHR` + cari borç `CARIHR`).
4. Kalem **STOK** ürünüyse stok satırı + **stok çıkışı** (`STOKHR`); **HIZMET** ise hizmet satırı
   (stok hareketi **yok**). **Cari borç her iki durumda da** işlenir. KDV oranı STOK/HIZMET kartından okunur.

## Çoklu abonelik (her abonelik AYRI fatura)
Bir cariye **birden fazla abonelik** (ör. bir binanın hem asansör hem jeneratör bakımı) tanımlanabilir ve
her biri **ayrı fatura** olarak kesilir.

## Cari kartına önce şu Özel Alanlar tanımlanmalı
**Tanımlar → Özel Alan** (MODÜL = **CARİ**):

### Seçenek 1 — ÇOKLU abonelik (önerilen)
| BAŞLIK (birebir) | Tip | Uzunluk | Açıklama |
|---|---|---|---|
| `Abonelikler` | Metin | 250+ | Her abonelik bir giriş: **`STOKKODU;TUTAR;AÇIKLAMA`**. Girişler **`\|` (dik çizgi)** veya **Enter** ile ayrılır. |

**Örnek değer:**
```
ASANSOR01;250;Asansor bakimi|JENERATOR;150;Jenerator bakimi
```
→ aynı cariye biri 250 (asansör), biri 150 (jeneratör) **iki ayrı fatura** keser.
TUTAR = **KDV hariç** birim fiyat. AÇIKLAMA boşsa `Abonelik Faturası: <dönem>` yazılır.
STOKKODU önce `STOK.STOKKODU`'de, yoksa `HIZMET.OZEL_KODU`'de aranır (kalem bazında otomatik).

### Seçenek 2 — TEKİL abonelik (geriye uyum)
| BAŞLIK (birebir) | Tip | Açıklama |
|---|---|---|
| `Abonelik Tutarı` | Ondalıklı Sayı | Dönemlik birim fiyat, **KDV hariç**. `>0` ise cari abonedir. |
| `Abonelik Stok Kodu` | Metin | `STOK.STOKKODU` **veya** `HIZMET.OZEL_KODU`. |
| `Abonelik Açıklaması` | Metin (ops.) | Fatura/satır açıklaması. |

> `Abonelikler` boşsa paket otomatik olarak tekil alanlardan tek giriş üretir; ikisi aynı anda da kullanılabilir.
> Alanlar **BAŞLIK'tan otomatik bulunur** (`OZELALANTANIM_<BLKODU>`, `Cari_Q.FindField` ile yalnızca CARİ'de
> olanı seçilir) → sabit alan adına/numarasına bağlı değil. Hiç alan yoksa buton uyarır.

## Mükerrer / dönem / tarih mantığı
- Dönem = **seçilen tarihin** yıl+ay'ı (`yyyyaa`). Fatura `OZEL_KODU = 'ABF'+<yyyyaa>` ile damgalanır.
- Mükerrer koruması artık **kalem bazında**: `OZEL_KODU='ABF'+dönem` **+** faturadaki `STOKKODU` eşleşmesi.
  Yani aynı cariye aynı dönemde **aynı stok/hizmet** için 2. fatura kesilmez; ama **farklı** abonelik için
  ayrı fatura kesilir. Geçmiş/ileri ay istersen takvimden o ayı seçersin.

## Fatura detayı
- `faturagen.py`'nin **canlı-doğrulanmış** INSERT modeli: fatura no `FATURAFISSAYAC` (`SAYACTIPI='SF'`)
  sayacından; `GM_ENTEGRASYON=0`, `DOVIZ_KULLAN=0`, `EFATURA_DURUM=0`, `KAYDEDEN='ABONELIK'`.
- Fatura **Satış Faturaları** ekranında görünür; personel oradan düzenleyip **e-fatura** kesebilir.
- **Geri alma:** faturayı sil → `CARIHR`/`STOKHR` de silinir (bakiye geri döner).

## Kurulum
1. Wolvox → Tanımlar → **Script Paket İşlemleri → İçe Aktar** → `toplu_abonelik_faturasi.asspack`.
   > Müşteride **eski sürüm yüklüyse ÖNCE SİL, sonra içe aktar** (üstüne aktarmak eskiyi bırakabiliyor).
2. Cari kartına `Abonelikler` (veya tekil) özel alanını tanımla, birkaç cariyi abone yap.
3. **ÖNCE TEST ŞİRKETTE** dene.

## ⚠️ Canlı test noktaları (yapısal doğrulandı, canlı doğrulanmadı)
- **T1** Buton `TF_CariKartlarF` toolbar'ında geliyor mu; tıklayınca tarih seçim formu açılıyor mu?
- **T2** Takvim (`TsDBDateEdit`) bugünle geliyor ve tarih seçilebiliyor mu? **(Script motorunda tarih
  bileşeni riskli** — değer okunamazsa sunucu tarihine düşer; bu durumda açılır-kutu sürümüne dönülecek.)
- **T3** Çoklu abonelikli cariye **her kaleme ayrı** fatura kesiliyor; toplam/KDV doğru; cari bakiyesi
  artıyor; stok kaleminde stok düşüyor, hizmette düşmüyor mu?
- **T4** Mükerrer: aynı tarih/dönem tekrar basınca aynı kalem atlanıyor; farklı dönem (takvimden başka ay)
  yeniden kesiyor mu?

Sorun olursa: hangi adım + ekran mesajı → iterasyon. Üreteç: `scripts/uretec/toplufaturagen.py`.
