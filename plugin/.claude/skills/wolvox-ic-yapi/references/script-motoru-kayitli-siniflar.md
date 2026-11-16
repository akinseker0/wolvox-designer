# Pascal Script paket motoru — kayıtlı sınıflar ve native ekran kısıtı

werp.map + Ghidra ForceDecompile ile birebir çıkarıldı (2026-11-16). Paket-modu script'te (olay-store /
GENELSCRIPT) **ne derlenir, ne derlenmez** ve native ekranların neden script'ten açılamadığını belirler.

## Kayıtlı UI/temel sınıflar (uPSC_* SIRegister, werp.map)
- **UI:** `TForm` (uPSC_forms), `TButton` `TLabel` `TEdit` `TListBox` (uPSC_stdctrls), `TPanel` (uPSC_extctrls),
  `TControl` `TWinControl` (uPSC_controls). Ayrıca uPSC_graphics, uPSC_menus, uPSC_buttons, uPSC_comobj (COM).
- **Veri:** `TDataSet` `TField` `TFields` `TFloatField`… (uPSC_DB). `TStrings` `TStringList` (uPSC_classes).
- **KAYITLI DEĞİL → kullanma (derleme hatası `(sat:süt) 'xxx'`):**
  - **`TDBGrid`** (uPSC_dbgrids modülü YOK), muhtemelen `TDataSource`, `TStringGrid`.
  - `Screen` (global), `poScreenCenter` / `alClient` gibi **enum sabitleri**, `mrYes` / `mrNo`
    (ama `mrOk` / `mrCancel` VAR — mrYes yerine değerini `6` yaz).

## Liste göstermek (TDBGrid yok): TListBox deseni
QueryCreate ile çek → `LB.Items.Add(FormatFloat(...)+...)` → `LB.ItemIndex` ile seçimi al → seçilen satıra
dataset'i `First`+`Next`×index ile götürüp değeri oku. `ShowModal` + `Button.ModalResult`.
⚠️ **AMA:** `ShowModal` ile kurulan form, paket **olay-store bağlamında (ör. dataset BeforePost) AÇILMADI**
(canlı: v12-v14). Modal UI'ı kayıt-anı olayından açmak güvenilir değil.

## Native ekranlar (SonFiyat/Ctrl+A, CariBul, StokFiyatları, Alt+F6 stok arama) script'ten AÇILAMAZ
RE: `K_FaturaU.TK_FaturaF.{SonFiyatExecute,CariBulExecute,StokFiyatlariExecute}`:
- Ekranı **iç global nesnelerden** (`_DAT_026d1b64`, `_DAT_026d0130`, `_DAT_026cfadc`) yaratıp vtable 0x110
  (ShowModal) ile açıyorlar; bu globaller mutlak adres, Pascal Script deref edemez.
- `SonFiyatExecute` başta **grid-odak/seçili-hücre önkoşulu** kontrol ediyor (`*(form+0x49c)+0x86==0 → çık`);
  script'ten çağrılınca odak olmadığı için sessizce çıkar (no-op).
- Form referansı: `Fatura_Ds.Owner` ve `GetParentForm(DBGridHR, True/False)` → yanlış form (ExecNotify FALSE).
  `Screen` kayıtlı değil. `GetFindForm` sadece **zaten açık** formu bulur, yeni açmaz.
- **KESİN (canlı):** Doğru formla bile (butonun OnClick'inde `GetParentForm(TControl(Sender),True)` formu
  BULUR) `ExecNotifyEvent(frm,'SonFiyatExecute')` = **FALSE** — ExecNotifyEvent action'ların OnExecute
  handler'larına erişmiyor, yalnızca belirli script-event'lerini çağırabiliyor.
- **SONUÇ:** Native tetikleme peşinde koşma. Değer gerekiyorsa **ekransız** çöz: SQL'den al, satıra doğrudan
  yaz (örnek: `WolvoxGridEditor/alisfiyat0gen.py` → `SonAlisFiyati` + `FaturaHr_Ds.Edit/Post`).

## Dataset hook'u: MASTER'a bağla, satırı kendi olayında gezme
Şablon hook'u satır dataset'ine (`FaturaHr_Ds`) bağlıysa, o dataset'i **kendi BeforePost'u içinde** First/Next
ile gezmek **reentrancy → sert çökme** yapar (try/except bile yakalamaz). Çözüm: `CompName`'i master'a
(`Fatura_Ds`) retarget et (alisfiyat0gen.py `_retarget_compname`); master olayında satırları gezmek güvenli.
Ayrıca satırlar kayıt anında henüz DB'de olmayabilir → canlı dataset'i oku (SQL değil).
