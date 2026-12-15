# Döviz Fiyat Raporu — PSSCRIPT Özel Rapor (listele → seç → Güncelle & E-Ticarete Gönder)

TEK native SQL Özel Rapor, **PSSCRIPT=1** biçiminde (`KULLANICI_OZELRAPOR.PSSCRIPT=1`,
form `TF_SqlRaporFormPSF`). `.asspack` ÜRETMEZ — bu metinleri Wolvox içinde
**Tanımlar → Özel Rapor Ayarları (`TK_SqlRaporEditF`) → Yeni Rapor Ekle** ile açılan
editörün **"SQL Kodu"** ve **"Script"** sekmelerine yapıştırırsın.

İş mantığı `doviz_fiyat_rapor_gridgen.py` (şema-teyitli union SQL + eşik/ORDER BY + checkbox
seçim + onaylı UPDATE) deseninden **birebir** taşındı; MSSQL yazması için gridgen'in
`ExecSQL`'i yerine **oto-commit eden `SQLCalistir1(...AExecSQL=True)`** kullanıldı
(bkz. [[mssql-uyumu]]: müşteri MSSQL, `ExecSQL` tek başına kalıcı olmayabilir).

---

## (a) "SQL Kodu" sekmesine girecek metin — TABAN SORGU

> PSSCRIPT=1 iken sorguyu **script kurar** (`BuildSql`, gerçek Gün eşiğiyle) ve `q.SQL.Text`'e
> yazıp ezer. Buradaki metin, raporun geçerli bir taban sorgusu olması için konur (tarih eşiği
> `'1900-01-01'` = açık; script bunu `Date - Gün` ile değiştirir). FB + MSSQL uyumlu
> (DATEADD/DATEDIFF/CONTAINING/TOP/FIRST YOK; COALESCE, CAST, tarih-literali ikisinde de çalışır).

```sql
SELECT CAST(0 AS SMALLINT) SECILI,
       S.STOKKODU STOKKODU, S.STOK_ADI STOK_ADI,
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
      AND F.TARIHI >= '1900-01-01'
      AND FH.BLSTKODU IS NOT NULL AND FH.DVZ_FIYATI > 0
      AND FH.DOVIZ_BIRIMI IS NOT NULL AND FH.DOVIZ_BIRIMI <> ''
    GROUP BY FH.BLSTKODU, FH.DOVIZ_BIRIMI
) M ON M.BLS = SF.BLSTKODU AND M.DC = SF.HESAP
WHERE SF.ALIS_SATIS = 2 AND SF.KPB_MI = 0 AND S.AKTIF = 1 AND SF.FIYAT_NO = 1
ORDER BY S.STOKKODU
```

