# Döviz Fiyat Raporu — PSSCRIPT Özel Rapor (listele → toplu onaylı Güncelle & E-Ticarete Gönder)

TEK native SQL Özel Rapor, **PSSCRIPT=1** biçiminde (`KULLANICI_OZELRAPOR.PSSCRIPT=1`,
form `TF_SqlRaporFormPSF`). `.asspack` ÜRETMEZ — bu metinleri Wolvox içinde
**Tanımlar → Özel Rapor Ayarları (`TK_SqlRaporEditF`) → Yeni Rapor Ekle** ile açılan
editörün **"SQL Kodu"**, **"Parametreler"** ve **"Script"** sekmelerine yapıştırırsın.

> **Bu sürüm, CANLI DERLEME HATALARINI gidermek için yeniden kuruldu.**
> **3. tur canlı hata: `38:1 begin`** = `GuncelleGonder` prosedürünün gövde `begin`'i
> beklenmedik. KÖK SEBEP: bildirim (declaration) kısmı CANLI çalışan iskelet
> `iskonto_giris_safscript.pas`'tan İKİ noktada sapmıştı:
> **(1) çok ayrı `var` bölümü** — 4 adet `var ...;` art arda. RemObjects PascalScript
> program-seviye çözümleyicisi TEK bir global `var` bölümü bekler; ikinci `var`
> anahtarında desync olur ve hata sonraki ilk `begin`'de patlar. iskonto_giris
> **tek `var` bloğu** (bir `var` + alt alta bildirim) kullanır → aynen ona çevrildi.
> **(2) `Double` ondalık tipi** — resmî motor float tipi **`Extended`**
> (`TField.AsFloat`→Extended, `SQLSayiCevir(Value: Extended)`); iskonto_giris hiç
> `Double` kullanmaz. `yeni: Double` → **`yeni: Extended`** (hem ana hem (d) fallback).
> Çoklu bildirim TEK satır local `var` (`ds: TDataSet; blk: string; ...`) iskonto_giris'te
> KANITLI çalıştığı için DOKUNULMADI (bu sözdizim sorun değil).
> Önceki tur hataları: `27:26 TsTabSheet` (+ öncesinde `begin expected 14:9`).
> KÖK SEBEP (`data/werp-index/script_kayitli_siniflar.tsv`): bu script motorunda
> **`TsTabSheet`, `TAsAdQuery`, `TASRXDBGrid`, `TColumn`, `TDBGrid`, `TRect`,
> `TGridDrawState` ve tüm `Ts*` (AlphaSkins) tipleri `var` ile TANIMLANAMAZ**
> (kayıt listesinde yoklar). `Add_*` builder'ları bu tipleri DÖNDÜRÜR ama script'te
> değişkende TUTAMAZSIN. Çözüm: dönüşleri **kayıtlı ÜST sınıf** değişkenine al
> (`TsTabSheet → TWinControl`, `TAsAdQuery → TDataSet`, `TASRXDBGrid/TToolButton → TObject`)
> ve yalnız üst sınıfın üyelerine eriş.

**Kayıtlı (var ile tanımlanabilir) tipler** (TSV tam listesi): `TObject, TComponent,
TPersistent, TControl, TWinControl, TCustomControl, TGraphicControl, TDataSet, TField
(+ TFloatField/TDateTimeField/TStringField/TLargeIntField/TSmallintField ...),
TParam/TParams, TStrings/TStringList, TEdit, TButton, TLabel, TPanel, TComboBox,
TCheckBox, TListBox, TMemo, TImage, TForm, TBitmap/TCanvas/TFont, TTimer, TRadioGroup,
TCustomPanel, TBevel, TShape, TNotebook, TPage`.

---

## (a) "SQL Kodu" sekmesine girecek metin — TABAN SORGU (`:OZPRM` parametreli)

