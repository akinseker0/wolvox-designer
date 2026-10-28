# Basit Üretim Reçetesi — veri modeli (CANLI Wolvox'ta DOĞRULANMIŞ)

Kaynak: yerel `WOLVOX.FDB` şeması + werp.exe string'lerinden çıkarılan liste/kart SQL'leri
+ yerel DB'de uçtan uca test + **canlı Wolvox'ta kullanıcı iterasyonu**.

## ÜÇ farklı "üretim reçetesi"-benzeri ekran — KARIŞTIRMA
| Ekran (menü) | Tablolar | Form/Sınıf | Ayırt eden |
|---|---|---|---|
| **Üretim Reçetesi** (normal) | `BASIT_URETIM` + `BASIT_URETIMHR` | `F_BasitUretimRctU` → TF_BasitUretimRctF | `BASIT_URETIM.DURUMU=1` = reçete |
| **Üretim (Parçalama)** | `BASIT_URETIM_PRC` + `_HEDEF` + `_KAYNAK` | `F_BasitUretimPrcU` | `RECETE_TIPI=2` |
| Üretim **olayı** (fiili üretim) | `BASIT_URETIM` + `BASIT_URETIMHR` | `K_BasitUretimU` | DURUMU=2,3 (üretildi) |

> CANLI DERS (uzun iterasyonla bulundu): "Üretim Reçetesi" ekranı **BASIT_URETIM/HR** okur,
> `BASIT_URETIM_PRC` DEĞİL. `_PRC`'ye ne yazarsan (hangi RECETE_TIPI olursa olsun) **Parçalama**
> ekranında çıkar, normal Üretim Reçetesi'nde ASLA görünmez. Servis→reçete bu yüzden
> BASIT_URETIM/HR'ye yazmalı. (`Prc`=Parçalama, `Rct`=Reçete form son eki.)

## Üretim Reçetesi tabloları (hedef: normal Üretim Reçetesi)
**`BASIT_URETIM`** (başlık, reçete başına 1 satır):
- `BLKODU` (PK), `BLSTKODU` = **MAMUL** stok (>0 olmalı), **`DURUMU`=1** (=reçete; üretim olayı 2/3),
  `RECETE_TIPI` (1), `URETIM_KODU` (benzersiz — `COUNT(*) WHERE BLKODU<>%d AND URETIM_KODU=..`),
  `URETIM_TANIMI`, `MIKTARI`, `HESAP`('KPB'), `DEPO_ADI`, `KAYIT_TARIHI`, `ENTEGRASYON_YAPILDI`(0), `STOK_BLOKE`(0).
- Not: aynı mamul stoğa 1 reçete ("Aynı stoğa ait kayıtlı reçete mevcut!").

**`BASIT_URETIMHR`** (malzeme satırları = kalan ürünler): `BLKODU` (PK), `BLMASKODU`(→BASIT_URETIM.BLKODU),
`BLSTKODU`, `STOKKODU`, `STOK_ADI`, `MIKTARI`, `BIRIMI`, **`DEPO_ADI`** (liste filtresi!), `SIRA_NO`, `MALIYET_TIPI`(0).

## Wolvox'un gerçek SQL'leri (werp.exe string'leri — kritik filtreler)
```
-- LİSTE (F_BasitUretimRctU): mamul stok + seçili depoda malzemesi olan reçeteler
SELECT U.*,S.* FROM BASIT_URETIM U [JOIN STOK S ON S.BLKODU=U.BLSTKODU ...]
WHERE U.BLSTKODU>0
  AND (SELECT COUNT(*) FROM BASIT_URETIMHR WHERE BLMASKODU=U.BLKODU AND DEPO_ADI=<seçili depo>)>0
-- KART AÇMA (K_BasitUretimU): DURUMU filtreli -> DURUMU boşsa "kayıt bulunamadı"
SELECT * FROM BASIT_URETIM WHERE BLKODU=:P1 AND DURUMU IN(1, ...)
-- reçete bulma (D_SiparisU / K_BasitUretimOtoU): DURUMU=1 = reçete
SELECT BLKODU FROM BASIT_URETIM WHERE BLSTKODU=%d AND DURUMU=1
```
İki kritik görünürlük/açılırlık şartı: **DURUMU=1** (kart açılır, "unknown" olmaz) ve
**BASIT_URETIMHR.DEPO_ADI = listenin seçili deposu** (liste gösterir).

## Geri alma (silme)
`DELETE FROM BASIT_URETIMHR WHERE BLMASKODU=X; DELETE FROM BASIT_URETIM WHERE BLKODU=X;`
(Reçete ekranından normal de silinebilir.)

## Üretim Parçalama (ayrı ekran — referans)
`BASIT_URETIM_PRC`(başlık,URETIM_KODU NOT NULL)+`_HEDEF`(mamul)+`_KAYNAK`(malzeme), RECETE_TIPI=2.
Liste `F_BasitUretimPrcU`: `WHERE BLKODU>0 AND RECETE_TIPI=2 AND (en az 1 KAYNAK geçerli STOK)`.
Generator'ları: `BASIT_URETIM_PRC(_HEDEF/_KAYNAK)_GEN`.

## Servis Fişi → Üretim Reçetesi tarifi (TK_ServisF butonu)
İlk stok ürünü = **mamul** → `BASIT_URETIM` (BLSTKODU=mamul, DURUMU=1); kalanlar = **malzeme** → `BASIT_URETIMHR`.
- `RECETE_TIPI=1`, `DURUMU=1`, benzersiz `URETIM_KODU='SRV'+SERVIS_NO+'-'+<BLKODU>`.
- **Ürünleri ekrandaki grid dataset'inden oku:** grid `DBGridHR` → **`ServisHr_Ds`** (bellek-içi).
  `SELECT ... FROM SERVISHR WHERE BLMASKODU=..` kullanma → fiş kaydedilmemişse 0 satır döner.
  `det.First; while not det.Eof ... det.Next`. Hizmet/işçilik satırlarını atla (`STOKKODU<>''`).
- **DEPO_ADI'yı servis satırından taşı** (HR'ye) — liste depo filtresi için şart.
- BLKODU: `NewKodu(...,'BASIT_URETIM_GEN'/'BASIT_URETIMHR_GEN',1)` (orijinal prototipte canlı OK).
- TR locale: `AsString` virgüllü → `,`→`.` (`Dot()`); metin tek tırnak `EscQ()`. GENELSCRIPT fonksiyon
  dönüşü `Result :=` (bkz. [[script-ortam-kurallari]]).
Üreteç: `WolvoxGridEditor/recetegen.py` — `generate("uretim"|"parcalama")` + `build_package(...)`.
**Durum: "uretim" modu CANLI Wolvox'ta doğrulandı** (reçete normal Üretim Reçetesi ekranında görünüp açılıyor).
`.asspack` dosyası lisans içerir → repoya commit'lenmez; lisans build'de kullanıcının paketinden (extract_license) gelir.
