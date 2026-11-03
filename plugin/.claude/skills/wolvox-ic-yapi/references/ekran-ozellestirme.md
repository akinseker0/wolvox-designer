# Wolvox ekranlarını özelleştirme: buton ekleme, grid özelleştirme, olaylara kanca

Bu dosya Wolvox 9 ERP'de (werp.exe) **resmi script sistemi** ile ekranlara buton eklemeyi,
grid'leri özelleştirmeyi ve mevcut işlemlerin önüne/arkasına kod eklemeyi anlatır.

Etiketler: **[DOĞRULANDI]** = exe/DB'den birebir okundu · **[ÇIKARIM]** = gözlemlerden türetildi,
gerçek programda denenmedi · **[DENENMEDİ]** = örnek kod, Wolvox'ta çalıştırılıp doğrulanmalı.

## 1. Mekanizma (nasıl çalışıyor)

- Script motoru **RemObjects Pascal Script** (werp.exe içinde `uPSCompiler`, `uPSRuntime`, `uPSComponent`). Dil: Object Pascal alt kümesi. [DOĞRULANDI]
- Akınsoft katmanı: `AsPascalScriptU` (motor sarmalayıcı + global fonksiyonlar), `AsScriptU` (paket/form script yöneticisi `TAsScript`),
  `AsScriptGenelU` (`TAsComponent`, `TAsEvent`, `TAsDesign`), `AsPSClassRecorderU` (RTTI ile sınıf kaydı), `K_ScriptDesignerU` (editör/tasarımcı). [DOĞRULANDI]
