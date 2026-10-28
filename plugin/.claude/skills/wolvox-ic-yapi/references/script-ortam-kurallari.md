# Wolvox Pascal Script — gerçek ortam kuralları (çalışan örnekten)

Kullanıcının gerçek çalışan script'inden (yaşlandırma/vade raporu, ~4540 satır) çıkarıldı.
Özellikle **paket (.asspack) olay-script'i** için bağlayıcı; Frida testiyle de doğrulandı
(top-level procedure → derleyici `(2:1) BEGIN expected` hatası verir).

## YAPI (paket olay-script'i = form OnActivate / stCustomReport AfterScript)
```
var
  <TÜM değişkenler burada; Q: TAsAdQuery; Form: TForm; i: Integer; ...>
begin
  <TÜM mantık doğrudan burada; while/if/iç içe begin-end kontrol akışı>
end.
```
- **Top-level `procedure`/`function` YOK.** Hepsi tek ana `begin...end.` bloğunda inline.
  (Script Tasarımcı'ya ELLE yapıştırmada procedure'lü yapı derlenebilir; ama PAKET olay-store'u kabul etmez.)
- Etkileşim **olay handler'la değil**, `ShowModal` + `ModalResult` ile: formu kur, `BtnX.ModalResult := mrOk`,
  `if Form.ShowModal = mrOk then ...`, gerekiyorsa `while DevamEt do begin ... end` döngüsü.

## VERİ ERİŞİMİ
- `Q := TAsAdQuery(QueryCreate(Wolvox_DB, 'SELECT ...'));` — `Wolvox_DB` bağlantı; `QueryCreate` açık dataset döndürür.
- `Q.FieldByName('ALAN').AsString/AsFloat/AsInteger/AsDateTime`; `Q.Next`; `Q.Eof`; `Q.Free`.
- SQL string'i `' ... ' + ' ... '` ile parça parça; tek tırnak `''` ile kaçılır. Firebird SQL (CURRENT_DATE, DATEADD, EXTRACT, WITH CTE...).

## UI (inline)
- `Form := TForm.Create(nil); Form.Caption/Width/Height/Position/BorderStyle/Font...`
- `Lbl := TLabel.Create(Form); Lbl.Parent := Form; Lbl.Left/Top/Caption/WordWrap...`
- `Btn := TButton.Create(Form); Btn.Parent := Form; Btn.ModalResult := mrOk; Btn.Font.Style := [fsBold];`
- `TPanel`, `TDBGrid`+`TDataSource` (grid.DataSource := DS; DS.DataSet := Q), `TComboBox`, `TDateTimePicker`, `TCheckBox`, `TRadioGroup`, `TEdit`.
- `Screen.Width/Height`, `mrOk/mrCancel`, `clRed/clWhite/$00CCFFFF`.

## ORTAM KISITLARI / mevcut API
- `GetEnvironmentVariable` **çalışmıyor** → `WshShell := CreateOleObject('WScript.Shell'); WshShell.ExpandEnvironmentStrings('%TEMP%')`.
- COM: `CreateOleObject('Excel.Application' / 'WScript.Shell' / 'WinHttp.WinHttpRequest.5.1')` → `.Open/.Send/.SetRequestHeader`.
- Hazır: `ShowMessage`, `MesajBilgi(msg,nil)`, `EncodeDate`, `Trunc`, `Abs`, `FormatFloat`, `IntToStr`, `Copy`, `IntToStr`, `try/except`.
- Lisans/süre kontrolü deseni: `QueryCreate(Wolvox_DB,'SELECT CURRENT_DATE ... FROM RDB$DATABASE')` + `EncodeDate(yıl,ay,gün)` kıyas.

## GENELSCRIPT fonksiyon dönüşü — `Result :=` (fonksiyon adına ATAMA YOK)
GENELSCRIPT store'unda top-level `function` yazarken dönüş değeri **`Result :=`** ile verilir.
Delphi'deki gibi fonksiyon adına atama (`EscQ := r;`) RemObjects Pascal Script'te **derlenmez**:
derleyici adı "0 parametreli çağrı" sanar → paket içe aktarılırken
**`[Error] (sat:süt): Invalid number of parameters`** verir ve o olay (ör. OnActivate) hiç çalışmaz
(form açılmaz). Doğrusu:
```
function EscQ(s: string): string;
begin ... Result := r; end;   // EscQ := r;  DEĞİL
```
(Not: top-level procedure/function YALNIZCA GENELSCRIPT store'unda olur; CLASSLIST olay gövdesi
hâlâ inline `var...begin...end.` — bkz. üstteki YAPI kuralı ve [[buton-ekleme-calisan-recete]].)

## Designer üreteci için sonuç
- `buttongen`/`colgen` **PAKET modunda** top-level procedure KULLANMAMALI. Buton/işlev:
  ya grid/dataset olayına (OnCalcFields) inline bağlanır, ya da ayrı bir UI akışı (ShowModal/ModalResult)
  olarak `var...begin...end.` içinde kurulur. Elle Script Tasarımcı yapıştırması için procedure'lü sürüm ayrı tutulabilir.
