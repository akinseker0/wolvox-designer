{ ===========================================================================
  ISKONTO GIRIS  —  Saf Script (Ozel Rapor / TSafScript)  —  NATIVE GORUNUM
  Tek form, 2 SEKME. Her sekmede: TEK TANIM + COK KATEGORI (native gibi).
    Sekme 1  "Iskonto Tanimi"   -> STOK_ISKONTO (+ _DETAY)  : iskontoyu UYGULAR
    Sekme 2  "Iskonto Kisitlama"-> STOK_ISK_KIST (+ _DETAY) : tavan/SINIR koyar

  ONEMLI (kullanicinin istegi): Native tek seferde tum kategorileri TEK tanima
  (tek master + cok detay) yazar. Bu form da oyle: ayni SCOPE icin "Ekle"
  dedikce AYNI master'a kategori satiri eklenir (her kategori ayri master OLMAZ).
    - Tanim scope  = Cari Grubu
    - Kisit scope  = Satisci + Cari Grubu + Yontem
  "Ekle": scope icin master'i BUL-ya-da-YARAT, sonra o kategoriyi upsert eder
  (ayni grup varsa orani gunceller). "Sil": secili KATEGORI satirini siler;
  master'in son satiriysa master'i da siler.

  DB: yeni tablo/kolon YOK; sadece native tablolara INSERT/UPDATE/DELETE.
  Urun grubu "(Tum Urunler)" secilirse DUZ (flat) tanim: STOK_GRUBU=0, oran
  master'da; detay yok. Aksi halde grup bazli: STOK_GRUBU=1, oran detayda.

  KURULUM: iskonto_giris_ozelrapor.asspack'i ice aktar (bu dosyadan
  iskonto_giris_ozelraporgen.py uretir; burasi degisince yeniden calistir).
  =========================================================================== }

var
  F: TForm;
  hdr: TASFormHeader;
  pc: TsPageControl;
  tsTan, tsKis: TsTabSheet;

  { Tanim sekmesi }
  tCari, tStok: TsComboBox;
  tIsk: TsEdit;
  tList: TsListBox;
  tListBL: TStringList;
  tBtnEkle, tBtnSil: TButton;

  { Kisit sekmesi }
  kPers, kCari, kStok, kYon: TsComboBox;
  kOran: TsEdit;
  kList: TsListBox;
  kListBL, gPersBL: TStringList;
  kBtnEkle, kBtnSil: TButton;

  q: TDataSet; ad: string;

{ --- yardimci: sadece rakam + tek ondalik --- }
function Num(s: string): string;
var i: Integer; c: Char; r: string; nokta: Boolean;
begin
  s := Trim(s); r := ''; nokta := False;
  for i := 1 to Length(s) do
  begin
    c := s[i];
    if (c = ',') or (c = '.') then
    begin if not nokta then begin r := r + '.'; nokta := True; end; end
    else if (c >= '0') and (c <= '9') then r := r + c;
  end;
  if (r = '') or (r = '.') then r := '0';
  Result := r;
end;

function MkLbl(par: TWinControl; cap: string; x, y: Integer): TsLabel;
begin
  Result := TsLabel.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y + 3; Result.Caption := cap;
end;

function MkCmb(par: TWinControl; x, y, w: Integer): TsComboBox;
begin
  Result := TsComboBox.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w;
  Result.Style := csDropDownList;
end;

function MkEdit(par: TWinControl; x, y, w: Integer): TsEdit;
begin
  Result := TsEdit.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w; Result.Text := '';
end;

function MkBtn(par: TWinControl; cap: string; x, y, w, h: Integer): TButton;
begin
  Result := TButton.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w; Result.Height := h;
  Result.Caption := cap;
end;

procedure DoldurGrup(cb: TsComboBox; modul, hepsi: string);
var g: TDataSet;
begin
  cb.Items.Clear; cb.Items.Add(hepsi);
  g := QueryCreate(Wolvox_DB, 'SELECT GRUP_ADI FROM GRUP WHERE MODUL=' + QuotedStr(modul) + ' ORDER BY GRUP_ADI');
  if g <> nil then begin g.First; while not g.Eof do begin cb.Items.Add(g.FieldByName('GRUP_ADI').AsString); g.Next; end; end;
  cb.ItemIndex := 0;
