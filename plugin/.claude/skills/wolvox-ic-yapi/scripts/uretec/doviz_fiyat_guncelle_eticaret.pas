{ ===========================================================================
  DOVIZ SATIS FIYATI GUNCELLE -> E-TICARET
  Saf Script (Ozel Rapor / TSafScript) — NATIVE GORUNUM — ONIZLE + ONAY + UYGULA

  Doviz-fiyat / e-ticaret pipeline'inin 2. PARCASI (1. parca = salt-listeleme:
  doviz_fiyat_degismeyen_rapor.pas). Bu parca YAZAR, ama GUVENLI akisla:
    1) "Hesapla/Onizle"  = TAMAMEN salt-okunur SELECT (hic UPDATE yok).
    2) Kullanici listeden satir secer (varsayilan HEPSI secili).
    3) "Secilenleri Uygula" -> MesajYESNO onayi -> EVET ise SADECE secili
       satirlar icin STOK_FIYAT UPDATE + ardindan liste yenilenir. HAYIR=hicbir sey.

  -------------------------------------------------------------------------
  NE YAPAR (kullaniciyla netlesen kararlar):
  1) Hedef urunler = son N gun (vars. 30) icinde SATISI OLAN urunler.
  2) Yeni fiyat = o donemdeki SATIS satirlarindaki DOVIZ BIRIM fiyatinin
     EN YUKSEGI (MAX), satisin yapildigi DOVIZ CINSINDE. Her urun x doviz
     cinsi ayri degerlenir. TL (doviz olmayan) satislar bu hesaba GIRMEZ.
  3) Kart guncelleme = STOK_FIYAT'ta ALIS_SATIS=2 AND KPB_MI <> 1 AND
     HESAP=<satis dovizi> AND FIYAT_NO=<secilen e-ticaret no> satirinin
     FIYATI alani yeni MAX ile UPDATE edilir.
  4) E-ticaret = Wolvox NATIVE e-ticaret (web entegrasyon); web satis fiyatini
     besleyen STOK_FIYAT satirina yazilir (asagida "E-TICARET MEKANIZMASI").

  -------------------------------------------------------------------------
  SEMA (werp.exe DFM + WOLVOX.FDB'den DOGRULANDI, tahmin yok):

  SATIS FATURASI + DOVIZ BIRIM FIYATI:
    FATURA (ana)
      BLKODU         PK
      FATURA_DURUMU  SMALLINT  -> SATIS FATURASI = IN (1,3)
                     (DB kaniti: native ciro/satis sorgulari hep
                      "FATURA_DURUMU IN (1,3)" kullanir; 1=Yurt Ici Satis Fat.,
                      3=Yurt Disi Satis Fat.; ALIS faturalari IN (5,7) — bu
                      ayrim gridkargen'de CANLI dogrulandi.)
      TARIHI         TIMESTAMP -> "son N gun" olcutu buradan
      IPTAL/SILINDI  SMALLINT  -> COALESCE(..,0)=0 ile elenir
    FATURAHR (satir)   BLFTKODU -> FATURA.BLKODU
      BLSTKODU       -> STOK.BLKODU (hangi stok; hizmet satirlari BLSTKODU NULL -> elenir)
      DVZ_FIYATI     DOUBLE    -> DOVIZ BIRIM FIYATI (brut; indirimsiz liste birim fiyati)
      DOVIZ_BIRIMI   VARCHAR(4)-> satirin DOVIZ CINSI (STOK_FIYAT.HESAP ile AYNI kod uzayi)
    (DVZ_IND_FIYAT = indirimli doviz birim fiyat ALTERNATIFIDIR; kullanici
     "birim fiyat" dedigi icin brut DVZ_FIYATI alindi. Degistirmek istersen
     asagidaki _SQL icinde DVZ_FIYATI -> DVZ_IND_FIYAT yap.)

  DOVIZ ESLESTIRME: satis satirinin DOVIZ_BIRIMI'si, STOK_FIYAT'ta GERCEK bir
  doviz satis kodu (ALIS_SATIS=2, KPB_MI <> 1 olan HESAP'lardan biri) ise hesaba
  girer. Bu sayede TL (ve TL takma kodlari) OTOMATIK elenir ve kod uzayi
  STOK_FIYAT.HESAP ile birebir eslesir. Eslesmeyen doviz kalemi hic gelmez.

  KART SATIRI (eski fiyat + UPDATE hedefi):
    STOK_FIYAT (bkz 1. parca semasi)
      BLSTKODU, HESAP(=doviz cinsi), FIYATI(=fiyat), ALIS_SATIS(2=satis),
      KPB_MI(0=doviz), FIYAT_NO(=fiyat listesi no), FIYAT_DEG_TARIHI(TIMESTAMP)
    Eski fiyat = ALIS_SATIS=2 AND KPB_MI <> 1 AND HESAP=<satis dovizi> AND
                 FIYAT_NO=<secilen e-ticaret no> satirinin FIYATI.
    >>> Bu satir YOKSA: UPDATE EDILMEZ. Onizlemede "(kart satiri yok)" diye
        isaretlenir ve secili/uygulanabilir yapilmaz. (INSERT RISKLI oldugu icin
        bilincli olarak yapmiyoruz — yeni doviz satis satiri acmak native
        fiyat-tanim akisini ve KPB/kur alanlarini etkiler. Bunu istersen ayri
        kararla ekleriz.)

  -------------------------------------------------------------------------
  E-TICARET FIYAT NO + SENKRON MEKANIZMASI (nasil tespit edildi):

  - Wolvox NATIVE e-ticaret (web entegrasyon) web satis fiyatini bir STOK_FIYAT
    fiyat listesinden (FIYAT_NO) okur. Fiyat listelerinin ADLARI
    STOK_FIYAT_TANIM(ALIS_SATIS, FIYAT_NO, TANIMI) tablosundadir.
  - AYAR / sema'da "web fiyat no" icin TEK, kesin bir alan YOKTUR (web fiyat
    kaynagi web-entegrasyon modulu AYARINA baglidir, kurulumdan kuruluma degisir).
    Bu yuzden TESPIT edilemedi -> gorev geregi ekrana "E-Ticaret Fiyat No"
    TsComboBox'i KONDU. Kutu STOK_FIYAT_TANIM'daki SATIS fiyat listelerinden
    (no + ad) doldurulur; adinda ETIC/WEB/INTERNET/ONLINE gecen bir liste varsa
    o OTOMATIK secilir, yoksa varsayilan FIYAT_NO=1 secilir. Kullanici kendi
    kurulumuna gore degistirir. UPDATE bu secilen FIYAT_NO'ya yapilir.
  - SENKRON: Yazma SADECE STOK_FIYAT.FIYATI'ya yapilir. STOK_FIYATUPDATE
    trigger'i FIYATI degisince FIYAT_DEG_TARIHI'yi CURRENT_TIMESTAMP yapar;
    native web entegrasyon servisi bir sonraki senkronunda degisen fiyati
    YAYINLAR. >>> Bir "degisiklik kuyrugu" tablosu (WEBENT_LOG_TABLE) vardir
    AMA onu web-entegrasyon servisi kendi protokolune (CLIENTKODU/MODUL/DURUMU)
    gore doldurur; formati tahmini oldugu icin BURADAN YAZMIYORUZ (tahmini
    senkron API'sine baglanma yasagi). Yani: kart fiyatini guncelleriz, native
    senkron onu yayinlar. Eger kurulumun manuel bir "web guncelle" bayragi
    kullaniyorsa bu kuruluma ozeldir ve burada set EDILMEZ (bkz RISKLER).

  -------------------------------------------------------------------------
  SQL UYUMU: Esik tarihi PASCAL'da hesaplanir (Date - N) ve 'YYYY-MM-DD' sabit
  literal olarak gonderilir -> Firebird + MSSQL ikisinde de gecerli; DATEADD/
  DATEDIFF/CONTAINING YOK. FATURA_DURUMU IN (1,3), COALESCE, MAX, GROUP BY,
  IN(alt-sorgu), LEFT JOIN hepsi FB + MSSQL ortak.

  KURULUM: tamamini Saf Script tasarimcisinda "Full Script"e yapistir ->
  Hazirla (Ctrl+F9) -> calistir (veya Kaydet). Ustten Gun + E-Ticaret Fiyat No
  sec -> "Hesapla/Onizle" -> satirlari gozden gecir -> "Secilenleri Uygula".

  RISKLER / ACIK VARSAYIMLAR:
   * Kart satiri olmayan urun (secilen FIYAT_NO'da doviz satis satiri yok):
     UPDATE edilmez, "(kart satiri yok)" isaretlenir. INSERT bilincli olarak YOK.
   * E-ticaret senkronu native servise birakildi; manuel bayrak/kuyruk kuruluma
     ozel oldugu icin yazilmadi. Fiyat kartta guncel, yayin native senkronda.
   * Birim fiyat = DVZ_FIYATI (brut). KDV dahil/haric ve indirim durumu kart
     fiyati tanimina gore anlamli olmali; gerekiyorsa DVZ_IND_FIYAT'a cevir.
   * Sadece YUKSELTME gosterilir (yeni MAX > mevcut kart fiyati). Dusurme
     gosterilmez (web fiyatini istem disi dusurmemek icin).
  =========================================================================== }

var
  F: TForm;
  hdr: TASFormHeader;
  pnl: TsPanel;
  eGun: TsEdit;
  cbFiyat: TsComboBox;
  btnHesapla, btnUygula: TButton;
  lst: TsListBox;
  lblDurum: TsLabel;
  q: TDataSet;

  { liste ile 1:1 paralel kayit (iskonto_giris tListBL deseni, cok alanli) }
  rFBL, rHESAP, rFN, rYENI: TStringList;   { FBL='' -> baslik/uygulanamaz satir }
  gFNmap: TStringList;                      { combo metni -> FIYAT_NO }
  gSonEsik: string;

{ --- yardimcilar (1. parcayla ayni) --- }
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

{ --- goruntu bicimi --- }
function FmtF(v: Double): string;
begin
  Result := FormatFloat('#,##0.0000', v);
end;

{ --- Double -> dil-bagimsiz SQL literal ('.' ondalik) --- }
function SqlNum(v: Double): string;
var s, r: string; i: Integer; c: Char;
begin
  s := FloatToStr(v); r := '';
  for i := 1 to Length(s) do
  begin
    c := s[i];
    if (c = ',') then r := r + '.'
    else if (c = '.') or ((c >= '0') and (c <= '9')) or (c = '-') then r := r + c;
  end;
  if (r = '') or (r = '.') or (r = '-') then r := '0';
  Result := r;
end;

{ --- E-Ticaret Fiyat No kutusunu doldur (STOK_FIYAT_TANIM, satis listeleri) --- }
procedure DoldurFiyatNo;
var g: TDataSet; no, ad, metin, uad: string; secIdx, i: Integer; bulundu: Boolean;
begin
  cbFiyat.Items.Clear; gFNmap.Clear;
  bulundu := False; secIdx := 0;
  g := QueryCreate(Wolvox_DB,
    'SELECT FIYAT_NO, TANIMI FROM STOK_FIYAT_TANIM ' +
    'WHERE ALIS_SATIS=2 ORDER BY FIYAT_NO');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      no := g.FieldByName('FIYAT_NO').AsString;
      ad := Trim(g.FieldByName('TANIMI').AsString);
      if ad = '' then ad := 'Satis Fiyati';
      metin := no + ' - ' + ad;
      cbFiyat.Items.Add(metin);
      gFNmap.Values[metin] := no;
      uad := UpperCase(ad);
      if (not bulundu) and ((Pos('ETIC', uad) > 0) or (Pos('WEB', uad) > 0) or
         (Pos('INTERNET', uad) > 0) or (Pos('ONLINE', uad) > 0)) then
      begin secIdx := cbFiyat.Items.Count - 1; bulundu := True; end;
      g.Next;
    end;
  end;
  { tanim yoksa 1..4 varsayilan }
  if cbFiyat.Items.Count = 0 then
    for i := 1 to 4 do
    begin
      metin := IntToStr(i) + ' - Satis Fiyati';
      cbFiyat.Items.Add(metin); gFNmap.Values[metin] := IntToStr(i);
    end;
  cbFiyat.ItemIndex := secIdx;
end;

function SeciliFN: Integer;
begin
  Result := StrToIntDef(gFNmap.Values[cbFiyat.Text], 1);
  if Result <= 0 then Result := 1;
end;

{ --- ANA HESAP / ONIZLEME (SALT-OKUNUR) --- }
procedure HesaplaClick(Sender: TObject);
var
  gun, fn, bulunan, yoksatir, i: Integer;
  esikStr, sql, sk, sa, dc, satir, fblS: string;
  yeni, eski, fark: Double;
begin
  lst.Items.Clear;
  rFBL.Clear; rHESAP.Clear; rFN.Clear; rYENI.Clear;
  lblDurum.Caption := 'Sorgulaniyor...';

  gun := StrToIntDef(Trim(eGun.Text), 30);
  if gun <= 0 then begin gun := 30; eGun.Text := '30'; end;
  fn := SeciliFN;
  esikStr := FormatDateTime('yyyy-mm-dd', Date - gun);
  gSonEsik := esikStr;

  { baslik satirlari (paralel listeye bos kayit) }
  lst.Items.Add('Stok Kodu   |   Stok Adi   |   Doviz   |   Eski Fiyat   |   Satis Max   |   Yeni Fiyat   |   Fark %');
  rFBL.Add(''); rHESAP.Add(''); rFN.Add(''); rYENI.Add('');
  lst.Items.Add('----------------------------------------------------------------------------------------------------');
  rFBL.Add(''); rHESAP.Add(''); rFN.Add(''); rYENI.Add('');

  sql :=
    'SELECT S.BLKODU SBL, S.STOKKODU SK, S.STOK_ADI SA, M.DC DC, M.MAXF MAXF, ' +
    '       SF.BLKODU FBL, SF.FIYATI ESKI ' +
    'FROM (SELECT FH.BLSTKODU BLS, FH.DOVIZ_BIRIMI DC, MAX(FH.DVZ_FIYATI) MAXF ' +
    '      FROM FATURAHR FH JOIN FATURA F ON F.BLKODU=FH.BLFTKODU ' +
    '      WHERE F.FATURA_DURUMU IN (1,3) AND COALESCE(F.SILINDI,0)=0 AND COALESCE(F.IPTAL,0)=0 ' +
    '        AND F.TARIHI >= ' + QuotedStr(esikStr) + ' ' +
    '        AND FH.BLSTKODU IS NOT NULL AND FH.DVZ_FIYATI > 0 ' +
    '        AND FH.DOVIZ_BIRIMI IS NOT NULL AND FH.DOVIZ_BIRIMI <> '''' ' +
    '        AND FH.DOVIZ_BIRIMI IN (SELECT DISTINCT SF2.HESAP FROM STOK_FIYAT SF2 ' +
    '              WHERE SF2.ALIS_SATIS=2 AND SF2.KPB_MI <> 1 AND SF2.HESAP IS NOT NULL AND SF2.HESAP<>'''') ' +
    '      GROUP BY FH.BLSTKODU, FH.DOVIZ_BIRIMI) M ' +
    'JOIN STOK S ON S.BLKODU = M.BLS ' +
    'LEFT JOIN STOK_FIYAT SF ON SF.BLSTKODU = M.BLS AND SF.ALIS_SATIS=2 AND SF.KPB_MI <> 1 ' +
    '     AND SF.HESAP = M.DC AND SF.FIYAT_NO = ' + IntToStr(fn) + ' ' +
    'WHERE S.AKTIF = 1 ' +
    'ORDER BY S.STOKKODU, M.DC';

  bulunan := 0; yoksatir := 0;
  q := QueryCreate(Wolvox_DB, sql);
  if q <> nil then
  begin
    q.First;
    while not q.Eof do
    begin
      sk := Trim(q.FieldByName('SK').AsString);
      sa := Trim(q.FieldByName('SA').AsString);
      dc := Trim(q.FieldByName('DC').AsString);
      yeni := q.FieldByName('MAXF').AsFloat;
      fblS := Trim(q.FieldByName('FBL').AsString);

      if fblS = '' then
      begin
        { kart satiri yok -> sadece bilgi, uygulanamaz }
        satir := sk + '   |   ' + sa + '   |   ' + dc + ' (F' + IntToStr(fn) + ')' +
                 '   |   (kart satiri yok)   |   ' + FmtF(yeni) + '   |   -   |   -';
        lst.Items.Add(satir);
        rFBL.Add(''); rHESAP.Add(''); rFN.Add(''); rYENI.Add('');
        yoksatir := yoksatir + 1;
      end
      else
      begin
        eski := q.FieldByName('ESKI').AsFloat;
        { sadece YUKSELTME: yeni MAX, mevcut kart fiyatindan buyukse goster }
        if yeni > eski then
        begin
          if eski > 0 then fark := (yeni - eski) / eski * 100.0 else fark := 0;
          satir := sk + '   |   ' + sa + '   |   ' + dc + ' (F' + IntToStr(fn) + ')' +
                   '   |   ' + FmtF(eski) + '   |   ' + FmtF(yeni) + '   |   ' + FmtF(yeni) +
                   '   |   %' + FormatFloat('#,##0.0', fark);
          lst.Items.Add(satir);
          rFBL.Add(fblS); rHESAP.Add(dc); rFN.Add(IntToStr(fn)); rYENI.Add(SqlNum(yeni));
          bulunan := bulunan + 1;
        end;
      end;
      q.Next;
    end;
  end;

  { varsayilan: tum uygulanabilir satirlar secili }
  lst.MultiSelect := True;
  for i := 0 to lst.Items.Count - 1 do
    if rFBL[i] <> '' then lst.Selected[i] := True;

  if bulunan = 0 then
    lblDurum.Caption := 'Guncellenecek kalem bulunamadi.  (esik: ' + esikStr +
                        ', kart satiri yok: ' + IntToStr(yoksatir) + ')'
  else
    lblDurum.Caption := 'Bulunan: ' + IntToStr(bulunan) + ' kalem guncellenebilir' +
                        '  |  kart satiri yok: ' + IntToStr(yoksatir) +
                        '  |  esik: ' + esikStr + '  (FIYAT_NO=' + IntToStr(fn) + ')';
end;

{ --- SECILENLERI UYGULA (YAZMA; MesajYESNO onayindan sonra) --- }
procedure UygulaClick(Sender: TObject);
var i, sayilan, guncellenen: Integer; msg: string;
begin
  sayilan := 0;
  for i := 0 to lst.Items.Count - 1 do
    if (rFBL[i] <> '') and lst.Selected[i] then sayilan := sayilan + 1;

  if sayilan = 0 then
  begin
    MesajBilgi('Uygulanacak secili (kart satiri olan) kalem yok.', nil);
    Exit;
  end;

  msg := IntToStr(sayilan) + ' kalem icin DOVIZ SATIS fiyati kartta (STOK_FIYAT) ' +
         'yeni MAX degerle guncellenecek ve native e-ticaret senkronunda yayinlanacak.' +
         Chr(13) + Chr(10) + 'Onayliyor musunuz?';
  if MesajYESNO(msg, 0, 0) <> 6 then Exit;   { 6 = YES; mrYes kayitli sabit degil }

  guncellenen := 0;
  for i := 0 to lst.Items.Count - 1 do
  begin
    if (rFBL[i] <> '') and lst.Selected[i] then
    begin
      try
        { Sadece FIYATI; FIYAT_DEG_TARIHI'yi STOK_FIYATUPDATE trigger'i otomatik damgalar. }
        ExecSQL(Wolvox_DB, 'UPDATE STOK_FIYAT SET FIYATI = ' + rYENI[i] +
                ' WHERE BLKODU = ' + rFBL[i]);
        guncellenen := guncellenen + 1;
      except
      end;
    end;
  end;

  MesajBilgi(IntToStr(guncellenen) + ' kalem guncellendi. Native e-ticaret bir sonraki ' +
             'senkronda yeni fiyatlari yayinlayacak.', nil);
  HesaplaClick(nil);   { listeyi yenile (artik yeni=eski olacagi icin satirlar dusecek) }
end;

{ ============================ ANA ============================ }
begin
  rFBL := TStringList.Create;
  rHESAP := TStringList.Create;
  rFN := TStringList.Create;
  rYENI := TStringList.Create;
  gFNmap := TStringList.Create;

  F := TForm.Create(nil);
  F.Caption := 'Doviz Satis Fiyati Guncelle -> E-Ticaret';
  F.Width := 940; F.Height := 620;
  F.Position := poScreenCenter;
  F.BorderStyle := bsSizeable;

  hdr := TASFormHeader.Create(F);
  hdr.Parent := F; hdr.Align := alTop; hdr.Height := 46;
  hdr.Title := 'Doviz Satis Fiyati Guncelle -> E-Ticaret (Onizle / Onay / Uygula)';

  { ---- UST FILTRE PANELI ---- }
  pnl := TsPanel.Create(F);
  pnl.Parent := F; pnl.Align := alTop; pnl.Height := 84;

  MkLbl(pnl, 'Gun:', 16, 10);
  eGun := MkEdit(pnl, 56, 6, 60); eGun.Text := '30';

  MkLbl(pnl, 'E-Ticaret Fiyat No:', 132, 10);
  cbFiyat := MkCmb(pnl, 256, 6, 240);

  btnHesapla := MkBtn(pnl, 'Hesapla / Onizle', 512, 5, 150, 28);
  btnHesapla.OnClick := @HesaplaClick;

  btnUygula := MkBtn(pnl, 'Secilenleri Uygula', 676, 5, 170, 28);
  btnUygula.OnClick := @UygulaClick;

  lblDurum := MkLbl(pnl, '', 16, 52);
  lblDurum.Width := 880;

  { ---- LISTE ---- }
  lst := TsListBox.Create(F);
  lst.Parent := F; lst.Align := alClient;
  lst.MultiSelect := True;

  { ---- DOLDUR + ILK ONIZLEME (salt-okunur) ---- }
  DoldurFiyatNo;
  HesaplaClick(nil);

  F.ShowModal;
  F.Free;
end.