> PSSCRIPT'te script `.SQL`/`.Connection`'a DOKUNMAZ (çünkü `TDataSet`'te bunlar YOK ve
> `TAsAdQuery` tanımlanamaz). Bu yüzden **sorgunun tamamı burada durur**; filtre değerleri
> `:OZPRM_n` yer tutucularıyla verilir. Framework "Parametreler" tanımına göre filtre
> girişlerini üretir, `:OZPRM_n`'leri değerle değiştirir ve **sorguyu kendisi çalıştırır**.
> FB + MSSQL uyumlu: `DATEADD/DATEDIFF/CONTAINING/TOP/FIRST` YOK; `COALESCE/CAST/CASE` +
> `:OZPRM` ikisinde de çalışır. Tarih eşiği **mutlak tarih** parametresiyle verilir
> (göreli "son N gün" DATEADD gerektireceği için bilinçli olarak tarih parametresine çevrildi).

```sql
SELECT S.STOKKODU STOKKODU, S.STOK_ADI STOK_ADI,
       SF.HESAP DOVIZ, SF.FIYATI GUNCEL, SF.FIYAT_DEG_TARIHI SONDEG,
       M.MAXF SATISMAX,
       CASE WHEN M.MAXF > SF.FIYATI THEN M.MAXF ELSE NULL END ONERILEN,
       CASE WHEN M.MAXF > SF.FIYATI AND SF.FIYATI > 0
            THEN (M.MAXF - SF.FIYATI) / SF.FIYATI * 100.0 ELSE NULL END FARKYUZDE,
       SF.BLKODU SFBLKODU
FROM STOK_FIYAT SF
JOIN STOK S ON S.BLKODU = SF.BLSTKODU
LEFT JOIN (
    SELECT FH.BLSTKODU BLS, FH.DOVIZ_BIRIMI DC, MAX(FH.DVZ_FIYATI) MAXF
    FROM FATURAHR FH
    JOIN FATURA F ON F.BLKODU = FH.BLFTKODU
    WHERE F.FATURA_DURUMU IN (1,3)
      AND COALESCE(F.SILINDI,0) = 0 AND COALESCE(F.IPTAL,0) = 0
      AND F.TARIHI >= :OZPRM_1
      AND FH.BLSTKODU IS NOT NULL AND FH.DVZ_FIYATI > 0
      AND FH.DOVIZ_BIRIMI IS NOT NULL AND FH.DOVIZ_BIRIMI <> ''
    GROUP BY FH.BLSTKODU, FH.DOVIZ_BIRIMI
) M ON M.BLS = SF.BLSTKODU AND M.DC = SF.HESAP
WHERE SF.ALIS_SATIS = 2 AND SF.KPB_MI = 0 AND S.AKTIF = 1
  AND SF.FIYAT_NO = :OZPRM_3
  AND (SF.HESAP = :OZPRM_2 OR :OZPRM_2 = '')
ORDER BY S.STOKKODU
```

