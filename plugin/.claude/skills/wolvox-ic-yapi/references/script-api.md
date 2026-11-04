# Wolvox Pascal Script API — kayıtlı fonksiyonların TAM listesi (werp.exe'den)

werp.exe'nin script motoruna `RegisterMethod` ile kayıtlı **161 fonksiyon/procedure**. Kayıt bölgesi
(.text ~0x1303000–0x1311000) imza string'lerinden birebir çıkarıldı (2026-11-04). Bunlar servis/form
script paketlerinde (OnActivate after-script, GENELSCRIPT) **doğrudan çağrılabilir**. `Wolvox_DB`
(bağlantı) ve form olay imzaları da ayrıca mevcuttur.

## En işe yarayanlar (kategorili)
**Form / ekran / event:**
- `GetFindForm(aClassName: String; aFormDurumKodu: Integer): TForm` — bir arama/liste formunu sınıf adıyla aç/getir.
- `ExecNotifyEvent(AObject: TObject; AMethodName: string): Boolean` — nesnenin TNotifyEvent metodunu çağır (ör. native action `...Execute`).
- `ExecEvent(AObject; AMethodName; AParams: Array of Variant): Variant` / `ExecEvent1(...)` — parametreli/dönüşlü event çağır.
- `GetEvent(AObject; AMethodName): TObject`, `SetEventMethod(AObject; AEventName, AMethod)` — event bağla/al (grid OnDrawColumnCell vb.).
- `SendScriptMessage(AReceiverClassName; AMessage; AParam; AObject): Integer` — başka forma/sınıfa mesaj gönder.
- `PanelFormGoster(Panel; Title; OldWH, FormHeaderVisible): Integer` — formu bir panele GÖM (pencere açmaz).
- `GetParentForm(Control; TopForm): TCustomForm`, `SetFocus(Comp)`, `FFormFiltreBasla/Bitir`, `FFormTemizle`.
- `ToolButtonAdd(AToolBar; AOnClickMethodName; ACaption): TObject` — toolbar butonu.

