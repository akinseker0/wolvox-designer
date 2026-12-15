# -*- coding: utf-8 -*-
"""
doviz_fiyat_rapor_gridgen.py — DOVIZ FIYAT RAPORU: TEK EKRAN + GERCEK NATIVE GRID (.asspack).

Kullanicinin istegi: "tek tab ve grid olarak; doviz satis fiyati kolonuna tiklayinca siralansin;
gondermeyi de ayni ekrandan yapsin." Saf Script ile OLMAZ (TDBGrid/TDataSource script motorunda
KAYITLI DEGIL). Cozum = DESIGN form (TAsDesignerForm) + NATIVE grid (TASRXDBGrid) + TDataSource +
TAsAdQuery; grupmarjeditgen (standalone editor) + ismail GECMISYILF (design-form + query-grid)
desenlerinin birlesimi.

=== MIMARI (RE ile dogrulandi) ===
- Paket TF_StokKartlarF.OnActivate AfterScript'i ile ToolBar1'e "Doviz Fiyat Raporu" butonu ekler
  (buttongen/grupmarjedit deseni). Tiklayinca Ac_DvzFiyat -> DVZFIYATF := AsFormCreate('DVZFIYATF');
  ShowModal (ismail deseni; design-form runtime modal sorununu cozer).
- DVZFIYATF DFM'inde: ust filtre paneli (TsEdit Gun + 2x TJvComboBox + 2x TsBitBtnAS + TsLabel) +
  TASRXDBGrid (DataSource=DVZ_S) + TDataSource DVZ_S(DataSet=DVZ_Q) + TAsAdQuery DVZ_Q.
  Siniflar app'te RegisterClass'li; {$CompFinder,...} her bileseni PS ad uzayina tasir (CLASSLIST GEREKMEZ).
- Grid dinamik dolum: ismail'deki gibi  DVZ_Q.Active:=False; DVZ_Q.Sql.Text:=<sql>; DVZ_Q.Active:=True.
  Connection script OnShow'da atanir (DVZ_Q.Connection := Wolvox_DB; ismail'de .Connection := <comp> CALISIR).

=== TIKLA-SIRALA ===
- TASRXDBGrid.OnTitleClick -> GridBaslikTik(Column): tiklanan kolonun FieldName'i ile sorgu ORDER BY
  degistirilip YENIDEN acilir (deterministik; FB+MSSQL ORDER BY alias). Ayni kolona tekrar = ASC/DESC toggle.
  (Native TASRXDBGrid.DoTitleClick da vardir; yeniden-acma gorsel olarak kesin sonuc verir.)
  -> "Son Degisiklik"e gore siralayinca fiyati degismeyenler, "Satis Max"/"Fark %"e gore adaylar gorulur.

=== COKLU SECIM (grid multi-select) ===
- Bookmark/SelectedRows PS'te KAYITLI DEGIL (symbols: app-ici) -> gridkargen deseni:
  'SECILI' kolonu OnDrawColumnCell ile [X]/[ ] cizilir; OnCellClick ile o satirin SFBLKODU'su
  gSecili (TStringList) icinde toggle edilir. Hesapla sonrasi uygun satirlarin HEPSI secili (varsayilan).
  Sorgu yeniden acilinca gSecili (DB anahtari SFBLKODU) KORUNUR -> siralama secimi bozmaz.

=== GONDERME (ayni ekran, GUVENLI) ===
- btnGonder: grid'de SECILI ve ONERILEN (>GUNCEL) olan satirlari topla -> MesajYESNO('N kalem...')=6 ->
  her satir ExecSQL UPDATE STOK_FIYAT SET FIYATI=<onerilen> WHERE BLKODU=<SFBLKODU> (try/except).
  INSERT YOK. Kart satiri olmayan (zaten listede her satir STOK_FIYAT satiridir) / onerisi olmayan guncellenmez.
  STOK_FIYATUPDATE trigger'i FIYAT_DEG_TARIHI'yi damgalar; native e-ticaret senkronu yayinlar
  (WEBENT_LOG'a TAHMINI yazma YOK). Bitince MesajBilgi + grid yenile. Onaysizsa hicbir sey.

=== POPULASYON (union: hepsi tek raporda) ===
- ANA kume: STOK_FIYAT doviz satis satirlari (ALIS_SATIS=2, KPB_MI=0, secilen FIYAT_NO, S.AKTIF=1).
- LEFT JOIN son N gun satis MAX(DVZ_FIYATI) (stok x doviz; FATURA_DURUMU IN(1,3), esik tarihi).
  Satilmamis kart da listelenir (SATISMAX NULL), satilan da. Doviz eslesme FATURAHR.DOVIZ_BIRIMI=STOK_FIYAT.HESAP.
- ONERILEN = CASE WHEN SATISMAX > GUNCEL THEN SATISMAX ELSE NULL (yalniz yukseltme anlamli).
- FARK% = CASE WHEN SATISMAX>GUNCEL AND GUNCEL>0 THEN (SATISMAX-GUNCEL)/GUNCEL*100 ELSE NULL. SQL'de hesaplanir
  (siralanabilsin). Esik tarihi PASCAL'da (Date-N) 'yyyy-mm-dd' literal -> FB+MSSQL; DATEADD/CONTAINING YOK.

Kaynak mantik: doviz_fiyat_degismeyen_rapor.pas + doviz_fiyat_guncelle_eticaret.pas (sema teyitli, dururlar).
KORUMA=0 + lisanssiz (bos LISANS/PCUSER). DB'ye yalniz kullanici butonu + MesajYESNO onayiyla tek UPDATE.

!!! CANLI TEST: T1) Stok Kartlari toolbar'inda "Doviz Fiyat Raporu" cikiyor mu?  T2) Tiklayinca form +
grid doluyor mu (Gun=30)?  T3) Kolon basligina tiklayinca siralaniyor mu (Son Degisiklik / Satis Max / Fark)?
T4) 'Sec' kolonuna tiklayinca [X]/[ ] toggle + Gonder onay + guncelleme?  T5) e-ticaret senkronu fiyatlari aliyor mu?
"""
import os, sys, re, struct, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp

