# Stok maliyet/fiyat/limit — decompile bulguları (1. tur)

werp.exe (Wolvox 26.04.03) REA/Ghidra, statik analiz. 10 fonksiyon denendi; 4 başarılı, 6 "invalid_request"
(indirect/vtable fonksiyonları — hızlı snapshot'ta keşfedilmedi; TAM ANALİZ retry'ında çözülecek).

## Başarılı (4)
| Fonksiyon | Adres | Rol | Boyut |
|---|---|---|---|
| `TD_Stok.StokHareketToplaDB` | 0x1e56c7c | **Stok hareket toplamı (DB üzerinden)** — miktar/maliyet birikimi | 6.6 KB |
| `TD_Stok.StokFiyatBul` | 0x1e57634 | Stok fiyatı bulma/çözme | 3.4 KB |
| `FiyatEkle` | 0x1cee77c | Fiyat ekleme | 4.1 KB |
| `TD_Stok.LimitHareketTopla` | 0x1e5e374 | Limit/sipariş hareket toplamı | 16.3 KB |

## Başarısız (6) — TAM ANALİZ ile yeniden
StokHareketTopla (0x1e565d0), FiyatOlustur (0x1cee930), SeriNoBakiyeBul (0x1e5dda4),
LimitKontrol (0x1e5f220), DepoHareketTopla (0x1e57d98), SeriNoLimitKontrol (0x1e61650).
Bunlar vtable üzerinden çağrılan yardımcılar; `REA_GHIDRA_DISABLED_ANALYZERS` kapalıyken bulunamadı.

## Çıkarımlar
- Stok bakiyesi/maliyeti STOKHR üzerinden toplanıyor; `StokHareketToplaDB` asıl birikim.
  (FIFO/ortalama maliyet ayrıntısı bu fonksiyonun gövdesinde + başarısız olanlarda olabilir — retry sonrası netleşir.)
- Fiyat çözümü `StokFiyatBul` (fiyat listesi/kademe mantığı buraya bağlı).

## Pratik sonuç
"Stok bakiyesi/maliyeti göster" → STOKHR SUM; "fiyat kuralı" → StokFiyatBul referansı.
Seri/lot ve limit kontrolleri retry sonrası eklenecek.
