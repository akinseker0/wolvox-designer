{ ===========================================================================
  DOVIZ FIYAT RAPORU (BIRLESIK)  —  Saf Script (Ozel Rapor / TSafScript)
  NATIVE GORUNUM — TEK FORM, 2 SEKME (TsPageControl + TsTabSheet)

  Iki dogrulanmis raporu "hepsi tek raporda" istegi uzerine TEK Saf Script'te
  birlestirir (iskonto_giris_safscript.pas sekme deseniyle). Mantik DEGISMEDI,
  sadece birlestirildi + sekmelere ayrildi + isim cakismalari cozuldu.

    SEKME 1  "Fiyati Degismeyenler"  (kaynak: doviz_fiyat_degismeyen_rapor.pas)
      >>> SALT-OKUNUR. HICBIR YAZMA YOK. Sadece SELECT + listeleme. <<<
      Doviz cinsinden SATIS fiyati son N gundur (vars. 30) GUNCELLENMEMIS
      stoklari listeler. Gun + Doviz Cinsi filtresi + Listele + liste.

    SEKME 2  "Doviz Fiyat Guncelle -> E-Ticaret"
             (kaynak: doviz_fiyat_guncelle_eticaret.pas)
      ONIZLE + ONAY + UYGULA. YAZMA GUVENLIGI AYNEN KORUNDU:
        1) "Hesapla/Onizle" = TAMAMEN salt-okunur SELECT (hic UPDATE yok).
        2) Liste (varsayilan hepsi secili) gozden gecirilir.
        3) "Secilenleri Uygula" -> MesajYESNO onayi -> SADECE EVET (=6) ise
           secili + kart satiri OLAN satirlar icin STOK_FIYAT UPDATE. INSERT YOK.
      Yani: onizleme salt-okunur; tek ExecSQL (UPDATE STOK_FIYAT SET FIYATI)
      yalniz MesajYESNO onayinin arkasinda; sadece YUKSELTME + kart satiri olanlar.

  -------------------------------------------------------------------------
  SEMA (werp.exe DFM + WOLVOX.FDB trigger kaynaklarindan DOGRULANDI, tahmin yok):

  SEKME 1 — DEGISMEYEN DOVIZ SATIS FIYATI:
    Tablo STOK_FIYAT (bir stok-fiyat satiri; alis/satis + TL/doviz cok-satirli)
      BLSTKODU -> STOK.BLKODU ; HESAP(VARCHAR4)=DOVIZ CINSI kodu (TL/USD/EUR) ;
      FIYATI(DOUBLE) ; ALIS_SATIS(1 ALIS / 2 SATIS) ; KPB_MI(1 TL / 0 DOVIZ) ;
      FIYAT_NO(fiyat listesi no) ; FIYAT_DEG_TARIHI(TIMESTAMP=son degisim).
    "DOVIZ SATIS fiyati" satiri = ALIS_SATIS=2 AND KPB_MI <> 1 (HESAP doviz cinsi).
    "DEGISMEDI" olcutu = FIYAT_DEG_TARIHI < (bugun - N gun). FIYAT_DEG_TARIHI'yi
    DB trigger'lari guvenle yonetir (INSERT'te CURRENT_TIMESTAMP; UPDATE'te fiyat
    degisirse CURRENT_TIMESTAMP). Sadece AKTIF=1 stoklar; ayni dovizde cok FIYAT_NO
    ayri satir. Esik PASCAL'da (Date - N) 'YYYY-MM-DD' literal -> FB + MSSQL uyumlu.

  SEKME 2 — SATISTAN YENI DOVIZ FIYATI + KART GUNCELLEME:
    FATURA(ana): BLKODU PK ; FATURA_DURUMU(SATIS = IN(1,3); ALIS = IN(5,7)) ;
      TARIHI(son N gun) ; IPTAL/SILINDI COALESCE(..,0)=0 ile elenir.
    FATURAHR(satir): BLFTKODU->FATURA.BLKODU ; BLSTKODU->STOK.BLKODU (hizmet=NULL
      elenir) ; DVZ_FIYATI(DOUBLE=doviz BIRIM fiyat, BRUT/indirimsiz) ;
      DOVIZ_BIRIMI(VARCHAR4=satirin doviz cinsi; STOK_FIYAT.HESAP ile ayni kod uzayi).
    Hedef = son N gun SATISI OLAN urunler. Yeni fiyat = o donem SATIS satirlarindaki
    DVZ_FIYATI'nin MAX'i, satisin DOVIZ CINSINDE. DOVIZ_BIRIMI gercek bir doviz
    satis kodu (STOK_FIYAT ALIS_SATIS=2,KPB_MI <> 1 HESAP'larindan biri) degilse eler
    -> TL otomatik duser, kod uzayi birebir eslesir.
    KART satiri (eski fiyat + UPDATE hedefi) = STOK_FIYAT ALIS_SATIS=2 AND KPB_MI <> 1
    AND HESAP=<satis dovizi> AND FIYAT_NO=<secilen e-ticaret no>. >>> Bu satir
    YOKSA UPDATE EDILMEZ; onizlemede "(kart satiri yok)" + secilemez. INSERT YOK
    (yeni doviz satis satiri acmak native fiyat-tanim/KPB/kur akisini etkiler).

  E-TICARET FIYAT NO + SENKRON MEKANIZMASI:
    Wolvox NATIVE e-ticaret (web entegrasyon) web satis fiyatini bir STOK_FIYAT
    fiyat listesinden (FIYAT_NO) okur; listelerin adlari STOK_FIYAT_TANIM
    (ALIS_SATIS, FIYAT_NO, TANIMI)'dadir. Web fiyat no icin TEK/kesin bir AYAR alani
    YOK (web modulu ayarina bagli, kuruluma gore degisir) -> ekrana "E-Ticaret
    Fiyat No" kutusu konuldu; STOK_FIYAT_TANIM satis listelerinden (no+ad) doldurulur,
    adinda ETIC/WEB/INTERNET/ONLINE gecen varsa otomatik secilir, yoksa FIYAT_NO=1.
    SENKRON: yazma SADECE STOK_FIYAT.FIYATI'ya; STOK_FIYATUPDATE trigger'i FIYATI
    degisince FIYAT_DEG_TARIHI'yi damgalar; native web servisi bir sonraki senkronunda
    degisen fiyati yayinlar. WEBENT degisiklik kuyruguna BURADAN YAZILMAZ (formati
    tahmini; tahmini senkron API yasagi).

  -------------------------------------------------------------------------
  SQL UYUMU: Esik tarihi PASCAL'da (Date - N) 'YYYY-MM-DD' literal; DATEADD/
  DATEDIFF/CONTAINING YOK. FATURA_DURUMU IN(1,3), COALESCE, MAX, GROUP BY,
  IN(alt-sorgu), LEFT JOIN hepsi FB + MSSQL ortak.

  RISKLER / ACIK VARSAYIMLAR (Sekme 2):
   * Kart satiri olmayan urun: UPDATE edilmez, "(kart satiri yok)" isaretlenir;
     INSERT bilincli olarak YOK.
   * E-ticaret senkronu native servise birakildi (manuel bayrak/kuyruk kuruluma
     ozel); fiyat kartta guncel, yayin native senkronda.
   * Birim fiyat = DVZ_FIYATI (brut). Gerekiyorsa _SQL icinde DVZ_IND_FIYAT'a cevir.
   * Sadece YUKSELTME gosterilir (yeni MAX > mevcut kart fiyati); dusurme gosterilmez.
   * MultiSelect/Selected PS'te yoksa SEKME 2 derlenmeyebilir (bu kullanildi).

  KURULUM: tamamini Saf Script tasarimcisinda "Full Script"e yapistir ->
  Hazirla (Ctrl+F9) -> calistir (veya Kaydet). Ust sekmelerden gec; Sekme 1'de
  Gun + Doviz Cinsi -> Listele; Sekme 2'de Gun + E-Ticaret Fiyat No ->
  Hesapla/Onizle -> gozden gecir -> Secilenleri Uygula.
  =========================================================================== }

