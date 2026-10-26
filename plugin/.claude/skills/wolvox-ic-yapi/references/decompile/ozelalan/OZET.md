# Özel Alan (custom field) — decompile (çözüldü)

werp.exe tam Ghidra analizi. `ASOzelAlan` + `OzelAlanAyarU` = forma/belgeye kullanıcı tanımlı alan ekleme.
"Bu forma şu alanı ekleyelim, DB'de tutulsun" taleplerinin çekirdeği. Ham `.c` bu klasörde.

## Çekirdek fonksiyonlar
| Fonksiyon | Rol |
|---|---|
| `CreateNewField` / `CreateField` | Tek özel alan oluştur (DB alanı + ekran bileşeni) |
| `CreateAllFieldA` / `CreateAllFieldB` | Bir formun TÜM özel alanlarını oluştur (iki yerleşim varyantı) |
| `CreateOddField` | Tek/özel tip alan |
| `CreateLabel` / `CreateComponent` | Alanın etiketi + giriş bileşeni (edit/combo) |
| `CreateListTemizle` | Oluşturulan alan listesini temizle (yeniden kurulumda) |
| `DurumAyarla` | Alan durumunu ayarla |

String kanıtı: `UZUNLUK` (alan uzunluğu), `BLKODU`, `Ayar`.

## Çıkarım
Özel alanlar tanım tablosundan (uzunluk/tip/etiket) okunup çalışma anında **forma dinamik bileşen** olarak
basılıyor (`CreateLabel`+`CreateComponent`), DB tarafında ilgili özel alan kolonuna/tabloya bağlanıyor.

## Pratik
"Forma özel alan ekle" → Özel Alan tanımı + `CreateField`/`CreateAllField`; çoğu zaman script yazmaya gerek yok,
bu mekanizma hazır. Designer'ın "eleman ekle" özelliği bununla hizalanabilir.
