# SQL Rapor motoru (Pascal Script'li özel rapor) — decompile (çözüldü)

werp.exe tam Ghidra analizi. `F_SqlRaporFormPSU` = kullanıcı özel raporlarının çalıştığı form
(SQL + grid + parametre + Pascal Script). "Özel rapor" taleplerinin çoğu buradan. Ham `.c` bu klasörde.

## Çekirdek
- `TF_SqlRaporFormPSF.ExecuteScript` (0x163e1a0): raporun **Pascal Script'ini çalıştırır** — rapor SQL'i
  üretme/dataset doldurma script burada yürür (AsScript motoru üzerinden; bkz. script-api-tam.md).
- `ParametreCompAyarla` (0x165c92c): rapor **parametre** bileşenlerini (tarih/cari/stok filtre) kurar.
- Toolbar aksiyonları: `FiltreleA`/`TemizleA`/`Yazdir`/`KAYIT_SAYISI`/`FiltreCustomize` — filtre uygula, temizle, yazdır, kayıt say.

## Yapı
Özel rapor tanımı DB'de (`KULLANICI_OZELRAPOR` — SQL + grid olayları + script, SIRKET.FDB). Form bu tanımı
yükleyip `ExecuteScript` ile çalıştırır; sonuç grid'de. Parametreler forma dinamik eklenir.

## Pratik
"Özel SQL rapor ekle/düzenle" → `KULLANICI_OZELRAPOR` tanımı + `ExecuteScript` akışı; parametreli filtre →
`ParametreCompAyarla`. Rapor script'i tam script API'sine (SQLCalistir1/QueryCreate/CreateField) erişir.
Designer'ın "rapor oluştur" özelliği bu forma SQL+parametre üretebilir.
