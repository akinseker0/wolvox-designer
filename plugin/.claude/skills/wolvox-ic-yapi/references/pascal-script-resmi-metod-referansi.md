# Pascal Script — resmî metod/API imza referansı (AKINSOFT V15.01)

Kaynak: AKINSOFT resmî **"SCRİPT KULLANIM DOKUMANI V15.01"** (17.09.2024), s.44-131.
Bu belge, Pascal Script yazarken çağıracağın **AsGenel (`TAsGenelCmp`) metodlarının ve değişkenlerinin
imza-kesin kataloğudur** — dokümanda geçen TAM imza + 1 satır işlev + (varsa) dokümandaki örnek.
Grep'lenebilir olması için her metod adı aynen yazılı.

**NE DEĞİLDİR / kapsam dışı:**
- **SQL Özel Rapor / PSSCRIPT `Add_*` builder'ı bu dokümanda YOK** — o decompile'dan çıkarıldı
  (bkz `references/ozel-rapor-psscript.md`, `references/ozel-rapor-grid-yollari.md`).
- Genel Object Pascal dil anlatımı (türler, döngü, if/case) burada özetlenmedi (s.6-43, standart Pascal).
- werp.exe'ye `RegisterMethod` ile kayıtlı fonksiyonların ayrı/daha geniş listesi için
  `references/script-api.md` (161 fonksiyon) + `data/werp-index/`. **Bazı sık kullanılan UI metodları
  (`ToolButtonAdd`, `GridColumnAdd`, bare `ExecSQL`) bu resmî dokümanın AsGenel bölümünde GEÇMEZ**;
  onlar werp-index/script-api.md'den gelir (aşağıda §ÇELİŞKİ/NOT'ta işaretli).
- Paket ayarları, Tasarım ekranı akışı, `GetParamsValue`, `{$CompFinder}`, SDK genel akışı için
  kardeş belge `references/pascal-script-resmi-dokuman.md` (aynı PDF'in anlatı özeti).

Tip kısaltmaları: `Conn = TAdCustomConnection`/`TAsAdConnection`, `Ds = TDataSet`/`TAsAdQuery`,
`Grid = TAsRxDbGrid`. IB* varyantları = IBX (yalnız Firebird) nesneleri; AnyDac varyantı FB+MSSQL.

---

## 1) Bağlantı / DB (Connection, veritabanı yönetimi)

- `procedure ConnectDatabase(SourceDB, DestDB: TAdCustomConnection; DatabaseName: String; Connected: Boolean);`
  — Var olan bir Connection'dan yeni bağlantı kopyalar (parametreleri aktarır).
  `ConnectDatabase(Sirket_DB, Yil_DB, 'c:\test.FDB', True)` (FB) / `ConnectDatabase(Sirket_DB, Yil_DB, 'TEST_DB', True)` (MSSQL)
- `procedure ConnectDatabaseT(SourceDBParams, StrParams: TThreadStringList; DestDB: TAdCustomConnection; DatabaseName: String; Connected: Boolean);` — thread-string-list parametreli varyant.
- `function GetDBEngineVersion(Connection: TComponent): String;` — bağlı veritabanı (server) sürümünü döner. `GetDBEngineVersion(MasConn)`
- `function GetFirebirdPath(FBPassword: String): String;` — Firebird kurulum dizinini döner. `GetFirebirdPath('masterkey')`
- `function FirebirdSurumKontrol: Boolean;` — gerekli FB sürümü var mı (True/False).
- `function WaitForFirebird(FBPassword: String; MaxTryNumber: Integer = 10; TryDelayMSec: Integer = 2000; ShowError: Boolean = True): Boolean;` — FB Server devreye girene kadar bekler. `WaitForFirebird('masterkey')`
- `function ReBuildIndexInFB(Connection: TAdConnection): Boolean;` — FDB'deki tüm index'leri yeniden yapılandırır. `ReBuildIndexInFB(MasConn)`
- `procedure DBIndexSetEnabled(ConnectionOrIBSQL: TObject; IndexEnabled: Boolean);` — DB'deki tüm index'leri aktif/pasif yapar (FB+MSSQL, AnyDac+IBX). `DBIndexSetEnabled(MasCon, True)`
- `procedure FirebirdUDFKopyala(SourceFile: Array Of String; FBPassword: String);` — DLL'i FB UDF dizinine kopyalar (servisi durdurup başlatır). `FirebirdUDFKopyala(['c:\akinsoft\geneludf.dll'], 'masterkey')`
- `function ConnectionLost(Connection: TAdConnection; ErrorMsg: String): Boolean;` — AdConnection `OnError`'dan çağrılır; bağlantı koptuysa uygulamayı sonlandırır. `ConnectionLost(MasConn, ErrorMsg)`
- `procedure CreateAuditConstsOnDB(aConnection: TAsAdConnection);` — DB değişiklik-izleme trigger'ları için değişken tanımlar.
- `function GetTableSuffix(UserId: Int64): String;` — Global Temp Table (GTT) tam adı için son ek döner (FB'de boş, MSSQL'de `_USERID`). `GetTableSuffix(UserID)`
- `procedure EmptyTempTable(Connection: TAdConnection; TableName: String; UserId: Int64);` — GTT'yi sıfırlar (FB=DELETE userid'e göre, MSSQL=drop). `EmptyTempTable(MasConn, 'PTMP_CARIBAKIYELER'+GetTableSuffix(1), UserId)`

---

## 2) Sorgu oluşturma / okuma

- `function QueryCreate(Connection: TAdCustomConnection; Sql: String; UniDirectional: Boolean = False; AOwner: TComponent = nil): TAsAdQuery;`
  `function QueryCreateT(Connection: TAdCustomConnection; Sql: String; UniDirectional: Boolean = False): TAsAdQuery;`
  — Yeni Query oluşturur (SQL boşsa sadece create, doluysa create+çalıştır). **Dönüş pointer; manuel Free gerekir.** `QueryCreate(MasConn, 'SELECT * FROM CARI')`
