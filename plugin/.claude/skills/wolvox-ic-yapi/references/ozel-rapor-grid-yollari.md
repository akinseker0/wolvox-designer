# Özel Rapor'a grid ekleme yolları (araştırma, kanıtlı)

Soru: Wolvox'ta "Özel Rapor" çerçevesi içinde sonuçları bir GRID'de göstermenin
yolları neler? En basit native yol var mı, sıralanıyor mu, bizim tasarım-formu
(.asspack) paketiyle ilişkisi ne? Bu belge werp.exe DFM + `.map` sembolleri +
Ghidra decompile (`references/decompile/sqlrapor/`) + şema ile birebir çıkarıldı.

> **DÜZELTME (2026-12-15):** Script'li rapor ("Script Filtre") `KULLANICI_OZELRAPOR`'da değil, `SCRIPT` tablosunda
> paket olarak durur ve `.asspack` ile taşınır; butonlu + veri yazan özel rapor bu türle kurulur. Klasik raporun
> çift tıklama script'i veritabanına YAZAMAZ. Aşağıda bunlarla çelişen satırlar geçersizdir.
> Doğrusu: `references/ozel-rapor-psscript.md`.

## TL;DR
- **EVET, native bir SQL özel rapor sonucu native grid'de gösterilir.** Grid sınıfı
  `TASRXDBGrid` (bizim .asspack'te kullandığımızla AYNI sınıf). Yani SADECE SQL
  yazarak (form kodlamadan) tablosal, sıralanabilir bir sonuç listesi elde edilir.
- Bu özel rapor tanımı DB'de: `KULLANICI_OZELRAPOR` (SIRKET.FDB). SQL + opsiyonel
  parametre + sıralama + 3 adet grid script parçası (OnCalcFields / OnGetCellParams /
  GridDblClick) + opsiyonel tam Pascal Script.
- Grid sıralaması iki yoldan: (a) grid başlık tıklama (`TASRXDBGrid.DoTitleClick`
  sınıfta mevcut) ve (b) raporun **"Sıralama"** sekmesinden ORDER BY. (a)'nın
  varsayılan açık olduğu canlı teyit edilmeli; (b) garanti.
- Bizim `TAsDesignerForm + TASRXDBGrid` .asspack yolumuz AYRI bir mekanizmadır
  (Özel Rapor kaydının parçası değil). Salt listeleme için native özel rapor daha
  basit; buton/aksiyon (güncelle + e-ticarete gönder) için tasarım-formu zorunlu.

---

## Kanıt: iki native "SQL Özel Rapor" formu + bir editör

`wv.py formlar SqlRapor`:

| Form sınıfı | Başlık | grid | Rol |
|---|---|---|---|
| `TF_SqlRaporFormF` | (yok) | **1** | Klasik özel rapor çalıştırma formu (native grid DFM'de hazır) |
| `TF_SqlRaporFormPSF` | (yok) | 0 | Pascal-Script'li özel rapor formu (grid RUNTIME'da kurulur) |
| `TK_SqlRaporEditF` | **'Özel Rapor Ayarları'** | 1 | Rapor listesi/yönetici (Ekle/Düzenle/Sil/Aç) |
| `TK_SqlRaporFormF` | 'Yeni SQL Rapor Formu' | 0 | Tek raporun editörü (SQL + olay metinleri) |

Ghidra: `F_SqlRaporFormPSU` = kullanıcı özel raporlarının çalıştığı form
(`references/decompile/sqlrapor/OZET.md`). Çekirdek:
`TF_SqlRaporFormPSF.ExecuteScript` (0x163e1a0) → `TAsScript.Execute` ile raporun
Pascal Script'ini yürütür (SQL üret / dataset doldur). Parametreler
`ParametreCompAyarla` (0x165c92c) ile forma dinamik eklenir.

### Klasik form (`TF_SqlRaporFormF`) — native grid DFM'de hazır
`wv.py form TF_SqlRaporFormF` / `grid`:
```
[GRID] ASRXDBGrid1 (TASRXDBGrid) parent=TabSheetGrid
       DataSource=Arama_S -> DataSet=Arama_Q (TAsAdQuery) readonly=True
       olaylar: OnDblClick=ASRXDBGrid1DblClick
[DATASET] Arama_Q  olaylar: OnCalcFields=Arama_QCalcFields
[SEKMELER] Filtreleme | Parametreler | Sıralama | (Grid=Sonuç) | Programcı
[ACTIONS] Yazdır[F4] | FiltreleA[Filtrele] | TemizleA | KAYIT_SAYISI | Kapat
```
Yani: SQL sonucu `Arama_Q`'ya gelir, hazır `TASRXDBGrid1`'de gösterilir. Sekmeler
raporun tüm "çerçevesini" verir: filtre, parametre, **Sıralama (ORDER BY)**, sonuç
grid, bir de **"Programcı"** (script) sekmesi.

### PS form (`TF_SqlRaporFormPSF`) — grid RUNTIME'da kurulur
DFM'de grid=0, çünkü grid+query script/form tarafından üretiliyor. `.map` sembolleri:
```
TF_SqlRaporFormPSF.Add_ASRXDBGrid           (0x124032c)
TF_SqlRaporFormPSF.Add_QueryAndASRXDBGrid   (0x12404cc)
TF_SqlRaporFormPSF.GetGrid                  (0x123f6ac)
TF_SqlRaporFormPSF.GetFieldNameToBaslik     (0x123fa04)  # alan adı -> kolon başlığı
TF_SqlRaporFormPSF.CreateFiltreComponent / FieldTypeConvert / FormCreate
```
Kritik sonuç: **PS varyantında bile sonuç yine native `ASRXDBGrid`'de** gösterilir;
grid'i Wolvox kendisi `Add_ASRXDBGrid`/`Add_QueryAndASRXDBGrid` ile kurar, kolon
başlıklarını `GetFieldNameToBaslik` ile sorgu alanlarından türetir. Kullanıcı grid
bileşeni YERLEŞTİRMEZ; SQL (ve isterse script) yazar, grid bedava gelir.

Sekmeler (PS form): `Filtreleme 1 | Sonuç Listesi`.

### Editör / yönetici (`TK_SqlRaporEditF` 'Özel Rapor Ayarları')
```
Rapor listesi grid (Rapor_M) + butonlar:
  Yeni Rapor Ekle | Seçili Raporu Düzenle | Sil | Aç | Rapor Adını Değiştir
```
Özel raporlar buradan tanımlanır/açılır. (Menü caption string'i indekste yakalanmadı
— açılış menü yolu canlı teyit edilmeli; genelde ilgili modülün Rapor/Tanımlar menüsü.)

---

## Kanıt: tanım DB'de — `KULLANICI_OZELRAPOR` (SIRKET.FDB)

`wv.py tablo KULLANICI_OZELRAPOR`:
```
BLKODU (PK) | SURUM | DBINDEX | RAPORADI | PRGKODU
SQL             BLOB   -- raporun SQL'i
PARAMS          BLOB   -- parametre tanımları
PARAMSTYPE      BLOB   -- parametre tipleri
ONCALCFIELDS    BLOB   -- grid hesaplanmış alan script'i  (OnCalcFields)
ONGETCELLPARAMS BLOB   -- grid hücre renklendirme script'i (OnGetCellParams)
GRIDDBLCLICK    BLOB   -- grid çift-tık aksiyon script'i   (OnDblClick)
YETKILER        BLOB   -- kullanıcı yetkileri
PSSCRIPT        SMALLINT -- 0=klasik form, 1=Pascal Script form
```
Yükleme SQL'i (werp_sql indeksi): `SELECT * FROM KULLANICI_OZELRAPOR`.
PS raporları ayrımı: `... OR (COALESCE(PSSCRIPT,0)=1)` → `PSSCRIPT=1` ise
`TF_SqlRaporFormPSF`, değilse `TF_SqlRaporFormF` ile açılır.

**Çıkarım (Q2 cevabı):** Özel Rapor'un kendi "script bağlamı" bir form kurma ortamı
DEĞİLDİR; grid zaten native olarak sağlanır. Script yazsan bile yaptığın şey, hazır
grid/dataset'in olaylarına küçük parçalar bağlamaktır:
- `ONCALCFIELDS` → hesaplanmış kolon (sunucudan gelmeyen türetilmiş değer),
- `ONGETCELLPARAMS` → satır/hücre renklendirme,
- `GRIDDBLCLICK` → bir satıra çift tıklanınca çalışacak aksiyon,
- `PSSCRIPT` → raporun SQL'ini/dataset'ini dinamik üreten tam Pascal Script.
Rapor script'i tam script API'sine erişir (QueryCreate/ExecSQL/CreateField — bkz.
`decompile/sqlrapor/OZET.md`), motor `TSqlRapor.PSScriptCompImport/ExecImport` ile
aynı AsScript motorudur.

---

## Kanıt: grid sıralaması

- Sınıf `TASRXDBGrid`'de `DoTitleClick` metodu VAR (`ASRXDBGrid.TASRXDBGrid.DoTitleClick`,
  0x1358f34). Yani başlık tıklayınca sıralama YETENEĞİ sınıfta mevcut (birçok native
  formda `...TitleClick` handler'ı bu olaya bağlı: F_MasrafOzelF, F_SiparisTeslimRaporu2,
  K_CrmF...). Özel rapor grid'inde varsayılan AÇIK olup olmadığı (grid `Options`'ta
  `dgTitleClick` / `AllowTitleClick`) indeksten kesinleşmedi → **canlıda teyit et.**