var
  F: TForm;
  hdr: TASFormHeader;
  pc: TsPageControl;
  ts1, ts2: TsTabSheet;

  { ---- Sekme 1: Fiyati Degismeyenler (salt-okunur) ---- }
  pnl1: TsPanel;
  eGun1: TsEdit;
  cbDoviz: TsComboBox;
  btnListele: TButton;
  lst1: TsListBox;
  lblDurum1: TsLabel;

  { ---- Sekme 2: Doviz Fiyat Guncelle -> E-Ticaret ---- }
  pnl2: TsPanel;
  eGun2: TsEdit;
  cbFiyat: TsComboBox;
  btnHesapla, btnUygula: TButton;
  lst2: TsListBox;
  lblDurum2: TsLabel;

  q: TDataSet;   { ortak; her prosedur QueryCreate ile yeniden atar }

  { Sekme 2 ile 1:1 paralel kayit (iskonto_giris tListBL deseni, cok alanli) }
  rFBL, rHESAP, rFN, rYENI: TStringList;   { FBL='' -> baslik/uygulanamaz satir }
  gFNmap: TStringList;                      { combo metni -> FIYAT_NO }
  gSonEsik: string;

{ ============================================================
  ORTAK YARDIMCILAR (iki kaynakta AYNIYDI -> tek kez tanimli)
  ============================================================ }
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

