# MRP / Üretim — decompile bulguları (çözüldü)

werp.exe tam Ghidra analizi. 17 fonksiyon (MRP iş emri + Basit Üretim). Statik analiz. Ham `.c` bu klasörde.

## Maliyet modeli (en değerli)
`K_MRPEmirleriU.MlytHesapla` (0x1c4ca80): reçete/bileşen dataset'ini dolaşır (First/Next/Prior/Last,
FireDAC `TADAggregates` ile toplar) ve her bileşen için:
- `D_MRPU.BirimFiyatiBul` (0x1ca8270) — birim fiyat,
- `K_MRPEmirDsU.GetOrtalamaMaliyet` (0x1c7b5b0) — ortalama maliyet,
- `K_MRPEmirleriU.FasonMaliyetiAl` (0x1c4c508) — fason (dış işçilik) maliyeti,
- `SayiYuvarla` ile yuvarlama.
Plan/sonuç ayrımı: `MaliyetHesaplaPlan` (0x1c4d5bc) vs `MaliyetHesaplaSonuc` (0x1c4ee34);
maliyet ağacı `CreateMaliyetAgacPlan` (0x1c4fb6c); `GetStokKullanMaliyet` (0x1c4c58c) stok tüketim maliyeti;
`D_MRPU.MRPMaliyetleriGuncelle` (0x1ca871c) toplu güncelleme.

## İş emri / üretim
| Fonksiyon | Adres | Rol |
|---|---|---|
| `IsEmriSonuclandir` | 0x1c45648 | **İş emrini sonuçlandır**: "İşemri sonuçları işleniyor/güncelleniyor...", DURUMU günceller, "Üretim tamamlandı."; ENTEGRASYON öneki **`MRP_`** |
| `K_MRPEmirleriU.StokAktar` | 0x1c60f60 | Üretim stok hareketi (sarf çıkış + mamul giriş STOKHR) |
| `EmirDetayHesapla` | 0x1c75130 | Emir detay hesabı |
| `EmirUretilebilirMikHesapla` | 0x1c7688c | Üretilebilir miktar (stok/reçeteye göre) |
| `ReceteyeStokEkle` | 0x1c434e0 | Reçeteye bileşen ekleme |

## Basit Üretim (K_BasitUretimU)
| Fonksiyon | Adres | Rol |
|---|---|---|
| `MaliyetHesapla` | 0x1b0bcc0 | Basit üretim maliyeti |
| `UretimYapExecute` | 0x1b1282c | Üretimi gerçekleştir (sarf→mamul) |
| `StokHrEkle` | 0x1b11ee8 | STOKHR'ye hareket ekle |
| `BeforeUretimFinish` | 0x1b1115c | Üretim bitişi öncesi kontrol |

## Çıkarımlar
- Üretim maliyeti = bileşen birim fiyat + ortalama maliyet + fason, reçete üzerinden toplanır (plan ve sonuç ayrı).
- İş emri sonuçlanınca STOKHR'ye sarf çıkış + mamul giriş yazılır (`ENTEGRASYON LIKE 'MRP_%'`).
- Reçete (BOM) `ReceteyeStokEkle` ile kurulur; versiyonlama ayrı (ReceteVersiyon* fonksiyonları).

## Pratik
"Üretim maliyeti nasıl / ek maliyet kalemi" → `MlytHesapla` zinciri (BirimFiyatiBul+OrtalamaMaliyet+Fason);
"iş emri tamamlanınca ne oluyor" → `IsEmriSonuclandir` + `StokAktar` (MRP_ öneki); "üretilebilir miktar" → `EmirUretilebilirMikHesapla`.
