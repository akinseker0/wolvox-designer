# -*- coding: utf-8 -*-
"""
doviz_fiyat_ozelraporgen.py — DOVIZ FIYAT RAPORU, gercek Wolvox OZEL RAPORU olarak (.asspack).

Paket ice aktarilinca rapor "Ozel Raporlar" listesinde cikar ve Wolvox'un KENDI rapor penceresinde acilir
(TF_SqlRaporFormPSF: solda Filtreleme sekmesi + Filtrele/Temizle, sagda Sonuc Listesi, ustte Yazdir/Kapat).

=== DAYANAK (werp.exe statik inceleme, 2026-12-15) ===
- "Rapor Turu" penceresi: SQL Query -> klasik rapor; Script Filtre -> TF_SqlRaporFormPSF; Saf Script -> TSafScript
  (TAsSqlFiltreForm.RaporEkle / PSTypeToClass).
- Script Filtre raporu SCRIPT tablosunda bir PAKET kaydidir (YeniPaketScriptEkle): ScriptType=stCustomReport,
  CompBaseName='TF_SqlRaporFormPSF', Description=<rapor adi>, State=True. Menuye AddSqlRaporScript ekler.
  Bu yuzden ayni kayit .asspack ile de tasinabilir; musteride elle yapistirma gerekmez.
- Formun adli bilesenleri (TabSheetFiltreleme, TabSheetSonucListesi, FiltreleA, TemizleA ...) script'e degisken
  olarak verilir (ScripLoadFormComponent). Script, form olusurken calisir (FormCreate -> ExecuteScript).
- Baslangic: CompName='Script', EventName='OnStart', BeforeScript (satisa_izin_verme_native ile ayni duzen).
  TPSPaket.Compile govdenin sonuna 'End;' ekler -> BeforeScript'te kapanis 'end' YAZILMAZ.
- CLASSLIST bos ise motor TUM siniflari kaydeder (SIClassRegisterAll) -> CLASSLIST konmadi.
- Grid: Add_ASRXDBGrid(DataSource, Parent, Alanlar, Basliklar, Genislikler) raporun kendi fonksiyonu.

Yazma: yalniz buton + MesajYESNO onayi ile tek UPDATE STOK_FIYAT. INSERT/DELETE yok. KORUMA=0, lisanssiz.
DURUM: yapisal dogrulama + SQL testi yapildi; Wolvox'ta ACILDI (2026-12-15);
  dolu veriyle liste/secim/guncelleme denemesi BEKLIYOR.
"""
import os, sys, re, uuid
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp
import doviz_fiyat_rapor_gridgen as G   # TPF0 encoder yardimcilari

RAPOR_ADI = "Döviz Fiyat Raporu"
FORM = "TF_SqlRaporFormPSF"