end;

{ ------------- LISTELEME ------------- }
procedure TanimListele;
var g: TDataSet; cg, ug, o: string;
begin
  tList.Items.Clear; tListBL.Clear;
  { grup bazli (detay) satirlari }
  g := QueryCreate(Wolvox_DB,
    'SELECT d.BLKODU DBL, m.CARI_GRUBU CG, d.GRUBU UG, d.ISKONTO_1 OR1 ' +
    'FROM STOK_ISKONTO m JOIN STOK_ISKONTO_DETAY d ON d.BLMASKODU=m.BLKODU ' +
    'WHERE m.AKTIF=1 ORDER BY m.BLKODU DESC, d.BLKODU');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      cg := g.FieldByName('CG').AsString; if cg = '' then cg := '(Tum Cariler)';
      ug := g.FieldByName('UG').AsString; if ug = '' then ug := '(Tum Urunler)';
      o  := g.FieldByName('OR1').AsString;
      tList.Items.Add('Cari: ' + cg + '   |   Urun: ' + ug + '   |   %' + o);
      tListBL.Add('D=' + g.FieldByName('DBL').AsString);
      g.Next;
    end;
  end;
end;

procedure KisitListele;
var g: TDataSet; pr, cg, ug, o, y: string;
begin
  kList.Items.Clear; kListBL.Clear;
  { grup bazli (detay) }
  g := QueryCreate(Wolvox_DB,
    'SELECT d.BLKODU DBL, m.PERSONEL PR, m.CARI_GRUBU CG, d.GRUBU UG, d.ISKONTO_ORANI OR1, m.ISKONTO_YONTEMI YN ' +
    'FROM STOK_ISK_KIST m JOIN STOK_ISK_KIST_DETAY d ON d.BLMASKODU=m.BLKODU ' +
    'WHERE m.AKTIF=1 AND m.STOK_GRUBU=1 ORDER BY m.BLKODU DESC, d.BLKODU');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      pr := g.FieldByName('PR').AsString; if pr = '' then pr := '(Tum Satiscilar)';
      cg := g.FieldByName('CG').AsString; if cg = '' then cg := '(Tum Cariler)';
      ug := g.FieldByName('UG').AsString; if ug = '' then ug := '(Tum Urunler)';
      o  := g.FieldByName('OR1').AsString;
      if g.FieldByName('YN').AsInteger = 0 then y := 'Toplam' else y := 'Hareket';
      kList.Items.Add('Satisci: ' + pr + '  |  Cari: ' + cg + '  |  Urun: ' + ug + '  |  Max %' + o + '  (' + y + ')');
      kListBL.Add('D=' + g.FieldByName('DBL').AsString);
      g.Next;
    end;
  end;
  { duz (flat) kisitlar: master'da oran, detay yok }
  g := QueryCreate(Wolvox_DB,
    'SELECT m.BLKODU MBL, m.PERSONEL PR, m.CARI_GRUBU CG, m.ISKONTO_ORANI OR1, m.ISKONTO_YONTEMI YN ' +
    'FROM STOK_ISK_KIST m WHERE m.AKTIF=1 AND m.STOK_GRUBU=0 ORDER BY m.BLKODU DESC');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      pr := g.FieldByName('PR').AsString; if pr = '' then pr := '(Tum Satiscilar)';
      cg := g.FieldByName('CG').AsString; if cg = '' then cg := '(Tum Cariler)';
      o  := g.FieldByName('OR1').AsString;
      if g.FieldByName('YN').AsInteger = 0 then y := 'Toplam' else y := 'Hareket';
      kList.Items.Add('Satisci: ' + pr + '  |  Cari: ' + cg + '  |  Urun: (Tum Urunler)  |  Max %' + o + '  (' + y + ')');
      kListBL.Add('M=' + g.FieldByName('MBL').AsString);
      g.Next;
    end;
  end;
end;

{ ------------- TANIM: Ekle (tek master + kategori upsert) / Sil ------------- }
procedure TanimEkleClick(Sender: TObject);
var cg, sg, isk: string; masBL, detBL: Integer;
begin
  { YETKI KAPISI: iskonto kisitlama tanimi yetkisi olmayan kullanici tanim YAPAMAZ (uretimdeki
    "butonun kodunda YetkiKontrol" deseni). Native dugum WO_STS_YNT_TNM_DGR_TNM_ISK_KST_TNM. }
  if not YetkiKontrol('WO_STS_YNT_TNM_DGR_TNM_ISK_KST_TNM', True) then
  begin ShowMessage('Iskonto tanimlama yetkiniz yok. Yoneticinizle gorusun.'); Exit; end;
  cg := tCari.Text; if cg = '(Tum Cariler)' then cg := '';
  sg := tStok.Text; if sg = '(Tum Urunler)' then sg := '';
  isk := Num(tIsk.Text);
  if (isk = '0') or (isk = '') then begin ShowMessage('Once bir iskonto orani girin.'); Exit; end;
  if sg = '' then begin ShowMessage('Lutfen bir urun grubu secin (tanim kategori bazli).'); Exit; end;
  try
    { master'i bul (ayni cari grubu, grup bazli) ya da yarat }
    masBL := 0;
    q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM STOK_ISKONTO WHERE AKTIF=1 AND STOK_GRUBU=1 AND CARI_GRUBU=' + QuotedStr(cg));
    if (q <> nil) and (not q.IsEmpty) then masBL := q.FieldByName('BLKODU').AsInteger;
    if masBL = 0 then
    begin
      masBL := NewKodu(Wolvox_DB, 'STOK_ISKONTO_GEN', 1);
      { native #7 ile birebir: STOK_* bayraklari 0 (NULL DEGIL) yoksa werp otomatik uygulamiyor }
      ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISKONTO (BLKODU, CARI_GRUBU, STOK_BAZINDA, STOK_GRUBU, STOK_ARA_GRUBU, STOK_ALT_GRUBU, STOK_MARKA, STOK_MODEL, AKTIF, SIRALAMA, ACIKLAMA) VALUES ('
        + IntToStr(masBL) + ', ' + QuotedStr(cg) + ', 0, 1, 0, 0, 0, 0, 1, 0, ' + QuotedStr('Grup iskonto tanimi') + ')');
    end;
    { kategoriyi upsert: ayni grup varsa sil, yeniden ekle }
    ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISKONTO_DETAY WHERE BLMASKODU=' + IntToStr(masBL) + ' AND GRUBU=' + QuotedStr(sg));
    detBL := NewKodu(Wolvox_DB, 'STOK_ISKONTO_DETAY_GEN', 1);
    ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISKONTO_DETAY (BLKODU, BLMASKODU, GRUBU, ISKONTO_1) VALUES ('
      + IntToStr(detBL) + ', ' + IntToStr(masBL) + ', ' + QuotedStr(sg) + ', ' + isk + ')');
    TanimListele;
    tIsk.Text := '';
  except
    ShowMessage('Kayit basarisiz (STOK_ISKONTO).');
  end;
end;

procedure TanimSilClick(Sender: TObject);
var tag, bl, mbl: string;
begin
  if not YetkiKontrol('WO_STS_YNT_TNM_DGR_TNM_ISK_KST_TNM', True) then
  begin ShowMessage('Iskonto tanimlama yetkiniz yok. Yoneticinizle gorusun.'); Exit; end;
  if tList.ItemIndex < 0 then begin ShowMessage('Silmek icin listeden bir satir secin.'); Exit; end;
  tag := tListBL[tList.ItemIndex];
  bl := Copy(tag, 3, Length(tag));
  try
    { once detayin master'ini bul }
    mbl := '';
    q := QueryCreate(Wolvox_DB, 'SELECT BLMASKODU FROM STOK_ISKONTO_DETAY WHERE BLKODU=' + bl);
    if (q <> nil) and (not q.IsEmpty) then mbl := q.FieldByName('BLMASKODU').AsString;
    ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISKONTO_DETAY WHERE BLKODU=' + bl);
    { master'da baska detay kalmadiysa master'i da sil }
    if mbl <> '' then
    begin
      q := QueryCreate(Wolvox_DB, 'SELECT COUNT(*) AD FROM STOK_ISKONTO_DETAY WHERE BLMASKODU=' + mbl);
      if (q <> nil) and (q.FieldByName('AD').AsInteger = 0) then
        ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISKONTO WHERE BLKODU=' + mbl);
    end;
    TanimListele;
  except
    ShowMessage('Silme basarisiz.');
  end;
end;

{ ------------- KISIT: Ekle (tek master + kategori upsert) / Sil ------------- }
procedure KisitEkleClick(Sender: TObject);
var cg, sg, oran, persAd, persBLs, wpers: string; masBL, detBL, yont: Integer;
begin
  if not YetkiKontrol('WO_STS_YNT_TNM_DGR_TNM_ISK_KST_TNM', True) then
  begin ShowMessage('Iskonto kisitlama yetkiniz yok. Yoneticinizle gorusun.'); Exit; end;
  persAd := kPers.Text;
  if persAd = '(Tum Satiscilar)' then begin persAd := ''; persBLs := 'NULL'; end
  else begin persBLs := gPersBL.Values[persAd]; if persBLs = '' then persBLs := 'NULL'; end;
  cg := kCari.Text; if cg = '(Tum Cariler)' then cg := '';
  sg := kStok.Text; if sg = '(Tum Urunler)' then sg := '';
  oran := Num(kOran.Text);
  if (oran = '0') or (oran = '') then begin ShowMessage('Once max iskonto oranini girin.'); Exit; end;
  if kYon.ItemIndex < 0 then yont := 1 else yont := kYon.ItemIndex;
  if persBLs = 'NULL' then wpers := 'BLPERSKODU IS NULL' else wpers := 'BLPERSKODU=' + persBLs;
  try
    if sg = '' then
    begin
      { DUZ (flat) kisit: master'da oran, detay yok; scope basina tek master }
      masBL := 0;
      q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM STOK_ISK_KIST WHERE AKTIF=1 AND STOK_GRUBU=0 AND ISKONTO_YONTEMI=' + IntToStr(yont)
        + ' AND CARI_GRUBU=' + QuotedStr(cg) + ' AND ' + wpers);
      if (q <> nil) and (not q.IsEmpty) then masBL := q.FieldByName('BLKODU').AsInteger;
      if masBL = 0 then
      begin
        masBL := NewKodu(Wolvox_DB, 'STOK_ISK_KIST_GEN', 1);
        ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISK_KIST (BLKODU, BLPERSKODU, PERSONEL, CARI_GRUBU, STOK_BAZINDA, STOK_GRUBU, STOK_ARA_GRUBU, STOK_ALT_GRUBU, STOK_MARKA, STOK_MODEL, AKTIF, ISKONTO_YONTEMI, ISKONTO_ORANI, ACIKLAMA) VALUES ('
          + IntToStr(masBL) + ', ' + persBLs + ', ' + QuotedStr(persAd) + ', ' + QuotedStr(cg) + ', 0, 0, 0, 0, 0, 0, 1, ' + IntToStr(yont) + ', ' + oran + ', ' + QuotedStr('Kisit') + ')');
      end
      else
        ExecSQL(Wolvox_DB, 'UPDATE STOK_ISK_KIST SET ISKONTO_ORANI=' + oran + ' WHERE BLKODU=' + IntToStr(masBL));
    end
    else
    begin
      { GRUP bazli: master'i bul-ya-da-yarat (scope=satisci+cari+yontem), kategoriyi upsert }
      masBL := 0;
      q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM STOK_ISK_KIST WHERE AKTIF=1 AND STOK_GRUBU=1 AND ISKONTO_YONTEMI=' + IntToStr(yont)
        + ' AND CARI_GRUBU=' + QuotedStr(cg) + ' AND ' + wpers);
      if (q <> nil) and (not q.IsEmpty) then masBL := q.FieldByName('BLKODU').AsInteger;
      if masBL = 0 then
      begin
        masBL := NewKodu(Wolvox_DB, 'STOK_ISK_KIST_GEN', 1);
        ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISK_KIST (BLKODU, BLPERSKODU, PERSONEL, CARI_GRUBU, STOK_BAZINDA, STOK_GRUBU, STOK_ARA_GRUBU, STOK_ALT_GRUBU, STOK_MARKA, STOK_MODEL, AKTIF, ISKONTO_YONTEMI, ISKONTO_ORANI, ACIKLAMA) VALUES ('
          { GRUP bazli master genel orani = 100 (0 DEGIL): native kisit, grup detayini DEGIL master ISKONTO_ORANI'yi tavan alir;
            0 verilirse grup disi/eslesmeyen her kalemi %0'a kisar ("maksimum %0,00"). 100 = native genel tavan serbest;
            gercek grup tavanlari STOK_ISK_KIST_DETAY'da + iskonto_kisit_enforce paketi uygular. }
          + IntToStr(masBL) + ', ' + persBLs + ', ' + QuotedStr(persAd) + ', ' + QuotedStr(cg) + ', 0, 1, 0, 0, 0, 0, 1, ' + IntToStr(yont) + ', 100, ' + QuotedStr('Kisit') + ')');
      end;
      ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISK_KIST_DETAY WHERE BLMASKODU=' + IntToStr(masBL) + ' AND GRUBU=' + QuotedStr(sg));
      detBL := NewKodu(Wolvox_DB, 'STOK_ISK_KIST_DETAY_GEN', 1);
      ExecSQL(Wolvox_DB, 'INSERT INTO STOK_ISK_KIST_DETAY (BLKODU, BLMASKODU, GRUBU, ISKONTO_ORANI) VALUES ('
        + IntToStr(detBL) + ', ' + IntToStr(masBL) + ', ' + QuotedStr(sg) + ', ' + oran + ')');
    end;
    KisitListele;
    kOran.Text := '';
  except
    ShowMessage('Kayit basarisiz (STOK_ISK_KIST).');
  end;
end;

procedure KisitSilClick(Sender: TObject);
var tag, bl, mbl: string;
begin
  if not YetkiKontrol('WO_STS_YNT_TNM_DGR_TNM_ISK_KST_TNM', True) then
  begin ShowMessage('Iskonto kisitlama yetkiniz yok. Yoneticinizle gorusun.'); Exit; end;
  if kList.ItemIndex < 0 then begin ShowMessage('Silmek icin listeden bir satir secin.'); Exit; end;
  tag := kListBL[kList.ItemIndex];
  bl := Copy(tag, 3, Length(tag));
  try
    if Copy(tag, 1, 2) = 'M=' then
    begin
      { duz kisit master'i dogrudan sil }
      ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISK_KIST_DETAY WHERE BLMASKODU=' + bl);
      ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISK_KIST WHERE BLKODU=' + bl);
    end
    else
    begin
      { detay satiri: master'ini bul, satiri sil, son satirsa master'i da sil }
      mbl := '';
      q := QueryCreate(Wolvox_DB, 'SELECT BLMASKODU FROM STOK_ISK_KIST_DETAY WHERE BLKODU=' + bl);
      if (q <> nil) and (not q.IsEmpty) then mbl := q.FieldByName('BLMASKODU').AsString;
      ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISK_KIST_DETAY WHERE BLKODU=' + bl);
      if mbl <> '' then
      begin
        q := QueryCreate(Wolvox_DB, 'SELECT COUNT(*) AD FROM STOK_ISK_KIST_DETAY WHERE BLMASKODU=' + mbl);
        if (q <> nil) and (q.FieldByName('AD').AsInteger = 0) then
          ExecSQL(Wolvox_DB, 'DELETE FROM STOK_ISK_KIST WHERE BLKODU=' + mbl);
      end;
    end;
    KisitListele;
  except
    ShowMessage('Silme basarisiz.');
  end;
end;

{ ============================ ANA ============================ }
begin
  tListBL := TStringList.Create;
  kListBL := TStringList.Create;
  gPersBL := TStringList.Create;

  F := TForm.Create(nil);
  F.Caption := 'Iskonto Giris';
  F.Width := 700; F.Height := 560;
  F.Position := poScreenCenter;
  F.BorderStyle := bsDialog;

  hdr := TASFormHeader.Create(F);
  hdr.Parent := F; hdr.Align := alTop; hdr.Height := 46; hdr.Title := 'Iskonto Giris (Tanim / Kisitlama)';

  pc := TsPageControl.Create(F);
  pc.Parent := F; pc.Align := alClient;

  tsTan := TsTabSheet.Create(pc); tsTan.PageControl := pc; tsTan.Caption := 'Iskonto Tanimi';
  tsKis := TsTabSheet.Create(pc); tsKis.PageControl := pc; tsKis.Caption := 'Iskonto Kisitlama';

  { ---- SEKME 1: TANIM ---- }
  MkLbl(tsTan, 'Cari Grubu:', 16, 16);
  MkLbl(tsTan, 'Urun Grubu:', 16, 48);
  MkLbl(tsTan, 'Iskonto %:',  16, 80);
  tCari := MkCmb(tsTan, 110, 12, 280);
  tStok := MkCmb(tsTan, 110, 44, 280);
  tIsk  := MkEdit(tsTan, 110, 76, 100);
  tBtnEkle := MkBtn(tsTan, 'Ekle ->', 410, 74, 110, 28); tBtnEkle.OnClick := @TanimEkleClick;
  MkLbl(tsTan, 'Tanimli iskontolar (tek tanim, cok kategori):', 16, 118);
  tList := TsListBox.Create(tsTan);
  tList.Parent := tsTan; tList.Left := 16; tList.Top := 138; tList.Width := 560; tList.Height := 320;
  tBtnSil := MkBtn(tsTan, 'Satiri Sil', 585, 138, 90, 28); tBtnSil.OnClick := @TanimSilClick;

  { ---- SEKME 2: KISITLAMA ---- }
  MkLbl(tsKis, 'Satisci:',       16, 16);
  MkLbl(tsKis, 'Cari Grubu:',    16, 48);
  MkLbl(tsKis, 'Yontem:',        16, 80);
  MkLbl(tsKis, 'Urun Grubu:',    16, 112);
  MkLbl(tsKis, 'Max Iskonto %:', 16, 144);
  kPers := MkCmb(tsKis, 110, 12,  280);
  kCari := MkCmb(tsKis, 110, 44,  280);
  kYon  := MkCmb(tsKis, 110, 76,  160);
  kStok := MkCmb(tsKis, 110, 108, 280);
  kOran := MkEdit(tsKis, 110, 140, 100);
  kBtnEkle := MkBtn(tsKis, 'Ekle ->', 410, 138, 110, 28); kBtnEkle.OnClick := @KisitEkleClick;
  MkLbl(tsKis, 'Tanimli kisitlar (tek tanim, cok kategori):', 16, 176);
  kList := TsListBox.Create(tsKis);
  kList.Parent := tsKis; kList.Left := 16; kList.Top := 196; kList.Width := 560; kList.Height := 262;
  kBtnSil := MkBtn(tsKis, 'Satiri Sil', 585, 196, 90, 28); kBtnSil.OnClick := @KisitSilClick;

  { ---- VERILERI DOLDUR ---- }
  DoldurGrup(tCari, 'CARI', '(Tum Cariler)');
  DoldurGrup(tStok, 'STOK', '(Tum Urunler)');

  kPers.Items.Add('(Tum Satiscilar)');
  try
    q := QueryCreate(Sirket_DB, 'SELECT BLKODU, ADI, SOYADI FROM PERSONEL ORDER BY ADI, SOYADI');
    if q <> nil then
    begin
      q.First;
      while not q.Eof do
      begin
        ad := Trim(q.FieldByName('ADI').AsString + ' ' + q.FieldByName('SOYADI').AsString);
        if ad <> '' then begin kPers.Items.Add(ad); gPersBL.Values[ad] := q.FieldByName('BLKODU').AsString; end;
        q.Next;
      end;
    end;
  except end;
  kPers.ItemIndex := 0;
  DoldurGrup(kCari, 'CARI', '(Tum Cariler)');
  DoldurGrup(kStok, 'STOK', '(Tum Urunler)');
  kYon.Items.Add('Toplam Tutar'); kYon.Items.Add('Hareket Bazinda'); kYon.ItemIndex := 1;

  TanimListele;
  KisitListele;

  F.ShowModal;
  F.Free;
end.