**Property / bileşen:**
- `SetPropValue(Instance; PropName; Value)` / `GetPropValue(Instance; PropName; PreferStrings): Variant`.
- `FindClassToCompList(AComponent; AClassName): TList`, `ComponentToGlobalVariable(...)`, `CollItem(...)`.
- `GlobalStoreAdd/GetValue/GetObject/Exists/Delete/Clear` — global değişken deposu (script'ler arası state).

**Veri / SQL / grid:**
- `QueryCreate(Conn; Sql): TDataSet`, `ExecSQL(Conn; Sql)`, `ExecProc(Query)`, `SQLCalistir1(Conn; Sql; Default): Variant`, `SQLCalistirScr(...)`, `StringsVeriAktar(...)`.
- `NewKodu(Conn; GeneratorName; Step): LargeInt`, `NewKoduField(...)`, `GetServerDate(Conn): TDateTime`.
- `CreateField(Ds; Type; Name; Size; Calc): TField`, `DataSetAcInt(Ds; Params): Boolean`, `DataSetClone(...)`.
- `GridColumnAdd(Grid; Field; Caption; Width): TColumn`, `GridColumnsCreate(...)`, `GriddeAlanBulCol(Grid; Field): TColumn`, `FieldHassAyarla(...)`.
- `TrsCommitA/B/Scr`, `TrsRollbackA`.

**Mesaj / girdi:**
- `MesajBilgi(Mesaj; Control)`, `MesajBilgiExit(Sart; Mesaj; Control)`, `MesajYESNO(Mesaj; Pos; Icon): Integer`, `MessageBox(Text; Caption; Flags): Integer`.
- (InputBox ayrıca mevcut — popup girdi.)

**Yetki / sistem / dizin:**
- `YetkiKontrol(YetkiAdi; Dahil): Boolean`, `YetkilimiFunc: Boolean`.
- `ShellExec/ShellExec2/ShellExecAndWait(...)`, `MailTo(Adr)`, `WebTo(Adr)`, `OtomatikSMSGonder(...)`.
- `ProgramDizini/DataDizini/RaporDizini/GridDizini/TempDizini/...: String`, `GetMachine: String`.
- `AddLogScr(Type; Msg)`, `StringSaveToFile(UTF8)(Str; File)`, `FileCopy/CopyDirectory/MoveDirectory/DeleteDirectory`.

**Yardımcı:** `SayiYuvarla`, `SayiyiYaziyaCevir(Eng)`, `SureyiYaziyaCevir`, `NumaraUret`, `AdSoyadAyir`, `CheckTCNoA`,
`CepTelKontrol`, `Base64Encode/Decode`, `MadSifrele/Coz`, `IfThen(Str)`, `AsIn`, `Max/Min/Ceil/Floor/Power/Sqrt`,
`DayOf/MonthOf/YearOf/HourOf/...`, `GetTickCount`, `Clipboard`, `Point`, `PostMessage/SendMessage`.

## TAM liste (161)
```pascal
Function AdSoyadAyir(Str:String; DonusTipi:SmallInt):String;
Function AnalizGunBulDB(Value:String):String;
Function AsFrac(Value:Extended):Extended;
Function AsIfThenV(AValue:Boolean; Const ATrue,AFalse:Variant):Variant;
Function AsUpperCase(Value:String):String;
Function CepTelHarfDuzelt(AStr: String): String;
Function CepTelKontrol(CepTel: String): String;
Function CheckTCNoA(TCNo:String):Boolean;
Function DataDizini:String;
Function DefDizaynDizini:String;
Function FFormSQLKodAktar(Ds: TDataSet; Form: TForm;  FiltreGrubu: String): String;
Function FUPEng(AStr:String):String;
Function FormAyarDizini:String;
Function GetMachine:String;
Function GetServerDate(Connection:TObject):TDateTime;
Function GridDizini:String;
Function GriddeAlanBulCol(Grid: TDBGrid; FieldName: String): TColumn;
Function IniDizini:String;
Function IsNumeric(aValue:String):Boolean;
Function KesisenSureExt(Baslangic1, Bitis1, Baslangic2, Bitis2:Extended):Extended;
Function KesisenSureInt(Baslangic1, Bitis1, Baslangic2, Bitis2:TDateTime):Integer;
Function KisayolDizini:String;
Function MadSifreCoz(DataStr:AnsiString;PasswordStr:AnsiString):AnsiString;
Function MadSifrele(DataStr:AnsiString;PasswordStr:AnsiString):AnsiString;
Function MesajYESNO(Mesaj:String; Pos:Integer; Iconx:Integer): Integer;
Function MessageBox(const Text, Caption: String; Flags: Longint): Integer;
Function NumaraUret(Numara:Extended;BasSay:Integer):String;
Function OtomatikSMSGonder(SMSAppFolder, Alici, Mesaj : String) : String;
Function ProgramDizini:String;
Function RaporDizini:String;
Function RaporIniDizini:String;
Function SQLCalistir1(Connection:TObject; SQLStr:String; DefaultValue:Variant):Variant;
Function SQLSayiCevir(Value:Extended):String;
Function SayiyiYaziyaCevir(Sayi:Extended; ParaOran:Integer; ParaSimge, KurusSimge:String):String;
Function SayiyiYaziyaCevirEng(Sayi:Extended; ParaOran:Integer;ParaSimge,KurusSimge:String):String;
Function ShellExec(FileName,Params:String):Boolean;
Function ShellExecAndWait(FileName,Params:String):Boolean;
Function SureyiYaziyaCevir(aSaniye:Integer):String;
Function TempDizini:String;
Function TempFileDizini:String;
Function UtilsDizini:String;
Function WindowsTempDizini:String;
Function YetkilimiFunc:Boolean;
Function _(Value:String):String;
Procedure FFormFiltreBasla(Form: TForm; Mesaj: String);
Procedure FFormFiltreBitir(Form: TForm);
Procedure FFormTemizle(Form: TControl; FiltreGrubu: String);
Procedure MailTo(Adress:String);
Procedure MesajBilgi(Mesaj : String; Control: TControl);
Procedure MesajBilgiExit(Sart : Boolean; Mesaj : String; Control: TControl);
Procedure SetFocus(Comp:TControl);
Procedure StringSaveToFile(Str, FileName:String);
Procedure StringSaveToFileUTF8(Str, FileName:String);
Procedure TrsCommitB(Connection:TObject;  Query: Array Of TDataSet; SQLList: Array Of TStringList; MhConnection : TObject; MhList : TStringList);
Procedure TrsRollbackA(Query: Array Of TDataSet);
Procedure WebTo(Adress:String);
function AnalizGunBul(Analiz:Integer; Tarih, YilSira:TDateTime):String;
function AsIn(Value: String; InValue: Array Of String): Boolean;
function Base64Decode(const Input : AnsiString) : AnsiString;
function Base64Encode(const Input : AnsiString) : AnsiString;
function Ceil(const X:Extended):Integer;
function Clipboard: TClipboard;
function CollItem(ACollList: TObject; AIndex: Integer): TObject;
function ComponentToGlobalVariable(AComponent: TComponent; ACompName: String): TComponent;
function CopyDirectory(ExistingDirectoryName, NewDirectoryName: string): Boolean;
function CreateField(ADataSet: TDataSet; AFielTypeName, AFieldName: String; ASize: Integer; ACalcField: Boolean): TField;
function DataSetAcInt(Ds: TDataSet; ParamValue: Array Of Variant): Boolean;
function DataSetClone(ASourceDS, ATargetDS: TDataSet; AllRecord, AutoPost: Boolean; ANotFields: Array of String): TDataSet;
function DayOf(const AValue: TDateTime): Word;
function DeleteDirectory(const DirectoryName: string; MoveToRecycleBin: Boolean): Boolean;
function ExecEvent(AObject: TObject; AMethodName: string; AParams: Array of Variant): Variant;
function ExecEvent1(AObject: TObject; AMethodName: string;  AParams: array of Variant; AReturnTypeKind: TTypeKind): Variant;
function ExecNotifyEvent(AObject: TObject; AMethodName: string): Boolean;
function Exp(const X:Extended):Extended;
function FileCopy(const ExistingFileName, NewFileName: string; ReplaceExisting: Boolean): Boolean;
function FindClassToCompList(AComponent: TComponent; AClassName: String): TList;
function FindWindowMessage(AWindowTitle: String; AMsg: Cardinal): Boolean;
function Floor(const X:Extended):Integer;
function Frac(const X:Extended):Extended;
function GetActiveMonitorNumber:Integer;
function GetEvent(AObject: TObject; AMethodName: string): TObject;
function GetFindForm(aClassName: String; aFormDurumKodu: Integer): TForm;
function GetParentForm(Control: TControl; TopForm: Boolean): TCustomForm;
function GetPropValue(Instance:TObject; const PropName:string; PreferStrings:Boolean):Variant;
function GetTickCount: Cardinal;
function GetValueItems(AValue: String; ItemIndex: Integer; AAyrac: String): String;
function GlobalStoreAdd(AKey: Variant; AValue: Variant; AObject: TObject): Integer;
function GlobalStoreDelete(AKey: Variant): Boolean;
function GlobalStoreExists(AKey: Variant): Boolean;
function GlobalStoreGetObject(AKey: Variant): TObject;
function GlobalStoreGetValue(AKey: Variant): Variant;
function GridColumnAdd(AGrid: TObject; AFieldName: String;  ACaption: String; AWidth: Integer): TColumn;
function Handle: Integer;
function Helper(AObject: TObject): THelper;
function HourOf(const AValue: TDateTime): Word;
function IfThen(AValue:Boolean; const ATrue:Integer; const AFalse:Integer):Integer;
function IfThenStr(AValue: Boolean; const ATrue: string;  AFalse: string): string;
function Int(const X:Extended):Extended;
function Max(const A, B:Extended):Extended;
function MilliSecondOf(const AValue: TDateTime): Word;
function Min(const A, B:Extended):Extended;
function MinuteOf(const AValue: TDateTime): Word;
function MonthOf(const AValue: TDateTime): Word;
function MoveDirectory(ExistingDirectoryName, NewDirectoryName: string): Boolean;
function NewKodu(Connection: TObject;  GeneratorName: String; Step: Integer): LargeInt;
function OrdToChar(AKeyVal: Integer): Char;
function PCharToStr(AValue: Integer): String;
function PStringToStr(AValue: Integer): String;
function PStringToStrAndDispose(AValue: Integer): String;
function PanelFormGoster(Panel:TObject; Title:String; OldWH,FormHeaderVisible:Boolean):Integer;
function PathExtractPathDepth(const Path: string; Depth: Integer): string;
function PathGetDepth(const Path: string): Integer;
function Point(AX, AY: Integer): TPoint;
function PostMessage(hWnd: HWND; Msg: Cardinal;  wParam, lParam: Integer): Integer;
function Power(const Base, Exponent:Extended):Extended; overload;
function QueryCreate(Connection:TObject; Sql:String):TDataSet;
function Random(const ARange:Integer):Integer;
function RandomRange(const AFrom,ATo:Integer):Integer;
function SQLCalistirScr(Connection:TObject; List:TStringList; Commit:Boolean; CommandEndChar:String; CursorChange:Boolean):Boolean;
function SayiYuvarla(GelSayi, Hassasiyet:Extended; YuvarlamaTuru:Integer):Extended;
function SecondOf(const AValue: TDateTime): Word;
function SendMessage(hWnd: HWND; Msg: Cardinal;  wParam, lParam: Integer): Integer;
function SendScriptMessage(AReceiverClassName: String; AMessage: String; AParam:Integer; AObject: TObject): Integer;
function ShellExec2(filename, params: string;ShowCommand: Integer): boolean;
function ShellExecAndWait2(filename, params: string;ShowCommand: Integer): boolean;
function Sqrt(const X:Extended):Extended;
function StrToPString(AMemAdress: Integer; AValue: String): Integer;
function StringToLineText(AValue: Array of String): String;
function TextToShortCut(Text: string): Integer;
function ToolButtonAdd(AToolBar: TObject; AOnClickMethodName: string; ACaption: String): TObject;
function VarArrayOf(const Values: array of Variant): Variant;
function WeekOf(const AValue: TDateTime): Word;
function YearOf(const AValue: TDateTime): Word;
function YetkiKontrol(YetkiAdi: String; YetkiliyiDahilEt : Boolean): Boolean;
function _Integer(AObject: TObject): Integer;
function _IntegerToObject(AValue: Integer): TObject;
function _Pobject(AObject: TObject): Integer;
function _PobjectToObj(AValue: Integer): TObject;
procedure Abort;
procedure AddLogScr(Const ALogType, ALogMsg: String);
procedure BarcodePaintQrImage(ABarcodeObj:TControl;AQrImageObj:TWinControl);
procedure ExecProc(Query:TDataSet);
procedure ExecSQL(Connection:TObject; ASqlStr:String);
procedure ExecTimerEvent(AInterval: Integer; AEventName: String);
procedure FieldHassAyarla(Field: array of TField;DisplayFormat, EditFormat: String);
procedure FieldHassAyarla1(ADataSet: TDataSet; AFields: array of String; DisplayFormat, EditFormat: String);
procedure FreeAndNil(Obj: TObject);
procedure FreeMessageBaseComponent;
procedure GlobalStoreClear;
procedure GridColumnsCreate(AGrid: TObject; AFieldName: Array of String; ACaption: Array of String; AWidth: Array of Integer);
procedure NewKoduField(Connection: TAdCustomConnection; Field: TField; GeneratorName: String);
procedure PDispose(AValue: Integer);
procedure PostMessageCalcEvent(AEventName: String; ASender: TObject);
procedure Randomize;
procedure RestoreEvent(AAsCalcHelperEvent: TObject);
procedure SetEventMethod(AObject:TObject; AEventName, AMethod:String);
procedure SetPropValue(Instance:TObject; const PropName:string; const Value:Variant);
procedure StringsVeriAktar(Connection:TObject; SqlStr:String; Strings:TStrings; BosSatir:Boolean);
procedure TrsCommitA(Connection:TObject; Query:TDataSet; SQLList:TStringList; CursorChange, Commit:Boolean);
procedure TrsCommitScr(Query: array of TDataSet);
procedure _PobjectFree(AValue: Integer);
```
