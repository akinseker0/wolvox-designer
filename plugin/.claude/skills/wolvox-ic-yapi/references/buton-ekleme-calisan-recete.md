# Forma Özel İşlevli Buton Ekleme — ÇALIŞAN Reçete (Wolvox'ta doğrulandı)

Örnek: TF_CariHrkRaporuF (Cari Hareket Raporu) toolbar'ına, tıklayınca kendi kodumuzun
çalıştığı "Özel İşlem" butonu. Wolvox'un kendi Pascal Script paket sistemiyle
(Tanımlar → Script Paket İşlemleri). **Gerçek Wolvox'ta çalıştırıldı ve doğrulandı: 2026-10-27.**

## Kurulum — pakette İKİ item

### 1) GENELSCRIPT item'ı (top-level handler buraya)
Sadece prosedürü yaz; **kendi `begin`/`end.`'ini EKLEME** — sistem metnin sonuna `begin … end;`
kendisi ekler (bkz. `decompile/script-olay/GenelScriptMethodEkle.c`). Kendin eklersen çift ana blok
olur, paket derlenmez, buton görünmez/kaybolur:

```pascal
procedure Btn_Ozel_Click(Sender: TObject);
begin
  MesajBilgi('Ozel Islem butonu calisti!', nil);
end;
```

