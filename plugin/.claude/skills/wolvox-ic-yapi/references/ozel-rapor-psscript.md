# Özel Rapor PSSCRIPT motoru — kanıtlı iskelet + reçete

Wolvox "Özel Rapor"un **Pascal Script'li** biçimi (`KULLANICI_OZELRAPOR.PSSCRIPT=1`,
form `TF_SqlRaporFormPSF`). Bu belge, önceki fizibilitede (`ozel-rapor-grid-yollari.md`)
"KISMEN" kalan 4 kanıt boşluğunu kapatır ve **hatasız yazılabilen bir PSSCRIPT iskelet
şablonu** verir.

> Kaynaklar: werp.exe `.map` (Oct 7 build) + hedefli Ghidra decompile
> (`references/decompile/sqlrapor/`), `data/werp-index/script_api_imzalari.txt` (motorun
> kayıt-kaynağı imzaları = yer gerçeği), `werp_semboller.tsv`, CANLI AsScript örneği
> `scripts/uretec/iskonto_giris_safscript.pas`, DB şeması `KULLANICI_OZELRAPOR`, ve
> **Akınsoft Pascal Script Kullanım Dokümanı V15.01** (resmi — olay bağlama, yazma,
> onay, sorgu, grid yardımcıları imzalarını teyit eder).

## Güvenilirlik etiketleri
- **RESMİ-TEYİTLİ** = Akınsoft Pascal Script Kullanım Dokümanı V15.01'de imza/kalıp var.
- **STATİK-KESİN** = decompile/kayıt-string'i/canlı script doğrudan gösteriyor.
- **STATİK-GÜÇLÜ** = imza + sembol + benzeşim; tek tutarlı yorum, ama iç tel-bağı taze
  decompile edilmedi (cold force-create register-konvansiyonda çöp verdi; §Decompile notu).
- **CANLI-TEYİT** = gerçek Wolvox'ta kontrol edilmeli.

---

## İki özel rapor biçimi — hangi iş hangisinde

| | Klasik (`PSSCRIPT=0`, `TF_SqlRaporFormF`) | PS (`PSSCRIPT=1`, `TF_SqlRaporFormPSF`) |
|---|---|---|
| Ne yazarsın | SQL + (opsiyonel) parametre/sıralama + 3 grid-olay script'i | **Tam Pascal Script** (`begin..end.`) |
| Grid | DFM'de HAZIR native `TASRXDBGrid` | Script `Add_QueryAndASRXDBGrid` ile RUNTIME kurar |
| Parametre | SQL'e **`:OZPRM_n` adlı param** otomatik (ParametreCompAyarla) | Script `Add_AsFiltre*` filtre bileşenleri + SQL kurar |
| Çok butonlu aksiyon | yalnız grid çift-tık script'i | `Add_ToolButton`/`Add_Action` ile N buton + handler |
| Yazma (ExecSQL) | çift-tık script'inde | ana blokta/handler'da serbest |

**Kural:** salt parametrik liste (örn. "Gün=30 yaz, listele") için en basiti **Klasik**
(SQL + `:OZPRM_1` + hazır grid). Butonlu çok-adımlı iş akışı (listele → güncelle →
e-ticarete gönder) için **PS** biçimi. Her ikisi de aynı AsScript motorudur → `ExecSQL`,
`QueryCreate`, `MesajYESNO`, `NewKodu` hepsinde çalışır.

---

## Boşluk 1 — Script İSKELETİ (nasıl sarılıyor) — STATİK-KESİN

`TF_SqlRaporFormPSF.ExecuteScript` decompile'ı (bkz.
`decompile/sqlrapor/PS_ExecuteScript_eski.c` + güncel sembol 0x0123F6C4) tek bir şey
yapar:
```
GetPrefix(...);                       // rapor prefix'ini script nesnesine yaz
TAsScript.Execute( <script nesnesi>, 0 );   // <-- scripti çalıştır
```
`Execute(..., 0)` = RemObjects motorunda **ana program bloğunu** (`begin..end.`) çalıştır.
Yani kullanıcı PSSCRIPT'i **düz bir program**dır (Saf Script gibi): üstte `var` + yardımcı
`procedure/function`'lar, en altta `begin ... end.` ana blok. Form gösterilince motor
ana bloğu BİR KEZ çalıştırır; **tüm `Add_*` çağrıları ana blokta** olur (ekranı kurar).
Buton/grid handler'ları script içinde ayrı **procedure** olarak tanımlanır ve olaya
isimle/`@` ile bağlanır (Boşluk 4), sonradan kullanıcı tıkladıkça çağrılır.

