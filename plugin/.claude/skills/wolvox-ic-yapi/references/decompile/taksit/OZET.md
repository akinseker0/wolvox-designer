# Taksit (taksitli satış/tahsilat) — decompile (çözüldü)

werp.exe tam Ghidra analizi. 20 fonksiyon. `K_TaksitOlusturU` + `K_TaksitOdeU` + `K_TaksitKayitU`.
Taksit planı oluşturma/ödeme. Ham `.c` bu klasörde.

## Çekirdek
| Fonksiyon | Rol |
|---|---|
| `TaksitAyarla` | Taksit planını kur (adet/tutar/tarih) |
| `IlkTaksitTarihiOlustur` | İlk taksit tarihini hesapla |
| `TaksitTabOlustur` / `TaksitTableAktar` | Taksit sekmesi/tablosu oluştur ve aktar |
| `PesinatIslemKontrol` | **Peşinat** kontrolü ("Lütfen şimdi peşinat ödemesini giriniz.") |
| `AddPaymentMethod` | Ödeme yöntemi ekle (Çek / Kredi Kartı) |
| `TaksitTopla` | Taksit toplamı (doğrulama: "Toplam taksit tutarı ana hareket toplam tutarına eşit değil.") |
| `BankaBulExecute` / `CariKartAc` | Banka/cari bağlama |

## Çıkarım
Taksit planı: ana hareket tutarı → peşinat + N taksit (ilk tarih + periyot), her taksit bir vade kaydı.
Doğrulama: Σ taksit = ana tutar. Ödeme yöntemi Çek/Kredi Kartı/banka. Otomatik taksitlendirme desteği var.

## Pratik
"Taksitli satış planı" → `TaksitAyarla` + `IlkTaksitTarihiOlustur` + `PesinatIslemKontrol`; toplam tutar
tutarlılığı `TaksitTopla` ile kontrol edilir.