GENEL = r"""
var
  gEGun: TsEdit;
  gCbDoviz: TsComboBox;
  gCbFiyat: TsComboBox;
  gCbGoster: TsComboBox;
  gLblDurum: TsLabel;
  gBtnHepsi: TButton;
  gBtnHicbiri: TButton;
  gBtnGonder: TButton;
  gQ: TAsAdQuery;
  gDS: TDataSource;
  gGrid: TASRXDBGrid;
  gSecili: TStringList;
  gFNmap: TStringList;
  gSortField: string;
  gSortDesc: Boolean;

function SqlNum(v: Double): string;
var s, r: string; i: Integer; c: Char;
begin
  s := FloatToStr(v); r := '';
  { üslü yazım (1E-5) sayıya çevrilmez; satır hata sayılır, yanlış fiyat yazılmaz }
  if Pos('E', s) > 0 then begin Result := 'GECERSIZ'; Exit; end;
  for i := 1 to Length(s) do
  begin
    c := s[i];
    if (c = ',') then r := r + '.'
    else if (c = '.') or ((c >= '0') and (c <= '9')) or (c = '-') then r := r + c;
  end;
  if (r = '') or (r = '.') or (r = '-') then r := '0';
  Result := r;
end;

function MkLbl(par: TWinControl; cap: string; x, y: Integer): TsLabel;
begin
  Result := TsLabel.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Caption := cap;
end;

function MkCmb(par: TWinControl; x, y, w: Integer): TsComboBox;
begin
  Result := TsComboBox.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w;
  Result.Style := csDropDownList;
end;

function MkBtn(par: TWinControl; cap: string; x, y, w, h: Integer): TButton;
begin
  Result := TButton.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w; Result.Height := h;
  Result.Caption := cap;
end;

procedure DoldurDoviz;
var g: TDataSet;
begin
  gCbDoviz.Items.Clear;
  gCbDoviz.Items.Add('(Tümü)');
  g := QueryCreate(Wolvox_DB, 'SELECT DISTINCT HESAP FROM STOK_FIYAT WHERE ALIS_SATIS=2 AND KPB_MI=0 AND HESAP IS NOT NULL AND HESAP<>'''' ORDER BY HESAP');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      gCbDoviz.Items.Add(g.FieldByName('HESAP').AsString);
      g.Next;
    end;
  end;
  gCbDoviz.ItemIndex := 0;
end;

procedure DoldurFiyatNo;
var g: TDataSet; no, ad, metin, uad: string; secIdx, i: Integer; bulundu: Boolean;
begin
  gCbFiyat.Items.Clear; gFNmap.Clear; bulundu := False; secIdx := 0;
  g := QueryCreate(Wolvox_DB, 'SELECT FIYAT_NO, TANIMI FROM STOK_FIYAT_TANIM WHERE ALIS_SATIS=2 ORDER BY FIYAT_NO');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      no := g.FieldByName('FIYAT_NO').AsString;
      ad := Trim(g.FieldByName('TANIMI').AsString);
      if ad = '' then ad := 'Satış Fiyatı';
      metin := no + ' - ' + ad;
      gCbFiyat.Items.Add(metin);
      gFNmap.Values[metin] := no;
      uad := UpperCase(ad);
      if (not bulundu) and ((Pos('ETIC', uad) > 0) or (Pos('WEB', uad) > 0) or (Pos('INTERNET', uad) > 0) or (Pos('ONLINE', uad) > 0)) then
      begin
        secIdx := gCbFiyat.Items.Count - 1; bulundu := True;
      end;
      g.Next;
    end;
  end;
  if gCbFiyat.Items.Count = 0 then
    for i := 1 to 4 do
    begin
      metin := IntToStr(i) + ' - Satış Fiyatı';
      gCbFiyat.Items.Add(metin);
      gFNmap.Values[metin] := IntToStr(i);
    end;
  gCbFiyat.ItemIndex := secIdx;
end;

function BuildSql: string;
var gun, fn: Integer; esik, dv, sql, yon: string;
begin
  gun := StrToIntDef(Trim(gEGun.Text), 30);
  if gun <= 0 then gun := 30;
  gEGun.Text := IntToStr(gun);
  fn := StrToIntDef(gFNmap.Values[gCbFiyat.Text], 1);
  esik := 'CAST(' + QuotedStr(FormatDateTime('yyyy-mm-dd', Date - gun)) + ' AS DATE)';
  sql := 'SELECT CAST(0 AS SMALLINT) SECILI, S.STOKKODU STOKKODU, S.STOK_ADI STOK_ADI, ' +
    'SF.HESAP DOVIZ, SF.FIYATI GUNCEL, SF.FIYAT_DEG_TARIHI SONDEG, M.MAXF SATISMAX, ' +
    'CASE WHEN M.MAXF > SF.FIYATI THEN M.MAXF ELSE NULL END ONERILEN, ' +
    'CASE WHEN M.MAXF > SF.FIYATI AND SF.FIYATI > 0 THEN (M.MAXF - SF.FIYATI) / SF.FIYATI * 100.0 ELSE NULL END FARKYUZDE, ' +
    'SF.BLKODU SFBLKODU ' +
    'FROM STOK_FIYAT SF JOIN STOK S ON S.BLKODU = SF.BLSTKODU ' +
    'LEFT JOIN (SELECT FH.BLSTKODU BLS, FH.DOVIZ_BIRIMI DC, MAX(FH.DVZ_FIYATI) MAXF ' +
    'FROM FATURAHR FH JOIN FATURA F ON F.BLKODU = FH.BLFTKODU ' +
    'WHERE F.FATURA_DURUMU IN (1,3) AND COALESCE(F.SILINDI,0) = 0 AND COALESCE(F.IPTAL,0) = 0 ' +
    'AND F.TARIHI >= ' + esik + ' AND FH.BLSTKODU IS NOT NULL AND FH.DVZ_FIYATI > 0 ' +
    'AND FH.DOVIZ_BIRIMI IS NOT NULL AND FH.DOVIZ_BIRIMI <> '''' ' +
    'GROUP BY FH.BLSTKODU, FH.DOVIZ_BIRIMI) M ON M.BLS = SF.BLSTKODU AND M.DC = SF.HESAP ' +
    'WHERE SF.ALIS_SATIS = 2 AND SF.KPB_MI = 0 AND S.AKTIF = 1 AND SF.FIYAT_NO = ' + IntToStr(fn);
  dv := gCbDoviz.Text;
  if gCbDoviz.ItemIndex > 0 then sql := sql + ' AND SF.HESAP = ' + QuotedStr(dv);
  if gCbGoster.ItemIndex = 1 then sql := sql + ' AND M.MAXF > SF.FIYATI';
  if gCbGoster.ItemIndex = 2 then sql := sql + ' AND SF.FIYAT_DEG_TARIHI < ' + esik;
  if gSortDesc then yon := ' DESC' else yon := ' ASC';
  sql := sql + ' ORDER BY ' + gSortField + yon;
  Result := sql;
end;

procedure GridTazele;
begin
  try gGrid.Repaint; except end;
end;

procedure DurumYaz(toplam, aday: Integer);
begin
  gLblDurum.Caption := IntToStr(toplam) + ' satır, ' + IntToStr(aday) + ' öneri, ' + IntToStr(gSecili.Count) + ' seçili';
end;

{ hepsi=True: önerisi olan satırların tümünü seç. False: yalnız say. }
procedure TaraVeSay(hepsi: Boolean);
var toplam, aday: Integer;
begin
  toplam := 0; aday := 0;
  if hepsi then gSecili.Clear;
  gQ.DisableControls;
  try
    gQ.First;
    while not gQ.Eof do
    begin
      toplam := toplam + 1;
      if gQ.FieldByName('ONERILEN').AsFloat > 0 then
      begin
        aday := aday + 1;
        if hepsi then gSecili.Add(gQ.FieldByName('SFBLKODU').AsString);
      end;
      gQ.Next;
    end;
    gQ.First;
  finally
    gQ.EnableControls;
  end;
  DurumYaz(toplam, aday);
end;

procedure GridCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);
var s: string;
begin
  if Column.FieldName <> 'SECILI' then Exit;
  TDBGrid(Sender).Canvas.FillRect(Rect);
  if gQ.IsEmpty then Exit;
  if gQ.FieldByName('ONERILEN').AsFloat <= 0 then Exit;
  if gSecili.IndexOf(gQ.FieldByName('SFBLKODU').AsString) >= 0 then s := '[X]' else s := '[  ]';
  TDBGrid(Sender).Canvas.TextOut(Rect.Left + 6, Rect.Top + 2, s);
end;

procedure GridSecClick(Column: TColumn);
var blk: string; idx: Integer;
begin
  if Column.FieldName <> 'SECILI' then Exit;
  if gQ.IsEmpty then Exit;
  if gQ.FieldByName('ONERILEN').AsFloat <= 0 then Exit;
  blk := gQ.FieldByName('SFBLKODU').AsString;
  idx := gSecili.IndexOf(blk);
  if idx >= 0 then gSecili.Delete(idx) else gSecili.Add(blk);
  gLblDurum.Caption := IntToStr(gSecili.Count) + ' satır seçili';
  GridTazele;
end;

procedure Listele(secimiYenile: Boolean);
var sql: string;
begin
  sql := BuildSql;
  if gQ = nil then
  begin
    gQ := TAsAdQuery(QueryCreate(Wolvox_DB, sql));
    gDS := TDataSource.Create(Self);
    gDS.DataSet := gQ;
    gGrid := Add_ASRXDBGrid(gDS, TabSheetSonucListesi,
      ['SECILI', 'STOKKODU', 'STOK_ADI', 'DOVIZ', 'GUNCEL', 'SONDEG', 'SATISMAX', 'ONERILEN', 'FARKYUZDE'],
      ['Seç', 'Stok Kodu', 'Stok Adı', 'Döviz', 'Güncel Fiyat', 'Son Değişiklik', 'En Yüksek Satış', 'Önerilen', 'Fark %'],
      [40, 100, 230, 50, 90, 110, 100, 90, 70]);
    try SetPropValue(gGrid, 'ReadOnly', True); except end;
    SetEventMethod(gGrid, 'OnDrawColumnCell', 'GridCiz');
    SetEventMethod(gGrid, 'OnCellClick', 'GridSecClick');
    SetEventMethod(gGrid, 'OnTitleClick', 'GridBaslikTik');
    try AsRaporQueryLoad('DOVIZFIYAT', gQ, gGrid); except end;
  end
  else
  begin
    gQ.Active := False;
    gQ.Sql.Text := sql;
    gQ.Active := True;
  end;
  try SetPropValue(gQ.FieldByName('GUNCEL'), 'DisplayFormat', '#,##0.00##'); except end;
  try SetPropValue(gQ.FieldByName('SATISMAX'), 'DisplayFormat', '#,##0.00##'); except end;
  try SetPropValue(gQ.FieldByName('ONERILEN'), 'DisplayFormat', '#,##0.00##'); except end;
  try SetPropValue(gQ.FieldByName('FARKYUZDE'), 'DisplayFormat', '#,##0.0'); except end;
  try SetPropValue(gQ.FieldByName('SONDEG'), 'DisplayFormat', 'dd.mm.yyyy'); except end;
  TaraVeSay(secimiYenile);
end;

procedure GridBaslikTik(Column: TColumn);
var fn: string;
begin
  fn := Column.FieldName;
  if (fn = '') or (fn = 'SECILI') then Exit;
  if fn = gSortField then gSortDesc := not gSortDesc
  else begin gSortField := fn; gSortDesc := False; end;
  Listele(False);
end;

procedure FiltreleClick(Sender: TObject);
begin
  Listele(True);
end;

procedure TemizleClick(Sender: TObject);
begin
  gEGun.Text := '30';
  gCbDoviz.ItemIndex := 0;
  gCbGoster.ItemIndex := 0;
end;

procedure HepsiClick(Sender: TObject);
begin
  if gQ = nil then Exit;
  TaraVeSay(True);
  GridTazele;
end;

procedure HicbiriClick(Sender: TObject);
begin
  if gQ = nil then Exit;
  gSecili.Clear;
  TaraVeSay(False);
  GridTazele;
end;

procedure GonderClick(Sender: TObject);
var blList, fyList: TStringList; i, tamam, hata: Integer; blk, msg: string;
begin
  if gQ = nil then begin MesajBilgi('Önce Filtrele ile listeyi oluşturun.', nil); Exit; end;
  blList := TStringList.Create; fyList := TStringList.Create;
  gQ.DisableControls;
  try
    gQ.First;
    while not gQ.Eof do
    begin
      blk := gQ.FieldByName('SFBLKODU').AsString;
      if (gQ.FieldByName('ONERILEN').AsFloat > 0) and (gSecili.IndexOf(blk) >= 0) then
      begin
        blList.Add(blk);
        fyList.Add(SqlNum(gQ.FieldByName('ONERILEN').AsFloat));
      end;
      gQ.Next;
    end;
    gQ.First;
  finally
    gQ.EnableControls;
  end;
  if blList.Count = 0 then
  begin
    MesajBilgi('Seçili ve önerisi olan satır yok.', nil);
    blList.Free; fyList.Free; Exit;
  end;
  msg := IntToStr(blList.Count) + ' satırın döviz satış fiyatı, önerilen fiyatla değiştirilecek.' + Chr(13) + Chr(10) +
    'E-ticaret yeni fiyatları bir sonraki eşitlemede alır. Onaylıyor musunuz?';
  if MesajYESNO(msg, 0, 0) <> 6 then begin blList.Free; fyList.Free; Exit; end;
  tamam := 0; hata := 0;
  for i := 0 to blList.Count - 1 do
  begin
    try
      ExecSQL(Wolvox_DB, 'UPDATE STOK_FIYAT SET FIYATI = ' + fyList[i] + ' WHERE BLKODU = ' + blList[i]);
      tamam := tamam + 1;
    except
      hata := hata + 1;
    end;
  end;
  blList.Free; fyList.Free;
  msg := IntToStr(tamam) + ' satır güncellendi.';
  if hata > 0 then msg := msg + ' ' + IntToStr(hata) + ' satır güncellenemedi.';
  MesajBilgi(msg, nil);
  Listele(True);
end;

procedure EkranKur;
var p: TWinControl;
begin
  gSecili := TStringList.Create;
  gFNmap := TStringList.Create;
  gSortField := 'STOKKODU'; gSortDesc := False;
  p := TabSheetFiltreleme;
  MkLbl(p, 'Son kaç gün:', 8, 10);
  gEGun := TsEdit.Create(p);
  gEGun.Parent := p; gEGun.Left := 8; gEGun.Top := 26; gEGun.Width := 60; gEGun.Text := '30';
  MkLbl(p, 'Döviz cinsi:', 8, 56);
  gCbDoviz := MkCmb(p, 8, 72, 225);
  MkLbl(p, 'Satış fiyatı (e-ticaretin kullandığı):', 8, 102);
  gCbFiyat := MkCmb(p, 8, 118, 225);
  MkLbl(p, 'Göster:', 8, 148);
  gCbGoster := MkCmb(p, 8, 164, 225);
  gCbGoster.Items.Add('Tüm stoklar');
  gCbGoster.Items.Add('Yalnız fiyatı yükselecekler');
  gCbGoster.Items.Add('Yalnız fiyatı değişmeyenler');
  gCbGoster.ItemIndex := 0;
  gBtnHepsi := MkBtn(p, 'Tümünü Seç', 8, 204, 108, 26);
  gBtnHicbiri := MkBtn(p, 'Seçimi Kaldır', 125, 204, 108, 26);
  gBtnGonder := MkBtn(p, 'Seçilenleri Güncelle', 8, 238, 225, 32);
  gLblDurum := MkLbl(p, '', 8, 280);
  SetEventMethod(gBtnHepsi, 'OnClick', 'HepsiClick');
  SetEventMethod(gBtnHicbiri, 'OnClick', 'HicbiriClick');
  SetEventMethod(gBtnGonder, 'OnClick', 'GonderClick');
  SetEventMethod(FiltreleA, 'OnExecute', 'FiltreleClick');
  SetEventMethod(TemizleA, 'OnExecute', 'TemizleClick');
  DoldurDoviz;
  DoldurFiyatNo;
end;
""".strip().replace("\r\n", "\n").replace("\n", "\r\n") + "\r\n"