`Add_*` fonksiyonları script motoruna **global fonksiyon** olarak kayıtlı (Self = rapor
formu örtük). Yani script'te `tab := Add_Result_Page('Sonuç');` gibi **önek olmadan**
doğrudan çağrılır (kayıt imzaları `script_api_imzalari.txt` satır 13-29 bare-function
biçiminde → kanıt).

> NOT: Klasik formun aksine PS formda `begin..end.` SQL'i de script üretir; grid'i de
> script kurar. Ana blokta önce filtre/sayfa/grid kurulur, istenirse hemen bir sorgu
> açılır; gerçek listeleme genelde "Filtrele" butonuna (handler) bırakılır.

## Boşluk 2 — `Add_*` PARENT referansı — STATİK-GÜÇLÜ

İmzalar (yer gerçeği, `script_api_imzalari.txt`):
```pascal
function Add_Result_Page(APageCaption: String): TsTabSheet;   // SONUÇ sekmesi döner
function Add_Page(APageCaption: String): TsTabSheet;          // genel/filtre sekmesi döner
function Add_QueryAndASRXDBGrid(AADConnection: TADCustomConnection;
          AParentControl: TWinControl; AFileds, AText: Array of String;
          AWidth: Array of Integer): TAsAdQuery;               // query+grid'i KURAR, query döner
function Add_ASRXDBGrid(ADataSource: TDataSource; AParentControl: TWinControl;
          AFileds, AText: Array of String; AWidth: Array of Integer): TASRXDBGrid;
function Add_Row_Panel(ACaption: String; AParentControl: TWinControl;
          AControl: TWinControl): TsPanel;
```
**Parent = `Add_Result_Page`/`Add_Page`'in döndürdüğü `TsTabSheet`.** Akış:
`Add_Result_Page` ile sonuç sekmesini al → onu `AParentControl` olarak
`Add_QueryAndASRXDBGrid`'e ver → o hem `TAsAdQuery` hem `TASRXDBGrid` oluşturup sekmeye
yerleştirir, query'yi döndürür. Filtre bileşenleri de `Add_Page('Filtreleme')`'nin
döndürdüğü sekmeye (ya da hazır "Filtreleme 1" sekmesine) parent'lanır.
PS formun DFM'inde hazır sekmeler: **"Filtreleme 1 | Sonuç Listesi"**.
→ Kullanıcı grid/datasource YERLEŞTİRMEZ; `TASRXDBGrid`/`TAsAdQuery` script API'si
kurar (bu sınıflar runtime script-kayıt listesinde YOK; bu özel `Add_*` yardımcıları
dışarıdan kurmanın tek yoludur).

**CANLI-TEYİT:** `Add_Result_Page`'in hazır "Sonuç Listesi" sekmesini mi döndürdüğü
yoksa yeni sekme mi oluşturduğu (ikisi de parent olarak aynı kullanılır; sonuç değişmez).

## Boşluk 3 — Filtre DEĞER OKUMA → SQL'e WHERE (param değil, filtre-kodu) — STATİK-GÜÇLÜ

İki ayrı paradigma var; **script elle `.Text` okumaz**:

**(a) Klasik form — `:OZPRM_n` adlı parametre ikamesi (STATİK-KESİN).**
`TF_SqlRaporFormF.ParametreCompAyarla` decompile'ı (bkz.
`decompile/sqlrapor/FSqlRa_ParametreCompAyarla.c`) net gösteriyor: parametre tanımları
`OZPRM_%d=<tip>` olarak ayrıştırılır, SQL metnindeki `:OZPRM_%d` yer tutucuları ilgili
değerle değiştirilir (`SysUtils.Format(':OZPRM_%d')` + `StringReplace`), ve tipe göre
uygun editör kurulur (string→`TsEdit`, sayı→`TJvCalcEdit`, tarih→`TsDateEdit`,
saat→`TAsTimeEdit`). Yani klasik formda kullanıcı "Gün" kutusuna 30 yazar → SQL'deki
`:OZPRM_1` otomatik 30 olur. **Parametrik raporun doğru yolu budur** (script şart değil).

