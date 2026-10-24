# İrsaliye hesaplama/entegrasyon — decompile bulguları (1. tur) — YEREL

werp.exe (Wolvox 26.04.03) REA/Ghidra, statik analiz. 13 fonksiyon denendi; 9 başarılı,
4'ü (StokHrkAktar, CariStokHrkAktar, SeriNoHrkAktar, IrsaliyeNumarasiUret) "invalid_request" (yeniden denenecek).

## EN ÖNEMLİ BULGU: İrsaliye ≈ Fatura (paralel mantık)
İrsaliye, Fatura ile aynı iskeleti kullanıyor: HrkSatirFormulHesapla, GenelFormulHesapla,
IskontoTutarAyarla, IskontoAktar, GMKDVAktar. Fatura mantığı İrsaliye'ye uyarlanabilir;
sadece iç satır-hesap fonksiyonunun adresi farklı.

## Çağrı yapısı
- HrkSatirFormulHesapla 0x1e32b60 -> asıl satır hesabı **0x1e25158** (Fatura'da 0x1f48a58 karşılığı)
- GenelFormulHesapla 0x1e32bcc -> 0x11879a0 (ds/grid yenile)
- IskontoTutarAyarla 0x1e2a7a8 ; IskontoAktar 0x1a41748 (iki aşamalı iskonto)
- IrsaliyeHareketTopla 0x1a42bd4 -> alt toplamlar 0x1a426e8, 0x1a42f10
- IrsaliyeStokAktar 0x1a424d4 -> STOKHR'ye stok hareketi (11 çağrı)
- IrsaliyeCariAktar 0x1a418cc -> CARIHR'ye cari hareket (~11.5 KB, 22 çağrı, ağır)
- CariHrkAktar 0x1a46a48 (~12.4 KB)
- GMKDVAktar 0x1a4446c -> GM KDV muhasebe entegrasyonu (Fatura.GMKDVAktar deseni)

## Çıkarımlar
- Belge->hareket: ...StokAktar STOKHR'ye, ...CariAktar CARIHR'ye yazar (ENTEGRASYON='IRS_<BLKODU>').
- Satır hesabı çekirdeği İrsaliye'de 0x1e25158; tam formül için sıradaki adım bunu çözmek.

## Not (hassasiyet)
Ham pseudocode GitHub'a pushlanmıyor (ticari ürün iç kodu). Yerelde tutuluyor.
Ham JSON'lar: C:\Users\AKN~1\AppData\Local\Temp\wvx\out\irsaliye (geçici) — kalıcı isteniyorsa yerel skill altına alınır.