# Kapanis 'end' YOK: motor 'End;' ekler.
ONSTART = "begin\r\n  EkranKur;"


def build_tpf0():
    evt = (G.prop("CompName", G.vstr("Script")) + G.prop("EventName", G.vstr("OnStart"))
           + G.prop("BeforeScript", G.vlstr(ONSTART)))
    genel = (G.prop("DataName", G.vstr("GENELSCRIPT")) + G.prop("DataPrefix", G.vstr("SYSTEM"))
             + G.prop("Data", G.vutf8(GENEL)))
    store = (G.prop("BLKODU", G.vint8(1)) + G.prop("CompBaseName", G.vstr(FORM))
             + G.prop("Description", G.vutf8(RAPOR_ADI)) + G.prop("ScriptType", G.vident("stCustomReport"))
             + G.prop("State", G.VTRUE) + G.prop("ScriptEventStores", G.coll([evt]))
             + G.prop("DataStores", G.coll([genel])) + G.prop("AutoStart", G.VFALSE)
             + G.prop("FormEventStores", G.coll([])))
    top = (G.prop("DataStores", G.coll([])) + G.prop("ScriptStores", G.coll([store]))
           + G.prop("Generator", G.vint8(2)) + G.prop("Params", G.coll([])))
    return b"TPF0" + G.ss("TScrDataStorage") + G.ss("") + top + b"\x00\x00"