**(b) PS form — `Add_AsFiltre*` filtre bileşeni → SQL filtre-kodu (STATİK-GÜÇLÜ).**
İmzalar: `Add_AsFiltreEdit/ComboBox/DateEdit/CheckBox/...(ACaption; AParentControl;
AFieldName; ...; AFilterType; AFiltreGrubu)`. Filtre bileşeni **değeri SQL WHERE
parçasına kendisi çevirir**: sınıf `TAsFiltreEdit` metotları `GetFilterCode` /
`GetFilterCodeEx` (werp.map, 0x0089A738/0x0089A96C) = bileşenin ürettiği WHERE kodu.
Aynı `AFiltreGrubu`'ndaki filtrelerin kodları `FFormSQLKodAktar(Ds; Form; FiltreGrubu):
String` (script API) ile toplanıp sorguya uygulanır ("Filtrele" butonu →
`FiltreleAExecute`). Yani: bileşeni `AFieldName` (filtrelenecek KOLON) ile ekle; "Filtrele"
basılınca framework `WHERE <AFieldName> <op> <değer>` üretip ekler. **Döviz / Fiyat No
gibi KOLON filtreleri için ideal.** Serbest skaler parametre (örn. tabloda kolon
olmayan "Gün=30") için PS formda bunu ya SQL'e elle gömersin ya da (a) klasik `:OZPRM`
yolunu seçersin.

**CANLI-TEYİT:** PS formda taban SQL ile filtre-grubu WHERE'inin BİRLEŞME noktası
(`AsRapor_Load_Query`/`FiltreleAExecute` iç akışı; taban SQL'de `{filtre}` benzeri
yer tutucu gerekip gerekmediği) taze decompile edilemedi → canlı teyit.

## Boşluk 4 — Olay bağı (EventName → prosedür) — RESMİ-DOKÜMAN TEYİTLİ

**Olay bağlamanın RESMİ kuralı (Akınsoft Pascal Script Kullanım Dokümanı V15.01):**
> "Script'te bir nesnenin event'ını direkt yönlendiremezsiniz, `SetEventMethod` kullanın."

```pascal
SetEventMethod(Nesne, 'OnClick', 'MetodAdi');   // olayı metot-ADI string'iyle bağla
ExecEvent(Nesne, 'OnClick', [...]);  ExecEvent1(...);   // olayı elle tetikle
```
Yani olay bağı **her zaman metot-adı string'i** üzerindendir (doğrudan `Nesne.OnClick :=`
atama script tip sisteminde çalışmaz; `@proc` yalnız script'in KENDİ oluşturduğu nesnelerde
geçerli — bkz. `iskonto_giris_safscript.pas` own-form varyantı).

**Grid olayları** (`OnDrawColumnCell`/`OnCellClick`/`OnTitleClick`): `GetGrid` ile
`TASRXDBGrid`'i al →
`SetEventMethod(GetGrid, 'OnDrawColumnCell', 'ProcAdim');` ile bağla (hesaplanmış kolon /
renklendirme memory `grid-gorunum-agr-md5` + `wolvox-designer-automation` deseni).

`Add_ToolButton`/`Add_Action` imzaları:
```pascal
function Add_ToolButton(APageCaption, AHint: String; AImageIndex: Integer;
          AShortCut: String; AEventName: String): TToolButton;
function Add_Action(ACaption, AHint: String; AImageIndex: Integer;
          AShortCut: String; AEventName: String): TAction;
