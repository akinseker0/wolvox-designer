# Bonus / puan — decompile (çözüldü)

werp.exe tam Ghidra analizi. `K_BonusTanimU` + `F_BonusBakiyelerU` + `F_BonusHrkRaporuU` (9 fonksiyon). Ham `.c` bu klasörde.
(Bonus hesabı belge tarafında `cari/BonusHesapla` ile de var.)

## Çekirdek
- Bonus tanımı (`K_BonusTanimU`): hangi satışta ne kadar puan/bonus (oran/tutar kuralı).
- Bonus bakiyesi (`F_BonusBakiyelerU`): cari bazlı birikmiş bonus.
- Hareket raporu: bonus kazanım/kullanım geçmişi. Entegrasyon öneki `FTK`/`FTO` (fatura kaynaklı bonus) kanıtı.

## Çıkarım
Satış → bonus tanımına göre puan kazanılır (`BonusHesapla`), `BONUSHR`'ye yazılır; cari bonus bakiyesi birikir;
sonraki satışta kullanılabilir. Fatura entegrasyonu FTK/FTO önekli.

## Pratik
"Sadakat/puan sistemi" → bonus tanımı + `BonusHesapla`; cari bonus bakiyesi `F_BonusBakiyelerU`.
