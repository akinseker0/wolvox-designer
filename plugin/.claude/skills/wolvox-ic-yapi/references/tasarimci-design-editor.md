# Script Tasarımcı DESIGN editörü — nelere izin var / yok (werp.exe RE, 2026-11-17)

**Amaç:** Pascal Script paketlerinde ekran/picker kurarken "runtime `TForm.Create`" yerine
**Script Tasarımcı'nın DESIGN editörü**nü kullanmak. Bu doküman, werp.exe decompile'ıyla editörün
nasıl çalıştığını, hangi bileşenlere izin verdiğini ve runtime-script'e göre farkını belgeler.

> Yöntem: `werp.map`'ten adres → Ghidra (tam-analizli `wfull` projesi) ForceDecompile. Bkz
> [notlar/rea-ghidra-kurulum.md](notlar/rea-ghidra-kurulum.md) (hızlı decompile + 976MB tam-analiz projesi).
> **Adres kuralı: VA = map'teki colon-sonrası değer DOĞRUDAN** (segment başı 0x401000 zaten VA).

## 1. Mimari — DESIGN form nasıl çalışır (DOĞRULANDI)
- **Tasarım penceresi:** `TK_ScriptDesignerF` (başlık **"Script Tasarımı"**) = mini-IDE. Sekmeler:
  **Tasarım** (DESIGN editör), **Properties**, **Events**, Event Script, Genel Script, Full Script,
  Text Store, Prg1-4. (Menü: Yetkili → Tanımlar → Aktif Form Script Tasarımı.)
- **Tasarlanan form:** `TAsDesignerForm` (`AsDesignerFormU`). Çizilen form **DFM olarak pakette** saklanır.
- **Runtime örnekleme:** `AsScriptU.TPSPaket.AsFormCreate(ad): TAsDesignerForm` (VA `0x1338ED4`, ~33KB gövde)
  ve `AsFormCreateMDI` (`0x133902C`). Formu **VCL streaming (TReader)** ile DFM'den kurar — runtime script
  sınıf-kaydı yolundan DEĞİL. **Bu yüzden runtime script'te yasak sınıflar DFM'den gelince çalışır.**
- **Runtime designer motoru:** `ASRTDesigner.TASRTDesigner` (147 metot). Öne çıkanlar:
  `AddNonVisible`/`DeleteNonVisible` (**görünmez/non-visual bileşenler destekli** → query/datasource),
  `PasteComponent`, `CustomLoadFromFile`/`CustomSaveToFile` (DFM kaydet/yükle), hizalama araçları (`ASRTDesignerAlignU`).
- **Her bileşen otomatik script değişkeni olur:** `AsDesignerFormU.TAsDesignerForm.ComponentToGlobalVariable`
  (`0xCE8D6C`) + `TK_ScriptDesignerF.ComponentToDegiskenAtamaKodu` (`0xCAA0B0`). Yani tasarımda bıraktığın
  `ASRXDBGrid1`, script'te doğrudan `ASRXDBGrid1` olarak erişilebilir — elle `TForm.Create` + atama gerekmez.
- **Sınıf/property kayıt deposu:** `AsPSClassRecorderU` (TAsClass/TClassInfo/TDataType listeleri) — HEM script
  derleyicisini HEM tasarımcı paletini besler. Palet, `TK_ScriptDesignerF.FormCreate`'te runtime doldurulur
  (statik component listesi değil → `ClassListAyarla` 0xCA7AC8 listeyi runtime kurar).

## 2. İzin verilen bileşen kategorileri (DOĞRULANDI)
Tasarımcıda bu tiplere **özel alan/kolon işleyicileri** var (werp.map sembolleri — birebir):
`TK_ScriptDesignerF.Kontrol_*`:
- **`Kontrol_TCustomDBGrid_Fields`** → DB grid (kolon/alan yönetimi) **TASARIMCIDA DESTEKLİ**.
- **`Kontrol_TDataSet_Fields`** (+ `OnUpdateFieldList`, `OnUpdateSelection`) → DataSet/Query alanları.
- **`Kontrol_TPageControl_AddPage`**, **`Kontrol_TTabSheet_DeleteTabSheet`** → sayfa/sekme.
- **`Kontrol_TImageList_AddImage`**, **`Kontrol_TAddActionList_Fields`** → image list, action list.