```
`AEventName` = **tıklanınca çağrılacak script procedure'ünün ADI (string)** — aynı
metot-adı-string paradigması. Script'te `procedure <AEventName>(Sender: TObject);` tanımlarsın.
`SetEventMethod`'un resmi metot-adı kuralıyla birebir uyumlu (`ToolButtonAdd`'in
`AOnClickMethodName`'i de aynı). → **Gap #4 çözüldü (resmi).**
> İNCE NOKTA (CANLI-TEYİT): `Add_ToolButton`'ın AEventName'i butonun `OnClick`'ine
> `SetEventMethod`'la mı bağlandığı yoksa iç dispatch'le mi çözüldüğü taze decompile
> edilemedi (register-conv cold'da düştü); davranış aynı → script'e `procedure AEventName`
> yaz yeter. Garanti istersen `Add_ToolButton(...,'')` + dönen butona
> `SetEventMethod(btn,'OnClick','MetodAdi')` da kullanılabilir.

> CANLI örnek karşılaştırması (`iskonto_giris_safscript.pas`, Saf Script OWN-form
> varyantı — PS rapordan AYRI ama aynı motor): orada olay `btn.OnClick := @TanimEkleClick;`
> **`@proc` atamasıyla** bağlanıyor ve CANLI çalışıyor. PS rapor `Add_ToolButton` ise
> AEventName **string**'iyle bağlar; ikisi de meşru. `@proc` ataması `TToolButton`'ın
> döndüğü nesneye de uygulanabilir.

## ExecSQL yazma + MesajYESNO sandbox'ı — STATİK-KESİN (canlı-kanıtlı)

Aynı AsScript motoru. CANLI çalışan `iskonto_giris_safscript.pas`:
```pascal
masBL := NewKodu(Wolvox_DB, 'STOK_ISKONTO_GEN', 1);
ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISKONTO (...) VALUES (...)');
ExecSQL(Wolvox_DB, 'UPDATE STOK_ISK_KIST SET ISKONTO_ORANI=... WHERE BLKODU=...');
ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISKONTO_DETAY WHERE ...');
q := QueryCreate(Wolvox_DB, 'SELECT ...');  q := QueryCreate(Sirket_DB, 'SELECT ...');
```
→ **Özel rapor/Saf Script ortamında `ExecSQL` ile INSERT/UPDATE/DELETE serbest; sandbox/
engel YOK.** (Bu repoda **DB READ-ONLY kuralı** ayrı bir güvenlik politikasıdır, motor
kısıtı değil — yazma yalnız MERT Firebird test köprüsünde.)

**RESMİ yazma/sorgu imzaları (Pascal Script Kullanım Dokümanı V15.01):**
```pascal
function SQLCalistir1(Conn; SQLStr: String; DefaultValue: Variant;
          ShowException: Boolean = False; AExecSQL: Boolean = False): Variant;
          { SELECT tek değer döndürür; AExecSQL=True → INSERT/UPDATE/DELETE yazma }
procedure ExecSQL(Conn; ASqlStr: String);          { doğrudan yazma }
procedure SQLCalistirScr(Conn; SQLList: Array);     { çok-ifadeli yazma }
function QueryCreate(Conn; Sql: String; UniDirectional: Boolean = False): TAsAdQuery;
function NewKodu(Conn; GenName: String; Step: Integer): LargeInt;
function GetServerDate(Conn): TDateTime;
{ transaction: TrsCommit(Conn) / TrsRollBack(Conn) }
```
**FB vs MSSQL (doküman notu):** Firebird'de `ExecSQL` tek başına yeter; **MSSQL'de
`ExecSQL` + `TrsCommit(Conn)`** gerekir (müşteri MSSQL → yazarken commit'i unutma;
bkz. memory `mssql-uyumu`).

GetGrid/GetQuery/GetDataSource dönüş tipleri (imza): `GetGrid: TASRXDBGrid`,
`GetQuery: TAsAdQuery`, `GetDataSource: TDataSource` (hepsi küçük accessor; cold
decompile register-conv'de çöp verdi, tip imzadan kesin).

**Grid yardımcıları (RESMİ, `TAsRxDbGrid` üstünde):** `GriddeAlanBulCol(Grid,FieldName):
TColumn`, `GriddeAlanBulIndex`, `GriddeAlanSakla/GriddeAlanSaklaA/GriddeAlanSil` (kolon
sakla/sil), `GridTamEkran(Grid)`, `GridParentYukseklikAyarla`,
`OzelAlanTanimCreate(Conn,DataSet,Modul,Grid)` (grid'e Özel Alan kolonları),
`SendDropdownMsg(ToolButton)`. Combo/liste doldurma: `ComboVeriAktar / StringsVeriAktar /
PickListVeriAktar(Conn, SQL, ...)`. Tasarım formu: `AsFormCreate('FORMADI'): TAsDesignerForm`
(sıfırdan ekran; .asspack deseniyle aynı — Yol B).

**Onay kalıbı (RESMİ):** `MesajYESNO(Mesaj: String; Pos: Integer = 256; Iconx): Integer`;
resmi kullanım `if MesajYESNO('Devam edilsin mi?', 0) = ID_NO then Exit;`
(`ID_YES`/`ID_NO` sabitleri motorda tanımlı — bizim eski `<> 6` yerine `= ID_NO` tercih et).

---

## DOĞRULANMIŞ PSSCRIPT İSKELET ŞABLONU

> "Özel Rapor Ayarları" (`TK_SqlRaporEditF`) → **Yeni Rapor Ekle** → rapor adını ver →
> PSSCRIPT=1 (Pascal Script) biçimini seç → açılan editörün **"Script"** sekmesine aşağıyı
> yapıştır. (Klasik SQL rapor istiyorsan "SQL Kodu" sekmesini kullan + §Boşluk-3a `:OZPRM`.)
> Güvenilirlik: iskelet STATİK-GÜÇLÜ; `Add_*` iç tel-bağı canlı-teyit önerilir.

```pascal
{ ============ PSSCRIPT ÖZEL RAPOR — iskelet ============
  Motor: TF_SqlRaporFormPSF.ExecuteScript -> TAsScript.Execute(.,0) = AŞAĞIDAKİ begin..end.
  Add_* = global fonksiyon (Self=rapor formu örtük), önek YOK.               }