HOST = "TF_StokKartlarF"
TOOLBAR = "ToolBar1"
FORMAD = "DVZFIYATF"

# ---------------- Tasarim formu (METIN DFM, ASCII-guvenli caption) ----------------
def _col(fn, cap, w, vis=True):
    return (
        "    item\r\n"
        "      Expanded = False\r\n"
        "      FieldName = '" + fn + "'\r\n"
        "      Title.Caption = '" + cap + "'\r\n"
        "      Width = " + str(w) + "\r\n"
        "      Visible = " + ("True" if vis else "False") + "\r\n"
        "    end\r\n"
    )

COLS = (
    _col("SECILI",   "Sec",            40) +
    _col("STOKKODU", "Stok Kodu",      100) +
    _col("STOK_ADI", "Stok Adi",       220) +
    _col("DOVIZ",    "Doviz",          55) +
    _col("GUNCEL",   "Guncel Fiyat",   95) +
    _col("SONDEG",   "Son Degisiklik", 100) +
    _col("SATISMAX", "Satis Max",      95) +
    _col("ONERILEN", "Onerilen Yeni",  100) +
    _col("FARKYUZDE","Fark %",         70) +
    _col("SFBLKODU", "SFBLKODU",       10, vis=False)
)

DFM = (
"object " + FORMAD + ": TAsDesignerForm\r\n"
"  Left = 150\r\n"
"  Top = 90\r\n"
"  Caption = 'Doviz Fiyat Raporu'\r\n"
"  ClientHeight = 560\r\n"
"  ClientWidth = 940\r\n"
"  Color = clBtnFace\r\n"
"  Font.Charset = DEFAULT_CHARSET\r\n"
"  Font.Color = clWindowText\r\n"
"  Font.Height = -11\r\n"
"  Font.Name = 'Tahoma'\r\n"
"  Font.Style = []\r\n"
"  OldCreateOrder = False\r\n"
"  Position = poScreenCenter\r\n"
"  PixelsPerInch = 96\r\n"
"  TextHeight = 13\r\n"
"  object pnlUst: TsPanel\r\n"
"    Left = 0\r\n    Top = 0\r\n    Width = 940\r\n    Height = 82\r\n    Align = alTop\r\n    TabOrder = 0\r\n"
"    object lblGun: TsLabel\r\n"
"      Left = 12\r\n      Top = 14\r\n      Width = 24\r\n      Height = 13\r\n      Caption = 'Gun:'\r\n"
"    end\r\n"
"    object lblDoviz: TsLabel\r\n"
"      Left = 110\r\n      Top = 14\r\n      Width = 62\r\n      Height = 13\r\n      Caption = 'Doviz Cinsi:'\r\n"
"    end\r\n"
"    object lblFiyat: TsLabel\r\n"
"      Left = 290\r\n      Top = 14\r\n      Width = 96\r\n      Height = 13\r\n      Caption = 'E-Ticaret Fiyat No:'\r\n"
"    end\r\n"
"    object eGun: TsEdit\r\n"
"      Left = 44\r\n      Top = 10\r\n      Width = 55\r\n      Height = 21\r\n      TabOrder = 0\r\n      Text = '30'\r\n"
"    end\r\n"
"    object cbDoviz: TJvComboBox\r\n"
"      Left = 176\r\n      Top = 10\r\n      Width = 105\r\n      Height = 21\r\n      Style = csDropDownList\r\n      TabOrder = 1\r\n"
"    end\r\n"
"    object cbFiyat: TJvComboBox\r\n"
"      Left = 390\r\n      Top = 10\r\n      Width = 230\r\n      Height = 21\r\n      Style = csDropDownList\r\n      TabOrder = 2\r\n"
"    end\r\n"
"    object btnHesapla: TsBitBtnAS\r\n"
"      Left = 636\r\n      Top = 6\r\n      Width = 130\r\n      Height = 30\r\n      Caption = 'Yenile / Hesapla'\r\n      TabOrder = 3\r\n"
"    end\r\n"
"    object btnGonder: TsBitBtnAS\r\n"
"      Left = 772\r\n      Top = 6\r\n      Width = 158\r\n      Height = 30\r\n      Caption = 'Secilenleri Guncelle && Gonder'\r\n      TabOrder = 4\r\n"
"    end\r\n"
"    object lblDurum: TsLabel\r\n"
"      Left = 12\r\n      Top = 50\r\n      Width = 900\r\n      Height = 13\r\n      Caption = ''\r\n"
"    end\r\n"
"  end\r\n"
"  object DBGridDVZ: TASRXDBGrid\r\n"
"    Left = 0\r\n    Top = 82\r\n    Width = 940\r\n    Height = 478\r\n    Align = alClient\r\n"
"    DataSource = DVZ_S\r\n"
"    Options = [dgTitles, dgIndicator, dgColumnResize, dgColLines, dgRowLines, dgCancelOnExit]\r\n"
"    ReadOnly = True\r\n"
"    TabOrder = 1\r\n"
"    TitleFont.Charset = DEFAULT_CHARSET\r\n"
"    TitleFont.Color = clWindowText\r\n"
"    TitleFont.Height = -11\r\n"
"    TitleFont.Name = 'Tahoma'\r\n"
"    TitleFont.Style = []\r\n"
"    TitleButtonAllowMove = True\r\n"
"    EditControls = <>\r\n"
"    RowsHeight = 17\r\n"
"    TitleRowHeight = 24\r\n"
"    Columns = <\r\n" + COLS + "    >\r\n"
"  end\r\n"
"  object DVZ_S: TDataSource\r\n"
"    AutoEdit = False\r\n    DataSet = DVZ_Q\r\n    Left = 60\r\n    Top = 120\r\n"
"  end\r\n"
"  object DVZ_Q: TAsAdQuery\r\n"
"    ResourceOptions.AssignedValues = [rvMacroExpand]\r\n"
"    ResourceOptions.MacroExpand = False\r\n"
"    Left = 60\r\n    Top = 176\r\n"
"  end\r\n"
"end\r\n"
)