def build(tpl, out, paket_adi="Doviz Fiyat Raporu (Ozel Rapor)"):
    xml = wp.decode_asspack(tpl)["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    xml = xml[:m.start(1)] + wp.paket_data_encode(build_tpf0()) + xml[m.end(1):]
    for k, v in (("PAKET_ADI", paket_adi), ("PAKET_KODU", "{%s}" % str(uuid.uuid4()).upper()),
                 ("KORUMA", "0"), ("KORUMA_KODU", "")):
        xml = re.sub(r'(\b%s=")[^"]*(")' % k, lambda mm: mm.group(1) + v + mm.group(2), xml, count=1)
    open(out, "wb").write(wp._encode_asspack(xml, "", ""))


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "doviz_fiyat_ozelrapor.asspack")
    build(os.path.join(WG, "satisa_izin_verme_native.asspack"), out)
    full = wp.decode_asspack_full(out)
    tpf = full["tpf0"]
    assert tpf == build_tpf0(), "paket icerigi geri okununca farkli"
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0], "koruma/lisans"
    kod = GENEL.upper()
    assert kod.count("UPDATE ") == 1 and "INSERT" not in kod and "DELETE FROM" not in kod
    sira = {n: GENEL.find(n) for n in re.findall(r"(?:procedure|function) (\w+)", GENEL)}
    for ad in re.findall(r"SetEventMethod\(\w+, '\w+', '(\w+)'\)", GENEL):
        assert ad in sira, "olay yordami yok: " + ad
    bas = len(re.findall(r"\b(begin|try|case)\b", re.sub(r"'[^']*'|\{[^}]*\}", "", GENEL), re.I))
    son = len(re.findall(r"\bend\b", re.sub(r"'[^']*'|\{[^}]*\}", "", GENEL), re.I))
    assert bas == son, "begin/end dengesi: %d/%d" % (bas, son)
    print("OK:", out, os.path.getsize(out), "bayt")