- Garantili sıralama: klasik formun **"Sıralama"** sekmesi → raporun ORDER BY'ını
  tanımlar (sunucu tarafı sıralama). PS formda sıralama SQL'e yazılır.

**Q1 cevabı:** Evet, SADECE SQL yazarak native, tablosal, (en azından ORDER BY ile;
büyük olasılıkla başlık-tıklamayla da) sıralanabilir bir grid listesi elde edilir.
Bu "grid"in EN BASİT yoludur.

---

## Kanıt: tasarım-formu (.asspack) yolu AYRI mekanizmadır (Q3)

Script motorunda **runtime kayıtlı UI sınıfları** (`script_kayitli_siniflar.tsv`):
`TForm, TButton, TLabel, TListBox, TPanel, TEdit, TMemo, TCheckBox, TComboBox,
TImage, TShape, TBevel, TRadioGroup...` + DB field sınıfları. **`TDBGrid`/`TASRXDBGrid`/
`TDataSource` KAYITLI DEĞİL.** Dolayısıyla Full/Saf Script içinde elle `TForm` üstüne
gerçek grid KURULAMAZ (sadece TListBox ile taklit).

Bizim `uretec/doviz_fiyat_rapor_gridgen.py` paketimiz bunu `DESIGN` öğesi
(`TAsDesignerForm`) olarak çözer: form + `TASRXDBGrid` + `TAsAdQuery` TPF0 akışında
tasarım-zamanı bileşen olarak gömülür; runtime kayıt listesi devreye girmez
(bkz. memory `wolvox-designer-automation`, `grup-bazli-kar-marji`, `ismail-baran...GECMISYILF`).
Bu, Özel Rapor kaydının (`KULLANICI_OZELRAPOR`) PARÇASI DEĞİLDİR; ayrı bir
Script Paketi (`SCRIPT` tablosu) olarak içe aktarılan bağımsız ekrandır. Özel Rapor
kaydına tasarım-formu/grid gömülemez — özel rapor yalnızca SQL + olay script'i + hazır
native grid'i barındırır.

