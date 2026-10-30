# Servis Fişi → Satış Faturası — veri modeli (DOĞRULANMIŞ)

Kaynak: yerel `WOLVOX.FDB` (17 gerçek FATURA kaydı, DURUMU dağılımı {1:10,2:1,5:5,6:1}) +
werp.exe liste/kart SQL string'leri + yerel DB'de liste/kart sorgusuyla uçtan uca test.

## FATURA / FATURAHR
- **FATURA** (başlık): NOT NULL yalnızca `BLKODU, FATURA_NO, TARIHI` (228 alan). **FATURA_DURUMU=1 = satış**
  (2=satış iade; e-fatura gelen `IN(5,2)`). Cari: `BLCRKODU`(asıl bağ) + snapshot `CARIKODU, TICARI_UNVANI,
  ADI_SOYADI, VERGI_NO, VERGI_DAIRESI, ILI, ILCESI, TEL1`. Tutarlar `TOPLAM_ALT_KPB, TOPLAM_ARA_KPB,
  TOPLAM_KDV_KPB, TOPLAM_GENEL_KPB, HESAPLANAN_KDV_KPB, MIKTAR1/2_TOPLAM`. Entegrasyon bayrakları:
  `CARIHRK_ISLE, STOKHRK_ISLE, GM_ENTEGRASYON, EFATURA_DURUM, DOVIZ_KULLAN`.
- **FATURAHR** (satır): NOT NULL yalnızca `BLKODU, BLFTKODU`(→FATURA.BLKODU). `BLSTKODU, STOKKODU, STOK_ADI,
  BIRIMI, MIKTARI, KPB_FIYATI (KDV hariç), KPB_ARA_TUTAR, KDV_ORANI, KDV_TUTARI, KPB_TOPLAM_TUTAR,
  KPB_KDVLI_TUTAR, DEPO_ADI, SIRA_NO, KDV_DURUMU`.
- Generator'lar: `FATURA_GEN, FATURAHR_GEN, FATURAFISSAYAC_GEN` (FATURA_NO sayacı), FATURA_KDV_GEN, FATURA_KUR_GEN.

## Görünürlük / açılırlık (werp.exe SQL)
```
-- Kart (K_FaturaU):
SELECT * FROM FATURA   WHERE BLKODU=:P1          -- BLKODU ile açılır (DURUMU filtresi YOK)
SELECT * FROM FATURAHR WHERE BLFTKODU=:P1
-- Satış listesi (F_FaturalarU çekirdeği): FATURA_DURUMU=1 AND SILINDI=0 AND IPTAL=0 AND (≥1 FATURAHR satırı)
-- FATURA_NO benzersizlik (D_FaturaU): COUNT(*) WHERE BLKODU<>X AND FATURA_DURUMU=.. AND FATURA_NO=.. AND FATURA_SERI=..
```
Reçeteye göre KOLAY: kart sadece BLKODU ile açılır, liste durumu=1 + silinmemiş + ≥1 satır ister.

## Tutar hesabı (KPB, KDV hariç fiyat)
`ara = miktar*fiyat ; kdv = ara*oran/100 ; kdvli = ara+kdv`. Header: TOPLAM_ALT=TOPLAM_ARA=ara,
TOPLAM_KDV=HESAPLANAN_KDV=kdv, TOPLAM_GENEL=kdvli. Satır: KPB_ARA_TUTAR=KPB_TOPLAM_TUTAR=ara, KPB_KDVLI_TUTAR=kdvli.

## ⚠ Entegrasyon — GÜVENLİK
Gerçek satış faturaları `CARIHRK_ISLE=1, STOKHRK_ISLE=1` ile cari/stok hareketi işler; ama bunları
Wolvox'un kaydetme mantığı CARIHR/STOKHR tablolarına yazar — **ham INSERT bunları oluşturmaz**.
Bu yüzden script'ten fatura yazarken **entegrasyon bayraklarını 0 tut** (`CARIHRK_ISLE=0, STOKHRK_ISLE=0,
GM_ENTEGRASYON=0, EFATURA_DURUM=0, DOVIZ_KULLAN=0`): fatura listede görünür/açılır, bakiyeyi BOZMAZ,
silinebilir. Kullanıcı isterse Wolvox'ta açıp işler. (1 yapıp CARIHR/STOKHR yazmazsan muhasebe tutarsız olur.)

## Geri alma
`DELETE FROM FATURAHR WHERE BLFTKODU=X; DELETE FROM FATURA WHERE BLKODU=X;`
(veya fatura ekranından sil / SILINDI=1.)

## Üreteç
`WolvoxGridEditor/faturagen.py` — `generate()` + `build_package(...)`. Buton "Faturaya Aktar" (btnFatura),
TK_ServisF OnActivate. İlk stok ürünü (mamul) → 1 satırlık satış faturası. Ürünler ServisHr_Ds grid'inden,
cari Servis_Ds başlığından okunur; hizmet satırı (STOKKODU boş) atlanır. Sayı biçimi NumF=DotF(FormatFloat),
tek tırnak EscQF, GENELSCRIPT dönüşü Result:= (bkz. [[basit-uretim-recete-modeli]], [[script-ortam-kurallari]]).
Durum: **CANLI Wolvox'ta doğrulandı** (kullanıcı onayladı — fatura oluşuyor, Satış Faturaları'nda görünüyor).
