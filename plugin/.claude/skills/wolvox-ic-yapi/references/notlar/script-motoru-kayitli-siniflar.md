---
name: script-motoru-kayitli-siniflar
description: "Pascal Script paket motorunun kayitli UI siniflari (RE) — TForm/TListBox/TButton VAR, TDBGrid YOK; native ekran (SonFiyat/CariBul) script'ten TETIKLENEMEZ"
metadata:
  node_type: memory
  type: reference
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-17T08:30:04.415Z
---

**RE ile kesinlestirildi (2026-11-16, werp.map + Ghidra ForceDecompile).** Paket-modu script'te
ekran/UI kurarken NELERIN derlenecegini belirler. Yanlis sinif = `[Error] (sat:sut) 'xxx'` derleme hatasi
(cokme degil) veya bos "Script Hatasi" taskini.

## Script motorunun KAYITLI UI/temel siniflari (uPSC_* SIRegister, werp.map)
- **UI:** `TForm` (uPSC_forms), `TButton` `TLabel` `TEdit` `TListBox` (uPSC_stdctrls), `TPanel` (uPSC_extctrls),
  `TControl` `TWinControl` (uPSC_controls). Ayrica uPSC_graphics (TFont/TColor), uPSC_menus, uPSC_buttons.
- **Veri:** `TDataSet` `TField` `TFields` `TFloatField` vb. (uPSC_DB). `TStrings` `TStringList` (uPSC_classes).
- **KAYITLI DEGIL (kullanma!):** **`TDBGrid`** (uPSC_dbgrids modulu YOK), muhtemelen `TDataSource`,
  `TStringGrid`. Ayrica `Screen` (global), `poScreenCenter`/`alClient` gibi ENUM sabitleri, `mrYes`/`mrNo`
  — bunlar kayitli DEGIL (mrOk/mrCancel VAR). TEdit kayitli ama ekran-ozellestirme'de AV verdigi notu var.

## Liste gostermek icin desen (TDBGrid yok): TListBox
QueryCreate ile veriyi cek -> `LB.Items.Add(FormatFloat(...)+...)` ile doldur -> `LB.ItemIndex` ile secimi al ->
secilen satira Q'yu First+Next*index ile git, degeri oku. ShowModal + Button.ModalResult=mrOk/mrCancel.
(Calisan ornek: alisfiyat0gen.py SecFiyat.)

## Native ekranlar (SonFiyat/Ctrl+A, CariBul, StokFiyatlari, Alt+F6 stok arama) script'ten ACILAMAZ
RE (K_FaturaU.TK_FaturaF.SonFiyatExecute/CariBulExecute/StokFiyatlariExecute, ff_out/):
- Ekrani IC global nesnelerden (`_DAT_026d1b64`, `_DAT_026d0130`, `_DAT_026cfadc`) yaratip vtable 0x110
  (ShowModal) ile aciyorlar; bu globaller mutlak adres, Pascal Script deref edemez.
- SonFiyatExecute basta grid-odak/secili-hucre onkosulu kontrol ediyor (`*(form+0x49c)+0x86==0 -> cik`);
  script'ten ExecNotifyEvent ile cagirinca odak olmadigi icin SESSIZCE cikar (no-op).
- `GetParentForm(DBGridHR,True/False)` ve `Fatura_Ds.Owner` TK_FaturaF'i (SonFiyatExecute'un sahibini) VERMEDI
  (ExecNotifyEvent=FALSE). `Screen` kayitli degil. `GetFindForm` sadece ZATEN ACIK formu bulur, yeni acmaz.
- KESIN (2026-11-16 canli test): DOGRU formla bile `ExecNotifyEvent(frm,'SonFiyatExecute')` = **FALSE**.
  Butona eklenen handler'da `frm := GetParentForm(TControl(Sender),True)` formu BULDU (frm<>nil) ama
  ExecNotifyEvent action'in OnExecute handler'ini (SonFiyatExecute) BULAMADI. Yani ExecNotifyEvent yalnizca
  belirli script-event'lerini cagirabiliyor, action handler'larini DEGIL. Native tetikleme HER YOLDAN kapali.
- SONUC: picker/ekran gerekiyorsa KENDI formunu kur (TListBox deseni) AMA ShowModal paket-event baglaminda
  acilmadi (v12-v14 denendi). EN SAGLAM: ekransiz coz — degeri SQL'den al, satira dogrudan yaz (v15 deseni,
  alisfiyat0gen.py: SonAlisFiyati + FaturaHr_Ds.Edit/Post). Native tetikleme pesinde kosma.

