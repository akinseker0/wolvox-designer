# e-İrsaliye (e-Despatch) — decompile (çözüldü)

werp.exe tam Ghidra analizi. `EDespatchSenderU` + `AsEIrsaliye_WolvoxU` + `AsUBLIrsaliye` (9 fonksiyon). Ham `.c` bu klasörde.

## Çekirdek
- İrsaliyeyi **e-İrsaliye** UBL'ine çevirip entegratöre gönderir (e-Fatura köprü deseni; `AsUBLIrsaliye` 294 fn).
- Yerel entegratör bağlantısı: kanıt `127.0.0.1`, `Wolvox_DB`, `Wolvox_Tr` (yerel servis/DB bağlantı stringleri).
- `EDespatchSenderU`: e-irsaliye gönderen katman (SUPER/EDM/IZIBIZ).

## Çıkarım
İrsaliye (belge) → `AsEIrsaliye_WolvoxU` köprüsü → UBL (`AsUBLIrsaliye`) → `EDespatchSenderU` entegratöre gönderir.
Fatura/e-Fatura ile birebir paralel; DespatchDocumentReference ile faturaya bağlanır (bkz. efatura/STRING-KANITI).

## Pratik
"e-İrsaliye gönder" → `EDespatchSenderU`; UBL alanları `AsUBLIrsaliye`; irsaliye→e-irsaliye köprüsü `AsEIrsaliye_WolvoxU`.
