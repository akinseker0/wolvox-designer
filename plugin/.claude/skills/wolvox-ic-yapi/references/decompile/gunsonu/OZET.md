# Gün Sonu Raporu — decompile (çözüldü)

werp.exe tam Ghidra analizi. `GunSonuRaporuU` + `F_GunSonuRaporu2U` + `F_GunSonuRaporuU` (8 fonksiyon). Ham `.c` bu klasörde.

## Çekirdek
- Gün sonunda kasa/banka/satış/tahsilat özetini toplayan rapor. Kanıt alanları: `GELIR`, `KODU`, `ADI`.
- Çoklu varyant (2U/3U) farklı özet düzenleri (kasa bazlı / genel).

## Çıkarım
Gün sonu = seçili tarih aralığında KASAHR/BANKAHR/FATURA/tahsilat SUM'ları; gelir-gider özeti + kasa devri.
Perakende/restoran günlük kapanışında kullanılır.

## Pratik
"Günlük kapanış/z raporu benzeri özet" → `GunSonuRaporuU` (tarih bazlı kasa+satış+tahsilat toplamı).