# ---------------- GENEL SCRIPT ----------------
# SELECT sutunlari: SECILI(checkbox placeholder) + gorunur alanlar + ONERILEN/FARKYUZDE (SQL'de hesapli) + SFBLKODU(gizli)
_SELECT = (
    "SELECT CAST(0 AS SMALLINT) SECILI, S.STOKKODU STOKKODU, S.STOK_ADI STOK_ADI, "
    "SF.HESAP DOVIZ, SF.FIYATI GUNCEL, SF.FIYAT_DEG_TARIHI SONDEG, M.MAXF SATISMAX, "
    "CASE WHEN M.MAXF > SF.FIYATI THEN M.MAXF ELSE NULL END ONERILEN, "
    "CASE WHEN M.MAXF > SF.FIYATI AND SF.FIYATI > 0 THEN (M.MAXF - SF.FIYATI) / SF.FIYATI * 100.0 ELSE NULL END FARKYUZDE, "
    "SF.BLKODU SFBLKODU "
    "FROM STOK_FIYAT SF "
    "JOIN STOK S ON S.BLKODU = SF.BLSTKODU "
    "LEFT JOIN (SELECT FH.BLSTKODU BLS, FH.DOVIZ_BIRIMI DC, MAX(FH.DVZ_FIYATI) MAXF "
    "           FROM FATURAHR FH JOIN FATURA F ON F.BLKODU=FH.BLFTKODU "
    "           WHERE F.FATURA_DURUMU IN (1,3) AND COALESCE(F.SILINDI,0)=0 AND COALESCE(F.IPTAL,0)=0 "
    "             AND F.TARIHI >= ' + QuotedStr(esikStr) + ' "
    "             AND FH.BLSTKODU IS NOT NULL AND FH.DVZ_FIYATI > 0 "
    "             AND FH.DOVIZ_BIRIMI IS NOT NULL AND FH.DOVIZ_BIRIMI <> '''' "
    "           GROUP BY FH.BLSTKODU, FH.DOVIZ_BIRIMI) M "
    "       ON M.BLS = SF.BLSTKODU AND M.DC = SF.HESAP "
    "WHERE SF.ALIS_SATIS = 2 AND SF.KPB_MI = 0 AND S.AKTIF = 1 AND SF.FIYAT_NO = "
)