**Parametreler (SQL Kodu'nun "Parametreler" sekmesinde tanımla):**

| Param | Anlam | Tip | Varsayılan |
|---|---|---|---|
| `OZPRM_1` | Satış tarama başlangıç **tarihi** (bu tarihten yeni satışlar) | **Tarih** | bugün − 30 gün |
| `OZPRM_2` | Döviz cinsi (boş = tümü) | **Metin** | boş |
| `OZPRM_3` | E-Ticaret Fiyat No | **Tamsayı** | 1 |

**Alanlar (şema-teyitli, `wv.py tablo STOK_FIYAT` ile doğrulandı):** döviz satış satırı =
`SF.ALIS_SATIS=2 AND SF.KPB_MI=0 AND SF.FIYAT_NO=:OZPRM_3`, `S.AKTIF=1`; güncel fiyat
`SF.FIYATI`, son değişiklik `SF.FIYAT_DEG_TARIHI`, döviz `SF.HESAP`, anahtar `SF.BLKODU`.
Satış MAX = `FATURAHR.DVZ_FIYATI` MAX (`FATURA_DURUMU IN (1,3)`, silinmemiş/iptalsiz,
`F.TARIHI >= :OZPRM_1`), döviz eşleşmesi `FATURAHR.DOVIZ_BIRIMI = STOK_FIYAT.HESAP`.
`ONERILEN` yalnız `MAXF > GUNCEL` ise dolu → **"güncellemeye aday"ın tek göstergesi**
`ONERILEN` kolonunun dolu olmasıdır (script bu kolona bakarak toplu günceller).

> `{ CANLI-TEYIT: :OZPRM_2 metin parametresinin SQL'e TIRNAKLI mı (StringReplace) yoksa
>   gerçek bind param olarak mı girdiği build'e göre değişebilir. Yukarıdaki
>   (SF.HESAP = :OZPRM_2 OR :OZPRM_2 = '') kalıbı her iki durumda da "boş = tümü" verir;
>   canlıda döviz boş bırakıp tüm satırlar gelmeli, dolu girince filtrelenmeli. }`

---

## (b) "Script" sekmesine girecek tam PSSCRIPT metni (SADECE kayıtlı tiplerle)

```pascal
(* ===========================================================================
   DOVIZ FIYAT RAPORU - PSSCRIPT Ozel Rapor (PSSCRIPT=1, TF_SqlRaporFormPSF)
   Liste "SQL Kodu" + :OZPRM ile gelir; tek buton: listedeki TUM yukseltme-
   adaylarini (ONERILEN dolu) toplu onayla guncelle & e-ticarete gonder.
   Motor: TF_SqlRaporFormPSF.ExecuteScript -> TAsScript.Execute(.,0) = asagidaki begin..end.
   Add_* = global builder (Self=rapor formu ortuk), onek YOK.

   >>> KAYITLI-TIP KURALI (script_kayitli_siniflar.tsv):
       TsTabSheet / TAsAdQuery / TASRXDBGrid / TToolButton / TColumn / TRect /
       TGridDrawState = KAYITSIZ -> var ile TANIMLANAMAZ. Builder DONUSLERINI
       kayitli UST sinifa aliriz:
         Add_Page/Add_Result_Page : TsTabSheet  -> TWinControl
         Add_QueryAndASRXDBGrid   : TAsAdQuery  -> TDataSet   (.SQL/.Connection YOK!)
         GetGrid                  : TASRXDBGrid -> TObject
         Add_ToolButton           : TToolButton -> TObject
       Sadece bu ust siniflarin uyelerine eriselir.

   >>> CANLI-TEYIT 1 (SQL Kodu -> grid/query akisi): PSSCRIPT'te script .SQL'e
       dokunamadigindan sorgu "SQL Kodu" sekmesinden gelmelidir. Add_QueryAndASRXDBGrid
       olusturdugu query'yi SQL Kodu + :OZPRM ile doldurur VARSAYIMI uzerine kuruludur
       (builder ic teli taze decompile EDILEMEDI - ozel-rapor-psscript.md Decompile notu).
       Grid BOS gelirse: PS modun SQL Kodu akisi farkli demektir -> (d) FALLBACK
       (PSSCRIPT=0 + GridDblClick) bolumune gec. Yedek: GuncelleGonder icinde q bos
       cikarsa ds := GetQuery denenir.

   >>> CANLI-TEYIT 2 (buton olay bagi): Add_ToolButton AEventName'in ic dispatch'i
       taze decompile edilemedi. Bu yuzden GARANTI varyant kullanildi:
         AEventName='' + SetEventMethod(buton,'OnClick','GuncelleGonder').
   ============================================================================ *)

{ TEK var blogu (iskonto_giris_safscript.pas iskeleti). Cok ayri "var" bolumu
  RemObjects'te desync -> sonraki prosedurun "begin"inde "38:1 begin" hatasi verir. }
var
  tabFiltre, tabSonuc: TWinControl;   { TsTabSheet KAYITSIZ -> ust sinif TWinControl }
  q: TDataSet;                        { TAsAdQuery KAYITSIZ -> ust sinif TDataSet; .SQL/.Connection KULLANMA }
  gGrid: TObject;                     { TASRXDBGrid KAYITSIZ -> TObject }
  btn: TObject;                       { TToolButton KAYITSIZ -> TObject }

{ --- Guncelle & E-Ticarete Gonder: listedeki TUM yukseltme-adaylarini (ONERILEN dolu) toplu guncelle --- }
procedure GuncelleGonder(Sender: TObject);
var ds: TDataSet; blk: string; yeni: Extended; aday, guncellenen: Integer;
begin
  ds := q;                                  { grid'in query'si }
  if ds = nil then
  begin try ds := GetQuery; except end; end;   { CANLI-TEYIT 1 yedegi }
  if (ds = nil) or ds.IsEmpty then
  begin MesajBilgi('Once Filtrele/Listele ile liste olusturun.', 2, nil); Exit; end;

  { 1) aday say (ONERILEN dolu = MAXF > GUNCEL, yani yukseltme) }
  aday := 0;
  ds.DisableControls;
  try
    ds.First;
    while not ds.Eof do
    begin
      if not ds.FieldByName('ONERILEN').IsNull then aday := aday + 1;
      ds.Next;
    end;
    ds.First;
  except end;
  ds.EnableControls;

  if aday = 0 then
  begin MesajBilgi('Guncellenecek (onerisi olan) kalem yok.', 2, nil); Exit; end;

  { 2) tek toplu onay (per-satir secim YOK; filtreyle daraltip toplu onaylarsin) }
  if MesajYESNO(IntToStr(aday) +
       ' adet urunun DOVIZ SATIS fiyati kartta (STOK_FIYAT) onerilen degerle guncellenecek' +
       ' ve native e-ticaret senkronunda yayinlanacak. Onayliyor musunuz?', 0) = ID_NO then Exit;

  { 3) aday satir basina tek UPDATE (INSERT/DELETE YOK; AExecSQL=True -> oto-commit, MSSQL'de de kalici) }
  guncellenen := 0;
  ds.DisableControls;
  try
    ds.First;
    while not ds.Eof do
    begin
      if not ds.FieldByName('ONERILEN').IsNull then
      begin
        blk  := ds.FieldByName('SFBLKODU').AsString;   { BLKODU sayisal -> tirnaksiz }
        yeni := ds.FieldByName('ONERILEN').AsFloat;
        if blk <> '' then
        begin
          try
            SQLCalistir1(Wolvox_DB,
              'UPDATE STOK_FIYAT SET FIYATI = ' + SQLSayiCevir(yeni) +
              ' WHERE BLKODU = ' + blk,
              Null, False, True);
            guncellenen := guncellenen + 1;
          except end;
        end;
      end;
      ds.Next;
    end;
  except end;
  ds.EnableControls;

  MesajBilgi(IntToStr(guncellenen) +
    ' kalem guncellendi. Native e-ticaret bir sonraki senkronda yeni fiyatlari yayinlayacak.',
    1, nil);
  try ds.Refresh; except end;   { liste tazele; olmazsa kullanici Filtrele/F5'e basar }
end;

{ ==================== ANA BLOK (form kurulur) ==================== }
begin
  { 1) sekmeler (DFM'de hazir "Filtreleme 1 | Sonuc Listesi" de olabilir; parent ayni kullanilir) }
  tabFiltre := Add_Page('Filtreleme');
  tabSonuc  := Add_Result_Page('Sonuc Listesi');

  { 2) query + grid (parent = sonuc sekmesi). SELECT alias'lari (a) ile BIREBIR.
       SFBLKODU listede ama kucuk/gizli; okuma icin dataset'te kalir. }
  q := Add_QueryAndASRXDBGrid(Wolvox_DB, tabSonuc,
         ['STOKKODU','STOK_ADI','DOVIZ','GUNCEL','SONDEG','SATISMAX','ONERILEN','FARKYUZDE','SFBLKODU'],
         ['Stok Kodu','Stok Adi','Doviz','Guncel Fiyat','Son Degisiklik','Satis Max','Onerilen','Fark %','SFBLKODU'],
         [110,230,60,100,105,100,105,70,10]);

  { 3) anahtar kolonu gizle (dataset'te okunur kalir) - Vsb=False -> gizle }
  gGrid := GetGrid;
  try GriddeAlanSakla(gGrid, 'SFBLKODU', False); except end;

  { 4) TEK toolbar butonu - GARANTI olay bagi (AEventName='' + SetEventMethod) }
  btn := Add_ToolButton('Guncelle & E-Ticarete Gonder',
           'Listedeki onerilen (yukseltme adayi) doviz fiyatlarini toplu uygula', 0, '', '');
  try SetEventMethod(btn, 'OnClick', 'GuncelleGonder'); except end;
end.
```

### Tip denetimi (her `var` + kritik üye erişimi kayıtlı mı?)

| Değişken / erişim | Tip | Kayıtlı? | Not |
|---|---|---|---|
| `tabFiltre, tabSonuc` | `TWinControl` | ✓ | `Add_Page/Add_Result_Page` (TsTabSheet) → üst sınıfa atanır; yalnız `AParentControl` olarak kullanılır (üye erişimi yok) |
| `q` | `TDataSet` | ✓ | `Add_QueryAndASRXDBGrid` (TAsAdQuery) → üst sınıfa atanır. **`.SQL`/`.Connection` KULLANILMADI** |
| `gGrid`, `btn` | `TObject` | ✓ | `GetGrid` (TASRXDBGrid), `Add_ToolButton` (TToolButton) → kök sınıfa atanır; yalnız `GriddeAlanSakla`/`SetEventMethod`'a `TObject` olarak geçer |
| `ds` | `TDataSet` | ✓ | `GuncelleGonder` yereli |
| `yeni` | `Extended` | ✓ | **`Double` DEĞİL** → motorun float tipi `Extended` (`.AsFloat`→Extended, `SQLSayiCevir(Value: Extended)`); `Double`'da `38:1 begin` hatası |
| Top-level `var` | **TEK blok** | ✓ | 4 ayrı `var ...;` → tek `var` + alt alta (iskonto_giris iskeleti); çok ayrı `var` RemObjects'te desync |
| `ds.IsEmpty / First / Eof / Next / DisableControls / EnableControls / Refresh` | `TDataSet` üyesi | ✓ | hepsi kayıtlı |
| `ds.FieldByName(...)` | `TField` döner | ✓ | `.IsNull / .AsString / .AsFloat` → `TField` üyesi, kayıtlı |
| `SQLCalistir1 / SQLSayiCevir / MesajBilgi / MesajYESNO / ID_NO / Null` | global | ✓ | resmi metod referansı |
| `SetEventMethod / GriddeAlanSakla` | global | ✓ | resmi; `GriddeAlanSakla(Grid,'SFBLKODU',False)` imzaya uygun (Vsb=False→gizle), try/except ile sarıldı |

**KALDIRILANLAR (kayıtsız tip gerektiriyordu, derlenmezdi):**
`TsTabSheet`/`TAsAdQuery` `var`'ları; `BuildSql`/`RunQuery` (dinamik SQL — `q.SQL.Text` yok);
`SeciliCiz` (`OnDrawColumnCell` → `TRect`/`TColumn`/`TDBGrid`); `SeciliTikla`/`BaslikSirala`
(`OnCellClick`/`OnTitleClick` → `TColumn`); `SECILI` checkbox kolonu + `gSecili` TStringList
seçim mantığı; `OnerilenFiyatNo` (fiyat no artık `:OZPRM_3`); `TFloatField(...).DisplayFormat`
kozmetik biçimleme (grid açılmadan alan yok → risk).

**TASARIM TRADEOFF (açıkça):** Per-satır checkbox YOK (çizim/tık olayları kayıtsız tip ister).
Yerine **filtreyle daralt + TEK onayla toplu güncelle**: buton, o an listede olan **tüm
yükseltme-adayı** (`ONERILEN` dolu, yani satış döviz MAX'ı > güncel fiyat) satırları günceller.
Belirli ürünleri hariç tutmak istersen önce `OZPRM_2` (döviz) / `OZPRM_3` (fiyat no) /
`OZPRM_1` (tarih) ile listeyi daralt. **Tek satır** güncellemek istersen → (d) FALLBACK
(GridDblClick) kullan.

---

## (c) Yapıştırma + test talimatı

1. Wolvox → **Tanımlar → Özel Rapor Ayarları** (`TK_SqlRaporEditF`) → **Yeni Rapor Ekle**.
2. Rapor adı ver (örn. "Döviz Fiyat Güncelle"), biçim **PSSCRIPT=1 (Pascal Script)** seç.
3. **"SQL Kodu"** sekmesine (a) bloğunu yapıştır.
4. **"Parametreler"** sekmesinde tabloyu tanımla: `OZPRM_1`=Tarih (vars. bugün−30),
   `OZPRM_2`=Metin/döviz (vars. boş), `OZPRM_3`=Tamsayı/fiyat no (vars. 1).
5. **"Script"** sekmesine (b) bloğunun TAMAMINI (`(*`'den `end.`'e) yapıştır. Kaydet.
6. Raporu çalıştır. Test adımları:
   - **T1 (DERLEME):** Rapor kaydedilince/açılınca **derleme hatası YOK** (özellikle eski
     `TsTabSheet` / `begin expected` hataları gitmeli).
   - **T2 (FORM):** Form açılıyor; **Sonuç Listesi** grid'i ve toolbar'da **"Güncelle &
     E-Ticarete Gönder"** butonu var mı? Filtre girişleri (Tarih / Döviz / Fiyat No) geliyor mu?
   - **T3 (LİSTE):** Parametreleri gir (Tarih=bugün−30, Döviz boş, Fiyat No=1) → **Filtrele/F5**.
     Grid doluyor mu? Döviz'i doldurunca o dövize filtreleniyor, boşken tümü geliyor mu?
   - **T4 (ADAY):** `Önerilen`/`Fark %` kolonları yalnız satış döviz MAX'ı güncelden **yüksek**
     satırlarda dolu mu (diğerleri boş)?
   - **T5 (GÜNCELLE):** "Güncelle & E-Ticarete Gönder" → "N adet ürün ... onaylıyor musunuz?"
     → **Hayır** = hiçbir değişiklik; **Evet** = `STOK_FIYAT.FIYATI` güncellenir, "N kalem
     güncellendi" mesajı, liste tazelenir.
   - **T6 (E-TİCARET):** Bir sonraki native e-ticaret senkronunda yeni döviz satış fiyatları
     yayınlanıyor mu?

> ⚠️ İlk canlı testi **demo/test şirkette veya `gbak` yedeği sonrası** yap — bu rapor onayla
> `STOK_FIYAT`'a YAZAR.

---

## (d) CANLI-TEYİT uyarıları + FALLBACK (PS form hâlâ takılırsa)

**Statik-kesin (değişmez):**
- **Program iskeleti = `iskonto_giris_safscript.pas` (CANLI çalışan):** TEK top-level `var`
  bloğu (çok ayrı `var` → `38:1 begin`); ondalık tip **`Extended`** (`Double` değil);
  tüm `procedure`'lar ana `begin`'den ÖNCE; ana blok en sonda `begin..end.`; local `var`
  tek satır çoklu bildirim (`ds: TDataSet; blk: string; ...`) serbest (iskonto'da kanıtlı).
- Kayıtlı-tip gerçeği (`script_kayitli_siniflar.tsv`): `var` tipleri yalnız kayıtlı sınıflar.
- Union SQL + ONERILEN/FARKYUZDE + alan adları (`wv.py tablo STOK_FIYAT` doğrulu).
- `MesajYESNO(...,0)=ID_NO then Exit`, `SQLCalistir1(...,AExecSQL=True)` (oto-commit, MSSQL
  kalıcı), `SQLSayiCevir`, `SetEventMethod` → **RESMİ imza**.
- FB+MSSQL uyumu (DATEADD/DATEDIFF/CONTAINING/TOP/FIRST yok).

**Canlı-teyit gereken (scriptte `CANLI-TEYIT` yorumlu):**
- **CT1 — SQL Kodu ↔ grid/query akışı:** PS modda `.SQL`'e script dokunamaz; sorgu
  "SQL Kodu"ndan gelmeli. `Add_QueryAndASRXDBGrid`'in bu SQL'i `:OZPRM` ile çalıştırdığı
  **varsayım** (builder iç teli decompile edilemedi). Grid **boş** gelirse → aşağıdaki FALLBACK.
- **CT2 — buton olay bağı:** `AEventName='' + SetEventMethod(btn,'OnClick','GuncelleGonder')`
  garanti varyant kullanıldı; buton tıklamada çalışmıyorsa `Add_ToolButton(...,'GuncelleGonder')`
  (AEventName dolu) biçimini dene.
- **CT3 — `:OZPRM_2` metin tırnağı:** (a)'daki not; "boş=tümü" kalıbı her iki ikame türünde çalışmalı.
- `GetQuery`/`q`'nun `TDataSet` olarak satır okunabilirliği (`First/Eof/FieldByName`) — PS
  rapor formunda canlı doğrula (gridgen/klasik rapor deseninde çalıştı).

### FALLBACK — KLASİK PSSCRIPT=0 + Çift Tıklama (tamamen kanıtlı, tip sorunu YOK)

PS formu canlıda takılırsa buna düş: **native hazır grid + per-row tek satır güncelle.**

1. Rapor biçimi **PSSCRIPT=0 (klasik, `TF_SqlRaporFormF`)** seç.
2. **"SQL Kodu"** = yukarıdaki (a) bloğu **aynen** (`:OZPRM_1/2/3`). Klasik formda `:OZPRM`
   ikamesi **STATİK-KESİN kanıtlı** (`ParametreCompAyarla` decompile). Grid hazır gelir,
   sıralama native başlık tıklamasıyla olur.
3. **"Parametreler"** = (a)'daki tabloyla aynı (`OZPRM_1` Tarih, `OZPRM_2` Metin, `OZPRM_3` Tamsayı).
4. **Çift tıklama (grid DblClick) script'i** olarak şunu gir — tıklanan TEK satırın döviz
   fiyatını onayla-güncelle (hepsi kayıtlı `TField`/`TDataSet`):

```pascal
(* KLASIK PSSCRIPT=0 - grid cift-tiklama: tiklanan satirin doviz fiyatini onayla-guncelle *)
procedure GridDblClick(SelectedField: TField; DataSet: TDataSet);
var blk: string; yeni: Extended;
begin
  if DataSet = nil then Exit;
  if DataSet.FieldByName('ONERILEN').IsNull then
  begin MesajBilgi('Bu kalemde yukseltme onerisi yok (satis doviz MAX <= guncel).', 2, nil); Exit; end;
  blk  := DataSet.FieldByName('SFBLKODU').AsString;
  yeni := DataSet.FieldByName('ONERILEN').AsFloat;
  if blk = '' then Exit;
  if MesajYESNO('Bu kalemin DOVIZ SATIS fiyati ' + SQLSayiCevir(yeni) +
                ' olarak guncellensin ve e-ticarete gonderilsin mi?', 0) = ID_NO then Exit;
  SQLCalistir1(Wolvox_DB,
    'UPDATE STOK_FIYAT SET FIYATI = ' + SQLSayiCevir(yeni) + ' WHERE BLKODU = ' + blk,
    Null, False, True);
  MesajBilgi('Guncellendi. Bir sonraki e-ticaret senkronunda yayinlanacak.', 1, nil);
  try DataSet.Refresh; except end;
end;
```

> `{ CANLI-TEYIT: klasik formun cift-tik script giris noktasi "procedure GridDblClick(
>   SelectedField: TField; DataSet: TDataSet)" imzasiyla mi (API imzasi boyle) yoksa duz
>   begin..end. govdesiyle mi cagriliyor - canlida teyit et. Tip/mantik ikisinde de ayni. }`

**Avantaj:** hiçbir kayıtsız tip (`TsTabSheet/TAsAdQuery/TColumn`) yok; native grid + OZPRM
+ `TField/TDataSet` → **derleme garantili**. Dezavantaj: toplu değil, satır satır onay.

---

### Kaynaklar
- Kayıtlı tipler: `data/werp-index/script_kayitli_siniflar.tsv` (DECLARABLE sınıf listesi).
- İş mantığı/SQL: `scripts/uretec/doviz_fiyat_rapor_gridgen.py` (union SQL, eşik, ONERILEN).
- İskelet/builder imzaları: `references/ozel-rapor-psscript.md` + `data/werp-index/script_api_imzalari.txt`
  (`Add_*` sat. 13-29, `SetEventMethod` 553, `GridDblClick` 466, `QueryCreate` 267, `ExecSQL` 446).
- Metod imzaları: `references/pascal-script-resmi-metod-referansi.md`
  (SQLCalistir1 §3, MesajYESNO/MesajBilgi §9, SQLSayiCevir §10).
- Alan doğrulama: `python scripts/wv.py tablo STOK_FIYAT`.
- İlgili memory: [[ozel-rapor-psscript-motoru]], [[script-motoru-kayitli-siniflar]],
  [[doviz-fiyat-eticaret-pipeline]], [[mssql-uyumu]], [[maliyet-en-son-alis-fiyati]].
```