Script API'de (skill `data/script_api_full.txt`) tasarımda kullanılabilen tipler de teyit ediyor:
`TASRXDBGrid`/`TAsRxDBGrid` (DB grid), `TAsAdQuery`, `TAdCustomConnection`/`TAsAdConnection`, `TDataSource`,
`TDataSet`, `TField`, `TColumn`, `TForm`, `TPanel`, `TPageControl`, `TTabSheet`, `TButton`, `TLabel`, `TEdit`,
`TListBox`, `TControl`, `TWinControl`, `TStrings`/`TStringList`, `TMenuItem`, `TScreen`, `TImageList`, `TActionList`,
`TAsDesignerForm`, printer/dialog tipleri.

İsmail'in gerçek paketinde (ampirik, [paketler/cozulmus-paketler/ismail-baran](paketler/cozulmus-paketler/ismail-baran))
DESIGN formu `GECMISYILF` içinde: **2× `TASRXDBGrid` + `TAsAdQuery`'ler + `TDataSource`'lar** → hepsi çalışıyor.

## 3. KRİTİK fark — runtime script vs DESIGN form (tıkanmamızın cevabı)
| | Runtime `TForm.Create` (script içi) | DESIGN form + `AsFormCreate` |
|---|---|---|
| Kurulum yolu | PS sınıf-kaydı (uPSC_*) ile yeni nesne | DFM → VCL TReader streaming |
| **TDBGrid / TASRXDBGrid** | ❌ KAYITLI DEĞİL (derlenmez) | ✅ DFM'den gelince ÇALIŞIR |
| **TDataSource / TAsAdQuery** | ❌ (runtime kurulamaz) | ✅ (tasarımda bırak, non-visual destekli) |
| Grid'e veri bağlama | ❌ | ✅ DataSource→DataSet tasarımda bağlı gelir |
| Modal (kayıt olayında) | ❌ `ShowModal` olay-içinde açılmıyor | ✅ modal yerine **panel `Parent`'lama** (ismail deseni) |
| Bileşene script erişimi | elle oluştur+ata | ✅ otomatik global değişken |

**Sonuç:** Bizim "grid/query/datasource script'ten kurulamıyor, modal kayıt-olayında açılmıyor" tıkanmamızın
çözümü = runtime `TForm` değil, **DESIGN editöründe çiz → DFM pakette → `AsFormCreate` → panelini native forma
`Parent`'la**. (Bkz [notlar/ismail-baran-scriptleri-cozuldu.md](notlar/ismail-baran-scriptleri-cozuldu.md),
[notlar/script-motoru-kayitli-siniflar.md](notlar/script-motoru-kayitli-siniflar.md).)