GENEL = (
"var " + FORMAD + ": TForm;\r\n"
"var gGrid: TObject;\r\n"
"var gSecili: TStringList;\r\n"
"var gFNmap: TStringList;\r\n"
"var gSortField: string;\r\n"
"var gSortDesc: Boolean;\r\n\r\n"
"{$CompFinder," + FORMAD + ",eGun,TsEdit}\r\n"
"{$CompFinder," + FORMAD + ",cbDoviz,TJvComboBox}\r\n"
"{$CompFinder," + FORMAD + ",cbFiyat,TJvComboBox}\r\n"
"{$CompFinder," + FORMAD + ",btnHesapla,TsBitBtnAS}\r\n"
"{$CompFinder," + FORMAD + ",btnGonder,TsBitBtnAS}\r\n"
"{$CompFinder," + FORMAD + ",lblDurum,TsLabel}\r\n"
"{$CompFinder," + FORMAD + ",DBGridDVZ,TASRXDBGrid}\r\n"
"{$CompFinder," + FORMAD + ",DVZ_S,TDataSource}\r\n"
"{$CompFinder," + FORMAD + ",DVZ_Q,TAsAdQuery}\r\n\r\n"
# --- Double -> dil-bagimsiz SQL literal ('.' ondalik) ---
"function SqlNum(v: Double): string;\r\n"
"var s, r: string; i: Integer; c: Char;\r\n"
"begin\r\n"
"  s := FloatToStr(v); r := '';\r\n"
"  for i := 1 to Length(s) do\r\n"
"  begin\r\n"
"    c := s[i];\r\n"
"    if (c = ',') then r := r + '.'\r\n"
"    else if (c = '.') or ((c >= '0') and (c <= '9')) or (c = '-') then r := r + c;\r\n"
"  end;\r\n"
"  if (r = '') or (r = '.') or (r = '-') then r := '0';\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
# --- secilen FIYAT_NO (combo metni -> no) ---
"function SeciliFN: Integer;\r\n"
"begin\r\n"
"  Result := StrToIntDef(gFNmap.Values[cbFiyat.Text], 1);\r\n"
"  if Result <= 0 then Result := 1;\r\n"
"end;\r\n\r\n"
# --- Doviz Cinsi kutusu (doviz satis satirlarindaki HESAP'lar) ---
"procedure DoldurDoviz;\r\n"
"var g: TDataSet;\r\n"
"begin\r\n"
"  cbDoviz.Items.Clear;\r\n"
"  cbDoviz.Items.Add('(Tumu)');\r\n"
"  g := QueryCreate(Wolvox_DB, 'SELECT DISTINCT HESAP FROM STOK_FIYAT WHERE ALIS_SATIS=2 AND KPB_MI=0 AND HESAP IS NOT NULL AND HESAP<>'''' ORDER BY HESAP');\r\n"
"  if g <> nil then begin g.First; while not g.Eof do begin cbDoviz.Items.Add(g.FieldByName('HESAP').AsString); g.Next; end; end;\r\n"
"  cbDoviz.ItemIndex := 0;\r\n"
"end;\r\n\r\n"
# --- E-Ticaret Fiyat No kutusu (STOK_FIYAT_TANIM satis listeleri; ETIC/WEB/INTERNET/ONLINE otomatik) ---
"procedure DoldurFiyatNo;\r\n"
"var g: TDataSet; no, ad, metin, uad: string; secIdx, i: Integer; bulundu: Boolean;\r\n"
"begin\r\n"
"  cbFiyat.Items.Clear; gFNmap.Clear; bulundu := False; secIdx := 0;\r\n"
"  g := QueryCreate(Wolvox_DB, 'SELECT FIYAT_NO, TANIMI FROM STOK_FIYAT_TANIM WHERE ALIS_SATIS=2 ORDER BY FIYAT_NO');\r\n"
"  if g <> nil then\r\n"
"  begin\r\n"
"    g.First;\r\n"
"    while not g.Eof do\r\n"
"    begin\r\n"
"      no := g.FieldByName('FIYAT_NO').AsString; ad := Trim(g.FieldByName('TANIMI').AsString);\r\n"
"      if ad = '' then ad := 'Satis Fiyati';\r\n"
"      metin := no + ' - ' + ad; cbFiyat.Items.Add(metin); gFNmap.Values[metin] := no;\r\n"
"      uad := UpperCase(ad);\r\n"
"      if (not bulundu) and ((Pos('ETIC', uad) > 0) or (Pos('WEB', uad) > 0) or (Pos('INTERNET', uad) > 0) or (Pos('ONLINE', uad) > 0)) then\r\n"
"      begin secIdx := cbFiyat.Items.Count - 1; bulundu := True; end;\r\n"
"      g.Next;\r\n"
"    end;\r\n"
"  end;\r\n"
"  if cbFiyat.Items.Count = 0 then for i := 1 to 4 do begin metin := IntToStr(i) + ' - Satis Fiyati'; cbFiyat.Items.Add(metin); gFNmap.Values[metin] := IntToStr(i); end;\r\n"
"  cbFiyat.ItemIndex := secIdx;\r\n"
"end;\r\n\r\n"
# --- SQL kur (esik PASCAL'da; FB+MSSQL uyumlu) + ORDER BY ---
"function BuildSql: string;\r\n"
"var gun, fn: Integer; esikStr, dv, sql, ord, yon: string;\r\n"
"begin\r\n"
"  gun := StrToIntDef(Trim(eGun.Text), 30);\r\n"
"  if gun <= 0 then begin gun := 30; eGun.Text := '30'; end;\r\n"
"  fn := SeciliFN;\r\n"
"  esikStr := FormatDateTime('yyyy-mm-dd', Date - gun);\r\n"
"  sql := '" + _SELECT + "' + IntToStr(fn);\r\n"
"  dv := cbDoviz.Text;\r\n"
"  if (dv <> '') and (dv <> '(Tumu)') then sql := sql + ' AND SF.HESAP = ' + QuotedStr(dv);\r\n"
"  ord := gSortField; if ord = '' then ord := 'STOKKODU';\r\n"
"  if gSortDesc then yon := ' DESC' else yon := ' ASC';\r\n"
"  sql := sql + ' ORDER BY ' + ord + yon;\r\n"
"  Result := sql;\r\n"
"end;\r\n\r\n"
# --- sorguyu ac; resetSecim=True ise uygun (ONERILEN dolu) satirlarin HEPSINI sec ---
"procedure Calistir(resetSecim: Boolean);\r\n"
"var sql: string; bulunan, toplam: Integer;\r\n"
"begin\r\n"
"  lblDurum.Caption := 'Sorgulaniyor...';\r\n"
"  sql := BuildSql;\r\n"
"  try\r\n"
"    DVZ_Q.Active := False;\r\n"
"    try DVZ_Q.Connection := Wolvox_DB; except end;\r\n"
"    DVZ_Q.Sql.Text := sql;\r\n"
"    DVZ_Q.Active := True;\r\n"
"  except\r\n"
"    lblDurum.Caption := 'Sorgu calistirilamadi.'; Exit;\r\n"
"  end;\r\n"
# okunakli bicimler (kozmetik; try/except)
"  try TFloatField(DVZ_Q.FieldByName('GUNCEL')).DisplayFormat := '#,##0.0000'; except end;\r\n"
"  try TFloatField(DVZ_Q.FieldByName('SATISMAX')).DisplayFormat := '#,##0.0000'; except end;\r\n"
"  try TFloatField(DVZ_Q.FieldByName('ONERILEN')).DisplayFormat := '#,##0.0000'; except end;\r\n"
"  try TFloatField(DVZ_Q.FieldByName('FARKYUZDE')).DisplayFormat := '#,##0.0'; except end;\r\n"
"  try TDateTimeField(DVZ_Q.FieldByName('SONDEG')).DisplayFormat := 'dd.mm.yyyy'; except end;\r\n"
"  if resetSecim and (gSecili <> nil) then\r\n"
"  begin\r\n"
"    gSecili.Clear;\r\n"
"    DVZ_Q.DisableControls;\r\n"
"    try\r\n"
"      DVZ_Q.First;\r\n"
"      while not DVZ_Q.Eof do\r\n"
"      begin\r\n"
"        if not DVZ_Q.FieldByName('ONERILEN').IsNull then gSecili.Add(DVZ_Q.FieldByName('SFBLKODU').AsString);\r\n"
"        DVZ_Q.Next;\r\n"
"      end;\r\n"
"      DVZ_Q.First;\r\n"
"    except end;\r\n"
"    DVZ_Q.EnableControls;\r\n"
"  end;\r\n"
# sayac: toplam satir + uygun(onerilen dolu) satir
"  bulunan := 0; toplam := 0;\r\n"
"  DVZ_Q.DisableControls;\r\n"
"  try\r\n"
"    DVZ_Q.First;\r\n"
"    while not DVZ_Q.Eof do begin toplam := toplam + 1; if not DVZ_Q.FieldByName('ONERILEN').IsNull then bulunan := bulunan + 1; DVZ_Q.Next; end;\r\n"
"    DVZ_Q.First;\r\n"
"  except end;\r\n"
"  DVZ_Q.EnableControls;\r\n"
"  lblDurum.Caption := 'Toplam ' + IntToStr(toplam) + ' satir  |  yukseltme adayi (secili): ' + IntToStr(bulunan) + '  |  siralama: ' + gSortField;\r\n"
"end;\r\n\r\n"
# --- grid cizim: SADECE 'SECILI' kolonu ([X]/[ ]); digerleri default cizilir (DefaultDrawing=True) ---
"procedure GridCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
"var blk, s: string;\r\n"
"begin\r\n"
"  if Column.FieldName <> 'SECILI' then Exit;\r\n"
"  try TDBGrid(Sender).Canvas.FillRect(Rect); except end;\r\n"
"  blk := DVZ_Q.FieldByName('SFBLKODU').AsString;\r\n"
"  if (gSecili <> nil) and (gSecili.IndexOf(blk) >= 0) then s := '[X]' else s := '[ ]';\r\n"
"  try TDBGrid(Sender).Canvas.TextOut(Rect.Left + 6, Rect.Top + 2, s); except end;\r\n"
"end;\r\n\r\n"
# --- hucre tiklama: 'SECILI' kolonunda o satirin SFBLKODU'sunu toggle et + grid tazele ---
"procedure GridSecClick(Column: TColumn);\r\n"
"var ds: TDataSet; blk: string; idx: Integer;\r\n"
"begin\r\n"
"  if Column = nil then Exit;\r\n"
"  if Column.FieldName <> 'SECILI' then Exit;\r\n"
"  ds := DVZ_Q;\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
# yalniz yukseltme adayi (ONERILEN dolu) secilebilir; digerinin secimi anlamsiz
"  if ds.FieldByName('ONERILEN').IsNull then Exit;\r\n"
"  blk := ds.FieldByName('SFBLKODU').AsString;\r\n"
"  if blk = '' then Exit;\r\n"
"  if gSecili = nil then gSecili := TStringList.Create;\r\n"
"  idx := gSecili.IndexOf(blk);\r\n"
"  if idx >= 0 then gSecili.Delete(idx) else gSecili.Add(blk);\r\n"
"  try TControl(gGrid).Repaint; except try TControl(gGrid).Invalidate; except end; end;\r\n"
"end;\r\n\r\n"
# --- baslik tiklama: tiklanan kolonla ORDER BY + yeniden ac (secim korunur) ---
"procedure GridBaslikTik(Column: TColumn);\r\n"
"var fn: string;\r\n"
"begin\r\n"
"  if Column = nil then Exit;\r\n"
"  fn := Column.FieldName;\r\n"
"  if (fn = '') or (fn = 'SECILI') or (fn = 'SFBLKODU') then Exit;\r\n"
"  if fn = gSortField then gSortDesc := not gSortDesc else begin gSortField := fn; gSortDesc := False; end;\r\n"
"  Calistir(False);\r\n"
"end;\r\n\r\n"
# --- butonlar ---
"procedure " + FORMAD + "_btnHesapla_OnClick(Sender: TObject);\r\n"
"begin\r\n"
"  Calistir(True);\r\n"
"end;\r\n\r\n"
"procedure " + FORMAD + "_btnGonder_OnClick(Sender: TObject);\r\n"
"var blList, fyList: TStringList; i, guncellenen: Integer; blk, msg: string; yeni: Double;\r\n"
"begin\r\n"
"  if (DVZ_Q = nil) or DVZ_Q.IsEmpty then begin MesajBilgi('Once Hesapla ile liste olusturun.', nil); Exit; end;\r\n"
"  blList := TStringList.Create; fyList := TStringList.Create;\r\n"
"  DVZ_Q.DisableControls;\r\n"
"  try\r\n"
"    DVZ_Q.First;\r\n"
"    while not DVZ_Q.Eof do\r\n"
"    begin\r\n"
"      blk := DVZ_Q.FieldByName('SFBLKODU').AsString;\r\n"
"      if (not DVZ_Q.FieldByName('ONERILEN').IsNull) and (gSecili <> nil) and (gSecili.IndexOf(blk) >= 0) then\r\n"
"      begin\r\n"
"        yeni := DVZ_Q.FieldByName('ONERILEN').AsFloat;\r\n"
"        blList.Add(blk); fyList.Add(SqlNum(yeni));\r\n"
"      end;\r\n"
"      DVZ_Q.Next;\r\n"
"    end;\r\n"
"    DVZ_Q.First;\r\n"
"  except end;\r\n"
"  DVZ_Q.EnableControls;\r\n"
"  if blList.Count = 0 then begin MesajBilgi('Uygulanacak secili (onerisi olan) kalem yok.', nil); blList.Free; fyList.Free; Exit; end;\r\n"
"  msg := IntToStr(blList.Count) + ' kalem icin DOVIZ SATIS fiyati kartta (STOK_FIYAT) yeni degerle guncellenecek ' +\r\n"
"         've native e-ticaret senkronunda yayinlanacak.' + Chr(13) + Chr(10) + 'Onayliyor musunuz?';\r\n"
"  if MesajYESNO(msg, 0, 0) <> 6 then begin blList.Free; fyList.Free; Exit; end;\r\n"
"  guncellenen := 0;\r\n"
"  for i := 0 to blList.Count - 1 do\r\n"
"  begin\r\n"
"    try\r\n"
"      ExecSQL(Wolvox_DB, 'UPDATE STOK_FIYAT SET FIYATI = ' + fyList[i] + ' WHERE BLKODU = ' + blList[i]);\r\n"
"      guncellenen := guncellenen + 1;\r\n"
"    except end;\r\n"
"  end;\r\n"
"  blList.Free; fyList.Free;\r\n"
"  MesajBilgi(IntToStr(guncellenen) + ' kalem guncellendi. Native e-ticaret bir sonraki senkronda yeni fiyatlari yayinlayacak.', nil);\r\n"
"  Calistir(True);\r\n"
"end;\r\n\r\n"
# --- form OnShow: globaller + combolar + grid olay baglari + ilk hesap ---
"procedure " + FORMAD + "_OnShow(Sender: TObject);\r\n"
"begin\r\n"
"  if gSecili = nil then gSecili := TStringList.Create;\r\n"
"  if gFNmap = nil then gFNmap := TStringList.Create;\r\n"
"  gGrid := DBGridDVZ;\r\n"
"  gSortField := 'STOKKODU'; gSortDesc := False;\r\n"
"  DoldurDoviz;\r\n"
"  DoldurFiyatNo;\r\n"
"  try SetEventMethod(DBGridDVZ, 'OnDrawColumnCell', 'GridCiz'); except end;\r\n"
"  try SetEventMethod(DBGridDVZ, 'OnCellClick', 'GridSecClick'); except end;\r\n"
"  try SetEventMethod(DBGridDVZ, 'OnTitleClick', 'GridBaslikTik'); except end;\r\n"
"  Calistir(True);\r\n"
"end;\r\n\r\n"
# --- launcher: toolbar butonundan formu ac ---
"procedure Ac_DvzFiyat(Sender: TObject);\r\n"
"begin\r\n"
"  " + FORMAD + " := AsFormCreate('" + FORMAD + "');\r\n"
"  if " + FORMAD + " = nil then begin ShowMessage('Form olusturulamadi.'); Exit; end;\r\n"
"  " + FORMAD + ".ShowModal;\r\n"
"end;"
)

