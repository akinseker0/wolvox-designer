# Basit Üretim Reçetesi — veri modeli (DOĞRULANMIŞ)

Kaynak: yerel `WOLVOX.FDB` şeması + werp.exe string'lerinden çıkarılan kart/liste SQL'leri
+ yerel DB'de uçtan uca test (kart açma sorguları birebir çalıştırıldı).

## İki AYRI altsistem — karıştırma
| Konu | Tablolar | Form/Sınıf |
|---|---|---|
| **Reçete (BOM tanımı)** | `BASIT_URETIM_PRC` + `_HEDEF` + `_KAYNAK` | `F_BasitUretimPrcU` / `K_BasitUretimPrcU` |
| Üretim **olayı** (sarf→mamul) | `BASIT_URETIM` + `BASIT_URETIMHR` | `F_BasitUretimU` / `K_BasitUretimU` |

"Basit Üretim Reçetesi" ekranı = PRC tabloları. **`BASIT_URETIM`/`HR`'ye yazarsan reçete ekranında
"unknown" görünür ve kartı açılmaz** (ilk prototip bu yüzden bozuktu).

## Reçete tabloları
**`BASIT_URETIM_PRC`** (başlık, reçete başına 1 satır):
- `BLKODU` (PK), `RECETE_TIPI` (SMALLINT), `URETIM_KODU` (**NOT NULL**, app'te benzersiz —
  `SELECT COUNT(*) ... WHERE BLKODU<>%d AND URETIM_KODU=...` ile kontrol edilir),
  `URETIM_ADI`, `HESAP` (VARCHAR4, `'KPB'`), `KAYIT_TARIHI`, `URETIM_MIKTARI`,
  `URETIM_TARIHI`, `KAYDEDEN`, `BLRECETEKODU`, `DIGER_MALIYETLER`...

**`BASIT_URETIM_PRC_HEDEF`** (hedef = **mamul/çıktı**): `BLKODU` (PK), `BLMASKODU` (→PRC.BLKODU),
`BLSTKODU`, `STOKKODU`, `STOK_ADI`, `BIRIMI`, `MIKTARI`, `URETILEN_MIKTAR`, `MALIYET_YUZDESI` (örn 100), `DEPO_ADI`.

**`BASIT_URETIM_PRC_KAYNAK`** (kaynak = **malzeme/girdi**): `BLKODU` (PK), `BLMASKODU` (→PRC.BLKODU),
`BLSTKODU`, `STOKKODU`, `STOK_ADI`, `BIRIMI`, `MIKTARI`, `GEREKLI_MIKTAR`, `MALIYET_TIPI` (0), `FIYATI`, `DEPO_ADI`.

İki tabloda da BLKODU PK (UNIQUE). `BLMASKODU` = PRC.BLKODU (detay bağı).

## RECETE_TIPI değerleri (werp.exe'den)
Kart iki tiple açılıyor: `... WHERE BLKODU=:P1 AND RECETE_TIPI=1` ve `=2`.
- **1 = Üretim reçetesi** (malzeme → mamul) — normal durum.
- 2 = ters/demontaj reçetesi (mamul → parça).
Kart açma RECETE_TIPI ile filtrelendiği için **yanlış/boş tip → "listelenmiş kayıt bulunamadı"**.

## Wolvox'un gerçek SQL'leri (werp.exe string'leri)
```
SELECT * FROM BASIT_URETIM_PRC WHERE BLKODU=:P1 AND RECETE_TIPI=1        -- kart başlık
SELECT * FROM BASIT_URETIM_PRC_HEDEF  WHERE BLMASKODU=%d                 -- mamul
SELECT * FROM BASIT_URETIM_PRC_KAYNAK WHERE BLMASKODU=%d                 -- malzemeler
SELECT * FROM BASIT_URETIM_PRC
  AND (SELECT COUNT(*) FROM BASIT_URETIM_PRC_KAYNAK WHERE BLMASKODU=BASIT_URETIM_PRC.BLKODU)>0  -- liste: kaynağı olanlar
DELETE FROM BASIT_URETIM_PRC        WHERE BLKODU=...        -- silme (geri alma)
DELETE FROM BASIT_URETIM_PRC_KAYNAK WHERE BLMASKODU=...
DELETE FROM BASIT_URETIM_PRC_HEDEF  WHERE BLMASKODU=...
```
Liste formu yalnızca **en az 1 kaynak (malzeme) satırı olan** reçeteleri gösterir.

## Generator'lar (BLKODU)
Canlı DB'de: `BASIT_URETIM_PRC_GEN`, `BASIT_URETIM_PRC_HEDEF_GEN`, `BASIT_URETIM_PRC_KAYNAK_GEN`
→ script'te `NewKodu(Wolvox_DB,'BASIT_URETIM_PRC_GEN',1)` vb. ile al.
(Not: `BASIT_URETIM`/`HR` tablolarının generator'ı YOK → onlar MAX+1 ile yazılır.)

## Geri alma (silme)
Reçete ekranından normal silinebilir; ya da SQL:
`DELETE FROM BASIT_URETIM_PRC_KAYNAK WHERE BLMASKODU=X; DELETE FROM BASIT_URETIM_PRC_HEDEF WHERE BLMASKODU=X; DELETE FROM BASIT_URETIM_PRC WHERE BLKODU=X;`

## Servis Fişi → Üretim Reçetesi tarifi (TK_ServisF butonu)
İlk SERVISHR satırı (SIRA_NO) = mamul → PRC + HEDEF; kalanlar = malzeme → KAYNAK.
`RECETE_TIPI=1`, benzersiz `URETIM_KODU='SRV'+SERVIS_NO+'-'+<PRC.BLKODU>`.
TR locale uyarısı: `TField.AsString` ondalığı **virgüllü** verir → SQL'e koymadan önce `,`→`.`
(script'te `Dot()`); metin alanlarında tek tırnak için `EscQ()` (`'`→`''`).
Çalışan script: repoda yok; prototip `servis_recete.asspack` (build: scratchpad `recete_build.py`).
Durum: **şema + app SQL ile doğrulandı, yerel DB'de uçtan uca test edildi**; canlıda buton tıkı kullanıcı testinde.
