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

## RECETE_TIPI değerleri (werp.exe + CANLI gözlemle DOĞRULANMIŞ)
İki ayrı ekran, tek tabloyu (BASIT_URETIM_PRC) RECETE_TIPI ile ayırır:
- **`RECETE_TIPI=1` → normal ÜRETİM REÇETESİ** (malzeme → mamul). **Servis→reçete bunu kullanır.**
- **`RECETE_TIPI=2` → "Üretim (Parçalama)"** (sökme: mamul → parça). `F_BasitUretimPrcU` →
  `WHERE BLKODU>0 AND RECETE_TIPI=2` aslında **Parçalama** liste formudur (`K_BasitUretimPrcU`
  string'i: 'Üretim Parçalama'; menü 'Üretim (Parçalama)'). Arama formu `A_BasitUretimPrcU` tip 1.
> CANLI DERS: tip 2 yazınca kayıt **Üretim Parçalama** ekranında göründü, normal Üretim Reçetesi'nde
> görünmedi → doğru tip **1**. (werp.exe'de görünür olan liste string'i tip 2'ninki olduğu için
> önce yanlışlıkla 2 seçilmişti; kullanıcı Parçalama'da görünce düzeltildi.)
> Liste ayrıca malzeme (KAYNAK) satırlarından en az birinin geçerli STOK kartına
> (`BLSTKODU ∈ STOK`) denk gelmesini şart koşar — salt hizmet/işçilik satırı yetmez.

## Wolvox'un gerçek SQL'leri (werp.exe string'leri)
```
SELECT * FROM BASIT_URETIM_PRC WHERE BLKODU=:P1 AND RECETE_TIPI=1        -- kart başlık
SELECT * FROM BASIT_URETIM_PRC_HEDEF  WHERE BLMASKODU=%d                 -- mamul
SELECT * FROM BASIT_URETIM_PRC_KAYNAK WHERE BLMASKODU=%d                 -- malzemeler
-- F_BasitUretimPrcU PARÇALAMA listesi (tip 2) — üretim listesi tip 1 ile simetrik:
SELECT * FROM BASIT_URETIM_PRC WHERE BLKODU>0 AND RECETE_TIPI=2  -- (üretim için =1)
  AND (SELECT COUNT(*) FROM STOK WHERE BLKODU IN
       (SELECT BLSTKODU FROM BASIT_URETIM_PRC_KAYNAK WHERE BLMASKODU=BASIT_URETIM_PRC.BLKODU)) > 0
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
İlk ürün = mamul → PRC + HEDEF; kalanlar = malzeme → KAYNAK. **`RECETE_TIPI=1`** (normal Üretim Reçetesi; 2=Parçalama),
benzersiz `URETIM_KODU='SRV'+SERVIS_NO+'-'+<PRC.BLKODU>`.
- **Ürünleri ekrandaki grid dataset'inden oku, taze SQL'den DEĞİL:** TK_ServisF ürün grid'i
  `DBGridHR` → **`ServisHr_Ds`** (bellek-içi). `SELECT ... FROM SERVISHR WHERE BLMASKODU=...`
  kullanırsan **fiş kaydedilmemişse 0 satır** döner ("en az 2 ürün" uyarısı yanlış tetiklenir).
  `det:=TDataSet(frm.FindComponent('ServisHr_Ds')); det.First; while not det.Eof ...` ile gez.
- **Hizmet/işçilik satırlarını atla:** `if det.FieldByName('STOKKODU').AsString <> '' then` — stok
  kartı olmayan satır reçete malzemesi olamaz (ana liste de geçerli STOK kaynak ister).
- TR locale: `TField.AsString` ondalığı **virgüllü** → `,`→`.` (`Dot()`); metin tek tırnak `EscQ()` (`'`→`''`).
- BLKODU: `NewKodu(...,'BASIT_URETIM_PRC(_HEDEF/_KAYNAK)_GEN',1)`.
Çalışan script: repoda yok; prototip `servis_recete.asspack` (build: scratchpad `recete_build.py`).
Durum: şema + app SQL + yerel uçtan uca test ile doğrulandı; **canlıda** tip/Result:=/ServisHr_Ds
düzeltmeleri kullanıcıyla iterasyonla çözüldü (son görünürlük testi sürüyor).