# ---------------- Launcher: host form OnActivate -> toolbar'a buton (sonda 'end' YOK; buttongen deseni) ----------------
AFTER = (
"var tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  tb := TComponent(Sender).FindComponent('" + TOOLBAR + "');\r\n"
"  if tb = nil then Exit;\r\n"
"  if (TComponent(Sender).FindComponent('btnDvzFiyat') <> nil) or (TComponent(tb).FindComponent('btnDvzFiyat') <> nil) then Exit;\r\n"
"  b := ToolButtonAdd(tb, 'Ac_DvzFiyat', 'Doviz Fiyat Raporu');\r\n"
"  if b <> nil then TComponent(b).Name := 'btnDvzFiyat';\r\n"
)

# ============== TPF0 TScrDataStorage encoder (grupmarjeditgen ile AYNI byte duzeni) ==============
def ss(s):
    bb = s.encode("cp1254"); assert len(bb) < 256; return bytes([len(bb)]) + bb
def vstr(s):
    bb = s.encode("cp1254")
    if len(bb) < 256: return b"\x06" + bytes([len(bb)]) + bb
    return b"\x0c" + struct.pack("<i", len(bb)) + bb
def vlstr(s):
    bb = s.encode("cp1254"); return b"\x0c" + struct.pack("<i", len(bb)) + bb
