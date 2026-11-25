{ ---------------------------------------------------------------------------
  ISKONTO KISIT TANIMI  —  Saf Script (Ozel Rapor / TSafScript)
  Formu KODLA kurar (Tasarim sekmesine gerek yok). Ozel Rapor oldugu icin
  aramada cikar; rapora tiklayinca bu form acilir.

  Kayit NATIVE tablolara gider (YENI TABLO YOK):
    STOK_ISK_KIST (+ STOK_ISK_KIST_DETAY)  -> Wolvox iskonto tavanini enforce eder.

  KULLANIM: Bu dosyanin tamamini Saf Script tasarimcisinda "Full Script"
  sekmesine yapistir -> Hazirla (Ctrl+F9) -> Kaydet.
  (Eger senin akisin "Islem Oncesi" ise: asagidaki fonksiyonlari "Genel Script"e,
   en alttaki  begin..end.  blogunu "Islem Oncesi"ne koy.)
  --------------------------------------------------------------------------- }

var
  F: TForm;
  cbPers, cbCari, cbStok, cbYon: TComboBox;
  edOran: TEdit;
  btnK, btnX: TButton;
  gPersBL: TStringList;
  q: TDataSet;
  ad: string;

{ sadece rakam + tek ondalik (virgul/nokta -> nokta) }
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

function MkLabel(par: TWinControl; cap: string; x, y: Integer): TLabel;
begin
  Result := TLabel.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y + 3; Result.Caption := cap;
end;

function MkCombo(par: TWinControl; x, y, w: Integer; liste: Boolean): TComboBox;
begin
  Result := TComboBox.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w;
  if liste then Result.Style := csDropDownList;
end;

procedure DoldurGrup(cb: TComboBox; modul, hepsi: string);
var g: TDataSet;
begin
  cb.Items.Clear; cb.Items.Add(hepsi);
  g := QueryCreate(Wolvox_DB, 'SELECT GRUP_ADI FROM GRUP WHERE MODUL=' + QuotedStr(modul) + ' ORDER BY GRUP_ADI');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do begin cb.Items.Add(g.FieldByName('GRUP_ADI').AsString); g.Next; end;
  end;
  cb.ItemIndex := 0;
end;

procedure KaydetClick(Sender: TObject);
var cg, sg, oran, persAd, persBLs: string; masBL, detBL, sgf, yont: Integer;
begin
  persAd := cbPers.Text;
  if persAd = '(Tum Satiscilar)' then begin persAd := ''; persBLs := 'NULL'; end
  else begin persBLs := gPersBL.Values[persAd]; if persBLs = '' then persBLs := 'NULL'; end;
  cg := cbCari.Text; if cg = '(Tum Cariler)' then cg := '';
  sg := cbStok.Text; if sg = '(Tum Urunler)' then sg := '';
  oran := Num(edOran.Text);
  if (oran = '0') or (oran = '') then begin ShowMessage('Once max iskonto oranini girin.'); Exit; end;
  if cbYon.ItemIndex < 0 then yont := 1 else yont := cbYon.ItemIndex;
  try
    masBL := NewKodu(Wolvox_DB, 'STOK_ISK_KIST_GEN', 1);
    if sg <> '' then sgf := 1 else sgf := 0;
    ExecSQL(Wolvox_DB,
      'INSERT INTO STOK_ISK_KIST (BLKODU, BLPERSKODU, PERSONEL, CARI_GRUBU, STOK_BAZINDA, STOK_GRUBU, AKTIF, ISKONTO_YONTEMI, ISKONTO_ORANI, ACIKLAMA) VALUES ('
      + IntToStr(masBL) + ', ' + persBLs + ', ' + QuotedStr(persAd) + ', ' + QuotedStr(cg) + ', 0, '
      + IntToStr(sgf) + ', 1, ' + IntToStr(yont) + ', ' + oran + ', ' + QuotedStr('Kisit') + ')');
    if sg <> '' then
    begin
      detBL := NewKodu(Wolvox_DB, 'STOK_ISK_KIST_DETAY_GEN', 1);
      ExecSQL(Wolvox_DB,
        'INSERT INTO STOK_ISK_KIST_DETAY (BLKODU, BLMASKODU, GRUBU, ISKONTO_ORANI) VALUES ('
        + IntToStr(detBL) + ', ' + IntToStr(masBL) + ', ' + QuotedStr(sg) + ', ' + oran + ')');
    end;
    ShowMessage('Kaydedildi.  Satisci: ' + persAd + '  /  Cari: ' + cg + '  /  Urun: ' + sg + '  /  Max %' + oran);
  except
    ShowMessage('Kayit basarisiz (STOK_ISK_KIST). Alan adlari / baglanti kontrol.');
  end;
end;

begin
  if gPersBL = nil then gPersBL := TStringList.Create;
  gPersBL.Clear;

  F := TForm.Create(nil);
  F.Caption := 'Iskonto Kisit Tanimi';
  F.Width := 480; F.Height := 300;
  F.Position := poScreenCenter;
  F.BorderStyle := bsDialog;

  MkLabel(F, 'Satisci:',       16, 20);
  MkLabel(F, 'Cari Grubu:',    16, 52);
  MkLabel(F, 'Urun Grubu:',    16, 84);
  MkLabel(F, 'Yontem:',        16, 116);
  MkLabel(F, 'Max Iskonto %:', 16, 148);

  cbPers := MkCombo(F, 120, 16,  240, True);
  cbCari := MkCombo(F, 120, 48,  240, True);
  cbStok := MkCombo(F, 120, 80,  240, True);
  cbYon  := MkCombo(F, 120, 112, 160, True);

  edOran := TEdit.Create(F);
  edOran.Parent := F; edOran.Left := 120; edOran.Top := 144; edOran.Width := 100; edOran.Text := '';

  btnK := TButton.Create(F);
  btnK.Parent := F; btnK.Left := 375; btnK.Top := 20; btnK.Width := 90; btnK.Height := 40;
  btnK.Caption := 'Kaydet'; btnK.OnClick := @KaydetClick;

  btnX := TButton.Create(F);
  btnX.Parent := F; btnX.Left := 375; btnX.Top := 70; btnX.Width := 90; btnX.Height := 33;
  btnX.Caption := 'Kapat'; btnX.ModalResult := 2;

  { --- Satisci: SIRKET.PERSONEL --- }
  cbPers.Items.Add('(Tum Satiscilar)');
  try
    q := QueryCreate(Sirket_DB, 'SELECT BLKODU, ADI, SOYADI FROM PERSONEL ORDER BY ADI, SOYADI');
    if q <> nil then
    begin
      q.First;
      while not q.Eof do
      begin
        ad := Trim(q.FieldByName('ADI').AsString + ' ' + q.FieldByName('SOYADI').AsString);
        if ad <> '' then begin cbPers.Items.Add(ad); gPersBL.Values[ad] := q.FieldByName('BLKODU').AsString; end;
        q.Next;
      end;
    end;
  except end;
  cbPers.ItemIndex := 0;

  DoldurGrup(cbCari, 'CARI', '(Tum Cariler)');
  DoldurGrup(cbStok, 'STOK', '(Tum Urunler)');

  cbYon.Items.Add('Toplam Tutar');
  cbYon.Items.Add('Hareket Bazinda');
  cbYon.ItemIndex := 1;

  F.ShowModal;
  F.Free;
end.
