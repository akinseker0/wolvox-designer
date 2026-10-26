# Stok sayım / depo envanteri / devir — decompile (çözüldü)

werp.exe tam Ghidra analizi. 16 fonksiyon. `K_StokDepoSayimiU` + `F_DepoEnvanteriU` + `K_StokDevirU`.
Sayım, envanter farkı, dönem devri. Ham `.c` bu klasörde.

## Çekirdek (`K_StokDepoSayimiU`)
| Fonksiyon | Rol |
|---|---|
| `KodMiktarBul` / `MiktarAl` | Sayılan stok kodu→miktar, mevcut miktar al |
| `GetSeriLotToplam` | Seri/lot bazlı toplam |
| `HrkSeriNoAktar` / `SeriLotKontrol` | Sayım seri/lot hareketi + kontrol |
| `LokasyonKontrol` / `LokasyonDiffSayimTuruClear` | Depo **lokasyon** (raf) sayım kontrolü |
| `EkSartBul` | Ek filtre koşulu |
| `GetGMMaliyet` | GM (muhasebe) maliyeti al (fark değerleme) |

## Çıkarım
Sayımda fiili miktar (`KodMiktarBul`/`MiktarAl`) vs sistem miktarı farkı → fark hareketi; seri/lot ve lokasyon
bazlı detay; fark maliyeti `GetGMMaliyet`. `K_StokDevirU` dönem sonu devir (bakiye→yeni dönem). `F_DepoEnvanteriU` envanter raporu.

## Pratik
"Sayım farkı / fiili stok" → `KodMiktarBul` vs sistem, fark STOKHR; "lokasyon sayımı" → `LokasyonKontrol`;
"yıl sonu devir" → `K_StokDevirU`.
