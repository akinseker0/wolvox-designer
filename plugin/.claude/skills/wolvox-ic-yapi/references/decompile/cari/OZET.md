# Cari bakiye/hareket — decompile bulguları (1. tur)

werp.exe (Wolvox 26.04.03) REA/Ghidra, statik analiz. 10 fonksiyon denendi; 7 başarılı,
3'ü (CariBakiyeHesapla 0x1ff9834, CariHrkGMAktar 0x1ebf484, HareketSil 0x1eb5890) "invalid_request"
(Ghidra o adreste fonksiyon tanımlamadı — yeniden denenecek, muhtemelen nearby/procedure adıyla).

## Fatura/İrsaliye'den FARK: hesap içeride
Fatura ve İrsaliye'de `HrkSatirFormulHesapla` asıl hesabı iç FUN_'a devrediyordu. Cari'de
`CariHareketTopla` / `BakiyeEkle` işi **doğrudan içeride** yapıyor (yalnız RTL yardımcıları + alan
getter'ları çağırıyor, uygulama-içi alt hesap fonksiyonu yok). Yani CARIHR üzerinden SUM/alan okuma
ve borç-alacak birikimi bu fonksiyonların gövdesinde.

## Fonksiyonlar (başarılı 7)
| Fonksiyon | Adres | Rol | Boyut |
|---|---|---|---|
| `TD_Cari.CariHareketTopla` | 0x1eb50c8 | **Cari bakiye birikimi** (borç/alacak toplama) | 7.3 KB |
| `TD_Cari.CariBakiyeAl` | 0x1ebc73c | Bakiye okuma (tek) | 3.8 KB |
| `TD_Cari.CariBakiyeAlB` | 0x1ebc974 | Bakiye okuma (varyant B) | 4.3 KB |
| `BakiyeEkle` | 0x1ff9480 | Bakiyeye hareket ekleme | 7.3 KB |
| `CariHrAktar` | 0x1fe15e8 | Cari hareket aktarımı (CARIHR yazımı) | 4.6 KB |
| `TK_CariF.BonusHesapla` | 0x1fe2454 | Bonus/puan hesabı | 4.5 KB |
| `TK_CariHrkF.TaksitKontrol` | 0x1ff843c | Taksit/vade kontrolü | 4.9 KB |

Ham pseudocode: bu klasördeki `.json` (REA evidence, `raw_result.value`).

## Çıkarımlar
- Cari bakiye = CARIHR borç/alacak toplamı; `CariHareketTopla` bunu hesaplıyor, iki `CariBakiyeAl*`
  okuma varyantı var (muhtemelen tarih/şube/döviz filtreli).
- Hareket aktarımı `CariHrAktar` CARIHR'ye yazar (ENTEGRASYON kuralı — bkz. veritabani.md).
- Taksit/bonus ayrı fonksiyonlar; müdahale için ilgili dataset kancası yeterli.

## Sıradaki
1. Başarısız 3 fonksiyonu nearby/procedure adıyla yeniden dene.
2. `CariHareketTopla` gövdesindeki SQL/alan toplama detayını çıkar (tam borç-alacak formülü).

## Pratik sonuç
"Cari bakiyeyi şöyle hesapla/göster" talebi → `CariBakiyeAl` mantığını referans al; grid'e bakiye
kolonu için `SELECT SUM(KPB_ATUT-KPB_BTUT) FROM CARIHR WHERE BLCRKODU=...` (bkz. ek kolon örneği).

## 2. tur — başarısız 3 fonksiyon (force-decompile ile ÇÖZÜLDÜ)
1. turda "invalid_request" veren 3 fonksiyon, Ghidra'da adreste **fonksiyon zorla oluşturularak** çözüldü,
`werp.map` + string ile zenginleştirildi. Ham `.c` bu klasörde.

| Fonksiyon | Adres | Ne yapıyor (statik) |
|---|---|---|
| `K_CariHrkF.CariBakiyeHesapla` | 0x1ff9834 | **Vade tarihli bakiye** (form seviyesi): `COALESCE(KPB_ATUT,0)>0 OR (COALESCE(KPB_BTUT,0)>0 AND VADESI<=…)` filtresi; `DateEdit.GetDate`+`SQLTarihCevir` ile tarih; `K_CariHrkU.BakiyeEkle` ile birikim; `DovizKullan`. Yani vadesi gelmiş borç/alacak bakiyesi. |
| `D_Cari.CariHrkGMAktar` | 0x1ebf484 | **Cari → Genel Muhasebe** (58 KB): işlem türüne göre (kasa / banka / **POS** / **kredi kartı** / bonus / provizyon) `MUH_HESKODU` + `EDF_BELGE_TURU`(e-defter) eşlemesi; `KPB_ATUT/BTUT` borç-alacak, `DVZ_ATUT/BTUT` döviz. Muhasebe entegrasyonunun cari ayağı. |
| `D_Cari.HareketSil` | 0x1eb5890 | Cari hareket silinince ilişkili **KASAHR**: `UPDATE KASAHR SET SILINDI=1 WHERE BLCHKODU=…` (soft) veya `DELETE FROM KASAHR WHERE BLCHKODU=…` (hard). `BLCHKODU` = cari hareket FK. |

Pratik: "vadesi geçmiş bakiye" → `CariBakiyeHesapla` mantığı; "cari muhasebeye nasıl aktarılıyor" → `CariHrkGMAktar` işlem-türü eşlemesi.
