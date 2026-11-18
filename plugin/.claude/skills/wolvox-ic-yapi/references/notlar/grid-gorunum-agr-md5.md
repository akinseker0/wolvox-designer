---
name: grid-gorunum-agr-md5
description: "ASRXDBGrid \"görünümü kaydet\" decompile edildi — düzen .agr'ye kolon-kümesi MD5'iyle anahtarlı yazılır; script-eklenen kolonlar MD5 zamanlaması yüzünden geri yüklenmez. Çözüm: .agr'yi script'le okuyup INDEX uygula."
metadata:
  node_type: memory
  type: reference
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-13T08:00:27.275Z
---

**werp.exe decompile (2026-11-13, kullanıcı istedi): grid "tablo görünümü kaydet" mekanizması.**
Ghidra hızlı yol (ForceDecompile) ile çözüldü. Fonksiyonlar (ASRXDBGrid.pas, VA=0x401000+map_offset):
- `TASRXDBGrid.Save` (0x0175B468) = **"görünümü kaydet"**: her kolon için `.agr`'ye `[FieldName]` bölümü +
  `INDEX`, `WIDTH`, `COLOR`, `VISIBLE`, `FONT_*` yazar (INI). TIniFile kullanır.
- `TASRXDBGrid.Load` (0x0175A3D0) = düzeni `.agr`'den okuyup uygular.
- `GetColumnsMD5` (0x0175FA64): **tüm kolonların FieldName'lerini sırayla birleştirip MD5** alır.
- `LoadMD5` (0x0175B334): GetColumnsMD5 + grid/form adını birleştirip Load'u bu **MD5 anahtarıyla** çağırır.
- `GetIniFileNameUser` (0x0175FDA8) / `GetIniFileNameOrj` (…ECC8): kullanıcı / _o(orijinal) .agr yolu.

**KÖK NEDEN (script kolonları neden kaydedilen konumda durmaz):** Düzen, kolon-kümesinin MD5'iyle
anahtarlanır. Wolvox kendi Load'unu BİZİM kolonlar eklenmeden (OnActivate ÖNCESİ) çalıştırır →
o anki MD5 "native-only" (MD5-A). Kullanıcı bizim kolonlarla kaydedince düzen "native+bizim" (MD5-B)
altına yazılır. Sonraki açılışta Wolvox yine MD5-A ile yükler → MD5-B'deki düzeni bulamaz → kolonlarımız
sona düşer. (Bu yüzden "görünümü kaydet" script kolonlarında işe yaramaz.)

**ÇÖZÜM (gridkargen'de uygulandı, servis_grid_v3):** `AgrKonumUygula` — kolonları ekledikten sonra
`<GridDizini>\<Form.ClassName>_<Grid.Name>.agr` dosyasını TStringList ile okuyup `[ANA_STOKKODU]`,
`[<KAR_GIRIS_ALANI>]`, `[BLPAKETKODU]` bölümlerinin `INDEX=` değerini `TColumn.Index`'e uygular
(MD5 baypas). Böylece kullanıcı taşır → görünümü kaydet → sonraki açılışta konum geri gelir.
Tümü try/except içinde (dosya yoksa/okunamazsa sona düşer, regresyon yok). CANLI TEST BEKLİYOR.
Not: TStringList.LoadFromFile / GridDizini script'te var sayıldı; canlı doğrulanmalı.

Ayrıca aynı pakette: önbellek (gCache TStringList) + **2 sn tazelik** (Now-t0)*86400<2 → üretim sonrası
Kalan/Maliyet kendini yeniler; Kar% alanı parametreli (GetParamsValue('KAR_GIRIS_ALANI','EKBILGI_4')).

## GÜNCELLEME (2026-11-18): GERÇEK ÇÖZÜM = ÖZEL ALAN (native kolon) — manuel .agr OKUMA GEREKSİZ
MD5 sorunu SADECE **script-eklenen (synth, GridColumnAdd) kolonlarda** var. Kolonu **Özel Alan (OZELALANTANIM)**
olarak yaparsan NATIVE kolon olur → FieldName'i MD5 kümesine dahildir → Wolvox'un kendi Load'u (form açılışında)
onu da geri yükler. Yani **manuel AgrUygula/AgrKonumUygula'ya hiç gerek yok**; "Görünümü Kaydet" native çalışır
(sıra + renk + genişlik), kullanıcı kolonu istediği yere (ör. fiyat yanına) taşıyabilir. Fatura (faturakargen) ve
Servis (gridkargen) Kar%/Maliyet/Kalan artık bu yolla — CANLI OK (commit f6a84bf). Üretece `OzelAlanBul` auto-detect
eklendi: `OZELALANTANIM` BASLIK'tan ('Kar %'/'Maliyet'/'Kalan Mik.') → `OZELALANTANIM_<BLKODU>`, sadece ilgili
dataset'te kolonu olanı (FindField guard) → farklı müşteride/farklı numarada da çalışır (taşınabilir).

**AsGenel1 TUZAĞI:** `AsGenel1.GridDizini` (manuel .agr yolu) **form OnActivate kapsamında (TK_ServisF) DERLENMİYOR**
(hata `'AsGenel1'`); dataset-olayı kapsamında (fatura AfterOpen) derleniyor — fark binding kapsamı. Native yükleme
yeterli olduğu için servisten kaldırıldı. **RENK:** OnDrawColumnCell'de `Canvas.Brush.Color`/`Font.Color :=
Column.Color`/`Font.Color` yazmazsan default fırça kullanıcının .agr rengini EZER → mutlaka yaz.

Bkz [[wolvox-servis-grid-pipeline]], [[rea-ghidra-kurulum]], [[mssql-uyumu]].