### 2) CLASSLIST → <FormSinifi> → onactivate → After (butonu kuran gövde)
Bu alanda üstte sabit `procedure <ad>_Script_After(Sender: TObject);`, altta sabit `End;` vardır;
sadece **gövde** yazılır (kendi `procedure`/`end.`'ini ekleme):

```pascal
var tb: TObject; b: TObject;
begin
  tb := TComponent(Sender).FindComponent('ToolBar1');
  if tb = nil then Exit;
  if (TComponent(Sender).FindComponent('btnOzel') <> nil)
     or (TComponent(tb).FindComponent('btnOzel') <> nil) then Exit;  // onactivate tekrarlanir
  b := ToolButtonAdd(tb, 'Btn_Ozel_Click', 'Ozel Islem');
  if b <> nil then TComponent(b).Name := 'btnOzel';
```

İkisini kaydet → formu kapat-aç → buton gelir, tıklayınca handler çalışır.

## Kritik gerçekler (decompile + Wolvox'ta doğrulandı)

- **Olay gövdesinde form referansı = `Sender`** (olay parametresi). `This`/`Self`/`Screen.ActiveForm` DEĞİL.
  `This` bu motorda tanımlı değil; `Screen.ActiveForm` öndeki yanlış formu (ör. script tasarımcısı) verir.
- **Bağlantı değişkeni = `Wolvox_DB`** (`Conn` değil). Örn: `QueryCreate(Wolvox_DB, 'SELECT ...')`.
- **GENELSCRIPT handler'ında `Sender` = tıklanan BUTON** (form değil!). Formu
  `GetParentForm(TControl(Sender), True): TCustomForm` ile al, sonra `FindComponent(...)`.
- **Paket olay-script'inde top-level `procedure` OLMAZ**: Compile (`AsScriptU.TPSPaket.Compile`) kodu
  `_Script_After` gövdesi olarak sarar; top-level procedure → `(2:1) BEGIN expected`. Handler bu yüzden
  GENELSCRIPT'e konur. (Bkz. `script-ortam-kurallari.md`.)
- **`SetEventMethod` handler adını bağlama anında global proc tablosunda arar; bulamazsa SESSİZCE bağlamaz**
  → buton görünür ama tıklayınca hiçbir şey olmaz (BUG1). Handler top-level + buton kurulurken kayıtlı olmalı.
- Bu motorda **unknown identifier**: `This`, `Conn`, `VarToStr`, `ClassName`.
  **Kayıtlı**: `MesajBilgi(msg,nil)`, `ShowMessage`, `ToolButtonAdd`, `SetEventMethod`, `QueryCreate`,
  `ExecSQL`, `SQLCalistir1`, `NewKodu`, `GetFindForm`, `GetPropValue`/`SetPropValue`, `IntToStr`,
  `FormatFloat`, `EncodeDate`, `TField.AsString`.
- Dedup: eklenen TToolButton forma ait DEĞİL → hem `Sender.FindComponent` hem `ToolBar1.FindComponent`
  ile kontrol et; formun `Tag`'ine güvenme (önbellekteki form örneğinde kalır, buton kaybolsa da).
- SQL sonucu gösterirken `VarToStr` yok → `QueryCreate(...).FieldByName('...').AsString` kullan.

## Gerçek iş yapan örnek: seçili cari bakiyesi

GENELSCRIPT'teki `Btn_Ozel_Click`'i bununla değiştir (onactivate After / buton kurma kısmı aynı kalır).
Alan eşlemesi (şemadan doğrulandı): CARI.BLKODU → CARIHR.BLCRKODU; bakiye = `SUM(KPB_BTUT - KPB_ATUT)`,
`SILINDI=0`. Seçili cari formun `CariHr_Q` (SELECT * FROM CARI) dataset'inin aktif kaydıdır.

```pascal
procedure Btn_Ozel_Click(Sender: TObject);
var frm: TObject; ds: TDataSet; q: TDataSet; crk, unvan, sonuc: string;
begin
  frm := GetParentForm(TControl(Sender), True);   // Sender = buton -> formu bul
  if frm = nil then begin MesajBilgi('Form bulunamadi', nil); Exit; end;
  ds := TDataSet(TComponent(frm).FindComponent('CariHr_Q'));
  if (ds = nil) or ds.IsEmpty then begin MesajBilgi('Secili cari yok', nil); Exit; end;
  crk := ds.FieldByName('BLKODU').AsString;           // CARI.BLKODU
  unvan := ds.FieldByName('TICARI_UNVANI').AsString;
  q := QueryCreate(Wolvox_DB,
       'SELECT SUM(KPB_BTUT - KPB_ATUT) AS BAKIYE FROM CARIHR WHERE BLCRKODU=' + crk + ' AND SILINDI=0');
  if (q <> nil) and (not q.IsEmpty) then sonuc := q.FieldByName('BAKIYE').AsString else sonuc := '0';
  MesajBilgi(unvan + #13#10 + 'Bakiye (KPB): ' + sonuc, nil);
end;
```

## Otomatik paket (.asspack) üretme — elle yapıştırmadan içe aktarma

`wolvox_paket.py` (Blowfish/madCrypt çözülmüş) bir şablon `.asspack`'i klonlayıp script yükünü
değiştirerek **içe-aktarılabilir paket** üretir (DB'ye dokunmaz; Wolvox "İçe Aktar" ile alır).
`build_asspack2(...)` HEM CLASSLIST olay `AfterScript`'ini HEM `GENELSCRIPT` `Data`'sını yamalar.
**Wolvox'ta doğrulandı (2026-10-27): import → derle → çalış.**

Paket içi iki store (TPF0 `TScrDataStorage`):
- **CLASSLIST** store: `CompBaseName`=<FormSınıfı>, `EventName`=OnActivate, `AfterScript` = olay gövdesi.
  Saklanan AfterScript biçimi = `begin <ifadeler>` (sonda `end.` **YOK**; Wolvox Compile `End;` ekler).
- **GENELSCRIPT** store: `Data` = top-level handler prosedür(ler)i; sadece `procedure ...; ... end;`
  (ana `begin end.` bloğu YOK; aaa çalışan paketinde ve buttongen çıktısında böyle).

⚠ **KRİTİK (Wolvox'ta canlı doğrulandı):** GENELSCRIPT store **DÜZ global-metot store'u** olmalı —
`ScriptType=stCustomReport` ve `ScriptEventStores` **OLMAMALI**. stCustomReport'lu GENELSCRIPT metodu
global **kaydetmez** → buton görünür ama tıklanınca çalışmaz (SetEventMethod sessizce bağlamaz; BUG1).
Doğru yapılı şablon: repoda `template_buton.asspack` (kullanıcının çalışan paketinden türetildi,
lisans/kullanıcı boşaltıldı — repoda gizli bilgi yok). LISANS/PCUSER build anında kullanıcının
çalışan paketinden `extract_license` ile doldurulur (içe aktarma lisans kontrolünü geçsin diye).

Byte-level çapalar: AfterScript için `b'AfterScript'`; GENELSCRIPT Data için `b'GENELSCRIPT'`
(DataName değeri) sonrası ilk tip-12 uzun string. Şablonda `CompBaseName` ilk eşleşme CLASSLIST
store'u (ikincisi GENELSCRIPT'in `TSafScript`'i — ona dokunma).

**Önemli:** `OnActivate` her aktifleşmede (açılış, **filtreleme**, kapanış) tekrar çalışır →
olay gövdesinde mutlaka guard olmalı (buton: `FindComponent`; kolon: `FindField`).

## buttongen üreteci için not
`buttongen.py` çıktısı `This.FindComponent` + tek parça `…end.` üretiyor; bu, PAKET olay-store'unun
sarmalayıcısına UYMUYOR (This yok + top-level procedure reddediliyor). Paket modu için üreteç:
handler'ı GENELSCRIPT'e (top-level, `begin/end.`'siz) koymalı, olay gövdesini `Sender` ile inline yazmalı.
