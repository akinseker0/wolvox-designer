# Seri / Lot (seri no takibi) — decompile (çözüldü)

werp.exe tam Ghidra analizi. `K_SeriNoU` + `F_SeriNoHareketU` + `K_SeriNoBakiyeU` + `K_SeriNoBulU` (18 fonksiyon).
Ham `.c` bu klasörde. Belge tarafı SeriNoHrkAktar fonksiyonları ilgili belge modüllerinde (irsaliye/servis).

## Çekirdek
- Seri/lot kaydı + giriş kontrolü: "Bu seri no daha önce girilmiş." (tekrar engelleme), "Öncelikle stok kartı seçmelisiniz.", depo bazlı.
- Seri no bakiyesi (`K_SeriNoBakiyeU`): `SERINOBAKIYEBUL` SP (bkz. stok/SeriNoBakiyeBul — FB `SELECT * FROM SERINOBAKIYEBUL(...)`, MSSQL `EXEC`).
- Seri no bulma (`K_SeriNoBulU`): belge satırına seri/lot seçimi.
- Hareket raporu (`F_SeriNoHareketU`): seri numarasının giriş/çıkış geçmişi.

## Çıkarım
Seri/lot `SERINO`/`SERINO_HAREKET` tablolarında; her stok hareketinde (giriş/çıkış) seri bağ kodu ile izlenir.
SKT (son kullanma) ve lot bu yapıya bağlı. Tekrar/çakışma kontrolü giriş anında.

## Pratik
"Seri/lot bakiyesi" → `SERINOBAKIYEBUL` SP; "seri no hareket geçmişi" → `F_SeriNoHareketU`; belgede seçim → `K_SeriNoBulU`.