def vutf8(s):
    bb = s.encode("utf-8"); return b"\x14" + struct.pack("<i", len(bb)) + bb
def vident(s):
    bb = s.encode("cp1254"); return b"\x07" + bytes([len(bb)]) + bb
def vint8(n):
    return b"\x02" + struct.pack("<b", n)
VTRUE = b"\x09"; VFALSE = b"\x08"
def prop(name, val):
    return ss(name) + val
def coll(items):
    out = b"\x0e"
    for it in items:
        out += b"\x01" + it + b"\x00"
    return out + b"\x00"

def build_tpf0():
    evt_item = prop("EventName", vstr("OnActivate")) + prop("AfterScript", vlstr(AFTER))
    ds_genel = prop("DataName", vstr("GENELSCRIPT")) + prop("DataPrefix", vstr("SYSTEM")) + prop("Data", vutf8(GENEL))
    ds_design = prop("DataName", vstr(FORMAD)) + prop("DataPrefix", vstr("DESIGN")) + prop("Data", vlstr(DFM))

    def fe(comp, ev, meth):
        return (prop("FormName", vstr(FORMAD)) + prop("CompName", vstr(comp))
                + prop("PropertyName", vstr(ev)) + prop("ScriptMethodName", vstr(meth)))
    fes = [
        fe(FORMAD, "OnShow", FORMAD + "_OnShow"),
        fe("btnHesapla", "OnClick", FORMAD + "_btnHesapla_OnClick"),
        fe("btnGonder", "OnClick", FORMAD + "_btnGonder_OnClick"),
    ]

    sstore = (prop("BLKODU", vint8(1))
              + prop("CompBaseName", vstr(HOST))
              + prop("Description", vstr("Doviz Fiyat Raporu (grid)"))
              + prop("ScriptType", vident("stForm"))
              + prop("State", VTRUE)
              + prop("ScriptEventStores", coll([evt_item]))
              + prop("DataStores", coll([ds_genel, ds_design]))
              + prop("AutoStart", VFALSE)
              + prop("FormEventStores", coll(fes)))

    top = (prop("DataStores", coll([]))
           + prop("ScriptStores", coll([sstore]))
           + prop("Generator", vint8(2))
           + prop("Params", coll([])))
    return b"TPF0" + ss("TScrDataStorage") + ss("") + top + b"\x00" + b"\x00"