- `function QueryCreateIB(Connection: TIBDatabase; Sql: String; UniDirectional: Boolean = False): TAsIBQuery;` — IBX varyantı.
- `function DataSetAcInt(Ds: TAsAdQuery; ParamValue: Array Of Variant): Boolean;` — parametreli DataSet'i açar (metadata'yı ilk açılışta alır → hızlı). `DataSetAcInt(Ds, ['Ahmet', 125])`
- `function DataSetAcIntA(Ds: TAsAdQuery; ParamValue: Array Of Variant; ForceOpen: Boolean = False): Boolean;` — PK değiştiyse yeniden açar; ilk param PK kabul edilir. `DataSetAcIntA(Ds, [125])`
- `function DataSetAcIntIB(Ds: TDataSet; ParamValue: Array Of Variant): Boolean;` — IBX varyantı.
- `procedure DataSetYenile(UniDataSet: TDataSet);` — DataSet'i kapatıp yeniden açar (refresh) ve ilk Field'a göre eski kayda konumlanır. `DataSetYenile(DataSet1)`
- `function DsLocate(Ds: TDataSet; FieldName: String; Value: Array Of Variant; DataSetYenile: Boolean = False): Boolean;` — kayda konumlanır (AfterScroll'u geçici kapatır). `DsLocate(DataSet1, 'ADI;SOYADI', ['Ahmet', 'Ak'])`
- `function DsKontrol(DataSet: TDataSet; KontrolDrm: TDsKontrolStateA = dksEditInsert): Boolean;` — DataSet Insert/Edit modda mı. `DsKontrol(DataSet, dksEdit)` / `dksInsert` / `dksEditInsert`
- `procedure DataSetFirstBasla(Ds: TDataSet; IsNilAfterScroll: Boolean = True);` — döngü öncesi First+DisableControls (+AfterScroll kapatma).
- `procedure DataSetFirstBitir(Ds: TDataSet; OnAfterScroll: TDataSetNotifyEvent = Nil; CallAfterScroll: Boolean = True);` — döngü sonrası First+EnableControls (+AfterScroll geri yükle).
- **Kayıt sayısı:**
  - `function KayitSayisiAlBase(SQLText, BlKoduField: String): String;` — herhangi SQL'i kayıt-sayısı alınabilir hale optimize eder. `KayitSayisiAlBase('SELECT * FROM CARI', 'BLKODU')`
  - `function KayitSayisiAl1(Ds: TAsAdQuery; TableName: String; Kod: String): Integer;` — çalıştırılmış Query'nin SQL'ine göre sayı (AnyDac). `KayitSayisiAl1(FilterQuery, 'KASA', 'BLKODU')`
  - `function KayitSayisiAl2(Connection: TAdCustomConnection; TableName, BlKoduName: String; Sart: String = ''; ResultDefault: Integer = 0): Integer;` — tablodan şarta bağlı sayı. `KayitSayisiAl2(MasConn, 'STOK', 'BLKODU', 'WHERE MARKASI=''YAZILIM''')`
  - IBX: `KayitSayisiAlIB1(Ds: TDataSet; TableName, Kod: String): Integer;` / `KayitSayisiAlIB2(IBSQL: TIBSQL; TableName, BlKoduName: String; Sart: String=''; ResultDefault: Integer=0): Integer;` / `KayitSayisiAlIB3(Ds: TDataSet; BlKodu: String): Int64;`
- **Toplam/matematik:**
  - `procedure SQLSUM(SumQ, FilterQ: TAsAdQuery; SelectSQL: String; EkSQL: String = '');` — çalıştırılmış Query'yi baz alıp SUM/COUNT için optimize edip çalıştırır. `SQLSUM(AlToplamQ, FilterQ, 'SELECT TARIHI, SUM(FIELD1), COUNT(*) FROM STOK', 'GROUP BY FIELD1')`
  - `function QueryMathAyarlaBase(SQLList: TStrings): String;` / `procedure QueryMathAyarla(Query: TAsAdQuery);` / `procedure QueryMathAyarlaIB(Query: TAsIBQuery);` — FIRST/TOP/ROWS varsa SQL'i SubQuery'e çevirir.
  - `function IsSQLFirst(SQLStr: String): Boolean;` — SQL'de FIRST/TOP/ROWS var mı.
- **Kayıt kopyalama:**
  - `procedure AssignDsRecord(SourceDs, DestDs: TDataSet; NotFieldName: array of String);` — kaynak aktif kaydı hedefe kopyalar (NotFieldName hariç). `AssignDsRecord(DataSet1, DataSet2, ['BLKODU'])`
  - `procedure DuplicateDsRecord(Ds: TDataSet; NotFieldName: array of String);` — aynı DataSet'te kaydı yeni kayıt olarak çoğaltır.
  - `procedure ActiveAssignDsRecord(Connection: TObject; SourceDs: TAsAdQuery; DestSql: String; NotFieldName: Array Of String);` — SourceDs aktif kaydını, DestSql ile aynı DataSet'e kopyalar. `ActiveAssignDsRecord(Plan_Ds.Connection, Plan_Ds, 'SELECT * FROM HESAP_PLANI WHERE BLKODU='+IntToStr(Plan_DsBLKODU.AsLargeInt), ['BLKODU'])`
  - `function DataSetClone(ASourceDS, ATargetDS: TDataSet; AllRecord, AutoPost: Boolean; ANotFields: Array of String; ABeforePostEvnt: TDataSetNotifyEventRef = nil; AAcceptInsertEvnt: TDataSetAcceptNotifyEventRef = nil): TDataSet;` — DataSet klonlar.
- `function AsSQLListFunc(Ds: TDataSet; FieldName: String; AddQuoted: Boolean): String;` — bir alanın tüm değerlerini `IN` için virgüllü liste döner. `AsSQLListFunc(Query1, 'BLKODU', False)` → `1,2,3`

---

## 3) Yazma / SQL çalıştırma (FB vs MSSQL farkı)

- `function SQLCalistir1(Connection: TAdCustomConnection; SQLStr: String; DefaultValue: Variant; ShowException: Boolean = False; AExecSQL: Boolean = False): Variant;`
  — SELECT/INSERT/UPDATE/DELETE çalıştırır. **INSERT/UPDATE/DELETE sonrası otomatik commit;** SELECT'te ilk alanı döner. `SQLCalistir1(MasConn, 'SELECT COUNT(*) FROM STOK')` / `SQLCalistir1(MasConn, 'DELETE FROM STOK WHERE BLKODU=1')`
- `function SQLCalistir2(Query: TAsAdQuery; SQLStr: String): Boolean;` — önceden create edilmiş Query üzerinde SQL çalıştırır; kayıt varsa True. `SQLCalistir2(Query1, 'SELECT COUNT(*) FROM STOK')`
- `function SQLCalistirScr(Connection: TAdCustomConnection; List: Array Of TStringList; Commit: Boolean = False; CommandEndChar: String = ';'; CursorChange: Boolean = True): Boolean;` — StringList'lerdeki toplu SQL'i çalıştırır (AnyDac). `SQLCalistirScr(MasConn, [SQLList1, SQLList2])`
- `procedure ExecProc(Query: TAsAdQuery);` — Stored Procedure çalıştırır. **FB: sadece ExecSQL; MSSQL: ExecSQL + Commit.** `ExecProc(Query1)`
- `procedure SQLInsertEkle(SList: TStringList; Table: String; Field: Array Of String; Value: Array Of String);` — klasik INSERT INTO metni üretip listeye ekler.
- `procedure SqlSartEkle(ASList: TStrings; ASart: String);` — SQL listesine şart ekler.
- `procedure AliasReplace(Ds: TDataSet; TableName, AliasName: Array Of String);` / `function AliasReplaceStr(SQLStr: String; TableName, AliasName: Array Of String): String;` — SQL'de tablo→alias değiştirir. `AliasReplace(MyDataSet, ['CARI','STOK'], ['C','S'])`
- `function SQLFiltreKodOlustur(Value: String; SQLT: TSQLFilterTypeA = sftEsitA): String;` — SQL şart ifadesi üretir. `SQLFiltreKodOlustur('AK TİCARET', sftLikeA)`
- `function SQLInOlustur(const AValue: String; ASeperator: Char = ','): String;` — `IN` kodu üretir. `SQLInOlustur('ali,veli', ',')` → `'ali','veli'`
- `function SQLSubStr(SQLCode: String; Start, Count: Integer; AddQuoted: Boolean = True): String;` — FB/MSSQL uyumlu SubString(Copy). `SQLSubStr('ACIKLAMA', 1, 10)`
- `procedure DsKayitSil(Ds: TAsAdQuery; ConDB1, ConDB2: TAdCustomConnection; SQLListDB1, SQLListDB2: TStringList);` — "silinme log" sisteminde kaydı silmeden silindi konumuna alır.
- `procedure DetayDsTemizle(Ds: TDataSet; SoruSorChange: Boolean = True);` — master silinirken detay DataSet kayıtlarını siler.
- **IBX yazma varyantları (yalnız FB):** `SQLCalistirIB1(IBSQL: TIBSQL; SQLStr: String; DefaultValue: Variant; SonucuKapat: Boolean=True; Commit: Boolean=False): Variant;` / `SQLCalistirIB2(Query: TAsIBQuery; SQLStr): Boolean;` / `SQLCalistirIB3(Trs: TIBTransaction; SQLStr; DefaultValue; Commit: Boolean=False): Variant;` / `SQLCalistirIB4(DataSet: TIBDataSet; SQLStr): Boolean;` / `SQLCalistirScrIB(Trs: TIBTransaction; List: Array Of TStringList; Commit=False; CommandEndChar=';'; CursorChange=True): Boolean;`

---

## 4) Transaction

- `procedure TrsCommit(Connection: TAdCustomConnection);` — master Transaction commit (**FB: CommitRetaining, MSSQL: Commit** → MSSQL'de commit sonrası transaction kapanır). `TrsCommit(D_Genel.MasConnt)`
- `procedure TrsRollBack(Connection: TAdCustomConnection);` — master Transaction rollback. `TrsRollback(D_Genel.MasConnt)`
- `procedure TrsCommitA(Connection: TAdCustomConnection; Query: Array Of TAsAdQuery; SQLList: Array Of TStringList; CursorChange: Boolean = True; Commit: Boolean = True);`
  — AsAdQuery dizisini Post eder + SQLList'leri çalıştırır (önce master DataSet post, hata olursa rollback). `TrsCommitA([Cari_Ds, CariNot_Ds], [SQLList1], True, True)`
  (Not: imzada `Connection` ilk parametre; dokümandaki örnek Connection'ı atlamış görünüyor.)
- `procedure TrsCommitA1(...)` — TrsCommitA ile aynı imza (varyant).
- `procedure TrsCommitB(Connection: TAdCustomConnection; Query: Array Of TAsAdQuery; SQLList: Array Of TStringList; MhConnection: TAdCustomConnection; MhList: TStringList);` — Genel Muhasebe entegrasyonlu işlemler için; TrsCommitA'dan farkı gönderilen StringList'i free eder. `TrsCommitB([Cari_Ds, CariNot_Ds], [SQLList1], GMuhasebe_DB, MuhasebeList)`
- `procedure TrsRollbackA(Query: Array Of TAsAdQuery);` — dizideki DataSet'leri CancelUpdate ile geri çeker. `TrsRollbackA([Cari_Ds, CariNot_Ds])`
- `function CreateTransactionIB(aConnection: TIBDatabase): TIBTransaction;` — IBX transaction create. `CreateTransactionIB(IBDatabase1)`
- `procedure TrsCommitIB(Trs: TIBTransaction);` / `procedure TrsRollbackIB(Trs: TIBTransaction);` — IBX commit/rollback.

> **AnyDac/CacheUpdate not:** TrsCommitA/B/RollbackA yalnız AnyDac + CacheUpdate kullanan DataSet'lerde.

---

## 5) Generator / ID / server tarihi

- `function NewKodu(Connection: TAdCustomConnection; GeneratorName: String; Step: Integer = 1): LargeInt;` — PK için yeni ID (**DatabaseType FB ise NewKoduFB, MSSQL ise NewKoduMSSQL çağrılır**). `NewKodu(MasConn, 'STOK_GEN')`
- `function NewKoduFB(Connection: TAdCustomConnection; Step: Integer; GenName: String): Integer;` — FB GEN_ID. `NewKoduFB(MassCon, 1, 'STOK_GEN')`
- `function NewKoduMSSQL(Connection: TAdCustomConnection; Step: Integer; GenName: String): Integer;` — MSSQL (SP_GEN_ID gerekir; FB+MSSQL birlikte çalışıyorsa iki DB'ye de tanımlanmalı). `NewKoduMSSQL(MassCon, 1, 'STOK_GEN')`
- `procedure NewKoduField(Connection: TAdCustomConnection; Field: TField; GeneratorName: String);` — referans Field null ise NewKodu ile ID üretir. `NewKoduField(MasConn, Stok_DsBLKODU, 'STOK_GEN')`
- IBX: `function NewKoduFBIB(DataBase: TIBDatabase; Transaction: TIBTransaction; Step: Integer; GenName: String): Integer;` / `procedure NewKoduFieldIB(Transaction: TIBTransaction; Field: TField; GeneratorName: String);`
- `function GeneratorGetValue(aConnection: TAdCustomConnection; aGenName: String): Integer;` — generator değerini okur.
- `procedure GeneratorSetValue(aConnection: TAdCustomConnection; aGenName: String; aNewValue: String);` — generator değerini değiştirir.
- `function GeneratorSetValueStr(aConnection: TAsAdConnection; aTable, aBlKodu, aGenName: String): String;` — (string varyant; imza dokümanda böyle).
- `function GetServerDate(Connection: TObject): TDateTime;` — server sistem tarih/saati (client saatine güvenme); `ServerDate` değişkenini ve `ServerTimer`'ı kurar. `GetServerDate(MasConn)`
- `procedure ServerTarihCreate;` — client için yeni tarih sistemi oluşturur (bkz GetServerDate).

---

## 6) Form & Tasarım & Event (olay bağlama kuralı)

- `AsFormCreate(AFormName: string)` — Tasarım'da yapılan formu oluşturur. `AsFormCreate('TEST')`
  (İmza doküman anlatı bölümünden; parametre tipi string.)
- `SetEventMethod(Nesne, 'OnClick', 'MethodAdi')` — **event yönlendirmenin TEK yolu:** scriptte bir nesnenin olayını doğrudan atayamazsın; hedef method **Genel Script'te** tanımlı olmalı. `SetEventMethod(Button1, 'OnClick', 'Hesapla')`
- `ExecEvent(Nesne, 'OnClick', [_Pobject(self)])` — register olmayan event/method'u çalıştırır; obje parametreleri `_Pobject()` ile (variant). `ExecEvent(Button1, 'OnClick', [_Pobject(self)])`
- `ExecEvent1(Nesne, 'Func', [15.5, 20.2], tkFloat)` — dönüş değerli varyant; son param dönüş türü (`TTypeKind`). `ExecEvent1(Hesaplama, 'Carpma', [15.5, 20.2], tkFloat)`
  - `TTypeKind = (tkUnknown, tkInteger, tkChar, tkEnumeration, tkFloat, tkString, tkSet, tkClass, tkMethod, tkWChar, tkLString, tkWString, tkVariant, tkArray, tkRecord, tkInterface, tkInt64, tkDynArray, tkUString, tkClassRef, tkPointer, tkProcedure)`
- `SendScriptMessage('TK_CariF', 'TEST', 0, nil)` — scriptler arası mesaj (form/class adı, metin, sayı, obje/nil). Okuma: Tasarım → bileşenler → Script eventları → **OnMessage**.
- `GlobalStoreExists / GlobalStoreGetValue / GlobalStoreGetObject / GlobalStoreDelete / GlobalStoreAdd / GlobalStoreClear` — program kapanana kadar global veri deposu.
- `function FindComponent(Control: TComponent; ComponentName: String): TComponent;` — recursive FindComponent (TFrame/TAsOzelAlan içinde de arar; yoksa nil). `FindComponent(Form1, 'Edit1')`
- `function FindFormClass(FClass: TFormClass; FormDurumKodu: Integer = -1): TForm;` — aynı class+durum kodlu açık form varsa pointer, yoksa nil. `FindFormClass(TK_CariF, 1)`
- `procedure FormGoster(FClass: TFormClass; Var Form; Showing, MultiCreate: Boolean; FormYetkiKontrol: TWolvoxFormYetkiKontrol; AssignFormHeader: TNotifyEvent; AsTabMenu: TObject; Performans_KSY, Performans_VKEND: Boolean; AsExtPopup: TComponent; MultiCreateDurumKodu: SmallInt; SinirsizMultiForm: Boolean; FormOwner: TComponent; AStepState: TStepStateEvent);` — MDI form create + standart işlemler.
- `function PanelFormGoster(Panel: TPanel; Title: String; OldWH: Boolean = True; FormHeaderVisible: Boolean = True; AInvaliDate: Boolean = True): Integer;` — bir Panel'i yeni form olarak gösterir (dönüş=ModalResult). `PanelFormGoster(Panel1, 'Yeni Form')`
- `procedure PanelPopupGoster(Panel: TsPanel; PositionComp: TControl; Title: String; ShowTitle: Boolean = True; ActivateForm: Boolean = True);` — Panel'i popup olarak gösterir.
- `function ChildFormClose(AForm: TForm): Boolean;` / `procedure ChildFormCloseB(AForm: TForm; aExcludeClass: Array Of String);` — tüm MDIChild formları kapatır (dönüş: kapatılamayan sayısı).
- `function FormClose_DsKontrol(Ds: TDataSet): Boolean;` / `function FormClose_DsKontrolArray(Ds: Array of TDataSet): Boolean;` — form kapanırken edit/insert DataSet için kullanıcıdan onay alır. `if not FormClose_DsKontrol(DataSet1) Then Abort`
- `procedure FormBoyutlandir(Form: TForm; FormDurum: TAsFormGosterimTipi = afgtSigdir; Maximized: Boolean = True);` / `procedure FormBoyutlandirA(Form: TForm);` — MDI form boyutlandırma (`afgtSigdir`, `afgtSigdirBaslikGizle`, `afgtOrjBoyut`).

---

## 7) Grid / kolon / Özel Alan

- `function GriddeAlanBulIndex(Grid: TAsRxDbGrid; FieldName: String; VisibleControl: Boolean = False): Integer;` — alan adına göre column index (yoksa -1). `GriddeAlanBulIndex(Grid1, 'KAYIT_TARIHI')`
- `function GriddeAlanBulCol(Grid: TAsRxDbGrid; FieldName: String): TColumn;` — column pointer'ı (yoksa nil). `GriddeAlanBulCol(Grid1, 'KAYIT_TARIHI')`
- `procedure GriddeAlanSakla(Grid: TAsRxDbGrid; Alan: String; Vsb: Boolean);` — tek alanı gizle/göster. `GriddeAlanSakla(Grid1, 'ADI', False)`
- `procedure GriddeAlanSaklaA(Grid: TAsRxDbGrid; Alan: Array Of String; Vsb: Boolean);` — toplu gizle/göster. `GriddeAlanSaklaA(Grid1, ['ADI','SOYADI'], True)`
- `procedure GriddeAlanSil(Grid: TAsRxDbGrid; Alan: Array Of String);` — column siler (gizlemekten daha sağlam; yetkisiz için KAYDEDEN/DEGISTIREN). `GriddeAlanSil(Grid1, ['ADI','SOYADI'])`
- `function GridCollNameBul(ACollIndex: Integer): String;` — 1-26 arası değeri Excel sütununa çevirir (1=A, 26=Z, 1024=AMJ).
- `procedure GridTamEkran(Grid: TAsRxDbGrid);` — grid'i klonlayıp yeni formda tam ekran gösterir. `GridTamEkran(Grid1)`
- `procedure GridParentYukseklikAyarla(Grid: TAsRxDbGrid; ParentVar: Boolean = True; EkDeger: Integer = 0; MaxHeight: Integer = 0);` — kayıt sayısına göre grid/parent yüksekliği. `GridParentYukseklikAyarla(AsRXDBGrid)`
- `procedure GridTitleClick(DataSet: TDataSet; Combo: TAsLangComboBox; Field: TField; Filtrele: TAction);` — grid başlığı tıklanınca sıralama combosunu ayarlar (`OnTitleBtnClick`).
- `function GridXY(Grid: TDBGrid; ScreenPosition: Boolean = False): TPoint;` — seçili column'un koordinatı. `GridXY(Grid1)`
- `procedure GridPickListAutoPopup(Form: TForm);` — column'un PickList combosunu otomatik açar. `GridPickListAutoPopup(Self)`
- `procedure OzelAlanTanimCreate(Connection: TAsAdConnection; FDataset: TDataSet; Modul: String; Grid: TAsRxDbGrid);` — **Özel Alan sisteminde tanımlı alanları oluşturur** (TAsOzelAlan kullanılmıyorsa). DB-değişmez özelleştirmenin temeli. `OzelAlanTanimCreate(MasCon, DataSet1, 'FATURAHR', DBGrid1)`
- `procedure PickListVeriAktar(Connection: TAdCustomConnection; SQLStr: String; Column: TColumn);` — grid column'una DB'den PickList değerleri yükler. `PickListVeriAktar(MasConn, 'SELECT SIMGE FROM DOVIZ', AColumn)`
- `procedure PickListVeriAktarIB(Connection: TIBDatabase; SQLStr: String; Column: TColumn);` — IBX varyantı.
- `procedure FieldHassAyarla(Field: Array Of TField; DisplayFormat, EditFormat: String);` — field dizisine görünüm/ondalık formatı. `FieldHassAyarla([Cari_DsTOPLAM_BORC], KPBHasDs, KPBOndalik)`
- `procedure JvCalcHassAyarla(JvCalc: Array Of TJvCustomCalcEdit; DisplayFormat: String; DecimalPlaces: Integer);` — JEDI Calc/DBCalc hassasiyet.
- `procedure HassasiyetKopyala(SourceDs, DestDs: TDataSet);` — TFloatField hassasiyetlerini FieldName ile eşleştirip kopyalar.

> **ÇELİŞKİ/NOT:** Resmî dokümanın AsGenel bölümünde grid'e **kolon EKLEME** metodu (`GridColumnAdd`,
> `GridColumnsCreate`) GEÇMEZ; bu işler werp-index/`script-api.md`'deki RegisterMethod'lardan gelir.
> Gerçek hesaplanmış kolon desenimiz `OnDrawColumnCell` ile (bkz MEMORY [[wolvox-designer-automation]],
> [[wolvox-script-engine-gotchas]]). Bu dokümandaki metodlar mevcut kolonu bul/gizle/sil/doldurur.

---

## 8) Combo / Strings / PickList doldurma

- `procedure ComboVeriAktar(Connection: TAdCustomConnection; SQLStr: String; Combo: Array of TCustomComboBox; BosSatir: Boolean = True; ValuesProp: TStrings = Nil);` — Query'deki 1. alanı Items'e; Lookup için `ValuesProp` (2. alan Values). `ComboVeriAktar(MasCon, 'SELECT GRUBU FROM CARI GROUP BY GRUBU ORDER BY GRUBU', [Combo1], True, Combo1.Values)`
- `procedure ComboVeriAktarBase(Ds: TDataSet; Combo: Array of TCustomComboBox; BosSatir: Boolean = True; ValuesProp: TStrings = Nil);` — Query (DataSet) varyantı. `ComboVeriAktarBase(Query1, [Combo1], True, Combo1.Values)`
- `procedure ComboVeriAktarB(Connection: TAdCustomConnection; SQLStr: String; Combo: Array of TAsLangEditBase);` — TAsFiltreLangEdit nesnelerine (SQL'de 2 alan: gösterim, value). `ComboVeriAktarB(MasCon, 'SELECT TANIMI,BLKODU FROM SIPARIS_DURUMLARI', [Combo1])`
- `procedure ComboVeriAktarC(Connection: TComponent; SQLStr: String; Combo: Array of TAsComboEditBase; BosSatirEkle: Boolean);` — TAsDBComboEdit nesnelerine.
- `procedure ComboVeriAktarIB(Connection: TIBDatabase; SQLStr: String; Combo: Array of TCustomComboBox; BosSatir: Boolean = True; ValuesProp: TStrings = Nil);` — IBX varyantı.
- `procedure StringsVeriAktar(Connection: TObject; SQLStr: String; Strings: Array Of TStrings; BosSatir: Boolean = True);` — Query verisini TStrings'lere. `StringsVeriAktar(MasCon, 'SELECT TANIMI,BLKODU FROM SIPARIS_DURUMLARI', [Combo1.Items, Combo1.Values])`
- `procedure PersonelComboYukle(Combo: Array of TCustomComboBox);` — `Server_UserList`'teki personelleri + `DBUserName`'i combo'ya. `PersonelComboYukle([Combo1])`
- `procedure AssignObject(SourceObject: TObject; DestObject: Array Of TObject; PropertyName: Array of String; ThrowException: Boolean = True);` — bir objedeki property'leri başka objelere taşır. `AssignObject(ComboBox1, [ComboBox2], ['Top','Items','ItemIndex'])`
- `procedure ComboDropDown(Sender: TObject);` / `procedure ComboBoxAutoDropDownWidht(Sender: TObject);` — combo açılır pencere genişliğini en uzun item'e göre ayarlar (`OnDropDown`'a ata). `ComboBox1.OnDropDown := ComboDropDown`

---

## 9) Dialog / mesaj

- `function MesajYESNO(Mesaj: String; Pos: Integer = 256; Iconx: Integer = MB_ICONQUESTION): Integer;`
  — iki seçenekli onay; dönüş MessageBox değerleri (`ID_YES` / `ID_NO`). **Varsayılan `Pos = 256`.**
  `if MesajYESNO('Devam edilsin mi?', 0) = ID_NO Then Exit;`
- `function OzelDiyalog(ADlgType: TMsgDlgType; ABaslik, AMesaj: String; ABtnCaption: Array Of String; AButtonIndex: Array of Integer; ADefaultButtonIndex: Integer): Integer;` — çok butonlu özel diyalog.
- `function MesajGosterONAY(MsgDrm: TMesajGosterONAYTipi; DefaultButonState: Word = 256): Integer;` — hazır onay (kayıt silme / form close). `MesajGosterONAY(mtKayitSil)`
- `procedure MesajBilgi(Mesaj: String; MesajTipiA: Word = 1; Control: TControl = Nil);` — uyarı/bilgi mesajı. `MesajBilgi('Test', 2, Edit1)`
- `procedure MesajBilgiB(Mesaj: String; Control: TControl = Nil);` — MesajTipiA'yı `MesajTipi` değişkeninden alır. `MesajBilgiB('Test', Edit1)`
- `procedure MesajBilgiExit(Sart: Boolean; Mesaj: String; MesajTipiA: Word = 1; Control: TControl = Nil);` / `procedure MesajBilgiExitB(Sart: Boolean; Mesaj: String; Control: TControl = Nil);` — şart doğruysa mesaj + Control'e konumlan + **Abort** (işlemi iptal). `MesajBilgiExit(Edit.Text='', 'Bilgi Giriniz', 2, Edit1)`
- `function MesajBilgiExitF(Sart: Boolean; Mesaj: String; MesajTipiA: Word = 1; Control: TControl = Nil): Boolean;` — şart doğruysa False, değilse True (Abort yok). `if Not MesajBilgiExitF(Edit.Text='', 'Bilgi Giriniz', 2, Edit1) Then Exit;`
- `procedure MesajBilgiExitDs(Ds: TDataSet; Sart: Boolean; Mesaj: String; MesajTipi: Word = 1; Control: TControl = Nil);` — şart doğruysa mesaj + Ds.EnableControls + Abort.
- `procedure DSAMesajGoster(AMesaj, aDSAName: String; aOtoKapan: Boolean = True; aKapanmaSuresi: Integer = 10);` — oto-kapanan bilgilendirme mesajı.
- İşlem bekleme: `procedure FFormFiltreBasla(Form: TForm; ActList: TActionList; Mesaj: String = '');` / `procedure FFormFiltreBitir(Form: TForm; ActList: TActionList);` — uzun işlemde form+action enable kapat/aç + progress.
- `procedure SBarProgressOlst(AsPBar: TsGauge; StBar: TsStatusBar; Left: Integer; Statement: String);` / `procedure StatusBarRefresh(StBar: TsStatusBar);` — StatusBar progress.

---

## 10) String / Tarih / Sayı / Dosya yardımcıları

**Sayı / matematik:**
- `function SayiYuvarla(GelSayi, Hassasiyet: Extended; YuvarlamaTuru: TSayiYuvarlaDrmA = sydOtomatik): Extended;` — yuvarlama (`sydOtomatik`/aşağı/yukarı). `SayiYuvarla(10.16949152542373, 2)` → 10.17
- `function AsFrac(Value: Extended): Extended;` — ondalık kısım (Delphi Frac'ın güvenli hali). `AsFrac(1.6668)` → 6668
- `function AsABS(Value: Extended; Ondalik: Integer = 0): Extended;` — yuvarlayıp mutlak değer. `AsABS(-1.268, 2)` → 1.27
- `function AsMin(Value1, Value2: Extended; ZeroCnt: Boolean): Extended;` — ikisinden küçüğü (ZeroCnt=True + biri sıfırsa büyüğü). `AsMin(0, 2, True)` → 2
- `function KDVTutariHesapla(Matrah, KDVOrani: Extended; Ondalik: Integer): Extended;` — `KDVTutariHesapla(118, 18, 2)` → 100
- `function BorcAlacakHesapla(Deg1, Deg2: Extended; Ondalik: Integer; BorcStr, AlacakStr, SifirStr: String = ''): String;` — Borç/Alacak/Sıfır string döner.
- Tevkifat: `procedure StringToTevkifat(Str: String; Var Tev1, Tev2: Integer);` (`'2/5'`→2,5) / `function TevkifatHesaplaAlis(KDVTutari: Extended; Tev1, Tev2, Ondalik: Integer): Extended;` / `function TevkifatHesaplaSatis(...): Extended;`
- `function KesisenSureInt(Baslangic1, Bitis1, Baslangic2, Bitis2: TDateTime): Integer;` / `function KesisenSureExt(...): Extended;` — kesişen süre (yoksa 0). `KesisenSureExt(50,100,80,120)` → 20
- `function ExecuteMathScript(AScript: String; ADefault: Extended): Extended;` — string ifadeyi hesaplar. `ExecuteMathScript('(580*18)/100', 0)`
- `function IsNumeric(AValue: String): Boolean;` — metin sayısal mı.
- `procedure StringListExtendedSort(SList: TStringList);` — Extended değerlere göre sıralar.

**SQL değer çevirme:**
- `function SQLSayiCevir(Value: Extended): String;` / `function SQLSayiCevirIns(Value: Extended; DefaultValue: String = 'NULL'): String;` — Extended→SQL (ondalık ayıracı daima `.`). `SQLSayiCevir(10.17)` → `10.17`, `SQLSayiCevirIns(10.17)` → `'10.17'`
- `function SQLdenSayiCevir(Value: String; DefaultValue: Extended = 0): Extended;` — SQL metni→sayı.
- `function SQLGetStr(Value: String; TirnakEkle: Boolean = True; DefaultValue: String = 'NULL'): String;` — metni SQL değerine (boşsa NULL). `SQLGetStr('Test')` → `'Test'`
- `function SQLTarihCevir(Tarih: TDateTime; NullValue: String = 'NULL'; FilterType: TAsGenelDateType = adtDefault): String;` / `function SQLTarihCevirQ(Tarih: TDateTime; FilterType: TAsGenelDateType = adtDefault): String;` — tarihi FB/MSSQL'e uyarlar (Q=tırnaklı). `adtDefault/adtTimeStamp/adtDateOrTime`
- `function SQLSaatCevir1(Saat: TTime): String;` / `SQLSaatCevir2(Field: TTimeField): String;` / `SQLSaatCevirIns1(Field: TTimeField): String;` / `SQLSaatCevirIns2(Saat: TTime): String;` — saati SQL'e.
- `function GetLastTime: TTime;` — günün son dilimi `23.59.59`.
- `function DBDateValueAktar(Date: TDate): Variant;` / `procedure DBDateValueAktar2(Field: TField; Date: TDateTime);` — Date>0 ise değer, değilse null.

**Tip / variant dönüşüm:**
- `function VarToFloat(Value: Variant; Default: Extended = 0): Extended;` / `VarToInteger(Value: Variant; Default: Integer = 0): Integer;` / `VarToLargeint(Value: Variant; Default: Largeint = 0): Largeint;` — null ise Default.
- `function BooleanToStr(Bool: Boolean; TrueStr: String = '1'; FalseStr: String = '0'): String;` / `StrToBoolean(Str: String; TrueStr='1'; FalseStr='0'; Default: Boolean=False): Boolean;` / `BooleanToInt(Bool: Boolean; TrueValue=1; FalseValue=0): Integer;` / `IntToBoolean(Bool: Integer; TrueValue=1; FalseValue=0; Default=False): Boolean;`
- `function AsIfThenV(AValue: Boolean; Const ATrue, AFalse: Variant): Variant;` — `AsIfThenV(1=2, 1, 2)` → 2
- `function FieldOldValueInt(Field: TField; Default: Integer = -1): Integer;` — integer alanın önceki değeri.
- `function StrToFieldClass(FieldClass: String): TFieldClass;` / `procedure DataSetTimeStampToDate(Ds: TDataSet; FieldClass: TFieldClass);` — TSQLTimeStampField→TDateTimeField (MemoryTable için).

**Metin:**
- `function AsUpperCase(Value: String): String;` / `function AsLowerCase(Value: String): String;` — Windows API ile (Delphi UpperCase tüm dillerde doğru değil). `AsUpperCase('izmir')` → İZMİR
- `function CharFUpEng(AStr: Char): Char;` / `function FUPEng(AStr: String): String;` — Latin büyük harf (TR özel). `FUPEng('izmir')` → IZMIR
- `function AsIn(Value: String; InValue: Array Of String): Boolean;` — metin içinde değer(ler) var mı (büyük/küçük duyarlı). `AsIn('AK Ticaret Ltd.', ['AK'])` → True
- `function StringEmpty(Text: String): Boolean;` — boş mu.
- `function SplitString(const S, Delimiters: string): TStringDynArray;` — ayraçla böler.
- `function GetValueItems(AValue: String; ItemIndex: Integer; AAyrac: String = '='): String;` — ayraca göre bölüp N'inci parçayı döner.
- `procedure StringToDataSet(aDs: TDataSet; aFieldName: String; AValue: String; aBreakChar: TSysCharSet; MaxSize: Integer = 0);` — stringi ayraca göre bölüp DataSet'e satır satır. `StringToDataSet(SeriDs, 'SERINO', '1,2,...,10', [','], 50)`
- `function StringToDataSetReplace(AText: String; ADataSet: TDataSet): String;` — `[FIELDNAME]` yer tutucularını DataSet'ten doldurur (`[#0,000,00;BORC]` formatlı). Örn `Merhaba [ADI] [SOYADI]`
- `function NumaraUret(Numara: Extended; BasSay: Integer): String;` — evrak no (önüne 0). `NumaraUret(12, 6)` → 000012
- `function SayiyiYaziyaCevir(Sayi: Extended; ParaOran: Integer; ParaSimge, KurusSimge: String): String;` (+ `...Azr` Azerice, `...Eng` İngilizce). `SayiyiYaziyaCevir(125.58, 2, 'TL', 'Kr')`
- `function SureyiYaziyaCevir(aSaniye: Integer): String;` — süreyi yazıya. `SureyiYaziyaCevir(129600)` → 1 gün 12 saat
- String blok kümesi (XML benzeri): `function StringGetPart(Value, BlockName: String): String;` / `function StringSetPart(OldValue, BlockName, BlockValue: String): String;` / `function StringDeletePart(Value, BlockName: String): String;` — Blob varyantı: `BlobGetPart(BlobField: TBlobField; BlockName: String): String;` / `procedure BlobSetPart(BlobField; BlockName; Value: String);`
- `function AdSoyadAyir(Str: String; DonusTipi: SmallInt): String;` — adı/soyadı ayırır (TR kuralı).
- `function AccellTemizle(MenuCaption: String): String;` — `&` kısayol karakterini temizler.
- Dil çeviri: `function _(Value: String): String;` — kullanıcının dilinde karşılık (`_('Adı')` → Name). `procedure ControlDilYukle(Control: TControl);`
- `DecodeLineBreak/EncodeLineBreak`, `LangStrEncode/LangStrDecode`, `GenerateRandomString: string` (MD5-tarzı random).

**HTTP / web / JSON / encode:**
- `function HTTPPostData(Const AUrl, ABody: string; ASSL: Boolean; ATimeOut: Integer = 60000): String;`
- `function HTTPGetData(Const AUrl: string; ASSL: Boolean; ATimeOut: Integer = 60000): String;`
- `function PostDataToServer(ServerAdres: String; StrArray: array of String; SSL: Boolean = False): String;` — `PostDataToServer('.../telefonkayit', ['ad=Ahmet','soyad=Dağdelen'], true)`
- `function JsonValue(AJsonValue, AName: String): String;` — `JsonValue('sifre','1234')` → `{sifre:"1234"}`
- `function ParseSimpleJson(JsonStr: String): TStringList;`
- `HttpEncode/HttpDecode/UrlEncode/UrlDecode(Text: String): String;`, `function GetLocalIP: string;`, `function GetMACAddress: String;`, `function GetMachine: String;`

**Dosya / resim / dizin:**
- `procedure StringSaveToFile(Str: String; FileName: TFileName);` / `function FileLoadToString(IniFile: TFileName; ValueKey: String): String;` (ANSI, Values mantığı)
- `function StreamToBase64(const AStream: TStream): String;` / `function Base64ToDecodeStream(const Base64: AnsiString): TBytesStream;` / `procedure Base64ToDecodeFile(const Base64: AnsiString; AFileName: TFileName);`
- `function ZipFiles(AFilesList: TStrings; AOutputFileName, APassword: String; ADizinleriEkle: Boolean): Integer;` / `function ZipFileExtr(AZipFile, AOutpuFileDir: String; APassword: String; ADizinleriEkle: Boolean): Integer;`
  (**DİKKAT: dokümanda açıklamalar ters yazılmış** — ZipFiles=sıkıştır, ZipFileExtr=aç olmalı.)
- `procedure GDBAddEditFile(FileName, BagKodu: String; Field: TBlobField; AddEdit: Boolean = True; KapasiteSiniri: Integer = 0; DosyayiZiple: Boolean = True; DosyaBoyutFIELD: String = ''; ImageMaxWidth: Integer = 0; ASetDosyaAdi: Boolean = True);` — dosyayı blob'a (BMP→JPG). `GDBAddEditFile('c:\test.bmp', 'BAG_001', Resim_DsDOSYABLOB)`
- `procedure GDBFileLoad(FileName: String; Image: TComponent; Field: TBlobField; SaveAfterLoad: Boolean = False; Open: Boolean = False; ShellCommand: string = 'open');` / `procedure GDBFileSaveAs(FileName: String; Field: TBlobField; SaveFileName: String = '');`
- `function FileIsPicture(FileName: TFileName): Boolean;`, `function GetFileHeader(FileName: String): TAsFileHeader;`, `function GetAssociation(const DocFileName: string): string;`, `function GetFileDefaultApp(Extension: String): String;`
- `procedure ConvertToJPG(ResYolu: TFileName; JPG: TJPEGImage);` / `procedure ConvertToJPG2(OrgFile, DestFile: TFileName);`, `function SaveScaledImage(aMaxWidth, aMaxHeight: Integer; InputFile, OutputFile: String; OutputGraphic: TObject; ShowException: Boolean): Boolean;`
- `procedure DeleteFolder(AFolder: String);`, `function ShellExec(FileName, Params: String): Boolean;` (`ShellExec('NotePad.Exe','C:\Deneme.Txt')`), `function SpoolFile(const FileName, PrinterName: string): Integer;`
- **Dizin yolları (hazır):** `DataDizini` (`..\Settings`), `IniDizini` (`..\Settings\Ini\<user>`), `TempDizini`, `TempFileDizini`, `FormAyarDizini`, `KisayolDizini`, `RaporDizini` (`..\Reports`), `GridDizini`, `RaporIniDizini`, `DefDizaynDizini` (`..\DefDesing`), `UtilsDizini`, `CommonDataDizini` — hepsi `function ...: String;` (yoksa dizini oluşturur). (`WindowsTempDizini`, `ProgramDizini` dokümanda yorumlanmış/pasif.)
- `procedure JvMemorySaveToFile(...)` / `JvMemoryLoadFromFile(...)` — DataSet↔Ini (ANSI).

---

## 11) AsGenel değişkenleri (oturum/bağlam — scriptten okunur)

`TAsGenelCmp` üzerinde hazır `AsGenel1`. Önemli alanlar (tür → anlam):
- **Bağlantı:** `Master_DB: TComponent` (AdConnection/IBDatabase), `DBPath: String`, `DBServer`, `DBInstance` (MSSQL), `DBUserName`, `DBPassword`, `DBCharSet`, `DBCollate`, `DBIsUnicode`, `DatabaseType: TDatabaseType`, `DBOSAuthent: Boolean`, `Server_IP`, `Server_Port`, `Server_UpdatePort`.
- **Tarih:** `ServerDate: TDateTime` (bkz GetServerDate), `DBDateType: TFiltreDateType`.
- **Kullanıcı/yetki:** `LoginUserName`, `LoginUserPass`, `PersonelAdi`, `PersonelSoyadi`, `PersonelDahili`, `PersonelBlKodu`, `Yetkili: Boolean`, `YetkiliDuzeyi: Boolean`, `AsAdminUser: TAsAdminUser`, `Yetki_SQLLikeYY`, `Yetki_KaydDegs`, `Yetki_VT_Islem`.
- **Lisans/sürüm:** `ProgLisans: Boolean`, `ProgramTuru`, `ProgramSurum: ^String`, `LisansliModuller`, `Server_ExeSurum`, `IsSetupFileExists`.
- **UI/diğer:** `MainActionList: TActionList`, `TabMenu: TObject`, `MesajTipi: Word`, `Handle: HWND`, `OzelAlanQuery: TAsAdQuery`, `K_FiltreForm: TForm`, `FormGosterimTipi`, `FormMaximized`, `TouchScreen: Boolean`, `BalloonHint: TJvBalloonHint`, `DBNavigator16/32`, `FileSearch: TFileSearch`, `Server_UserList: TStringList`, `Server_ActiveUserList: TStringList`, `ProgramiKapat: Boolean`, `VeritabaniDilIslemi`, `FilterForm_PSRC`.

> **GÜVENLİK:** `DBUserName`/`DBPassword`/`LoginUserPass` scriptten okunabilir — asla log'a/dışarı sızdırma.

---

## 12) Diğer / özel (şifreleme, e-fatura/SDK, santral, vb.)

**Şifreleme:**
- `function EnDeCrypt(const Value: String): String;` — iç algoritma ile şifrele/çöz.
- `function EnDeCryptDB(Connection: TAsAdConnection; const Value: AnsiString; Index: Integer): String;` — DB UDF ile; pozitif index şifreler, negatif çözer. `EnDeCryptDB(MasConn, 'Test', 15)` / `EnDeCryptDB(MasConn, SifreliStr, -15)`
- `function MadSifrele(DataStr, PasswordStr: AnsiString): AnsiString;` / `function MadSifreCoz(DataStr, PasswordStr: AnsiString): AnsiString;` — parola ile şifrele/çöz. `MadSifrele('Test','123')` → `P6+yz87CSKs=`

**SDK — Kontrol Paneli HTTP+XML API (native kayıt üretme):** (ayrıntı için `pascal-script-resmi-dokuman.md` §6)
- `function SDK_Login(IdHttp: TIdHTTP): string;` → TrsfPass al. `function SDK_Logout(IdHttp: TIdHTTP; ATrsfPass: String): string;`
- Kayıt (hepsi `(IdHttp: TIdHTTP; ATrsfPass, AXML, AAktifSirketKodu, AAktifCalismaYili: String): string`):
  `SDK_FaturaKaydet` / `SDK_FaturaIptal` / `SDK_SiparisKaydet` / `SDK_IrsaliyeKaydet` / `SDK_IrsaliyeIptal` / `SDK_StokKaydet` / `SDK_CariKaydet` / `SDK_CariHrKaydet` / `SDK_CariHrkIptal` / `SDK_TeklifKaydet`
- Sorgu: `function SDK_CariBakiyeleri(IdHttp: TIdHTTP; ATrsfPass, AAktifSirketKodu, AAktifCalismaYili, AEkSart, AField: String): String;`
- Alt URL üreticiler: `_SDK_GetLoginUrl`, `_SDK_GetLogoutUrl`, `_SDK_GetFaturaUrl`, `_SDK_GetSiparisUrl`, `_SDK_GetIrsaliyeUrl`, `_SDK_CariUrl`, `_SDK_CariHrUrl`, `_SDK_TeklifUrl`, `_SDK_StokUrl`, `_SDK_CariBakiyeUrl` (+ iptal), `_SDK_HttpMessage`, `_SDK_GetLinkOrj`.

**Mail / SMS / santral:**
- `function OtomatikSMSGonder(SMSAppFolder, Alici, Mesaj: String): String;`
- `function OtmMailGonder(MailSunucu, GoruntuAdi, MailAdresi, KullaniciAdi, KullaniciPwd, Alici, Konu, Mesaj: String; Port: Integer; SSL: Boolean; AAttachments: TStrings): String;`
- `function MakeMailSMSSablon(aSablon: String; aTableName: Array Of String; ADataSet: Array Of TDataSet; CreateException: Boolean = False; StartTag: Char = '['; EndTag: Char = ']'): String;` — `[CARI.YETKILI]` gibi şablon doldurur.
- `procedure WebTo(Adress: String);` / `procedure MailTo(Adress: String);`
- `function UzunSmsAktif: Boolean;` / `function SmsMemoLabelCaption(SmsMesaji: string; IzinLinkiGonder: Boolean = False): String;`
- `function SanalSantralCagri(ApiUrl: String; Numara: String; HintCtrl: TControl = nil): string;`

**Hata / mesaj tespiti:**
- `function HataMesajBul(MasterDB: TAdConnection; AsWSG: TComponent; Mesaj: String): String;` — `Application.OnException`'dan. `HataMesajBul(MasConn, Nil, E.Exception)`
- `function UNIQUEMesajBul(MasterDB: TAdConnection; Mesaj: String): String;` — UNIQUE hatasının tablo/alanını bulur.
- `procedure AddError(Error: String);` — Error.Log'a satır ekler.

**Toolbar / menü / UI çeşitli:**
- `procedure SendDropdownMsg(Button: TToolButton);` — ToolButton dropdown menüyü açmak için Click mesajı. `SendDropdownMsg(ToolYAZDIR)`
- `function AddMenuItem(AMenuItem: TMenuItem; ACaption: String; AImageIndex: Integer): TMenuItem;`
- `procedure SetToolBarWidth(aToolBar: TsToolBar);`, `function ImageListCopy(SourceImageList, DestImageList: TCustomImageList; AImageIndex: Integer): Integer;`
- `procedure SetFocus(Comp: TControl);` (tüm kontrolleri yapıp güvenli konumlanır), `procedure ControlExitMessage;` (aktif kontrole exit mesajı → DB alanlarına veriyi aktarır), `procedure ActionListEnabled(ActLst: TActionList; Enabled: Boolean);`, `procedure ActionVsbEnb(Act: TAction; Value: Boolean);`, `procedure ControlsEnabled(ParentControl: TControl; Enabled: Boolean);`
- `function GetWolvoxVersion: Integer;`, `function GetWindowsCurrentUser: String;`, `function CalisanProgramSay(ExeName: String): Integer;`, `procedure ApplicationTerminate;` / `procedure ApplicationRestart;`, `procedure AsDelay(MSec: Integer = 500);` (uygulamayı dondurmadan bekletir)
- Doğrulama: `function CheckTCNoA(TCNo: String): Boolean;` / `procedure CheckTCNoB(TCNo: String; Control: TWinControl);`, `function ValidateEMail(aMail: String): Boolean;`

---

## KALIP / NOTLAR (sık kullanım)

- **Onay + iptal:** `if MesajYESNO('Devam edilsin mi?', 0) = ID_NO then Exit;` (Pos varsayılan 256).
- **Olay bağlama:** nesne olayını doğrudan atayamazsın → `SetEventMethod(Nesne, 'OnClick', 'MethodAdi')`, hedef method **Genel Script'te**. (Native **dataset** olaylarında SetEventMethod werp'i çökertir → onun yerine Event Kodlama'daki **BeforePost + Abort** native kancasını kullan; bkz MEMORY [[aselsan-efatura-cozuldu]], [[wolvox-faturalandir-native-hook]].)
- **İşlemi durdurma:** Before script gövdesinde `Abort;` veya `MesajBilgiExit(sart, 'mesaj', 2, Ctrl)` (şart doğruysa Abort eder).
- **Yazma:** tek SQL → `SQLCalistir1(Conn, '... INSERT/UPDATE/DELETE ...', Null, False, True)` (AExecSQL=True) → otomatik commit; SP → `ExecProc`; toplu → `SQLCalistirScr`. **FB: ExecSQL/ExecProc yeter; MSSQL: ExecSQL + Commit** (bu metodlar farkı içeride halleder).
- **ID üret:** `NewKodu(MasConn, '<TABLO>_GEN')` (FB/MSSQL'i DatabaseType'a göre seçer); null alana `NewKoduField`.
- **Tam sayı bölmesi tuzağı:** int/int = tam sayı (50/100=0) → `/100.0` kullan (MEMORY [[wolvox-script-engine-gotchas]]).
- **FB+MSSQL uyumu:** SQL üretirken `SQLSubStr`, `SQLTarihCevir`, `SQLSayiCevir`, `SQLInOlustur` ile DB-bağımsız yaz; `CONTAINING`→`LIKE` (MEMORY [[mssql-uyumu]]).
- **Query temizliği:** `QueryCreate` pointer döner → `try ... finally FreeAndNil(q); end;`.
- **Tasarım formu:** `AsFormCreate('FORMADI')`; bileşene erişim `{$CompFinder,Form,Bilesen,TTip}` (bkz `pascal-script-resmi-dokuman.md` §2).
- **DB-değişmez özelleştirme:** `GetParamsValue` (parametre) + Özel Alan + `OzelAlanTanimCreate` → güncellemeye dayanıklı (MEMORY [[native-ogeyi-ele-gecirme-vs-ozel-alan]]).

### script-motoru-kayitli-siniflar ile ilişki
Bu metodlar **AsGenel (`AsGenel1`) üzerinden** çağrılır; ÇALIŞIR. Bunların parametre/dönüş tipleri
(TAsRxDbGrid, TAsAdQuery, TColumn, TBlobField vb.) **script motoruna otomatik register** olmuş
yardımcı tiplerdir — kullanıcının elle `TDBGrid` değişkeni YARATMASIYLA karıştırma. MEMORY
[[script-motoru-kayitli-siniflar]]: UI'de elle oluşturulabilen kayıtlı sınıflar yalnız
`TForm/TButton/TLabel/TListBox/TPanel/TEdit`; `TDBGrid/TDataSource/Screen/mrYes` elle yaratılamaz.
Resmî dokümanın bu metodları o kurala AYKIRI değil: grid/dataset'i **sen yaratmıyorsun**, native
nesneyi parametre olarak alıp üzerinde işlem yapıyorsun (GriddeAlanSaklaA(native grid, ...)).
Dönüş değerleri `Integer`/`ID_NO` sabitleri için `mrYes` yerine `MesajYESNO = ID_NO/ID_YES` kullan.
