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

## buttongen üreteci için not
`buttongen.py` çıktısı `This.FindComponent` + tek parça `…end.` üretiyor; bu, PAKET olay-store'unun
sarmalayıcısına UYMUYOR (This yok + top-level procedure reddediliyor). Paket modu için üreteç:
handler'ı GENELSCRIPT'e (top-level, `begin/end.`'siz) koymalı, olay gövdesini `Sender` ile inline yazmalı.
