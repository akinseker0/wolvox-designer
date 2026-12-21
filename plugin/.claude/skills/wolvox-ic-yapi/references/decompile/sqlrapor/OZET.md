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

> Düzeltme 2026-12-15: aşağıdaki PSSCRIPT iskelet notlarının güncel ve doğru hali bağlantılı belgededir.

## PSSCRIPT iskelet + 4 kanıt boşluğu → `references/ozel-rapor-psscript.md`
PS form (`TF_SqlRaporFormPSF`, `PSSCRIPT=1`) iskeleti/parent/filtre/buton-event mekanizması
ayrı belgede çözüldü (STATİK-GÜÇLÜ). Burada eski temiz decompile'lar (ExecuteScript =
`TAsScript.Execute(.,0)` ana blok; ParametreCompAyarla = `:OZPRM_n` ikamesi) delil olarak kalıyor.

## Güncel build (Oct 7, 71MB) adresleri — `.map`'ten (eski .c'ler ÖNCEKİ build'den, VA kaymış)
```
TF_SqlRaporFormPSF.ExecuteScript            0x0123F6C4
TF_SqlRaporFormPSF.FormCreate / FormShow    0x0123F424 / 0x0123F688
TF_SqlRaporFormPSF.GetGrid/GetQuery/GetDataSource  0x0123F6AC / 0x0123F6B8 / 0x0123F6A0
TF_SqlRaporFormPSF.Add_Result_Page/Add_Page 0x0123FFC0 / 0x0123FF54
TF_SqlRaporFormPSF.Add_ASRXDBGrid           0x0124032C
TF_SqlRaporFormPSF.Add_QueryAndASRXDBGrid   0x012404CC
TF_SqlRaporFormPSF.Add_ToolButton/Add_Action 0x01240128 / 0x0124002C
TF_SqlRaporFormPSF.Add_AsFiltreEdit/ComboBox 0x01240F4C / 0x01240D68
TF_SqlRaporFormPSF.FiltreleAExecute/AsRapor_Load_Query 0x0123F8A0 / 0x012406FC
TF_SqlRaporFormPSF.CreateFiltreComponent/GetFieldNameToBaslik 0x0123F374 / 0x0123FA04
AsSqlFiltreFormU.TSqlRapor.PSScriptCompImport / PSScriptExecImport  0x0126FFB0 / 0x01270280
AsFiltreEdit.TAsFiltreEdit.GetFilterCode / GetFilterCodeEx  0x0089A738 / 0x0089A96C  (filtre→WHERE)
```
**Bu builder'lar TEMİZ decompile EDİLEMEDİ** (3 yöntem denendi: cold `-noanalysis`
ForceDecompile = çöp; TAM analiz + DecompAt = `no analyzed function contains`; TAM analiz
+ ForceDecompile = `no function could be created` / `Cannot adjust input varnodes` /
`Decompiler process died`). Delphi `register`/published-method sınırı (memory
`werp-string-sembol-indeksi`). İç-tel yorumu imza+sembol+eski-temiz-decompile+resmi dokümandan;
ayrıntı → `references/ozel-rapor-psscript.md` §Decompile notu.
