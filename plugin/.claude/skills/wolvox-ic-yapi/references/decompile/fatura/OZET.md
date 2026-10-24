# Fatura hesaplama — decompile bulguları (1. tur)

werp.exe (Wolvox 26.04.03) REA/Ghidra ile çözüldü. **Statik analiz** — çalışma gözlenmedi.
Ham pseudocode bu klasördeki `.c` dosyalarında (sembolsüz; `FUN_xxxx` = iç fonksiyon).

## Çağrı yapısı (giriş noktaları → asıl hesap)
Üst (form) fonksiyonları **ince yönlendirici**; gerçek formül iç fonksiyonlarda.

| Fonksiyon | Adres | Rol | Asıl işi yapan iç fn |
|---|---|---|---|
| `K_FaturaU.HrkSatirFormulHesapla` | 0x1f61ec8 | Satır (hareket) formül hesabı tetikler | **`0x1f48a58`** (asıl satır hesabı) |
| `K_FaturaU.GenelFormulHesapla` | 0x1f61f34 | Genel (fatura geneli) formül hesabı | `0x11879a0` (muhtemelen grid/ds yenile) |
| `K_FaturaU.IskontoTutarAyarla` | 0x1f52128 | İskonto tutarını ayarlar (~2 KB) | kendi içinde + alan getter `0x6163b0` |
| `K_FaturaU.IskontoAktar` | 0x1f69770 | İskontoyu satırlara/toplama aktarır (~2.2 KB) | — |
| `D_FaturaU.GMKDVAktar` | 0x1f6fc74 | **Genel Muhasebe KDV entegrasyonu** (~14 KB, 19 çağrı — en ağır) | `0x1f6d864`, `0x1f6d908` (KDV yardımcıları), `0x17b56ac`, `0x1978c44`, `0x197c7dc` (muhasebe) |

## Çıkarımlar
- **Satır hesabının çekirdeği `0x1f48a58`** — miktar×fiyat, KDV hariç/dahil, indirim satır bazında burada.
  Tam formül için sıradaki adım bu fonksiyonu decompile etmek.
- **GMKDVAktar** faturayı muhasebeye KDV olarak işleyen asıl yer; `GMKDVAktar` + `GMKDV85Aktar` +
  `GMMaliyetAktar` + `GMKFCariAktar` birlikte "muhasebe entegrasyonu"nu oluşturuyor (bkz. ozellik_haritasi: Fatura 86 fn).
- İskonto iki aşamalı: `IskontoTutarAyarla` (tutarı hesapla) → `IskontoAktar` (satır/toplama uygula).

## Sıradaki decompile (bu modülü bitirmek için)
1. `0x1f48a58` — asıl satır hesabı (miktar/fiyat/KDV/indirim formülü)
2. `0x1f6d864`, `0x1f6d908` — KDV yardımcıları
3. `GMMaliyetAktar`, `GMKFCariAktar` — maliyet ve cari muhasebe aktarımı
4. `GenelFormulHesapla`'nın çağırdığı genel toplam birikimi

## Pratik sonuç (müşteri talebi gelince)
- "Fatura satır hesabına müdahale" → `FaturaHr_Ds` olay kancası (BeforePost) + `HrkSatirFormulHesapla`
  mantığını referans al; formülü ezmek yerine kanca ile ek alan/düzeltme yap.
- "KDV/muhasebe entegrasyonunu özelleştir" → GMKDVAktar zincirini anla, Before/After kancayla tamamla.