**Alanlar (şema-teyitli):** `STOK_FIYAT` döviz satış satırı = `ALIS_SATIS=2 AND KPB_MI=0`,
seçilen `FIYAT_NO`, `S.AKTIF=1`. Son N gün satış = `FATURAHR.DVZ_FIYATI` MAX'ı
(`FATURA_DURUMU IN (1,3)`, silinmemiş/iptalsiz, eşik tarihinden yeni), döviz eşleşmesi
`FATURAHR.DOVIZ_BIRIMI = STOK_FIYAT.HESAP`. `ONERILEN` yalnız MAXF > güncel ise dolu
(yalnız yükseltme anlamlı — [[maliyet-en-son-alis-fiyati]] ile tutarlı: burada maliyet değil,
**satış döviz MAX'ı → öneri**).

---

## (b) "Script" sekmesine girecek tam PSSCRIPT metni

```pascal
(* ===========================================================================
  DOVIZ FIYAT RAPORU — PSSCRIPT Ozel Rapor (PSSCRIPT=1, TF_SqlRaporFormPSF)
  Listele -> SECILI kolonuna tikla -> "Guncelle & E-Ticarete Gonder" tek ekranda.
  Motor: TF_SqlRaporFormPSF.ExecuteScript -> TAsScript.Execute(.,0) = asagidaki begin..end.
  Add_* = global builder (Self=rapor formu ortuk), onek YOK.

  >>> CANLI-TEYIT 1 (BUILDER IC BAGI): Add_QueryAndASRXDBGrid query+grid'i kurup
      baglar; Add_ToolButton AEventName'i proc'a baglar; GetGrid bu grid'i doner.
      Bu builder'larin ic teli TAZE DECOMPILE EDILEMEDI (ozel-rapor-psscript.md
      "Decompile notu"). Davranis imza (script_api_imzalari.txt) + resmi dokumandan
      cikti. Butonlar/olay calismiyorsa GARANTI varyant:
        b := Add_ToolButton('Listele','',0,'F5','');   { AEventName='' }
        SetEventMethod(b, 'OnClick', 'Listele');
  >>> CANLI-TEYIT 2 (TABAN-SQL <-> FILTRE WHERE BIRLESMESI): bu rapor filtreyi
      framework'e BIRAKMAZ; SQL'i script elle kurar (BuildSql) ve q.SQL.Text'e yazar.
      Boylece PS formun filtre-grubu/{filtre} yer-tutucu belirsizligini BYPASS ederiz.
      Yine de q.Active:=True'in PS formun kendi filtre/Open akisiyla cakismadigini
      canlida gozle (cakisirsa: Add_* filtrelerine gecmeyip bu elle-SQL yolunu koru).

  REGISTER NOTU: elle yaratilan UI yalnizca TLabel + TEdit (ikisi de script motorunda
  KAYITLI). Grid/Query/DataSource YARATILMAZ -> onlari Add_QueryAndASRXDBGrid kurar,
  biz sadece GetGrid ile alip uzerinde islem yapariz. TComboBox/TDBGrid ELLE
  yaratilmaz (kayitli degil) -> bu yuzden filtreler TEdit.
  ============================================================================ *)

var tabFiltre, tabSonuc: TsTabSheet;
var q: TAsAdQuery;
var gGrid: TObject;
var gSecili: TStringList;
var gSortField: string;
var gSortDesc: Boolean;
var eGun, eDoviz, eFiyat: TEdit;

{ --- e-ticaret fiyat no'yu STOK_FIYAT_TANIM'dan otomatik bul (yoksa 1) --- }
function OnerilenFiyatNo: Integer;
var g: TDataSet; ad: string; sonuc: Integer;
begin
  sonuc := 1;
  g := QueryCreate(Wolvox_DB,
    'SELECT FIYAT_NO, TANIMI FROM STOK_FIYAT_TANIM WHERE ALIS_SATIS=2 ORDER BY FIYAT_NO');
  if g <> nil then
  begin
    try
      g.First;
      while not g.Eof do
      begin
        ad := UpperCase(Trim(g.FieldByName('TANIMI').AsString));
        if (Pos('ETIC', ad) > 0) or (Pos('WEB', ad) > 0) or (Pos('INTERNET', ad) > 0) or (Pos('ONLINE', ad) > 0) then
        begin sonuc := g.FieldByName('FIYAT_NO').AsInteger; Break; end;
        g.Next;
      end;
    except end;
  end;
  Result := sonuc;
end;

{ --- SQL kur: esik PASCAL'da (Date-Gun) literal -> FB+MSSQL; DATEADD/CONTAINING/TOP YOK --- }
function BuildSql: string;
var gun, fn: Integer; esikStr, dv, sql, ordAlan, yon: string;
begin
  gun := StrToIntDef(Trim(eGun.Text), 30);
  if gun <= 0 then begin gun := 30; eGun.Text := '30'; end;
  fn := StrToIntDef(Trim(eFiyat.Text), 1);
  if fn <= 0 then fn := 1;
  esikStr := FormatDateTime('yyyy-mm-dd', Date - gun);
  sql :=
    'SELECT CAST(0 AS SMALLINT) SECILI, S.STOKKODU STOKKODU, S.STOK_ADI STOK_ADI, ' +
    'SF.HESAP DOVIZ, SF.FIYATI GUNCEL, SF.FIYAT_DEG_TARIHI SONDEG, M.MAXF SATISMAX, ' +
    'CASE WHEN M.MAXF > SF.FIYATI THEN M.MAXF ELSE NULL END ONERILEN, ' +
    'CASE WHEN M.MAXF > SF.FIYATI AND SF.FIYATI > 0 THEN (M.MAXF - SF.FIYATI) / SF.FIYATI * 100.0 ELSE NULL END FARKYUZDE, ' +
    'SF.BLKODU SFBLKODU ' +
    'FROM STOK_FIYAT SF ' +
    'JOIN STOK S ON S.BLKODU = SF.BLSTKODU ' +
    'LEFT JOIN (SELECT FH.BLSTKODU BLS, FH.DOVIZ_BIRIMI DC, MAX(FH.DVZ_FIYATI) MAXF ' +
    '           FROM FATURAHR FH JOIN FATURA F ON F.BLKODU=FH.BLFTKODU ' +
    '           WHERE F.FATURA_DURUMU IN (1,3) AND COALESCE(F.SILINDI,0)=0 AND COALESCE(F.IPTAL,0)=0 ' +
    '             AND F.TARIHI >= ' + QuotedStr(esikStr) + ' ' +
    '             AND FH.BLSTKODU IS NOT NULL AND FH.DVZ_FIYATI > 0 ' +
    '             AND FH.DOVIZ_BIRIMI IS NOT NULL AND FH.DOVIZ_BIRIMI <> '''' ' +
    '           GROUP BY FH.BLSTKODU, FH.DOVIZ_BIRIMI) M ' +
    '       ON M.BLS = SF.BLSTKODU AND M.DC = SF.HESAP ' +
    'WHERE SF.ALIS_SATIS = 2 AND SF.KPB_MI = 0 AND S.AKTIF = 1 AND SF.FIYAT_NO = ' + IntToStr(fn);
  dv := Trim(eDoviz.Text);
  if dv <> '' then sql := sql + ' AND SF.HESAP = ' + QuotedStr(dv);
  ordAlan := gSortField; if ordAlan = '' then ordAlan := 'STOKKODU';
  if gSortDesc then yon := ' DESC' else yon := ' ASC';
  sql := sql + ' ORDER BY ' + ordAlan + yon;
  Result := sql;
end;

{ --- sorguyu kur ve ac; resetSecim=True ise uygun (ONERILEN dolu) satirlarin HEPSINI sec --- }
procedure RunQuery(resetSecim: Boolean);
var sql: string;
begin
  sql := BuildSql;
  try
    q.Active := False;
    try q.Connection := Wolvox_DB; except end;
    q.SQL.Text := sql;
    q.Active := True;
  except
    MesajBilgi('Sorgu calistirilamadi.', 2, nil); Exit;
  end;
  { okunakli bicimler (kozmetik; her biri try/except) }
  try TFloatField(q.FieldByName('GUNCEL')).DisplayFormat := '#,##0.0000'; except end;
  try TFloatField(q.FieldByName('SATISMAX')).DisplayFormat := '#,##0.0000'; except end;
  try TFloatField(q.FieldByName('ONERILEN')).DisplayFormat := '#,##0.0000'; except end;
  try TFloatField(q.FieldByName('FARKYUZDE')).DisplayFormat := '#,##0.0'; except end;
  try TDateTimeField(q.FieldByName('SONDEG')).DisplayFormat := 'dd.mm.yyyy'; except end;
  if resetSecim and (gSecili <> nil) then
  begin
    gSecili.Clear;
    q.DisableControls;
    try
      q.First;
      while not q.Eof do
      begin
        if not q.FieldByName('ONERILEN').IsNull then gSecili.Add(q.FieldByName('SFBLKODU').AsString);
        q.Next;
      end;
      q.First;
    except end;
    q.EnableControls;
  end;
end;

{ --- Listele butonu (AEventName='Listele') --- }
procedure Listele(Sender: TObject);
begin
  RunQuery(True);
end;

{ --- grid cizim: SADECE 'SECILI' kolonu [X]/[ ]; digerleri default cizilir --- }
procedure SeciliCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);
var blk, s: string;
begin
  if Column.FieldName <> 'SECILI' then Exit;
  try TDBGrid(Sender).Canvas.FillRect(Rect); except end;
  blk := q.FieldByName('SFBLKODU').AsString;
  if (gSecili <> nil) and (gSecili.IndexOf(blk) >= 0) then s := '[X]' else s := '[ ]';
  try TDBGrid(Sender).Canvas.TextOut(Rect.Left + 6, Rect.Top + 2, s); except end;
end;

{ --- hucre tiklama: 'SECILI' kolonunda o satirin SFBLKODU'sunu toggle et --- }
procedure SeciliTikla(Column: TColumn);
var blk: string; idx: Integer;
begin
  if Column = nil then Exit;
  if Column.FieldName <> 'SECILI' then Exit;
  if (q = nil) or q.IsEmpty then Exit;
  if q.FieldByName('ONERILEN').IsNull then Exit;   { yalniz yukseltme adayi secilebilir }
  blk := q.FieldByName('SFBLKODU').AsString;
  if blk = '' then Exit;
  if gSecili = nil then gSecili := TStringList.Create;
  idx := gSecili.IndexOf(blk);
  if idx >= 0 then gSecili.Delete(idx) else gSecili.Add(blk);
  try TControl(gGrid).Repaint; except try TControl(gGrid).Invalidate; except end; end;
end;

{ --- baslik tiklama: tiklanan kolonla ORDER BY + yeniden ac (secim korunur) --- }
procedure BaslikSirala(Column: TColumn);
var fn: string;
begin
  if Column = nil then Exit;
  fn := Column.FieldName;
  if (fn = '') or (fn = 'SECILI') or (fn = 'SFBLKODU') then Exit;
  if fn = gSortField then gSortDesc := not gSortDesc else begin gSortField := fn; gSortDesc := False; end;
  RunQuery(False);
end;

{ --- Guncelle & E-Ticarete Gonder (AEventName='GuncelleGonder') --- }
procedure GuncelleGonder(Sender: TObject);
var blList, fyList: TStringList; i, guncellenen: Integer; blk, msg: string; yeni: Double;
begin
  if (q = nil) or q.IsEmpty then begin MesajBilgi('Once Listele ile liste olusturun.', 2, nil); Exit; end;
  blList := TStringList.Create; fyList := TStringList.Create;
  q.DisableControls;
  try
    q.First;
    while not q.Eof do
    begin
      blk := q.FieldByName('SFBLKODU').AsString;
      if (not q.FieldByName('ONERILEN').IsNull) and (gSecili <> nil) and (gSecili.IndexOf(blk) >= 0) then
      begin
        yeni := q.FieldByName('ONERILEN').AsFloat;
        blList.Add(blk); fyList.Add(SQLSayiCevir(yeni));   { ondalik daima '.' (RESMI helper) }
      end;
      q.Next;
    end;
    q.First;
  except end;
  q.EnableControls;
  if blList.Count = 0 then
  begin
    MesajBilgi('Uygulanacak secili (onerisi olan) kalem yok.', 2, nil);
    blList.Free; fyList.Free; Exit;
  end;
  msg := IntToStr(blList.Count) + ' kalem icin DOVIZ SATIS fiyati kartta (STOK_FIYAT) ' +
         'yeni degerle guncellenecek ve native e-ticaret senkronunda yayinlanacak.' +
         Chr(13) + Chr(10) + 'Onayliyor musunuz?';
  if MesajYESNO(msg, 0) = ID_NO then begin blList.Free; fyList.Free; Exit; end;   { RESMI onay kalibi }
  guncellenen := 0;
  for i := 0 to blList.Count - 1 do
  begin
    try
      { TEK yazma ifadesi (INSERT/DELETE YOK). MSSQL'de de kalici olsun diye
        SQLCalistir1 AExecSQL=True -> UPDATE/DELETE sonrasi OTOMATIK commit (resmi). }
      SQLCalistir1(Wolvox_DB,
        'UPDATE STOK_FIYAT SET FIYATI = ' + fyList[i] + ' WHERE BLKODU = ' + blList[i],
        Null, False, True);
      guncellenen := guncellenen + 1;
    except end;
  end;
  blList.Free; fyList.Free;
  MesajBilgi(IntToStr(guncellenen) + ' kalem guncellendi. Native e-ticaret bir sonraki senkronda yeni fiyatlari yayinlayacak.', 1, nil);
  RunQuery(True);
end;

{ ==================== ANA BLOK (form kurulur) ==================== }
begin
  { 1) global durum }
  if gSecili = nil then gSecili := TStringList.Create;
  gSortField := 'STOKKODU'; gSortDesc := False;

  { 2) sekmeler }
  tabFiltre := Add_Page('Filtreleme');
  tabSonuc  := Add_Result_Page('Sonuc Listesi');

  { 3) filtre kontrolleri — REGISTERED TLabel/TEdit (combo gerekmez) }
  with TLabel.Create(tabFiltre) do begin Parent := tabFiltre; Left := 16; Top := 20; Caption := 'Gun (son N gun satis):'; end;
  eGun := TEdit.Create(tabFiltre);   eGun.Parent := tabFiltre;   eGun.Left := 160; eGun.Top := 16; eGun.Width := 70; eGun.Text := '30';
  with TLabel.Create(tabFiltre) do begin Parent := tabFiltre; Left := 16; Top := 52; Caption := 'Doviz Cinsi (bos=tumu):'; end;
  eDoviz := TEdit.Create(tabFiltre); eDoviz.Parent := tabFiltre; eDoviz.Left := 160; eDoviz.Top := 48; eDoviz.Width := 70; eDoviz.Text := '';
  with TLabel.Create(tabFiltre) do begin Parent := tabFiltre; Left := 16; Top := 84; Caption := 'E-Ticaret Fiyat No:'; end;
  eFiyat := TEdit.Create(tabFiltre); eFiyat.Parent := tabFiltre; eFiyat.Left := 160; eFiyat.Top := 80; eFiyat.Width := 70;
  eFiyat.Text := IntToStr(OnerilenFiyatNo);

  { 4) query + grid (parent = sonuc sekmesi); kolon ad/baslik/genislik dizileri }
  q := Add_QueryAndASRXDBGrid(Wolvox_DB, tabSonuc,
         ['SECILI','STOKKODU','STOK_ADI','DOVIZ','GUNCEL','SONDEG','SATISMAX','ONERILEN','FARKYUZDE','SFBLKODU'],
         ['Sec','Stok Kodu','Stok Adi','Doviz','Guncel Fiyat','Son Degisiklik','Satis Max','Onerilen','Fark %','SFBLKODU'],
         [40,100,220,55,95,100,95,100,70,10]);

  { 5) grid olaylari — SetEventMethod (resmi TEK yol); metodlar yukarida tanimli }
  gGrid := GetGrid;
  try GetGrid.ReadOnly := True; except end;                         { yanlislikla hucre duzenlemeyi engelle }
  try GriddeAlanSakla(GetGrid, 'SFBLKODU', False); except end;      { gizli anahtar kolon }
  try SetEventMethod(GetGrid, 'OnDrawColumnCell', 'SeciliCiz'); except end;
  try SetEventMethod(GetGrid, 'OnCellClick', 'SeciliTikla'); except end;
  try SetEventMethod(GetGrid, 'OnTitleClick', 'BaslikSirala'); except end;

  { 6) toolbar butonlari — AEventName = yukaridaki proc adlari }
  Add_ToolButton('Listele', 'Filtreyle listele (F5)', 0, 'F5', 'Listele');
  Add_ToolButton('Guncelle & E-Ticarete Gonder', 'Secili kalemlerin doviz satis fiyatini guncelle', 0, '', 'GuncelleGonder');

  { 7) ilk listeleme }
  RunQuery(True);
end.
```

---

## (c) Yapıştırma + test talimatı

1. Wolvox → **Tanımlar → Özel Rapor Ayarları** (`TK_SqlRaporEditF`) → **Yeni Rapor Ekle**.
2. Rapor adı ver (örn. "Döviz Fiyat Güncelle"), biçim **PSSCRIPT=1 (Pascal Script)** seç.
3. **"SQL Kodu"** sekmesine (a) bloğunu yapıştır. (Script bunu `Date - Gün` eşiğiyle yeniden kurup
   ezer; buradaki tarih `'1900-01-01'` yalnız tabanın geçerli kalması için.)
4. **"Script"** sekmesine (b) bloğunun TAMAMINI (`var`'dan `end.`'e) yapıştır. Kaydet.
5. Raporu çalıştır. Test adımları:
   - **T1** Form 2 sekmeyle açılıyor mu (Filtreleme | Sonuç Listesi) + toolbar'da "Listele" ve
     "Güncelle & E-Ticarete Gönder" butonları var mı?
   - **T2** Filtreleme'de Gün=30, Döviz boş, E-Ticaret Fiyat No otomatik dolu mu? "Listele"ye
     (veya F5) basınca Sonuç Listesi grid'i doluyor mu?
   - **T3** Kolon başlığına tıklayınca sıralanıyor mu (Son Değişiklik / Satış Max / Fark %); aynı
     başlığa tekrar = ASC/DESC toggle?
   - **T4** "Sec" kolonuna tıklayınca `[X]`/`[ ]` değişiyor mu (yalnız önerisi olan satır seçilebilir)?
   - **T5** "Güncelle & E-Ticarete Gönder" → "N kalem ... onaylıyor musunuz?" → **Evet** sonrası
     `STOK_FIYAT.FIYATI` güncelleniyor, liste yenileniyor; **Hayır** sonrası hiçbir değişiklik yok mu?
   - **T6** Bir sonraki native e-ticaret senkronunda yeni döviz satış fiyatları yayınlanıyor mu?

> ⚠️ İlk canlı testi **demo/test şirkette veya gbak yedeği sonrası** yap — bu rapor onayla
> `STOK_FIYAT`'a YAZAR.

---

## (d) CANLI-TEYİT uyarıları + hata alırsan fallback

**Statik-kesin olan (değişmez):**
- Union SQL + eşik mantığı + ONERILEN/FARKYUZDE (gridgen'den birebir, **şema-teyitli**).
- `MesajYESNO(...,0)=ID_NO then Exit`, `SQLCalistir1(...,AExecSQL=True)` (oto-commit),
  `SQLSayiCevir`, `QueryCreate`, `FormatDateTime` eşik → **RESMİ imza** (metod referansı).
- SECILI checkbox deseni (OnDrawColumnCell + OnCellClick + gSecili TStringList) → **canlı-kanıtlı
  grid deseni** ([[wolvox-designer-automation]], [[grid-gorunum-agr-md5]]).
- FB+MSSQL uyumu (DATEADD/DATEDIFF/CONTAINING/TOP/FIRST yok; COALESCE/CAST/tarih-literali).

**Canlı-teyit gereken (scriptte yorumla işaretli):**
- **CANLI-TEYİT 1 — builder iç bağı:** `Add_QueryAndASRXDBGrid`, `Add_ToolButton`, `GetGrid`'in
  iç teli taze decompile EDİLEMEDİ (ozel-rapor-psscript.md "Decompile notu"). Buton tıklama/olay
  bağlanmazsa: `b := Add_ToolButton('Listele','',0,'F5','')` + `SetEventMethod(b,'OnClick','Listele')`
  garanti varyantını kullan (aynısını GuncelleGonder için).
- **CANLI-TEYİT 2 — taban-SQL ↔ filtre birleşmesi:** BYPASS edildi (SQL'i script `q.SQL.Text`'e
  elle yazıyor). `q.Active:=True` PS formun kendi Open/filtre akışıyla çakışırsa, Add_AsFiltre*
  yoluna GEÇME; bu elle-SQL yolunu koru.
- Grid olay imzaları (`OnDrawColumnCell`/`OnCellClick`/`OnTitleClick`) ve `TsTabSheet` parent'a
  `TEdit.Parent := tabFiltre` → gridgen deseninde çalıştı; PS rapor formunda canlı doğrula.

**FALLBACK — PS builder'ları canlıda tutmazsa (klasik PSSCRIPT=0 + ayrı gönderme):**
1. **Liste** için klasik Özel Rapor (`PSSCRIPT=0`, `TF_SqlRaporFormF`): "SQL Kodu"na (a) bloğunu
   koy ama eşik satırını parametrik yap → `AND F.TARIHI >= :OZPRM_1` ve WHERE sonuna
   `AND SF.FIYAT_NO = :OZPRM_2` (+ opsiyonel `AND SF.HESAP = :OZPRM_3`). "Parametreler" sekmesinde:
   `OZPRM_1` = Tarih (kullanıcı başlangıç tarihini seçer — göreli gün yerine mutlak tarih, FB+MSSQL
   taşınabilir), `OZPRM_2` = Fiyat No (tamsayı), `OZPRM_3` = Döviz (string, boş=tümü için şartı
   kaldır). Grid hazır gelir, sıralama native başlık tıkıyla olur.
2. **Gönderme** için hazır üretilmiş paket: `doviz_fiyat_rapor_grid.asspack`
   (`doviz_fiyat_rapor_gridgen.py`) — Stok Kartları toolbar'ına "Döviz Fiyat Raporu" butonu ekler,
   DESIGN form + native grid ile aynı seç→güncelle akışını `.asspack` olarak verir. (Not: o paket
   bare `ExecSQL` kullanır; MSSQL'de kalıcılık için orada da `SQLCalistir1(...,AExecSQL=True)` /
   `ExecSQL + TrsCommit` tercih et.)

---

### Kaynaklar
- İş mantığı/SQL: `scripts/uretec/doviz_fiyat_rapor_gridgen.py` (`_SELECT` 166-183, `BuildSql` 256-269).
- İskelet/builder imzaları: `references/ozel-rapor-psscript.md`.
- Metod imzaları: `references/pascal-script-resmi-metod-referansi.md`
  (SQLCalistir1 §3, MesajYESNO/MesajBilgi §9, SQLSayiCevir §10, SetEventMethod/AsFormCreate §6,
  GriddeAlanSakla §7).
- İlgili memory: [[ozel-rapor-psscript-motoru]], [[doviz-fiyat-eticaret-pipeline]], [[mssql-uyumu]],
  [[maliyet-en-son-alis-fiyati]], [[asspack-lisanssiz-varsayilan]].