---

## A / B / C yol karşılaştırması

### A. Native SQL Özel Rapor (`KULLANICI_OZELRAPOR`, TF_SqlRaporForm[PS]F)
- Kurulum: UI'dan "Özel Rapor Ayarları" → Yeni Rapor Ekle → SQL yapıştır
  (+ opsiyonel parametre / Sıralama / olay script'i). DB'ye kaydedilir. **Dosya yok,
  .asspack içe aktarma yok, derleme yok.**
- Sağladığı: hazır native `TASRXDBGrid` sonuç grid'i, sıralanabilir başlık (muhtemel)
  + Sıralama sekmesi (ORDER BY), parametreli filtre, Yazdır/FastReport, kayıt sayısı,
  kolon özelleştirme (`OnCustomize`/.agr), hesaplanmış kolon (OnCalcFields), hücre
  renklendirme (OnGetCellParams), çift-tık aksiyonu (GridDblClick), dinamik SQL (PSSCRIPT).
- Sınırı: serbest çok-butonlu toolbar / karmaşık aksiyon akışı YOK. Rapor (okuma)
  yüzeyidir. Çift-tık script'i yazma yapamaz; "satırları
  güncelle + toplu e-ticarete gönder" gibi butonlu iş akışı için uygun değil.

### B. Tasarım-formu .asspack (TAsDesignerForm + TASRXDBGrid + TAsAdQuery) [mevcut yolumuz]
- Kurulum: `*gen.py` → lisanssız `.asspack` → Script Paket İşlemleri'nden içe aktar.
- Sağladığı: tam form; native sıralanabilir grid; istediğin kadar buton/aksiyon;
  OnShow'da dinamik SQL; script'ten DB yazma (MERT testinde). Tam kontrol.
- Sınırı: üretim/bakım daha ağır; bağımsız ekran (menü/kısayol gerektirir);
  salt listeleme için fazla.
- Örnek: `doviz_fiyat_rapor_gridgen.py` (2026-12-17, SURUMU 2; Wolvox'ta **[BEKLİYOR]**). Kuralları ve SQL'i
  `doviz_fiyat_ozelraporgen.py`'den alır; kural değişince iki paket birlikte üretilir.
- Dikkat edilecekler [STATİK]:
  - `Add_ASRXDBGrid` ve `AsRaporQueryLoad` yalnız özel rapor penceresinde kayıtlıdır, form paketinde derlenmez. Grid DFM'de durur.
  - `{$CompFinder,FORM,ad,TSinif}` yerinde `ad:TSinif;` olur, `var` bloğunun içine yazılır. Değişken `AsFormCreate` dönünce hazırdır.
  - `AsFormCreate` her çağrıda yeni form yaratır. `ShowModal` dönünce sorgu, listeler ve form `Free` + `nil` yapılır.
  - `QueryCreate` ile açılan sorguyu `Free` et; sahibi programdır, kendiliğinden kapanmaz.
  - Formun `OnShow`'unu bağlama: `TAsDesignerForm.FormShow` Wolvox ayarlarını (grid dahil) yükler. Hazırlığı `ShowModal`'dan önce yap.
  - Her paketin kendi script nesnesi vardır (`TPSPaket.Create`); iki paketteki aynı adlar çakışmaz.

### C. Saf/Full Script runtime TForm + TListBox
- Kurulum: Full Script'e yapıştır / küçük paket.
- Sağladığı: en hızlı kurulum; ama gerçek grid YOK (TDBGrid kayıtsız), TListBox taklidi,
  sıralama elle. Tablosal veri için en kötü UX.

---

## Öneri tablosu

| İhtiyaç | En uygun yol |
|---|---|
| Salt listeleme, sıralanabilir tablo, SADECE SQL | **A — native Özel Rapor** (en basit) |
| Liste + hesaplanmış kolon / renk / çift-tık aksiyonu | A (olay script'leriyle) |
| Butonlu çok-adımlı aksiyon (güncelle + e-ticarete gönder) | **B — tasarım-formu .asspack** veya **D — Script Filtre raporu** |
| Hızlı geçici liste, grid şart değil | C — Saf Script + TListBox |

### Döviz fiyat raporu için somut öneri
Döviz işi iki parçalı:
1. **"Son 1 aydır fiyatı değişmeyen stokları LİSTELE"** = salt okuma, sıralanabilir
   tablo → **A (native Özel Rapor)** en basit ve bakımsız yol. `.pas`/`.asspack`
   yerine tek bir SQL kaydı yeter; grid + sıralama + yazdır bedava. TListBox'lu
   Saf Script sürümünün yerini bu almalı.
2. **"En yüksek döviz birim fiyatı → kartın döviz fiyatı → e-ticarete gönder (YAZMA)"**
   = çok-adımlı, butonlu, DB yazan aksiyon → **B (mevcut tasarım-formu .asspack)**
   kalmalı. Native özel raporun tek çift-tık script'i bu iş akışına yetmez.

Yani: listeleme sorgusunu native Özel Rapor'a taşımaya DEĞER (kullanıcı kolon
sıralar, yazdırır, kopyalar; biz paket bakımından kurtuluruz). Güncelle+gönder
aksiyonu tasarım-formu paketinde kalsın.

---

## Yol D — Script Filtre özel raporu (.asspack)
Native rapor penceresi + grid + filtre + buton + `ExecSQL`. Kurulum tek dosya içe aktarma. Ayrıntı ve örnek:
`references/ozel-rapor-psscript.md`. Canlıda açıldı (2026-12-15); dolu veriyle deneme bekliyor.

## Kanıt boşlukları / canlıda doğrulanacaklar
1. `TASRXDBGrid` başlık-tıklama sıralaması özel rapor grid'inde VARSAYILAN açık mı
   (`Options` `dgTitleClick`/`AllowTitleClick`)? DoTitleClick sınıfta var ama durum
   bilgisi yok. "Sıralama" sekmesi garanti.
2. "Özel Rapor Ayarları"nı (`TK_SqlRaporEditF`) açan menü yolu/başlığı (indekste
   caption yakalanmadı).
3. Script Filtre örneğinin (`doviz_fiyat_ozelrapor.asspack`) dolu veriyle grid olayları ve güncellemesi (rapor canlıda açıldı).

## Kaynaklar
- `references/decompile/sqlrapor/` (OZET.md + ExecuteScript/ParametreCompAyarla .c)
- `wv.py form/grid`: TF_SqlRaporFormF, TF_SqlRaporFormPSF, TK_SqlRaporEditF, TK_SqlRaporFormF
- `wv.py tablo KULLANICI_OZELRAPOR`
- `data/werp-index/`: werp_semboller.tsv (Add_ASRXDBGrid, DoTitleClick, PSScript*),
  werp_sql.tsv (SELECT * FROM KULLANICI_OZELRAPOR, PSSCRIPT), script_kayitli_siniflar.tsv
- `references/ekran-ozellestirme.md` §script türleri ("Özel Rapor Scripti")