var
  tabFiltre, tabSonuc: TsTabSheet;
  q: TAsAdQuery;
  grp: string;

{ ---- buton handler'ları: isimleri Add_ToolButton AEventName ile EŞLEŞMELİ ---- }
procedure btnListele(Sender: TObject);       { AEventName='btnListele' }
begin
  { taban SQL + (varsa) filtre grubunun WHERE'i. Basit yol: SQL'i elle kur. }
  q.Close;
  q.SQL.Text :=
    'SELECT S.STOK_KODU, S.STOK_ADI, S.DOVIZ_SATIS_FIYATI ' +
    'FROM STOK S WHERE S.AKTIF = 1';
  { filtre grubunu uygulamak için (CANLI-TEYİT): }
  { q.SQL.Text := q.SQL.Text + FFormSQLKodAktar(q, Self, grp); }
  q.Open;
end;

procedure btnGuncelle(Sender: TObject);      { AEventName='btnGuncelle' }
begin
  if MesajYESNO('Seçili fiyatlar güncellensin mi?', 0) = ID_NO then Exit;  { resmi kalıp }
  { örn. aktif satırın kodu: q.FieldByName('STOK_KODU').AsString }
  ExecSQL(Wolvox_DB,
    'UPDATE STOK SET DOVIZ_SATIS_FIYATI = ' + SQLSayiCevir(123.45) +
    ' WHERE STOK_KODU = ' + QuotedStr(q.FieldByName('STOK_KODU').AsString));
  MesajBilgi('Güncellendi.', nil);
  btnListele(nil);   { grid'i tazele }
end;

{ ==================== ANA BLOK (form kurulur) ==================== }
begin
  grp := 'G1';

  { 1) sekmeler }
  tabFiltre := Add_Page('Filtreleme');
  tabSonuc  := Add_Result_Page('Sonuç Listesi');

  { 2) filtre bileşenleri — değer SQL WHERE'e framework'çe döner (elle .Text OKUMA)
       AFieldName = filtrelenecek KOLON; son parametre = AFiltreGrubu (grp) }
  Add_AsFiltreEdit('Stok Kodu', tabFiltre, 'STOK_KODU', 0 {AsFFieldType}, 0 {FilterType}, grp);
  Add_AsFiltreComboBox('Durum', tabFiltre, 'AKTIF', 'Aktif'#13'Pasif', '1'#13'0', 0, grp);
  { tarih/sayı için Add_AsFiltreDateEdit / Add_AsFiltreCalcEdit ... }

  { 3) query + grid (parent = sonuç sekmesi); kolon adları/başlık/genişlik dizileri }
  q := Add_QueryAndASRXDBGrid(Wolvox_DB, tabSonuc,
         ['STOK_KODU','STOK_ADI','DOVIZ_SATIS_FIYATI'],
         ['Stok Kodu','Stok Adı','Döviz Satış'],
         [120, 320, 110]);

  { 4) toolbar butonları — AEventName = yukarıdaki procedure adları }
  Add_ToolButton('Listele', 'Filtreyle listele', 0, 'F5', 'btnListele');
  Add_ToolButton('Güncelle','Seçiliyi güncelle', 0, '',   'btnGuncelle');

  { 5) grid olayı istersen: SetEventMethod(GetGrid,'OnDrawColumnCell','ProcAdim'); }

  { ana blok biter; form görünür. Kullanıcı Listele'ye basınca btnListele çalışır. }
end.
```

### Klasik (PSSCRIPT=0) parametrik SQL — "SQL Kodu" sekmesi
```sql
SELECT S.STOK_KODU, S.STOK_ADI, S.DOVIZ_SATIS_FIYATI
FROM STOK S
WHERE S.SON_FIYAT_DEGISIM_TARIHI <= DATEADD(DAY, -:OZPRM_1, CURRENT_TIMESTAMP)
```
"Parametreler" sekmesinde `OZPRM_1` = Gün (tamsayı) tanımlanır → kullanıcı 30 yazar,
`:OZPRM_1` otomatik 30 olur, grid hazır gelir. (FB+MSSQL: `DATEADD`/tarih farkı sözdizimini
hedef veritabanına göre ayarla; bkz. memory `mssql-uyumu`.)

---

## Decompile notu (taze RE durumu) — Add_* builder'ları DECOMPILE EDİLEMEDİ (kanıtlı)
Güncel build (Oct 7, 71MB) adresleri `.map`'ten alındı. SQL Rapor PS builder fonksiyonları
**bu Ghidra/Delphi zincirinde temiz decompile EDİLEMİYOR** — ÜÇ yöntem de denendi:
1. **Cold `-noanalysis` + ForceDecompile** → çöp (misaligned disassembly).
2. **TAM auto-analiz (976MB wfull.rep) + DecompAt** → `no analyzed function contains
   0x...` (auto-analiz bu RTTI/published-method girişlerinde fonksiyon OLUŞTURMADI).
3. **TAM analiz + ForceDecompile (force-create)** → yine başarısız; kesin hatalar:
   - `Add_QueryAndASRXDBGrid`/`Add_ToolButton`/`Add_Action` → `no function could be created
     at <addr>` (disassembler girişi reddetti — published-method thunk/register giriş).
   - `TSqlRapor.PSScriptCompImport` → `Low-level Error: Cannot properly adjust input varnodes`
     (Delphi `register`/fastcall konvansiyonu — memory `werp-string-sembol-indeksi` ölçümü).
   - `ExecuteScript` (güncel 0x0123F6C4) → `Decompiler process died`.
   - `Add_Result_Page`/`Add_AsFiltreEdit`/`CreateFiltreComponent` → derlendi ama ÇÖP
     (UNRECOVERED_JUMPTABLE / bitişik koda taşma).

Sonuç: bu belgedeki `Add_*` iç-tel yorumu **imza (kayıt-string'i = yer gerçeği) + sembol +
ESKİ build'den temiz decompile (ExecuteScript→`Execute(.,0)`, ParametreCompAyarla→`:OZPRM_n`)
+ resmi doküman** üzerine kuruludur; builder'ların TAZE gövdesi çıkarılamadı (araç sınırı,
semptom değil). İleride gerekirse Borland `register` için özel Ghidra `.cspec` araştırması
şart (sonuç garantisiz). rea MCP `open_binary` bu 71MB'de tam-analiz timeout'una düşeceği
için kullanılmadı; headless `analyzeHeadless` + `ForceDecompile.java`/`DecompAt.java` yolu
izlendi (ayrı rea oturumu açılmadı → `close_binary` gerekmez).

## Kaynaklar
- `references/decompile/sqlrapor/` — ExecuteScript, ParametreCompAyarla (eski temiz),
  OZET.md + bu turda eklenen cold-çıktı notları.
- `data/werp-index/script_api_imzalari.txt` (satır 13-29: tüm `Add_*` imzaları).
- `data/werp-index/werp_semboller.tsv` (F_SqlRaporFormPSU.* adresleri),
  `werp.map` (Oct 7 build).
- CANLI AsScript örneği: `scripts/uretec/iskonto_giris_safscript.pas`
  (ExecSQL yazma + `@proc` olay bağı + iskelet — STATİK-KESİN).
- `references/ozel-rapor-grid-yollari.md` (A/B/C yol karşılaştırması, DB `KULLANICI_OZELRAPOR`).
- `references/script-api.md` / `script-api-tam.md` (FFormSQLKodAktar, SetEventMethod,
  ToolButtonAdd, ExecSQL/QueryCreate/NewKodu).