def build(template_path, out_path, paket_adi="Doviz Fiyat Raporu (tek ekran + grid)"):
    tpf = build_tpf0()
    d = wp.decode_asspack(template_path)
    xml = d["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    new_hex = wp.paket_data_encode(tpf)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]
    xml = re.sub(r'(\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1) + paket_adi + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1) + "{" + str(uuid.uuid4()).upper() + "}" + mm.group(2), xml, count=1)
    xml = re.sub(r'(\bKORUMA=")[^"]*(")', r'\g<1>0\g<2>', xml, count=1)
    xml = re.sub(r'(\bKORUMA_KODU=")[^"]*(")', r'\g<1>\g<2>', xml, count=1)
    open(out_path, "wb").write(wp._encode_asspack(xml, "", ""))
    return out_path


if __name__ == "__main__":
    TPL = os.path.join(WG, "satisa_izin_verme_native.asspack")
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "doviz_fiyat_rapor_grid.asspack")
    build(TPL, out)
    # --- round-trip dogrulama ---
    full = wp.decode_asspack_full(out)
    tpf = full["tpf0"]
    txt = tpf.decode("cp1254", "replace")
    print("CIKTI :", out, os.path.getsize(out), "byte | TPF0:", len(tpf))
    print("KORUMA:", full["koruma"], "| lisanssiz:", (not wp.extract_license(out)[0]))
    assert full["koruma"] in ("0", 0), "KORUMA 0 degil"
    assert not wp.extract_license(out)[0], "lisans bos degil"
    assert tpf[:4] == b"TPF0"
    assert "TScrDataStorage" in txt and "stForm" in txt
    assert HOST in txt, "host form yok"
    assert "GENELSCRIPT" in txt and "DESIGN" in txt, "store'lar yok"
    assert "TAsDesignerForm" in txt and ("object " + FORMAD) in txt, "DFM gomulu degil"
    assert "{$CompFinder," + FORMAD in txt, "CompFinder yok"
    assert "AsFormCreate('" + FORMAD + "')" in txt, "launcher AsFormCreate yok"
    assert "ToolButtonAdd" in txt and TOOLBAR in txt, "toolbar launcher yok"
    # grid + bilesen
    assert "TASRXDBGrid" in txt and "DataSource = DVZ_S" in txt, "grid/datasource bagi yok"
    assert "TAsAdQuery" in txt and "TDataSource" in txt, "query/datasource bileseni yok"
    assert "DVZ_Q.Sql.Text" in txt and "DVZ_Q.Active" in txt, "dinamik sorgu (Sql.Text/Active) yok"
    # kolonlar
    for c in ("STOKKODU", "STOK_ADI", "DOVIZ", "GUNCEL", "SONDEG", "SATISMAX", "ONERILEN", "FARKYUZDE", "SECILI", "SFBLKODU"):
        assert ("'" + c + "'") in txt, "kolon/alan yok: " + c
    # tikla-sirala
    assert "OnTitleClick" in txt and "GridBaslikTik" in txt and "ORDER BY" in txt, "tikla-sirala yok"
    # coklu secim (gridkargen deseni)
    assert "OnDrawColumnCell" in txt and "OnCellClick" in txt and "gSecili" in txt, "secim mekanizmasi yok"
    # yazma guvenligi
    assert txt.count("UPDATE STOK_FIYAT") == 1, "tek UPDATE STOK_FIYAT olmali, bulundu: " + str(txt.count("UPDATE STOK_FIYAT"))
    assert "INSERT" not in txt.upper().replace("INSERTED", ""), "INSERT olmamali"
    assert "MesajYESNO" in txt and "<> 6" in txt, "MesajYESNO onayi yok"
    # populasyon SQL
    assert "FATURA_DURUMU IN (1,3)" in txt, "satis fatura filtresi yok"
    assert "ALIS_SATIS = 2" in txt and "KPB_MI = 0" in txt, "doviz satis satir filtresi yok"
    assert "DOVIZ_BIRIMI" in txt and "SF.HESAP" in txt, "doviz eslesme yok"
    # FB+MSSQL uyum
    assert "DATEADD" not in txt.upper() and "DATEDIFF" not in txt.upper(), "DATEADD/DATEDIFF olmamali"
    assert "CONTAINING" not in txt.upper(), "CONTAINING olmamali"
    assert "SELECT FIRST" not in txt.upper() and "SELECT TOP" not in txt.upper(), "FIRST/TOP olmamali"
    # FormEventStores baglari
    for meth in (FORMAD + "_OnShow", FORMAD + "_btnHesapla_OnClick", FORMAD + "_btnGonder_OnClick"):
        assert meth in txt, "FormEventStore/metod eksik: " + meth
    print("YAPISAL DOGRULAMALAR GECTI (round-trip decode OK; canli test T1-T5).")
