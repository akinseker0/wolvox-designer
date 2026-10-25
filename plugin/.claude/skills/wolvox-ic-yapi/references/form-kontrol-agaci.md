# Form kontrol ağaçları — "nereye koyayım" haritası (#2)

werp.exe'nin DFM (TPF0) form kaynaklarından çıkarıldı (678 form). Her form için **hedeflenebilir**
kontroller: toolbar, konteyner (panel/pagecontrol/tabsheet/groupbox), grid, dataset(+alanlar),
buton, action. Veri: `data/forms_controls.json` (anahtar = DFM kaynak adı, örn. `TF_CARIHRKRAPORUF`).

> İstatistik: 382 formda toolbar, 447 formda grid var. Statik (DFM) — çalışma gözlenmedi.

## Ne işe yarar
"Şu forma buton/kolon/alan ekle" dendiğinde **doğru nesne adını** buradan alırım:
- **Buton** → formun `toolbars[]` (ör. `ToolBar1`) ya da bir `containers[]` paneli → `ToolButtonAdd`/`SetPropValue(btn,'Parent',panel)`
- **Grid kolonu** → formun `grids[]` (Wolvox grid'i `TASRXDBGrid`) → `GridColumnAdd(grid,...)`
- **Calc/ek alan** → ilgili `datasets[]` (ör. `CariHr_Q`) → `CreateField(ds,...)` + `OnCalcFields`
- **Mevcut işlev** → `actions[]` (ör. `FiltreleA`, `Kapat`) script'ten tetiklenebilir

## Kullanım (skill içinden)
```bash
python scripts/wv.py formctl <FORM_ANAHTARI>   # ör. TF_CARIHRKRAPORUF
# ya da dogrudan: data/forms_controls.json icinde anahtari ara
```

## Örnek — Cari Hareket Raporu (`TF_CARIHRKRAPORUF` = `TF_CariHrkRaporuF`)
| Tür | Adlar |
|---|---|
| toolbar | `ToolBar1` |
| grid | `ASRXDBGrid1`, `ASRXDBGridUST`, `ASRXDBGridALT`, `ASRXDBGrid2..7` (sekme bazlı) |
| dataset | `CariHr_Q` (75 alan), `FaturaHr_Q` (65), `Irsaliye_Q`, `IrsaliyeHr_Q`, `Havuz_Q`, üst/alt toplam `*_T` |
| action | `HareketiAc`, `FaturayiAc`, `CariKartiniAc`, `Yazdir`, `Kapat`, `FiltreleA`, `CariKoduBul`, `TemizleA` |

Yani: "Cari hareket raporu grid'ine ek kolon" → `ASRXDBGrid1` + `CariHr_Q`'ya `CreateField`;
"buton ekle" → `ToolBar1`'e `ToolButtonAdd`.

## Not
- Grid'in görünen kolonları ayrıca `.agr` kullanıcı düzen dosyalarıyla da yönetilir (bkz. ekran-ozellestirme.md 3e).
- Konum (Left/Top) ve diğer property'ler DFM'de `props` altında; gerektiğinde `forms_tree.json`'dan tam ağaç alınır.