- Menü: **Tanımlar → Script Paket İşlemleri** (`TAnaF.ScriptTasarimi` → `ScriptTasarimiClick`). [DOĞRULANDI]
- Script'ler **paket** içinde durur; paketler `SIRKET.FDB` → `SCRIPT` tablosunda (`PAKET_DATA` şifreli, `PRGKODU` = modül kodu, ERP için `WOO9`). [DOĞRULANDI]
- Paket içi öğe türleri (tasarımcıdaki ağaç): `GENELSCRIPT` (global), `CLASSLIST` (bir **form sınıfına** bağlı script'ler),
  `DESIGN` (sıfırdan tasarlanmış form, `TAsDesignerForm`), `TEXTSTORE` (metin deposu), `SYSTEM`. [DOĞRULANDI: string'ler]
- Script türleri: "Form Scripti", "Özel Rapor Scripti", "e-Fatura Scripti". [DOĞRULANDI]
- **Olay kancası modeli**: Bir form sınıfının her bileşen olayına (örn. `ToolButton3.OnClick`, `Fatura_Ds.BeforePost`) **Before** (orijinal
  Delphi kodundan önce) ve **After** (sonra) script'i bağlanır (`TAsEvent.SetBeforeScript/SetAfterScript`, `TAsEvent.InScript`).
  Formun kendi `oncreate` / `onshow` olayları da listede. [DOĞRULANDI: sınıf/metot adları] — Before içinden orijinali iptal etme yolu
  `Abort` (API'de `procedure Abort;` var) [ÇIKARIM].
- `This` = script'in bağlı olduğu form örneği; `Self`, `Application`, `Screen` de değişken olarak verilir. [DOĞRULANDI: string'ler]
- Formdaki bileşenler RTTI ile otomatik tanınır (`SetAllClassListHash`, `RegisterClassList`, `DumpTypeDefinition`): bileşenin
  **published** tüm özellik ve olaylarına script'ten erişilir. Mevcut forma ait bir bileşeni değişkene bağlamak için direktif:
  `{$CompFinder,FormAdı or TFormSınıfı,BileşenAdı,TBileşenSınıfı}` ya da `ComponentToGlobalVariable(AComponent, 'Ad')`. [DOĞRULANDI: şablon string'i]
- Derleme hatasında `notcompile.txt` yazılır (program dizini). Script loglama: `AddLogScr(Tip, Mesaj)`. [DOĞRULANDI: string'ler]

> Bileşen adlarını öğrenmek için: `python scripts/wv.py form TK_FaturaF` (toolbar, buton, grid, dataset adları ve olayları).

## 2. Ekrana buton ekleme

### 2a. Toolbar'a buton — `ToolButtonAdd` [DOĞRULANDI: imza]
```pascal
function ToolButtonAdd(AToolBar: TObject; AOnClickMethodName: string; ACaption: String): TObject;
```
`AOnClickMethodName` = script içindeki prosedürün **adı** (string). Oluşan `TToolButton` döner.

Örnek — Fatura girişi (`TK_FaturaF`) üst toolbar'ı `ToolBar1` (parent `ASFormHeader1`) [DOĞRULANDI: DFM]:
```pascal
// [DENENMEDİ] TK_FaturaF için form scripti, olay: oncreate (After)
procedure BtnCariNotClick(Sender: TObject);
begin
  MesajBilgi('Cari: ' + This.FindComponent('Fatura_Ds').FieldByName('TICARI_UNVANI').AsString, nil);
end;

begin
  ToolButtonAdd(This.FindComponent('ToolBar1'), 'BtnCariNotClick', 'Cari Not');
end;
```

**Butona İKON ekleme [CANLI DOĞRULANDI 2026-11]:** `ToolButtonAdd`'in döndürdüğü `TToolButton`'a
`ImageIndex` atanarak toolbar'ın (global, paylaşılan) ImageList'inden ikon konur:
```pascal
b := ToolButtonAdd(tb, 'HandlerAdi', 'Basligim');
if b <> nil then TToolButton(b).ImageIndex := 249;   // 249 = belge/fiş ikonu
```
`TToolButton` cast'i script motorunda ÇALIŞIR (REGISTERED CLASSES listesinde görünmese de — TLabel/TPanel gibi
uPSC kütüphaneleriyle kayıtlı). ImageList global olduğu için indeksler yüksek olabilir (300+).
Formdaki mevcut butonların indeksini çalışma anında okumak için:
`FindClassToCompList(TComponent(Sender), 'TToolButton'): TList` → her öğe `TToolButton(lst.Items[i])`,
`.ImageIndex` + `TControl(b).Hint` okunur. **TK_ServisF/ToolBar1 ikon haritası (gözlemlenen):**
302=Cari bul, 54=Cari kartı, 68=Cari bakiye(para), 249=Eski fişler(belge), 296=tutanak yazdır(print),
211=İşlemler(dişli), 10=Kısayol, 295=Kapat. Bizim butonlarda kullanılan: fatura→249, reçete/parçalama→211, maliyet→68.
NOT: ImageIndex değerleri forms dökümünde yok; werp.exe DFM'inde (RT_RCDATA, TPF0) ya da yukarıdaki runtime okumayla alınır.
**İDEMPOTENT ŞART [CANLI DOĞRULANDI]:** Buton önceki bir import'tan zaten kuruluysa, klasik `if FindComponent(btn)<>nil then Exit;`
koruması ikon satırına GELMEDEN çıkar → ikon hiç atanmaz. Doğrusu: butonu **bul-ya-da-oluştur**, sonra ikonu HER DURUMDA uygula:
`b := FindComponent(btn); if b=nil then b:=ToolButtonAdd(...); if b<>nil then TToolButton(b).ImageIndex:=N;`
(FindComponent'i hem toolbar'da hem formda dene — ToolButtonAdd butonu ikisinden birine owner yapabilir.)

### 2b. Forma script'le kontrol ekleme — CANLIDA DOĞRULANMIŞ ne çalışıyor/çalışmıyor
TK_ServisF OnActivate after-script'inde test edildi (2026-10). **Buton için `ToolButtonAdd` (bkz §2a) en güvenlisi.**
Panel/label/etiket için generic `Create` çalışıyor AMA kurallar var:

| İşlem | Sonuç |
|---|---|
| `TPanel.Create(form)` + `.Parent := TWinControl(x)` + `.Align := alBottom` + `.Height` | ✅ ÇALIŞIR |
| `TLabel.Create(form)` + `.Parent` + `.Left/.Top` + `.Caption` | ✅ ÇALIŞIR |
| Oluşturulan kontrole `TComponent(x).Name := '...'` (isimle bulmak için) | ✅ ÇALIŞIR |
| `TPanel(pnl).Caption := ''` (panel ortasındaki "Name" yazısını kaldır) | ✅ ÇALIŞIR [CANLI] |
| `TLabel(x).Font.Color := <TColor tamsayı>` (ör. 255=kırmızı, 16711680=mavi) | ✅ ÇALIŞIR [CANLI] — `clXXX` sabitine gerek yok, tamsayı ver |
| `TPanel(pnl).Color := <tamsayı>` **TEK BAŞINA** | ⚠️ görünmez (tema ezer) |
| `TPanel(pnl).ParentBackground := False;` + `.Color := <tamsayı>` | ✅ ÇALIŞIR [CANLI] — temalı VCL'de panel rengi için ParentBackground şart |
| **`TEdit.Create(...)`** | ❌ **NIL döner → AV `00000000`** (textbox EKLENEMEZ) |
| GENELSCRIPT'te **sayısal (Extended) DÖNÜŞLÜ `function`** | ❌ **AV `00000000`** (string-dönüşlü ya da inline kullan; Extended LOKAL değişken OK) |

**Değer göstermek için desen (grid kolonu §3c yapılamadığında):** alt `TPanel(alBottom)` + iki `TLabel` + toolbar `ToolButtonAdd` butonu;
butona basınca label.Caption güncelle. Guard: `if FindComponent('pnlX') <> nil then Exit` (panelin Name'iyle, tekrar eklemeyi önler).
Çalışan üreteç: `WolvoxGridEditor/maliyetgen.py` (servis stok-maliyet label paneli, CANLIDA ÇALIŞTI).
Not: label'ı satır-değişiminde OTOMATİK güncelleyemezsin (per-satır olay kancalanmıyor, §3c) → butonla tetiklenir.

```pascal
// [DOĞRULANDI: TLabel/TPanel/Name çalışır; TEdit AV verir]
var pnl: TObject; lbl: TObject;
begin
  if TComponent(Sender).FindComponent('pnlX') <> nil then Exit;
  pnl := TPanel.Create(TComponent(Sender));
  TControl(pnl).Parent := TWinControl(Sender);
  TControl(pnl).Align := alBottom; TControl(pnl).Height := 26;
  TComponent(pnl).Name := 'pnlX';
  lbl := TLabel.Create(TComponent(Sender));
  TControl(lbl).Parent := TWinControl(pnl);
  TControl(lbl).Left := 12; TControl(lbl).Top := 6;
  TLabel(lbl).Caption := 'Deger: -'; TComponent(lbl).Name := 'lblX';
  // degeri sonra bir butonun handler'inda: TLabel(frm.FindComponent('lblX')).Caption := ...
end
```

**Stilleme reçetesi — ikon + renk + yazı [CANLI DOĞRULANDI 2026-11]:** Eklenen kontrollere görsel düzen verilebilir:
- **Buton ikonu:** `TToolButton(b).ImageIndex := N;` (bkz §2a; ToolBar1 global ImageList, map §2a'da).
- **Panel yazısını kaldır:** `TPanel(pnl).Caption := '';` (varsayılan Caption = Name göründüğü için).
- **Panel rengi:** `TPanel(pnl).ParentBackground := False; TPanel(pnl).Color := <tamsayı>;` — temalı VCL'de `ParentBackground:=False` OLMADAN renk görünmez.
- **Yazı rengi:** `TLabel(lbl).Font.Color := <tamsayı>;` (`Font` erişimi ÇALIŞIR; `clRed` gibi sabite gerek yok).
- **TColor tamsayı formatı = `$00BBGGRR`** (R düşük bayt): kırmızı=255, yeşil=32768 (`$008000`), mavi=16711680, açık sarı=13434879 (`$00CCFFFF`), lacivert=8388608, beyaz=16777215, siyah=0.
- **İDEMPOTENT uygula:** stili her aktivasyonda bul-ya-da-oluştur deseniyle yeniden ver (guard'la Exit etme — yoksa mevcut kontrole uygulanmaz, bkz §2a idempotent şart).
- **after-script'e `MesajBilgi` KOYMA:** OnActivate her odaklanışta tetiklendiği için sürekli açılır; mesajı yalnız buton handler'ına koy. (Teşhis paketleri hariç.)
Çalışan örnek: `WolvoxGridEditor/maliyetgen.py` (maliyet paneli: yazı kalk + panel sarı + Seçili kırmızı / Toplam mavi, mesajsız).

### 2c. Mevcut butonun davranışını değiştirmek
Butonu yeniden yazmak yerine olayına **Before/After** script'i bağla (tasarımcıda bileşeni seç → olay → Before/After).
Action'a bağlı butonlarda (çoğu `TsSpeedButton` `Action=...` kullanır) kancayı **Action'ın `OnExecute`** olayına koy.
`ExecNotifyEvent(Nesne, 'OlayAdi')` mevcut bir olayı script'ten tetikler; `GetEvent` / `RestoreEvent` orijinal olayı alır/geri koyar. [DOĞRULANDI: imzalar]

### 2d. Kısayol
`TextToShortCut('Ctrl+Shift+K')` → `TAction.ShortCut`; ya da `TMenuItem` oluşturup forma ait popup'a eklemek. [ÇIKARIM]

### 2e. Sıfırdan yeni ekran
Paket içinde `DESIGN` öğesi = tasarımcıda çizilen form (`TAsDesignerForm`, DFM olarak saklanır). Açmak:
`AsFormCreate('TasarımAdı')` (modal benzeri) / `AsFormCreateMDI('TasarımAdı')` (MDI pencere; "Script MDI form ayarı" gerekir). [DOĞRULANDI: imzalar + hata metinleri]
Bir paneli form gibi göstermek: `PanelFormGoster(Panel, 'Başlık', OldWH, FormHeaderVisible)`.

## 3. Grid özelleştirme

Wolvox grid'i: **`TASRXDBGrid`** (Akınsoft'un RxDBGrid türevi; DevExpress değil). 678 formda 925 örnek. [DOĞRULANDI]

### 3a. Grid'in script'e açık API'si [DOĞRULANDI: imzalar]
```pascal
function  GridColumnAdd(AGrid: TObject; AFieldName: String; ACaption: String; AWidth: Integer): TColumn;
procedure GridColumnsCreate(AGrid: TObject; AFieldName: Array of String; ACaption: Array of String; AWidth: Array of Integer);
function  GriddeAlanBulCol(Grid: TDBGrid; FieldName: String): TColumn;
procedure GriddeAlanSaklaA(Grid: TAsRxDBGrid; Alan: Array Of String; Vsb: Boolean);   // sütun göster/gizle
procedure GriddeAlanSil(Grid: TAsRxDBGrid; Alan: Array Of String);
function  CreateField(ADataSet: TDataSet; AFielTypeName, AFieldName: String; ASize: Integer; ACalcField: Boolean): TField;
procedure FieldHassAyarla1(ADataSet: TDataSet; AFields: array of String; DisplayFormat, EditFormat: String);
```
**Grid kolon manipülasyonu — CANLI ne ÇALIŞIYOR / ÇALIŞMIYOR [2026-11, DBGridHR]:**
- ✅ `GridColumnAdd(grid, alan, başlık, genişlik)` — kolon ekler (çakışmasız alana; §3c).
- ✅ `GriddeAlanBulCol(TDBGrid(grid), alan): TColumn` — var olan (görünür) kolonu bulur.
- ✅ `TColumn(col).Index := N` — kolonu N konumuna taşır (ÇALIŞIR; yalnız çakışmasız/temiz kolonda — aynı FieldName'e
  iki kolon varken no-op gibi görünür). Hedef kolonun Index'ini okuyup atamak için getter de ✅.
- ✅ `TColumn(col).Title.Caption := '...'` — kolon başlığını değiştirir.
- ❌ `TColumn(col).Visible := True` ve `.Width := N` — script motorunda İŞE YARAMADI (gizli kolonu göstermek/
  genişlik için kullanma; paket sessizce çalışmıyor). Gizli kolonu göstermek gerekiyorsa `GriddeAlanSaklaA` dene
  ya da kullanıcı Wolvox'un kendi "sütun seç"inden göstersin. DBGridHR'de 71 native kolon var (çoğu gizli).

### 3b. Hücre renklendirme — `OnGetCellParams` [DOĞRULANDI: olay tipi script'e kayıtlı]
```pascal
TGetCellParamsEvent = procedure(Sender: TObject; Field: TField; AFont: TFont; var Background: TColor; Highlight: Boolean);
```
Wolvox'un kendi grid'lerinin 338'i bu olayı zaten kullanıyor → yeni handler bağlamak orijinal renklendirmeyi ezer;
**After** kancası tercih edilmeli. [ÇIKARIM]
```pascal
// [DENENMEDİ] TK_FaturaF: satır grid'i DBGridHR, miktar 0 ise kırmızı
procedure HrRenk(Sender: TObject; Field: TField; AFont: TFont; var Background: TColor; Highlight: Boolean);
begin
  if (not Highlight) and (Field.DataSet.FieldByName('MIKTARI').AsFloat = 0) then
    Background := clRed;
end;

begin
  SetEventMethod(This.FindComponent('DBGridHR'), 'OnGetCellParams', 'HrRenk');
end;
```

### 3c. Hesaplanmış sütun ekleme — DATASET yolu kapalı, GRID yolu AÇIK (güncellendi 2026-11)
Teorik tarif: formun `oncreate` Before'unda `CreateField(..., True)` + dataset `OnCalcFields` After kancasında değer + `GridColumnAdd`.
**DATASET tarafı: TK_ServisF/ServisHr_Ds üzerinde sistematik test edildi (2026-10) ve HİÇBİR dataset kanca noktası işe yaramadı:**
- **Form `OnActivate`** kancalanıyor (butonlar burada çalışıyor) AMA o an `ServisHr_Ds` **AÇIK** → `CreateField` yapılamaz (alan açık dataset'e eklenemez).
- **Form `OnCreate`** paket script'ine **KANCALANMIYOR** (hiç tetiklenmedi — script sistemi forma OnCreate'ten sonra bağlanıyor). Yani "oncreate Before" yolu yok.
- **Component/dataset olayları** (`ServisHr_Ds.BeforeOpen`, `.OnCalcFields`, `.AfterClose`) **KANCALANMIYOR** (CompBaseName=komponent adı denendi, tetiklenmedi). Yani değeri koyacağımız OnCalcFields After kancası kurulamıyor.
- **OnActivate'te `ds.Close; CreateField; ds.Open`** → **istisna** (master-detail kısıtı; `ServisHr_Ds` detail olarak kapatılamıyor).
- **Runtime `SetEventMethod(ds,'OnCalcFields',..)`** → werp **AV crash** `0x17143BC` (ayrıca mevcut native OnCalcFields'i ezer).

**GRID tarafı AÇIK [CANLI DOĞRULANDI 2026-11] — dataset olaylarının aksine grid olayları kancalanıyor:**
- **`GridColumnAdd(DBGridHR, alan, başlık, genişlik): TColumn` CANLI ÇALIŞIR** → grid'e anında yeni kolon ekler.
  ⚠ OnActivate her odaklanışta tetiklendiği için **guard ŞART** (yoksa her seferinde bir kolon daha eklenir) →
  gizli sentinel bileşen (`if FindComponent('sentGridKol')=nil then ekle + oluştur`).
- **Grid OLAYLARI `SetEventMethod(grid, 'OlayAdı', 'Handler')` ile crash ETMEDEN kancalanır** (dataset olayları 0x17143BC
  veriyordu — grid ayrı nesne). `OnGetCellParams` canlı bağlandı, hücre renkleri değişti, çökme yok.
  ⚠ **AMA `SetEventMethod` native olayı EZER** → grid'in kendi renklendirmesi (müşterinin rengarenk grid'i) silinir.
  Bu yüzden grid'in zaten kullandığı olayı (ör. `OnGetCellParams`, 338 formda yaygın) **BAĞLAMA**.
- **Hesaplanmış kolon yolu (OnCalcFields'siz) — ÇÖZÜLDÜ, CANLI DOĞRULANDI:** kolonu ekle + **`OnDrawColumnCell`** olayını
  kancala + hücreye hesaplanmış metni `TDBGrid(Sender).Canvas.TextOut(...)` ile çiz. Canvas/TRect/TGridDrawState script
  motorunda KAYITLI (çalıştı). Kritik kurallar:
  - Handler SADECE `Column.Title.Caption = '<başlık>'` olan kolona çizsin → native sütunlar/renkler (OnGetCellParams,
    DefaultDrawing) olduğu gibi kalır. (Aynı FieldName'e bağlıysa yanlışlıkla native sütuna da yazılır — Title ile hedefle.)
  - Sağa hizalama: `x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;` sonra `TextOut(x, Rect.Top+2, s)`.
  - Değer kaynağı: aşağıdaki **"✅ Değer = SON ALIŞ FİYATI"** (STOKHR) — cents CAST ile locale/float derdi yok; satır = birim/100 * MIKTARI.
    (STOK_FIYAT'tan sabit fiyat çekmek YANLIŞ olur; kullanıcı son fiili alış fiyatını istedi.)
  - after-script kapanış `End;`'i werp ekler → sona 'end' KOYMA; after-script'e `MesajBilgi` KOYMA (bkz §2 stilleme).
  - Perf: handler her hücre çiziminde SQL atar; küçük fişte sorunsuz, çok satırda yavaşlarsa stok-başına cache.
  Çalışan üreteç: `WolvoxGridEditor/gridmaliyetgen.py` (servis DBGridHR'ye hesaplanmış "Maliyet" kolonu, çizim CANLI ÇALIŞTI).
- **✅ YENİ KOLON EKLE + KONUMU KODDAN AYARLA — ÇÖZÜLDÜ (2026-11 CANLI, nihai yöntem):**
  `GridColumnAdd` ile yeni kolon ekle AMA **grid'de native kolonu OLMAYAN bir ServisHr_Ds alanına** bağla (yoksa aynı
  FieldName'e iki kolon → sıra/.agr BOZULUR; EKBILGI_1/VARYANT_KODU gibi native kolonu olan alanlar kullanılmaz).
  Çakışmasız 14 alan: `ANA_STOKKODU, BLMASKODU, KDV_TUTARI, MUH_KODU_GENEL, PAZ_PERS_BLKODU, BIRIMLER, KPBDVZ,
  DVZ_IND_FIYAT, DVZ_IND_TUTAR, KDV_DURUMU, MIKTAR_BRM, SERINO_KULLAN, BLPAKETKODU, BIRIM_CARPANI` (değeri çizimle üstüne yazılır).
  - **SALT GÖRÜNTÜ — DB'ye YAZMAZ (CANLI onaylı):** `OnDrawColumnCell` yalnız `Canvas.TextOut` ile hücrenin üstüne metin **boyar**;
    bağlandığı çakışmasız alanın (ör. Kar%→`BLMASKODU`, Maliyet→`ANA_STOKKODU`) veritabanındaki değeri **DEĞİŞMEZ**. Biz hiçbir
    yerde bu alana `ds.Edit/Post` yapmıyoruz; grid her repaint'te yalnızca yeniden **çiziliyor**, veri değil. (`BLMASKODU` =
    "Bağlantı MASter KODU" = satırın ait olduğu ana kaydın BLKODU'su; `SERVISHR.BLMASKODU`→`SERVIS` — bkz `veritabani.md`.
    Kaydedilmemiş fişte `ServisHr_Ds` bellek-içi olduğu için genelde 0/boş, ekranda native kolonu yok → üstüne çizmek güvenli.)
    Eklenen kolon zaten düzenlenemiyor (CANLI: yazılan kaydolmadı) → kullanıcının o alanı yanlışlıkla bozma riski de yok.
  **`TColumn.Index := N` ÇALIŞIR** (temiz/çakışmasız kolonda; çakışmalıda no-op gibi görünür — eski yanlış teşhis buydu).
  Belirli bir kolonun önüne koymak için hedefin Index'ini runtime oku:
  ```pascal
  col := GridColumnAdd(grid, 'ANA_STOKKODU', 'Maliyet', 90);  // temiz alan
  fcol := GriddeAlanBulCol(TDBGrid(grid), 'KPB_FIYATI');      // 'Fiyati' kolonu
  if (col<>nil) and (fcol<>nil) then TColumn(col).Index := TColumn(fcol).Index;  // Fiyati'nin soluna
  SetEventMethod(grid, 'OnDrawColumnCell', 'GridMlyCiz');     // FieldName='ANA_STOKKODU' hedefle
  ```
  Her OnActivate'te yeniden konumlandığı için KALICI (kullanıcının "görünümü kaydet"ine bile gerek yok). Guard: gizli
  sentinel bileşen (yoksa aktivasyon başına bir kolon daha). Satır verisi handler'da `Column.Field` yerine form'un
  `ServisHr_Ds`'inden okunur (GetParentForm+FindComponent) → alanın aktif Field'ı olmasa da çalışır. Birden çok hesaplanmış
  kolon: her biri farklı temiz alan + başlık + konum. (Alternatif: VISIBLE unused native kolonu `GriddeAlanBulCol` ile
  bulup başlığını değiştirip çizmek de olur ama konum için kullanıcının .agr kaydına güvenir.)
- **✅ Değer = SON ALIŞ FİYATI (STOK_FIYAT değil):** `SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) FROM STOKHR
  WHERE BLSTKODU=.. AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR WHERE ...)`
  (KPB_GMIK>0=giriş/alış; MAX(BLKODU)=en son kayıt; Firebird+MSSQL uyumlu — FIRST/TOP YOK). Satır = birim/100 * MIKTARI.
  Üreteç `gridmaliyetgen.py` bu çözümü içerir (CANLI DOĞRULANDI: kolon Fiyatı'nın solunda konumlu + değer doğru).
- **✅ KAR % kolonu + aynı handler'da çoklu kolon [CANLI 2026-11]:** Tek `OnDrawColumnCell` handler FieldName'e göre
  BİRDEN ÇOK hesaplanmış kolon çizebilir (maliyet=`ANA_STOKKODU`, kar=`BLMASKODU`; ikisi de çakışmasız alan).
  ⚠ İki ayrı pakette iki OnDrawColumnCell hook'u ÇAKIŞIR (ikincisi ezer) → maliyet+kar TEK pakette, TEK handler'da.
  Kar % = `(fiyat - maliyet) / maliyet * 100`. **Maliyet 0 & fiyat>0 → "%100"** (maliyetsiz=tüm kâr), fiyat 0 → '-'
  (0 maliyete oran hesaplanmaz). Fiyat değişince grid repaint → Kar otomatik güncellenir. `gridmaliyetgen.py show_kar`.
- **✅ SATIR BAŞINA YÜZDE FİYAT DEĞİŞTİRME [CANLI] (`satirfiyatgen.py`):** seçili ServisHr_Ds satırının `KPB_FIYATI`'sini
  `ds.Edit; := yeni; ds.Post` ile değiştir → **Wolvox satır+fiş TOPLAMLARINI kendi recalc eder** (script API'de hazır
  recalc fonksiyonu yok, native Post mekanizması yeter — CANLI doğrulandı). Yüzde girişi **popup (`InputBox`)** ile;
  Geri Al (son) + Sıfırla (tümü, orijinal fiyat haritası gizli label'da). 3 buton TOOLBAR'da (ikonlu).
  ⚠ **RUNTIME KONTROL SINIRI [CANLI]:** `TEdit` (textbox) ve `TButton` (panel/sekme butonu) `Create` → **AV/çöker**;
  `TsEdit`/`TsPageControl` script'te **"unknown identifier"**; çalışma-anı `TsTabSheet`+kontrol → AlphaSkins paint
  **çökmesi**. Yani script'le inline textbox/panel-butonu/skin-sekme YAPILAMAZ → buton=yalnız `ToolButtonAdd` (toolbar),
  girdi=`InputBox` popup. (Çalışan: `TLabel`/`TPanel`.Create, `ToolButtonAdd`, `GridColumnAdd`, `SetEventMethod` grid olayı.)
  **⚠ YAZDIRMA/FASTREPORT KISITI:** `OnDrawColumnCell` değeri yalnız EKRANA (Canvas) çizer; gerçek alan verisi değildir
  (kolon boş bir alana bağlı). Yazdırma/FastReport alan verisini okuduğu için **Maliyet çıktıda BOŞ görünür** (çıktı
  bozulmaz, sadece değer gelmez). Çıktıya değer için: gerçek alana yazmak (OnCalcFields tıkanması), özel rapor/FastReport
  şablonu, ya da yazdırma öncesi alanı doldurup geri almak. [PİPELİNE: canlı doğrula + yöntem seç]
- **✅ ANLIK "Toplam Maliyet" alt-toplamlara — ÇÖZÜLDÜ (2026-11 CANLI):** dataset olayı kancalanmadığı için gerçek-zamanlı
  tetik yok → toplamı **çizim döngüsünde BİRİKTİR** (OnDrawColumnCell her satırda çalışıyor zaten). Kritik noktalar:
  - Reset (ilk satır): `ds.FieldByName('SIRA_NO').AsInteger <= 1` — `ds.RecNo` motorda YOK, SIRA_NO alanı çalışır.
  - Accumulator: EKRAN DIŞI gizli `TLabel`'da **cents** (`StrToIntDef`/`IntToStr`) — GENELSCRIPT'te global `var` derlemeyi
    BOZUYOR, kullanma. Row cents = `Round(unitc*mik)`.
  - Toplam label'ı "Genel Toplamlar" kutusuna parent: `gb := FindComponent('GroupBox1'); TLabel.Create → Parent:=TWinControl(gb)`.
    GroupBox1 geometrisi 232×68, Genel Toplam değeri Top=11'de → bizim label Left=8/Top=42 (altına). DFM'den okundu.
  - Her satır çizilince label güncellenir → stok ekleyince ANLIK. (Zayıf nokta: kısmi repaint'te çift sayma olabilir;
    pratikte stok ekleme tam repaint yapıyor → CANLI OK.) `gridmaliyetgen.py` `show_total=True` ile bunu üretir.

**Güvenli alternatif (her durumda çalışır):** çapraz-tablo değeri için toolbar **BUTONU** (OnActivate'te eklenir) →
seçili/ilk satırın değerini `SQLCalistir1` ile çekip panel/label'da göster (bkz. §2b maliyet paneli, servis→reçete/fatura butonları).
Kalıcı, renk bozmayan kolon istenirse Wolvox'un kendi `.agr` düzeni (§3e) de var.

### 3d. Grid'de en çok kullanılan olaylar (Wolvox'un kendi kullanımı) [DOĞRULANDI: 925 grid sayımı]
`OnGetCellParams` 338 · `OnDblClick` 267 · `OnKeyPress` 250 · `OnCustomize` 157 · `OnEditButtonClick` 78 · `OnColExit` 31 · `OnKeyDown` 15 ·
`OnDrawColumnCell` 9 · `OnColEnter` 8 · `OnTitleBtnClick` 5 · `OnCellClick` 4 · `OnTitleClick` 4 · `OnCanEditCell` 3.
Özellikler: `Columns` (FieldName, Title.Caption, Width, Visible, ReadOnly, Color, Font, Alignment, ButtonStyle, PickList), `Options`
(dgEditing, dgRowSelect, dgMultiSelect...), `ReadOnly`, `As_SummaryFooter*` (alt toplam satırı), `As_Sorter.*`, `TitleButtons`, `FixedCols`, `MultiSelect`.

### 3e. Kullanıcı grid düzeni dosyaları (script'siz) [DOĞRULANDI]
`<Wolvox9>\Erp\Settings\Ini\<KULLANICI>\Grid\<FormSınıfı>_<GridAdı>[_o].agr` — UTF-8 BOM'lu INI, her alan bir bölüm:
```ini
[CARIKODU]
INDEX=0
COLOR=clBlack
VISIBLE=1
WIDTH=80
FONT_NAME=Tahoma
FONT_COLOR=clWindowText
FONT_SIZE=8
FONT_BOLD=1
FONT_ITALIC=0
FONT_UNDERLINE=0
FONT_STRIKEOUT=0
```
Aynı kullanıcı klasöründe: `Grid_SummaryFooter`, `FormDesign` (*.rfd, çalışma anı tasarımcısı, binary), `FormSetting`, `ShortCuts`, `Report`, `SqlReportForm`.
Script'ten dizin: `GridDizini`, `FormAyarDizini`, `KisayolDizini`. Toplu dağıtım için `.agr` dosyalarını kullanıcı klasörlerine kopyalamak
mümkün [ÇIKARIM]; `_o` sonekinin anlamı (orijinal/varsayılan) doğrulanmadı.

## 4. Olay kancaları ile iş kuralı ekleme (kaydetmeden önce kontrol vb.)
Fatura girişi dataset olayları [DOĞRULANDI: DFM `TK_FaturaF`]:
`Fatura_Ds`: AfterOpen, BeforeInsert, AfterInsert, BeforeEdit, AfterEdit, **BeforePost**, AfterPost, BeforeCancel, BeforeDelete, AfterScroll, OnCalcFields ·
`FaturaHr_Ds` (satırlar, `FATURAHR WHERE BLFTKODU=:PARAM1`): BeforeInsert, AfterInsert, BeforeEdit, **BeforePost**, AfterPost, BeforeDelete, AfterDelete, AfterScroll, OnCalcFields.
```pascal
// [DENENMEDİ] FaturaHr_Ds.BeforePost — Before kancası: 0 fiyatlı satırı engelle
begin
  if This.FindComponent('FaturaHr_Ds').FieldByName('KPB_FIYATI').AsFloat <= 0 then
  begin
    MesajBilgi('Fiyat sıfır olamaz', nil);
    Abort;
  end;
end;
```

## 5. Veritabanına yazma (script içinden)
Bağlantı nesnesi script'e değişken olarak verilir (adı doğrulanmadı — tasarımcının "Component List"inde görünür) [ÇIKARIM].
`QueryCreate(Conn, SQL): TDataSet`, `SQLCalistir1(Conn, SQL, Varsayilan): Variant`, `ExecSQL(Conn, SQL)`,
`NewKodu(Conn, 'FATURA_GEN', 1)` (yeni BLKODU), `TrsCommitA(...)`, `TrsRollbackA(...)`, `GetServerDate(Conn)`.
Yeni kayıtta `BLKODU` daima `<TABLO>_GEN` generator'ından alınmalı; hareket tablolarında `ENTEGRASYON` kuralına uy (bkz. veritabani.md).

## 6. Paket kurulumunda DB değişikliği
Paket `USER_DB_SQL` (SIRKET.FDB) satırlarıyla kurulumda SQL çalıştırır: `BAG_KODU='SCRIPT_<BLKODU>'`, `FDB` (Firebird) ve `MSSQL` ayrı metin,
`SATIR_UPDATE`. Böylece paket kendi tablo/alanını ekleyebilir. Paket parametreleri: `GetParamsValue('Ad', Varsayilan)`
(tipler: Metin, Sayısal, Ondalıklı, Evet/Hayır, Tarih, Saat, Çoktan Seçmeli). Paket dosyası uzantısı `.asscr`. [DOĞRULANDI: string'ler]

## 7. Açık sorular (gerçek Wolvox'ta doğrulanacak)
1. Class script içinde Before/After prosedürlerinin tam adlandırması (`%s_%s_%s` şablonu: muhtemelen `Bileşen_Olay_Before`) ve gövde iskeleti.
2. Before kancasında `Abort`'un orijinal olayı durdurup durdurmadığı.
3. Bağlantı (Connection) değişkeninin adı.
4. `This.FindComponent` yerine `{$CompFinder}` ile atanan değişkenlerin önerilen kullanımı.
Doğrulama yolu: Wolvox'ta Tanımlar → Script Paket İşlemleri → mevcut bir paketin (örn. kullanıcının `irs`, `vadetoplam`) koduna bakmak.
