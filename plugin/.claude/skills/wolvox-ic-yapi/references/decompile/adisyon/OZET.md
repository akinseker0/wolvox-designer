# Adisyon / Restoran (e-Adisyon) — decompile (çözüldü)

werp.exe tam Ghidra analizi. `F_EAdisyonU` + `AsEAdisyon_WolvoxU` + `EAdisyonSenderU` (13 fonksiyon). Ham `.c` bu klasörde.

## Çekirdek
- Restoran adisyonu → **e-Adisyon** (GİB) gönderimi. Entegratör üzerinden gönderim; "Gönderildi" durumu,
  "Entegratör Bağlantısı Kurulamadı." / "Faturası bulunamadı." kontrolleri.
- `EAdisyonSenderU`: adisyonu entegratöre (SUPER/EDM) gönderen katman.
- `AsEAdisyon_WolvoxU`: Wolvox adisyon kaydını e-Adisyon formatına çeviren köprü (e-Fatura köprüsü deseni).

## Çıkarım
Adisyon = restoran modülünün satış belgesi; e-Adisyon, e-Fatura/UBL köprü deseninin adisyona uyarlanmışı
(`AsUBLAdisyon` ile UBL üretimi). Masadan adisyon → fatura/e-Adisyon dönüşümü.

## Pratik
"Adisyon e-Adisyon olarak gönderilsin" → `EAdisyonSenderU` + entegratör ayarı; dönüşüm köprüsü `AsEAdisyon_WolvoxU`.
