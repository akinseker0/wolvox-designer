# CRM / satış analizi — salt-okunur sorgu bilgisi (Wolvox şeması)

Wolvox'un **CRM müşteri/ürün analiz raporlarını** (müşteri karlılık, en çok satılan ürünler,
çapraz satış, bölge, pazarlamacı bazında, müşteri↔ürün) salt-okunur SQL ile yeniden üretmek
için doğrulanmış şema/alan bilgisi. Veri **GİRİŞİ YOK** — sadece SELECT. FB + MSSQL uyumlu
yazılmalı (bkz [[mssql-uyumu]]). Program kodu değil, Wolvox'tan öğrenilen kısım.

> Decompile tarafı (fonksiyonlar, K_CrmU/K_AktiviteU/K_FirsatU, kara liste/limit, Caller ID)
> için: `references/decompile/crm/OZET.md`. Bu dosya **satış olgusunun sorgulanması** hakkında.

## Çekirdek join (native ile aynı)

Satış analizinin olgu tablosu **FATURAHR** (fatura satırı). Native `TF_CrmCariStokF.Arama_Q`
ile aynı desen:

```
FATURAHR FH
  JOIN      FATURA F ON F.BLKODU   = FH.BLFTKODU
  LEFT JOIN STOK   S ON FH.BLSTKODU = S.BLKODU
  LEFT JOIN CARI   C ON F.BLCRKODU  = C.BLKODU
```

- `FATURAHR.BLFTKODU → FATURA.BLKODU` (satır → başlık). werp SQL indeksinde doğrulandı
  (`SELECT ... FROM FATURAHR FH WHERE BLFTKODU=...`).
- **FATURAHR'de SILINDI YOK**; silinmişlik başlıkta (`FATURA.SILINDI`).

## Satış süzgeci

```
WHERE F.SILINDI = 0 AND COALESCE(F.FATURA_TIPI, 1) = 1
```

- `FATURA_TIPI`: **1 = satış, 2 = alış** (iade/diğer hariç). `COALESCE(...,1)=1` werp
  konvansiyonu (NULL → satış sayılır).
- DEMO'da `FATURA_TIPI=1` satışların `CARIHR.ISLEM_TURU=9` (satış hareketi) ile birebir
  eşleştiği doğrulandı.

## Alan haritası (doğrulanmış)

| Tablo | Analizde kullanılan alanlar |
|---|---|
| **FATURA** (başlık) | `BLKODU`, `BLCRKODU` (cari), `SILINDI`, `FATURA_TIPI`, `TARIHI`, `SUBE_KODU`, `ILI`, `ILCESI`, `TOPLAM_ALT_KPB`/`TOPLAM_GENEL_KPB`, `BLKAMPANYAKODU` |
| **FATURAHR** (satır) | `BLFTKODU` (→FATURA), `BLSTKODU` (→STOK), `STOKKODU`, `STOK_ADI`, `MIKTARI`, `KPB_TOPLAM_TUTAR` (ciro), `PAZ_PERSONEL` (satır pazarlamacısı) |
| **STOK** | `GRUBU`, `ARA_GRUBU`, `MARKASI` (ürün grup kırılımları) |
| **CARI** | `TICARI_UNVANI`, `ADI_SOYADI`, `GRUBU` (müşteri grubu), `ULKESI_1` |

- **Ciro** = `SUM(COALESCE(FH.KPB_TOPLAM_TUTAR,0))`; **miktar** = `SUM(COALESCE(FH.MIKTARI,0))`.
- `KPB_*` = kuruluş para birimi (yerel ₺) alanları; döviz karışmasın diye bunlar kullanılır.

## Rapor → kaynak eşlemesi

| Native CRM raporu | Kaynak/kırılım |
|---|---|
| Müşteri Karlılık | FATURA×CARI, `BLCRKODU` grup; maliyet için ↓ |
| En Çok Satılan Ürünler | FATURAHR×STOK, `BLSTKODU` grup |
| Çapraz Satış | Aynı `FATURA.BLKODU` içinde birlikte geçen `BLSTKODU` çiftleri |
| En Çok Satış İlçe/İl/Ülke | İl/İlçe = **`FATURA.ILI`/`FATURA.ILCESI`** (fatura adresi); Ülke = `CARI.ULKESI_1` |
| Pazarlamacı Bazında | **`FATURAHR.PAZ_PERSONEL`** (satır bazlı; başlıktaki cari pazarlamacısı değil) |
| Müşteri Grupları | `CARI.GRUBU` |
| Kampanya Performansı | `FATURA.BLKAMPANYAKODU IS NOT NULL` |

### Tuzaklar
- **Bölge**: `CARI.ILI` genelde boştur → il/ilçe için **fatura üzerindeki** `FATURA.ILI/ILCESI` kullan.
- **Pazarlamacı**: satır bazındadır (`FATURAHR.PAZ_PERSONEL`); boşsa "(Atanmamış)".

## Maliyet / kâr — KURAL: en son alış fiyatı

> **Kullanıcı kuralı (2026-12-09, aksi söylenene kadar):** stok maliyeti **DAİMA en son alış
> fiyatı** — ortalama DEĞİL.

- Native maliyet nesnesi **`FATKARZARAR_MALIYET`** werp indeksinde tablo-benzeri bir
  **Firebird nesnesi** (selectable procedure); MSSQL şemasında aynı adla karşılığı garanti
  değil → **taşınabilirlik için KULLANILMADI**.
- **En son alış fiyatı** (taşınabilir, FB 2.5 + MSSQL): alış faturası (`FATURA_TIPI=2`)
  kalemlerinden stok başına **en yeni** kalem — sıralama `(FATURA.TARIHI, FATURA.BLKODU,
  FATURAHR.SIRA_NO)` en büyük. Birim fiyat = `FATURAHR.KPB_IND_FIYAT` (>0 ise indirimli birim)
  → yoksa `KPB_FIYATI` → o da yoksa `KPB_TOPLAM_TUTAR/MIKTARI`. En yeni kayıt **Python'da**
  seçilir (FB 2.5'te pencere fonksiyonu yok). Kâr = ciro − (satılan miktar × en son alış fiyatı).
- **Alış faturası yoksa maliyet/kâr uydurulmaz → "—" gösterilir** (DEMO DB'de alış faturası yok,
  o yüzden demoda hep "—"; gerçek müşteri DB'sinde dolar).

## İlişkili
[[ozellestirme-pipeline]] (kanal 4: harici salt-okunur rapor) · [[mssql-uyumu]] ·
`references/decompile/crm/OZET.md` · `references/harici-rapor-uygulamasi.md`