## DUZELTME (2026-11-17, repo dokumanlari okununca): OZEL EKRAN (picker) ASLINDA YAPILABILIR
Bu oturumda "ShowModal paket-event'te acilmadi (v12-v14)" demistik. Repo dokumanlari bunu netlestirdi:
- **Kullanicinin KENDI calisan 4540-satirlik scriptinde** (ref: `script-ortam-kurallari.md`) TForm+ShowModal paket-event
  baglaminda ACILIYOR. Dogru desen: olay govdesi inline `var...begin...end.` (top-level procedure YOK),
  `Form:=TForm.Create(nil)` + TListBox/TPanel/TButton, `Btn.ModalResult:=mrOk`, `if Form.ShowModal=mrOk then ...`,
  secimi **ShowModal DONDUKTEN SONRA** `LB.ItemIndex` ile oku. **Etkilesim handler'la DEGIL, ModalResult ile.**
- v13-14 muhtemelen async buton-handler'a guvendigi icin basarisizdi (ref: `decompile/script-olay/OZET.md` BUG#2:
  PostMessage 0x1416/0x1400 modal dongusu bitene kadar pompalanmaz → handler ancak form kapaninca calisir).
- TListBox KESIN kayitli (guvenli). TDBGrid: bu oturumun map-analizi "kayitli degil" dedi AMA script-ortam-kurallari
  calisan scriptten "TDBGrid+TDataSource calisiyor" diyor (celiski; picker'da TListBox kullan, riske girme).
- **KESINLESTI (2026-11-17 CANLI, v16 alisfiyatsecgen.py):** modal'i **Fatura_Ds.BeforePost ICINDE** gostermek
  CALISMIYOR. Pure-ModalResult + TListBox deseniyle bile `Frm.ShowModal` **aninda geri dondu, pencereyi hic
  gostermedi** (Result -1 -> "0 satira fiyat uygulandi", ekran gelmedi). v13-14 ile birebir ayni. Yani kayit-ani
  (dataset Post) baglaminda modal GOSTERILEMEZ — kesin kural.
- **Picker icin TEK calisan tetik: toolbar BUTONU OnClick** (SetEventMethod->ExecEvent SENKRON yol; modal orada
  acilir — kullanicinin kendi calisan scriptinde modaller buton/rapor baglamindan aciliyor). Kayit-aninda SECIM
  isteniyorsa yol: kullanici kaydetmeden once butona basar, 0 satirlara fiyat secer, sonra kaydeder. Save-aninda
  OTOMATIK (secimsiz) deger yazmak isteniyorsa v15 ekransiz desen (alisfiyat0gen.py) zaten CALISIYOR.

## DESIGN editörü RE ile DOĞRULANDI (2026-11-17) — grid/query/datasource tasarımda SERBEST
werp.exe decompile (wfull tam-analiz): **DESIGN form runtime script'in sınıf-kaydı kısıtını AŞAR.**
- DESIGN form = `TAsDesignerForm`, DFM pakette; `AsScriptU.TPSPaket.AsFormCreate` (VA 0x1338ED4) **VCL TReader
  streaming** ile kurar → runtime PS sınıf-kaydı yolu DEĞİL. Bu yüzden runtime'da yasak **TDBGrid/TASRXDBGrid,
  TDataSource, TAsAdQuery** DFM'den gelince ÇALIŞIR.
- Tasarımcı (`TK_ScriptDesignerF` "Script Tasarımı"): Tasarım/Properties/Events sekmeli mini-IDE; palet runtime
  `AsPSClassRecorderU`'dan dolar. Tipe özel işleyiciler VAR: `Kontrol_TCustomDBGrid_Fields`, `Kontrol_TDataSet_Fields`,
  `Kontrol_TPageControl_AddPage`, `Kontrol_TTabSheet_*`, `Kontrol_TImageList_*`, `Kontrol_TAddActionList_*`.
- Her tasarlanan bileşen otomatik script global değişkeni olur (`ComponentToGlobalVariable`).
- **TAM DOKÜMAN:** `references/tasarimci-design-editor.md` (izinli kategoriler + runtime-vs-design tablosu +
  kısıtlar + decompile hedefleri). Picker/ekran işinin doğru yolu BU.

Bkz [[ozellestirme-pipeline]], [[wolvox-script-engine-gotchas]], [[aselsan-efatura-cozuldu]], [[ismail-baran-scriptleri-cozuldu]], [[rea-ghidra-kurulum]].