## 4. Kısıtlar / dikkat
- Yalnız **tasarımcı paletindeki (AsPSClassRecorder'a kayıtlı) sınıflar** bırakılabilir; keyfi/kayıtsız VCL
  sınıfı palete gelmez ve stream edilmez.
- Palet listesi runtime kurulduğu için **tam/kesin liste CANLI teyit edilmeli** (Script Tasarımı → Tasarım
  sekmesi → palet); yukarıdaki kategoriler decompile sembolleri + script API + ismail paketiyle doğrulanmış
  çekirdektir, ama paletin tamamı build'e göre değişebilir.
- Tam exhaustive liste gerekiyorsa: ya canlı palet, ya da `ComponentToGlobalVariable`/`AddDesignerControl`'un
  `is`/`InheritsFrom` ile baktığı VMT'leri isimlere çözmek (ek RE).

## Grid — ismail'den öğrenilenler (bizim runtime yöntemimizden BAĞIMSIZ)
İsmail native satır grid'ine (DBGridHR) **kolon EKLEMİYOR**; DESIGN form içinde **kendi grid'ini** kurup native
forma panel olarak gömüyor. Kaynak: [paketler/cozulmus-paketler/ismail-baran](paketler/cozulmus-paketler/ismail-baran)
(`ismail_FaturaUrunSonAlis.pas`, `ismail_Fatura.pas`). Diğer çözülmüş paketlerde (barkod/e-fatura/adres) grid yok.

1. **Grid'i tasarımda kurar (DFM), script'le değil:** `object DBGridIslem2: TASRXDBGrid`,
   `object DBGridIslemAlis2: TASRXDBGrid`, `object ASRXDBGrid1: TASRXDBGrid` (DataSource bağlı, kolonlar hazır).
   → `GridColumnAdd` script'i YOK.
2. **Kolonlar `Columns = <>` ile tasarımda:** her kolonda `FieldName`, genişlik, `Alignment`, `Font.Color`,
   `Title.Font.Color`.
3. **⭐ Kolon/hücre rengi = STATİK DFM property** (OnDrawColumnCell script'i YOK): `Font.Color = clRed/clBlue/clBlack`,
   `Color = clYellow/clBtnHighlight` (hücre arka plan), `Title.Font.Color = clWhite`. Koşullu/dinamik renk gerekirse
   `OnDrawColumnCell`/`OnDrawDataCell` event'i de bağlı — ama sabit renk tasarımda verilir.
   → Biz renk için hep `OnGetCellParams`/`OnDrawColumnCell` script'i yazıp native renklendirmeyi ezme riskine giriyorduk;
   ismail kendi grid'inde tasarım property'siyle hallediyor (ezme derdi yok).
4. **⭐ Grid düzenini `.agr`'den açılışta yükler** (OnLoaded olayında):
   ```pascal
   DBGridIslem2.Load(AsGenel1.GridDizini + self.ashelper.classname + '_' + DBGridIslem.name + '.agr')
   ```
   Kullanıcının "Görünümü Kaydet" ile yazdığı kolon sıra/genişlik düzenini geri yükler. `AsGenel1.GridDizini` = .agr
   klasörü API'si. **MD5-timing sorunu YOK** çünkü kolonlar DFM'de sabit (bizim gridkargen'in uğraştığı sorun burada doğmaz).
5. **TASRXDBGrid built-in:** `SelectColumnsDialogStrings` → grid'in kendinde "kolon göster/gizle" penceresi var.

**Karşılaştırma (ismail DESIGN-grid vs biz runtime native-grid):**
| İş | İsmail (DESIGN form grid) | Biz (native grid, runtime) |
|---|---|---|
| Kolon ekleme | DFM `Columns=<>` (tasarımda) | `GridColumnAdd` + çakışmasız alan |
| Hesaplanmış değer | grid DataSource/query | `OnDrawColumnCell` + `Canvas.TextOut` |
| Kolon rengi | **statik DFM property** | `OnGetCellParams`/`OnDraw` script (native'i ezme riski) |
| Konum/sıra | `.agr` Load (sabit kolon → sorunsuz) | `TColumn.Index` + sentinel + .agr kırılgan |
| Grid sahibi | **kendi (ayrı panel)** | müşterinin native grid'i |

**Ne zaman hangisi:**
- **Native satış-faturası satır grid'ine (DBGridHR) kolon** → hâlâ bizim runtime yöntemi (`GridColumnAdd` +
  `OnDrawColumnCell`, bkz [ekran-ozellestirme.md](ekran-ozellestirme.md) §3; `WolvoxGridEditor`/`gridmaliyetgen.py`).
- **Yeni bilgi/grid göstermek** → ismail yolu temiz: DESIGN form'da grid çiz, renk tasarımda, `.agr` ile düzen,
  paneli native forma `Parent`'la.

## Decompile hedefleri (yeniden üretmek için; VA = map değeri direct)
```
0x1338ED4 AsScriptU.TPSPaket.AsFormCreate          # DFM->form (VCL streaming)
0x133902C AsScriptU.TPSPaket.AsFormCreateMDI
0xCE8BC0  AsDesignerFormU.TAsDesignerForm.Create
0xCE8D6C  ...ComponentToGlobalVariable             # bilesen -> script global
0xCA48A4  TK_ScriptDesignerF.FormCreate            # palet runtime kurulumu
0xCA7AC8  TK_ScriptDesignerF.ClassListAyarla
0xCB1EF0  TK_ScriptDesignerF.AddDesignerControl
0xCB1424  TK_ScriptDesignerF.Kontrol_TCustomDBGrid_Fields
0xCB1124  TK_ScriptDesignerF.Kontrol_TDataSet_Fields
0x1378600 ASRTDesigner.TASRTDesigner.Execute
0x13794DC ASRTDesigner.TASRTDesigner.PasteComponent
0x12FE0CC AsPSClassRecorderU.AsRegisterClasses     # (RTTI bolgesi; tam analiz gerek)
```