{ ============================================================
  SEKME 1 — FIYATI DEGISMEYENLER (salt-okunur)
  ============================================================ }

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

{ --- ANA LISTELEME (Sekme 1) --- }
procedure ListeleClick(Sender: TObject);
var
  gun, adet: Integer;
  esikStr, dv, sql, sk, sa, dc, fn, satir: string;
begin
  lst1.Items.Clear;
  lst1.Items.Add('Stok Kodu   |   Stok Adi   |   Doviz Cinsi   |   Doviz Satis Fiyati   |   Son Degisiklik Tarihi');
  lst1.Items.Add('--------------------------------------------------------------------------------------------');
  lblDurum1.Caption := 'Sorgulaniyor...';

  gun := StrToIntDef(Trim(eGun1.Text), 30);
  if gun <= 0 then begin gun := 30; eGun1.Text := '30'; end;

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
      lst1.Items.Add(satir);
      adet := adet + 1;
      q.Next;
    end;
  end;

  if adet = 0 then
    lblDurum1.Caption := 'Son ' + IntToStr(gun) + ' gundur fiyati degismeyen doviz satis kaydi bulunamadi.'
  else
    lblDurum1.Caption := 'Son ' + IntToStr(gun) + ' gundur degismeyen doviz satis fiyati: ' +
                        IntToStr(adet) + ' kayit  (esik: ' + esikStr + ')';
end;

{ ============================================================
  SEKME 2 — DOVIZ FIYAT GUNCELLE -> E-TICARET (onizle/onay/uygula)
  ============================================================ }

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
  lst2.Items.Clear;
  rFBL.Clear; rHESAP.Clear; rFN.Clear; rYENI.Clear;
  lblDurum2.Caption := 'Sorgulaniyor...';

  gun := StrToIntDef(Trim(eGun2.Text), 30);
  if gun <= 0 then begin gun := 30; eGun2.Text := '30'; end;
  fn := SeciliFN;
  esikStr := FormatDateTime('yyyy-mm-dd', Date - gun);
  gSonEsik := esikStr;

  { baslik satirlari (paralel listeye bos kayit) }
  lst2.Items.Add('Stok Kodu   |   Stok Adi   |   Doviz   |   Eski Fiyat   |   Satis Max   |   Yeni Fiyat   |   Fark %');
  rFBL.Add(''); rHESAP.Add(''); rFN.Add(''); rYENI.Add('');
  lst2.Items.Add('----------------------------------------------------------------------------------------------------');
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
        lst2.Items.Add(satir);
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
          lst2.Items.Add(satir);
          rFBL.Add(fblS); rHESAP.Add(dc); rFN.Add(IntToStr(fn)); rYENI.Add(SqlNum(yeni));
          bulunan := bulunan + 1;
        end;
      end;
      q.Next;
    end;
  end;

  { varsayilan: tum uygulanabilir satirlar secili }
  lst2.MultiSelect := True;
  for i := 0 to lst2.Items.Count - 1 do
    if rFBL[i] <> '' then lst2.Selected[i] := True;

  if bulunan = 0 then
    lblDurum2.Caption := 'Guncellenecek kalem bulunamadi.  (esik: ' + esikStr +
                        ', kart satiri yok: ' + IntToStr(yoksatir) + ')'
  else
    lblDurum2.Caption := 'Bulunan: ' + IntToStr(bulunan) + ' kalem guncellenebilir' +
                        '  |  kart satiri yok: ' + IntToStr(yoksatir) +
                        '  |  esik: ' + esikStr + '  (FIYAT_NO=' + IntToStr(fn) + ')';
