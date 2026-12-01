# werp.exe String + Sembol İndeksi

werp.exe (Wolvox 9 ERP, Oct 2026 build, 68 MB) içinden **decompile'a girmeden** çıkarılan,
script yazarken "şu sorgu/alan/mesaj/metot nerede" sorularını anında yanıtlayan grep'lenebilir indeks.

Kaynak: `C:\AKINSOFT\Wolvox9\Erp\werp.exe` + `werp.map`. ImageBase `0x00400000`.
**Tüm VA adresleri aynı uzayda** (map ile birebir) → bir satırı bulunca VA'yı alıp hedefli
decompile'a verebilirsin (bkz. [[rea-ghidra-kurulum]] ForceDecompile akışı).

## Neden bu indeks (ve neden komple decompile değil)
8.000 iş-mantığı fonksiyonunu toplu decompile denendi: Ghidra'nın temel decompiler'ı Delphi
`register` (Borland fastcall) çağrı düzenini çözemediği için **~%90'ı "Cannot adjust input
varnodes" ile patlıyor** + timeout'lar → saatlerce sürüp çoğu bozuk çıkıyor. Bu yüzden toplu
temiz arşiv yerine: **(1) bu indeks (string/sembol) + (2) gerektiğinde elle seçilmiş hedefli
decompile** (seçince temiz çıkıyor). İleride Borland `register` için özel `.cspec` yazılırsa
toplu decompile verimi artırılabilir.

## Dosyalar
| Dosya | Satır | Ne |
|---|---|---|
| `werp_semboller.tsv` | 110.070 | Her metot/fonksiyon: `va  unit  symbol` (adrese göre benzersiz, birim+ad sıralı) |
| `werp_birimler.tsv` | 1.940 | `unit  fonksiyon_sayısı` (azalan) — hangi birim ne kadar büyük |
| `werp_sql.tsv` | 10.621 | Exe'ye gömülü **gerçek SQL fragmentleri** (SELECT/INSERT/JOIN/GEN_ID… içeren) |
| `werp_tablo_generator.tsv` | 453 + 72 | SQL'den çıkarılan **tablo** ve **generator** adları (tekrar sayısıyla) |
| `werp_mesaj.tsv` | 6.119 | Türkçe UI mesajları (uyarı/onay metinleri) |

> Ham tam döküm (2,1M string, 55 MB) depoya KONMADI; gz'li hali scratchpad'de üretilir
> (`str_catalog.py` → `refine.py`). Gerekirse yeniden üret.

## Kullanım örnekleri
```bash
# Bir alanı/tabloyu hangi sorgular kullanıyor?
grep -i "FATURAFISSAYAC" werp_sql.tsv

# Bir metodun adresini bul → hedefli decompile'a ver
grep -P "\tK_FaturaU\t.*FaturaKaydet" werp_semboller.tsv

# Bir birimin tüm metotları
grep -P "\tK_CariU\t" werp_semboller.tsv

# Bir UI mesajının nerede üretildiğini bulmak için (VA → xref)
grep -i "stok miktarı yetersiz" werp_mesaj.tsv

# En çok kullanılan tablolar / bir generator'ın adı
grep "^GENERATOR" werp_tablo_generator.tsv
```

## Üreteçler (yeniden üretim)
`scratchpad` veya bu klasördeki üreteçlerle yeniden kurulur (map/exe yolları script başında):
- `sym_catalog.py` → `werp_semboller.tsv`, `werp_birimler.tsv`
- `str_catalog.py` → ham `werp_stringler.tsv` (PE bölüm tablosundan offset→VA)
- `refine.py` → ham dökümden `werp_sql.tsv` / `werp_tablo_generator.tsv` / `werp_mesaj.tsv`

## Script motoru = RemObjects Pascal Script — kayıtlı API (RE ile çıkarıldı)
Motor **RemObjects/IFPS3**. İki AYRI kayıt mekanizması var — karıştırma:
1. **Script tip-kaydı** (`uPSC_*` SIRegister / `uPSR_*` RIRegister) → script KODUNDA `TXxx.Create` edip
   metot/property çağırabildiklerin. **109 sınıf** → `script_kayitli_siniflar.tsv` (kategori + VA).
   Kayıtlı callable API yüzeyi (**590 metot/property imzası**) → `script_api_imzalari.txt`.
2. **VCL sınıf kaydı** (`RegisterClasses`, DFM streaming) → yalnızca DESIGN-form'da (`AsFormCreate`) DFM'den
   akıtılabilen bileşenler. Script tip-kaydında OLMASA bile tasarım formunda durur.

**Sonuç — pratik kurallar:**
- Kayıtlı (script'ten güvenli): `TStrings/TStringList`, `TDataSet`+tüm `TField`, `TButton`, `TCustomEdit`
  (`.Text`), `TComboBox`, `TCheckBox`, `TCustomLabel`, `TCustomPanel`, `TImage`, `TForm`, `TApplication`,
  tüm DateUtils (`EncodeDate/StrToDate/DateToStr/FormatDateTime/DaysInMonth/EndOfTheMonth`…).
- **Kayıtlı DEĞİL** (script'ten property okunamaz): `TsDBDateEdit`, `TsBitBtnAS`, `TJvComboBox`,
  `TAsDesignerForm`, DBGrid/DataSource/Query. Bunlar yalnız DESIGN-form'da streaming ile var.
  → **`deTarih.Date` (TsDBDateEdit) script'ten OKUNAMAZ** (toplu abonelik v2 tarih-widget riskinin kökü;
  çözüm: kayıtlı `TCustomEdit.Text` + `StrToDate`, veya `TComboBox` gün/ay/yıl).
- Akınsoft özel yardımcıları (script'ten UI kurma): `Add_ASRXDBGrid(...)` (grid!), `Add_Action(...)`,
  `Add_AsFiltreDateEdit/ComboBox/CheckBox/CalcEdit/...` ailesi — `grep Add_ script_api_imzalari.txt`.
```
grep -iP "\tstdctrls\t|\tforms\t" script_kayitli_siniflar.tsv   # UI sinif whitelist
grep -i "property Text" script_api_imzalari.txt                  # bir property script'ten erisilebilir mi
grep -i "Add_ASRXDBGrid\|Add_Action" script_api_imzalari.txt     # script'ten grid/buton ekleme imzasi
```

## Uyarı
VA'lar bu build'e (Oct 2026 werp.exe) özgü. Müşteri/ortam farklı sürümdeyse o sürümün
`werp.map` + `werp.exe`'siyle yeniden üret. Metot adları build'ler arası genelde sabit;
adresler kayar.
