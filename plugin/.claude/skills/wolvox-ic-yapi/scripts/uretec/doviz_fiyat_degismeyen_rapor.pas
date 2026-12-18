{ ===========================================================================
  SON 1 AYDIR DOVIZ SATIS FIYATI DEGISMEYEN STOKLAR
  Saf Script (Ozel Rapor / TSafScript) — NATIVE GORUNUM — SADECE LISTELEME

  AMAC: DOVIZ cinsinden SATIS fiyati son N gundur (varsayilan 30) GUNCELLENMEMIS
  stoklari listeler. Doviz-fiyat / e-ticaret pipeline'inin 1. parcasi.
  >>> HICBIR YAZMA / UPDATE YOK. Sadece SELECT + listeleme. <<<

  KURULUM: tamamini Saf Script tasarimcisinda "Full Script"e yapistir ->
  Hazirla (Ctrl+F9) -> calistir (veya Kaydet). Ust kutudan "Gun" degerini ve
  istersen "Doviz Cinsi"ni secip "Listele"ye bas.

  -------------------------------------------------------------------------
  SEMA (werp.exe DFM + WOLVOX.FDB trigger kaynaklarindan DOGRULANDI):

  Tablo  STOK_FIYAT  (bir stok-fiyat satiri; alis/satis + TL/doviz cok-satirli)
    BLSTKODU         -> STOK.BLKODU   (hangi stok)
    HESAP   VARCHAR(4)   = DOVIZ CINSI kodu (TL / USD / EUR ...)
    FIYATI  DOUBLE        = fiyat degeri
    ALIS_SATIS SMALLINT   = 1 ALIS, 2 SATIS         <-- SATIS icin =2
    KPB_MI  SMALLINT      = 1 kendi para birimi (TL), 0 DOVIZ  <-- doviz icin =0
    FIYAT_NO SMALLINT     = fiyat listesi no (1 ana satis, 2..4 alternatif)
    FIYAT_DEG_TARIHI TIMESTAMP = fiyatin SON DEGISIM tarihi

  "DOVIZ SATIS fiyati" satiri secimi:  ALIS_SATIS = 2  AND  KPB_MI <> 1
  (HESAP o satirin doviz cinsini verir; TL satirlari KPB_MI=1 oldugu icin eler.)

  "SON DEGISIKLIK TARIHI" kaynagi = STOK_FIYAT.FIYAT_DEG_TARIHI.
  Bu alan PROXY DEGIL, GUVENILIR: DB trigger'lari otomatik yonetir ->
    STOK_FIYAT_INSERT : yeni satirda FIYAT_DEG_TARIHI = CURRENT_TIMESTAMP
    STOK_FIYATUPDATE  : IF (NEW.FIYATI <> OLD.FIYATI) THEN
                           NEW.FIYAT_DEG_TARIHI = CURRENT_TIMESTAMP
  Yani fiyat her degistiginde bu alan guncellenir; degismeyen fiyatin tarihi
  eski kalir. (Ayrica STOK_FIYAT_DEGISIM_LOG tablosu tam log tutar AMA sadece
  AYAR.STOK_FIYAT_LOG_TURU acikken; o yuzden guvenilir evrensel olcut
  FIYAT_DEG_TARIHI'dir.)

  "DEGISMEDI" OLCUTU:  FIYAT_DEG_TARIHI < (bugun - N gun)
  Esik tarihi PASCAL'da hesaplanir (esik := Date - gun) ve SQL'e sabit
  'YYYY-MM-DD' string olarak gonderilir -> Firebird + MSSQL ikisinde de gecerli,
  DB'ye ozel tarih matematigi (DATEADD/DATEDIFF) YOK, CONTAINING YOK.

  NOT: Sadece AKTIF=1 stoklar listelenir. Bir stokun ayni doviz cinsinde birden
  cok FIYAT_NO'su varsa her biri ayri satir olarak gosterilir (fiyat no da yazar).
  =========================================================================== }

var
  F: TForm;
  hdr: TASFormHeader;
  pnl: TsPanel;
  eGun: TsEdit;
  cbDoviz: TsComboBox;
  btnListele: TButton;
  lst: TsListBox;
  lblDurum: TsLabel;
  q: TDataSet;

{ --- yardimci: etiket --- }
function MkLbl(par: TWinControl; cap: string; x, y: Integer): TsLabel;
begin
  Result := TsLabel.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y + 3; Result.Caption := cap;
end;

function MkEdit(par: TWinControl; x, y, w: Integer): TsEdit;
begin
  Result := TsEdit.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w; Result.Text := '';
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

{ --- fiyat / tarih bicimleme --- }
function FmtFiyat(ds: TDataSet; alan: string): string;
begin
  Result := FormatFloat('#,##0.0000', ds.FieldByName(alan).AsFloat);
end;

function FmtTarih(ds: TDataSet; alan: string): string;
var d: TDateTime;
begin
  d := ds.FieldByName(alan).AsDateTime;
  if d < 2 then Result := '(bilinmiyor)' else Result := FormatDateTime('dd.mm.yyyy', d);
end;

{ --- doviz cinsi kutusunu doldur (sadece doviz satis satirlarindaki HESAP'lar) --- }
procedure DoldurDoviz;
var g: TDataSet;
begin
  cbDoviz.Items.Clear;
  cbDoviz.Items.Add('(Tumu)');
  g := QueryCreate(Wolvox_DB,
    'SELECT DISTINCT HESAP FROM STOK_FIYAT ' +
    'WHERE ALIS_SATIS=2 AND KPB_MI <> 1 AND HESAP IS NOT NULL AND HESAP<>'''' ' +
    'ORDER BY HESAP');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      cbDoviz.Items.Add(g.FieldByName('HESAP').AsString);
      g.Next;
    end;
  end;
  cbDoviz.ItemIndex := 0;
end;

{ --- ANA LISTELEME --- }
procedure ListeleClick(Sender: TObject);
var
  gun, adet: Integer;
  esikStr, dv, sql, sk, sa, dc, fn, satir: string;
begin
  lst.Items.Clear;
  lst.Items.Add('Stok Kodu   |   Stok Adi   |   Doviz Cinsi   |   Doviz Satis Fiyati   |   Son Degisiklik Tarihi');
  lst.Items.Add('--------------------------------------------------------------------------------------------');
  lblDurum.Caption := 'Sorgulaniyor...';

  gun := StrToIntDef(Trim(eGun.Text), 30);
  if gun <= 0 then begin gun := 30; eGun.Text := '30'; end;

  { esik tarihi PASCAL'da: bugun - N gun. 'YYYY-MM-DD' -> FB + MSSQL uyumlu literal }
  esikStr := FormatDateTime('yyyy-mm-dd', Date - gun);

  sql :=
    'SELECT S.STOKKODU SK, S.STOK_ADI SA, F.HESAP DC, F.FIYATI FY, ' +
    '       F.FIYAT_DEG_TARIHI SDT, F.FIYAT_NO FN ' +
    'FROM STOK_FIYAT F ' +
    'JOIN STOK S ON S.BLKODU = F.BLSTKODU ' +
    'WHERE F.ALIS_SATIS = 2 AND F.KPB_MI <> 1 AND S.AKTIF = 1 ' +
    '  AND F.FIYAT_DEG_TARIHI < ' + QuotedStr(esikStr);

  dv := cbDoviz.Text;
  if (dv <> '') and (dv <> '(Tumu)') then
    sql := sql + ' AND F.HESAP = ' + QuotedStr(dv);

  sql := sql + ' ORDER BY F.FIYAT_DEG_TARIHI, S.STOKKODU, F.FIYAT_NO';

  adet := 0;
  q := QueryCreate(Wolvox_DB, sql);
  if q <> nil then
  begin
    q.First;
    while not q.Eof do
    begin
      sk := Trim(q.FieldByName('SK').AsString);
      sa := Trim(q.FieldByName('SA').AsString);
      dc := Trim(q.FieldByName('DC').AsString);
      fn := q.FieldByName('FN').AsString;
      satir :=
        sk + '   |   ' +
        sa + '   |   ' +
        dc + ' (F' + fn + ')' + '   |   ' +
        FmtFiyat(q, 'FY') + '   |   ' +
        FmtTarih(q, 'SDT');
      lst.Items.Add(satir);
      adet := adet + 1;
      q.Next;
    end;
  end;

  if adet = 0 then
    lblDurum.Caption := 'Son ' + IntToStr(gun) + ' gundur fiyati degismeyen doviz satis kaydi bulunamadi.'
  else
    lblDurum.Caption := 'Son ' + IntToStr(gun) + ' gundur degismeyen doviz satis fiyati: ' +
                        IntToStr(adet) + ' kayit  (esik: ' + esikStr + ')';
end;

{ ============================ ANA ============================ }
begin
  F := TForm.Create(nil);
  F.Caption := 'Doviz Satis Fiyati Degismeyen Stoklar';
  F.Width := 860; F.Height := 600;
  F.Position := poScreenCenter;
  F.BorderStyle := bsSizeable;

  hdr := TASFormHeader.Create(F);
  hdr.Parent := F; hdr.Align := alTop; hdr.Height := 46;
  hdr.Title := 'Son 1 Aydir Doviz Satis Fiyati Degismeyen Stoklar';

  { ---- UST FILTRE PANELI ---- }
  pnl := TsPanel.Create(F);
  pnl.Parent := F; pnl.Align := alTop; pnl.Height := 76;

  MkLbl(pnl, 'Gun:', 16, 12);
  eGun := MkEdit(pnl, 60, 8, 60); eGun.Text := '30';

  MkLbl(pnl, 'Doviz Cinsi:', 140, 12);
  cbDoviz := MkCmb(pnl, 230, 8, 180);

  btnListele := MkBtn(pnl, 'Listele', 430, 7, 110, 28);
  btnListele.OnClick := @ListeleClick;

  lblDurum := MkLbl(pnl, '', 16, 46);
  lblDurum.Width := 800;

  { ---- BASLIK SATIRI + LISTE ---- }
  lst := TsListBox.Create(F);
  lst.Parent := F; lst.Align := alClient;

  { ---- DOLDUR + ILK LISTE (baslik satiri ListeleClick icinde eklenir) ---- }
  DoldurDoviz;
  ListeleClick(nil);

  F.ShowModal;
  F.Free;
end.
