# Tediye / Tahsilat fişi (kasa-cari) — decompile (çözüldü)

werp.exe tam Ghidra analizi. 14 fonksiyon. `K_KasaHrkU` + `K_CariHrkU`. Tahsilat (tahsil) / tediye (ödeme)
fişleri = kasa/cari hareketi. Ham `.c` bu klasörde.

## Çekirdek
| Fonksiyon | Rol |
|---|---|
| `FisTipiBul` | Fiş tipini belirle (TAHSILAT / TEDIYE / virman...) |
| `AciklamaBul` / `AciklamaBul_2` | Fiş/hareket açıklamasını üret |
| `BakiyeEkle` | Hareketi bakiyeye ekle (cari/kasa borç-alacak) |

(Cari bakiye/hareket çekirdeği `cari/` altında: `CariHareketTopla`, `BakiyeEkle`, `CariBakiyeHesapla`.)

## Çıkarım
Tahsilat fişi = kasaya para girişi + cari alacak azalışı (KASAHR + CARIHR); tediye fişi = kasadan çıkış +
cari borç azalışı. `FisTipiBul` yöne karar verir; `BakiyeEkle` borç/alacak işler; ENTEGRASYON ile KASAHR↔CARIHR eşlenir.

## Pratik
"Tahsilat/tediye fişi mantığı" → `FisTipiBul` (yön) + `BakiyeEkle` (KASAHR+CARIHR çift kayıt);
cari bakiyeye etkisi `cari/` OZET'indeki toplama mantığıyla aynı.
