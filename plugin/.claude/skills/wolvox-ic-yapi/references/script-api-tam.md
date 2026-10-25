# Wolvox Pascal Script — TAM API yüzeyi (script'e kayıtlı)

werp.exe'nin RemObjects Pascal Script motoruna **derleme-zamanı import** ile kaydettiği global
fonksiyon/prosedür imzaları ve sınıflar. Kaynak: script unit'lerinin (`AsPascalScriptU`, `AsScriptU`,
`AsScriptGenelU`, `AsPSClassRecorderU`, `AsPsHelperU`) gömülü kayıt string'leri (bunlar RemObjects'in
kayıt *kaynak metni*dir → yani bu liste neredeyse eksiksizdir). **151 function + 53 procedure + 49 sınıf.**
Ham tam liste: `data/script_api_full.txt`. Önceki imzalı+adresli alt küme: `data/script_api.json` (201, VA'lı).

> Statik çıkarım; çalışma gözlenmedi. İmzalar birebir motordaki hâlleriyle.

## "İstediğin yere istediğini ekle" — yetenek haritası
Hedef = buton/alan/kolon/form ekle, yerleştir, iş yaptır, olay bağla. Karşılıkları:

### Yeni nesne oluştur
- `AsFormCreate(AFormName: String): TAsDesignerForm` / `AsFormCreateMDI(...)` — **sıfırdan yeni ekran**
- `CreateField(ADataSet; AFielTypeName, AFieldName; ASize; ACalcField): TField` — **hesaplanmış/ek alan** (calc kolon temeli)
- `ToolButtonAdd(AToolBar; AOnClickMethodName; ACaption): TObject` — toolbar'a buton
- `GridColumnAdd(AGrid; AFieldName; ACaption; AWidth): TColumn` · `GridColumnsCreate(AGrid; alanlar[]; başlıklar[]; genişlikler[])` — grid'e kolon(lar)
- `PanelFormGoster(Panel; Title; OldWH; FormHeaderVisible): Integer` — paneli form olarak göster

### Mevcut kontrolü bul ve YERLEŞTİR (anahtar!)
- `FindClassToCompList(AComponent; AClassName): TList` — bir formda belli sınıftaki tüm kontrolleri bul
- `ComponentToGlobalVariable(AComponent; ACompName): TComponent` — kontrolü script değişkenine bağla
- `GetParentForm(Control; TopForm): TCustomForm` · `SetAsFormVaraible(AComponent; AIndex)`
- **`SetPropValue(Instance; PropName; Value)`** / **`GetPropValue(Instance; PropName; PreferStrings): Variant`**
  → RTTI ile **her published property**: `Left`,`Top`,`Width`,`Height`,`Parent`,`Caption`,`Visible`,`Color`,`Align`,`Enabled` …
  **"İstediğin yere koy" = kontrolü bul → `SetPropValue(btn,'Parent',panel)` + `Left`/`Top` ver.**

### Olay bağla (davranış ekle/kancала)
- `SetEventMethod(AObject; AEventName; AMethod)` — herhangi nesnenin olayına script metodu bağla
- `ExecEvent`/`ExecEvent1`/`ExecNotifyEvent`/`GetEvent`/`RestoreEvent` — olay çağır/yönet
- `PostMessageCalcEvent(AEventName; ASender)` · `ExecTimerEvent(AInterval; AEventName)`
- Grid hücre olayı tipi: `TGetCellParamsEvent` (renk/biçim için — bkz. ekran-ozellestirme.md 3b)

### SQL / veri / iş mantığı
- `SQLCalistir1(Connection; SQLStr; DefaultValue): Variant` — tek değer döndüren SQL
- `ExecSQL(Connection; ASqlStr)` · `QueryCreate(Connection; Sql): TDataSet` · `DataSetAcInt(Ds; paramlar[])`
- `NewKodu(Connection; GeneratorName; Step): LargeInt` · `NewKoduField(...)` — generator'dan BLKODU üret
- `SQLCalistirScr`, `TrsCommitA/A1/B`, `TrsRollbackA`, `TrsCommitScr` — **transaction** (çok adımlı güvenli yazma)
- `StringsVeriAktar`, `AssignDsRecord`, `DuplicateDsRecord`, `DsLocate`, `AliasReplace`
- `GetServerDate`, `SayiYuvarla`, `SayiyiYaziyaCevir`, `IsNumeric`, `SQLSayiCevir`

### Kullanıcı etkileşimi / yetki / dosya
- `MesajBilgi`, `MesajBilgiExit`, `MesajYESNO`, `OzelDiyalog(...TMsgDlgType; TMsgDlgButtons...)`, `MessageBox`
- `YetkiKontrol(YetkiAdi; YetkiliyiDahilEt): Boolean` · `YetkilimiFunc` — **yetki kontrolü**
- `ShellExec/2`, `ShellExecAndWait/2`, `FileCopy`, `CopyDirectory`, dizin fonksiyonları (`DataDizini`, `RaporDizini`…)
- Global durum: `GlobalStoreAdd/GetValue/GetObject/Exists/Delete/Clear` — script'ler arası paylaşılan değer
- Script'ler arası: `SendScriptMessage`, `GlobalExecEvent/1`, `GlobalScriptExecState/Free`

## Script'e kayıtlı sınıflar (RTTI ile property/metod erişimi)
`TApplication`, `TScreen`, `TComponent`, `TField`, `TFields`, `TColumn`, `TDBGridColumns`, `TMenuItem`,
`TList`, `TObject` + diyalog enum'ları (`TMsgDlgType/Buttons/Btn`, `TOpenOptions`, `TPrint*`, `TFontDialog*`,
`TColorDialog*`, `TPageType`, `TPrinterKind`) + `TTypeKind` + olay tipi `TGetCellParamsEvent`.
Erişim `This` (aktif form), `Application`, `Screen` hazır değişkenleriyle; property/metodlar `SetPropValue`/`GetPropValue`
ve doğrudan (TField.AsString, TColumn.Field/Width gibi) kullanılır.

## Pratik kalıp — "şu forma buton koy, SQL çalıştır"
```pascal
// Before/OnCreate kancasında (This = form):
var btn: TObject;
begin
  btn := ToolButtonAdd(This.FindComponent('ToolBar1'), 'btnRaporClick', 'Rapor');
  // ya da panele serbest buton + konum:
  // SetPropValue(btn,'Parent', This.FindComponent('pnlUst'));
  // SetPropValue(btn,'Left',200); SetPropValue(btn,'Top',8);
end;
procedure btnRaporClick(Sender: TObject);
begin
  if not YetkiKontrol('OZEL_RAPOR', True) then Exit;
  ShowMessage(VarToStr(SQLCalistir1(Connection,'SELECT COUNT(*) FROM FATURA', 0)));
end;
```

## Hâlâ eksik (sonraki adımlar — bkz. roadmap)
- **Sınıf başına tam property/metod listesi** (hangi TColumn property'si yazılabilir vb.) — kayıt rutini decompile ile netleşir; pratikte RTLI ile tüm published property erişilebilir.
- **Form kontrol ağaçları** (hangi formda hangi panel/toolbar adı var) — DFM'den çıkarılacak (#2).
- **Calc-kolon uçtan uca doğrulama** (#3) ve **çalışma-zamanı testi** (#6) — gerçek Wolvox gerektirir.