end;

{ --- SECILENLERI UYGULA (YAZMA; MesajYESNO onayindan sonra) --- }
procedure UygulaClick(Sender: TObject);
var i, sayilan, guncellenen: Integer; msg: string;
begin
  sayilan := 0;
  for i := 0 to lst2.Items.Count - 1 do
    if (rFBL[i] <> '') and lst2.Selected[i] then sayilan := sayilan + 1;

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
  for i := 0 to lst2.Items.Count - 1 do
  begin
    if (rFBL[i] <> '') and lst2.Selected[i] then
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
  { Sekme 2 paralel listeleri (ana blok basinda Create) }
  rFBL := TStringList.Create;
  rHESAP := TStringList.Create;
  rFN := TStringList.Create;
  rYENI := TStringList.Create;
  gFNmap := TStringList.Create;

  F := TForm.Create(nil);
  F.Caption := 'Doviz Fiyat Raporu (Degismeyenler / Guncelle -> E-Ticaret)';
  F.Width := 960; F.Height := 640;
  F.Position := poScreenCenter;
  F.BorderStyle := bsSizeable;

  hdr := TASFormHeader.Create(F);
  hdr.Parent := F; hdr.Align := alTop; hdr.Height := 46;
  hdr.Title := 'Doviz Fiyat Raporu';

  pc := TsPageControl.Create(F);
  pc.Parent := F; pc.Align := alClient;

  ts1 := TsTabSheet.Create(pc); ts1.PageControl := pc; ts1.Caption := 'Fiyati Degismeyenler';
  ts2 := TsTabSheet.Create(pc); ts2.PageControl := pc; ts2.Caption := 'Doviz Fiyat Guncelle -> E-Ticaret';

  { ---- SEKME 1: UST FILTRE PANELI + LISTE ---- }
  pnl1 := TsPanel.Create(ts1);
  pnl1.Parent := ts1; pnl1.Align := alTop; pnl1.Height := 76;

  MkLbl(pnl1, 'Gun:', 16, 12);
  eGun1 := MkEdit(pnl1, 60, 8, 60); eGun1.Text := '30';

  MkLbl(pnl1, 'Doviz Cinsi:', 140, 12);
  cbDoviz := MkCmb(pnl1, 230, 8, 180);

  btnListele := MkBtn(pnl1, 'Listele', 430, 7, 110, 28);
  btnListele.OnClick := @ListeleClick;

  lblDurum1 := MkLbl(pnl1, '', 16, 46);
  lblDurum1.Width := 900;

  lst1 := TsListBox.Create(ts1);
  lst1.Parent := ts1; lst1.Align := alClient;

  { ---- SEKME 2: UST FILTRE PANELI + LISTE ---- }
  pnl2 := TsPanel.Create(ts2);
  pnl2.Parent := ts2; pnl2.Align := alTop; pnl2.Height := 84;

  MkLbl(pnl2, 'Gun:', 16, 10);
  eGun2 := MkEdit(pnl2, 56, 6, 60); eGun2.Text := '30';

  MkLbl(pnl2, 'E-Ticaret Fiyat No:', 132, 10);
  cbFiyat := MkCmb(pnl2, 256, 6, 240);

  btnHesapla := MkBtn(pnl2, 'Hesapla / Onizle', 512, 5, 150, 28);
  btnHesapla.OnClick := @HesaplaClick;

  btnUygula := MkBtn(pnl2, 'Secilenleri Uygula', 676, 5, 170, 28);
  btnUygula.OnClick := @UygulaClick;

  lblDurum2 := MkLbl(pnl2, '', 16, 52);
  lblDurum2.Width := 900;

  lst2 := TsListBox.Create(ts2);
  lst2.Parent := ts2; lst2.Align := alClient;
  lst2.MultiSelect := True;

  { ---- DOLDUR + ILK LISTE/ONIZLEME ---- }
  DoldurDoviz;
  ListeleClick(nil);

  DoldurFiyatNo;
  HesaplaClick(nil);

  F.ShowModal;
  F.Free;
end.
