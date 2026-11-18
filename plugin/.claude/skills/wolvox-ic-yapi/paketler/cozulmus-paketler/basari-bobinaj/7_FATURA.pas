{ ================================================================
  PAKET : 7_FATURA
  FORM  : ['TK_FaturaF', 'TK_FaturaF']
  OLAY  : ['BeforePost', 'OnActivate', 'OnDrawColumnCell', 'OnLoaded', 'OnStart']
  (BASARI BOBINAJ - WOLVOX9_SIRKET.SCRIPT - salt-okunur cozuldu)
  ================================================================ }

{ ----- offset 131  TK_FaturaF ----- }
begin

BB_TeklifFaturaKo

{ ----- offset 220  BeforePost ----- }
begin

BB_TeklifFaturaKontrol;

{ ----- offset 317  GENELSCRIPT ----- }

{ ============================================== }
{ TEKLIF - FATURA TUTAR FARK KONTROLU             }
{ KAYIT ONCESI UYARI                             }
{ VERITABANINA YAZMA YOK                         }
{ ============================================== }

procedure BB_TeklifFaturaKontrol;
var
  C: TComponent;
  D: TDataSet;
  F: TField;
  Modul: String;
  EvrakNo: String;
  TeklifId: Integer;
  TeklifKurus: Double;
  FaturaKurus: Double;
  Fark: Double;
  Sonuc: String;
  SQL: String;
begin
  { FATURANIN KAYNAK BAGLANTISI }

  C := Self.FindComponent('FatModul_Ds');

  if not Assigned(C) then Exit;
  if not (C is TDataSet) then Exit;

  D := TDataSet(C);

  if not D.Active then Exit;
  if D.IsEmpty then Exit;

  F := D.FindField('MODUL');
  if not Assigned(F) then Exit;

  Modul := UpperCase(Trim(F.AsString));

  { ILK ASAMA: DOGRUDAN TEKLIF BAGLANTISI }

  if Modul <> 'TEKLIF' then Exit;

  F := D.FindField('BLDMKODU');
  if not Assigned(F) then Exit;
  if F.IsNull then Exit;

  TeklifId := F.AsInteger;
  if TeklifId <= 0 then Exit;

  EvrakNo := '';

  F := D.FindField('EVRAK_NO');
  if Assigned(F) then
    EvrakNo := F.AsString;

  { TEKLIF TOPLAMINI KURUS OLARAK OKU }

  SQL :=
    'SELECT CAST(' +
    'CAST(ROUND(' +
    'COALESCE(TOPLAM_GENEL_KPB, 0) * 100, 0' +
    ') AS BIGINT) AS VARCHAR(40)) ' +
    'FROM TEKLIF WHERE BLKODU = ' +
    IntToStr(TeklifId);

  Sonuc := '';

  try
    Sonuc := SQLCalistir1(
      Wolvox_DB,
      SQL,
      ''
    );
  except
    ShowMessage(
      'Teklif tutari okunamadi.' + #13#10 +
      'Fatura tutar kontrolu yapilamadi.'
    );
    Exit;
  end;

  if Trim(Sonuc) = '' then
  begin
    ShowMessage(
      'Kaynak teklif bulunamadi.' + #13#10 +
      'Fatura tutar kontrolu yapilamadi.'
    );
    Exit;
  end;

  try
    TeklifKurus := StrToFloat(Trim(Sonuc));
  except
    ShowMessage('Teklif tutari sayiya cevrilemedi.');
    Exit;
  end;

  { KAYDEDILMEMIS FATURANIN GUNCEL TOPLAMI }

  C := Self.FindComponent('Fatura_Ds');

  if not Assigned(C) then Exit;
  if not (C is TDataSet) then Exit;

  D := TDataSet(C);

  if not D.Active then Exit;

  F := D.FindField('TOPLAM_GENEL_KPB');

  if not Assigned(F) then Exit;

  FaturaKurus := Round(F.AsFloat * 100);

  { 1 KURUS VE UZERI FARK }

  Fark := FaturaKurus - TeklifKurus;

  if Abs(Fark) >= 1 then
  begin
    ShowMessage(
      'UYARI: TEKLIF VE FATURA TUTARI FARKLI!' +
      #13#10 + #13#10 +
      'Teklif No: ' + EvrakNo + #13#10 +
      'Teklif Tutari: ' +
      FloatToStr(TeklifKurus / 100) + ' TL' +
      #13#10 +
      'Fatura Tutari: ' +
      FloatToStr(FaturaKurus / 100) + ' TL' +
      #13#10 +
      'Fark: ' +
      FloatToStr(Fark / 100) + ' TL'
    );
  end;
end;

{ ----- offset 3556  TK_FaturaF ----- }
begin
BB4_IzleyiciBagla;
BB4_GorunumuGuncelle

{ ----- offset 3624  OnActivate ----- }
begin
BB4_IzleyiciBagla;
BB4_GorunumuGuncelle;

{ ----- offset 3738  OnDrawColumnCell ----- }
begin
BB4_EvrakHucreCiz(Sender, Rect, Column);

{ ----- offset 3838  OnLoaded ----- }
begin
BB4_Baslat;

{ ----- offset 3990  GENELSCRIPT ----- }

{ ================================================== }
{ BASARI BOBINAJ - BB-001 V4                         }
{ WOLVOX 9 - CARI BAZLI SERVIS FIS NO KONTROLU        }
{ FORM ACILISINDA TEK SQL SORGUSU                    }
{ KAYDETME VE GRID CIZIMINDE SQL YOK                 }
{ VERITABANINA YAZMA YOK                             }
{ ================================================== }

var
  BB4_IzinListesi: String;
  BB4_YuklemeDenendi: Boolean;
  BB4_ListeHazir: Boolean;

  BB4_Izleyici: TDataSource;

  BB4_Baglaniyor: Boolean;
  BB4_Guncelleniyor: Boolean;

  BB4_CariHazir: Boolean;
  BB4_SonCariId: Integer;
  BB4_SonCariIzinli: Boolean;

  BB4_GorunumHazir: Boolean;
  BB4_SonGorunumIzinli: Boolean;


{ ================================================== }
{ 1. CARI IZINLERINI TEK SEFERDE YUKLE               }
{ SADECE FORM BASLATILIRKEN CALISIR                  }
{ ================================================== }

procedure BB4_IzinleriYukle;
var
  SQL: String;
  Sonuc: String;
begin
  if BB4_YuklemeDenendi then Exit;

  BB4_YuklemeDenendi := True;
  BB4_ListeHazir := False;
  BB4_IzinListesi := '';

  SQL :=
    'SELECT ''|'' + COALESCE(' +
    'STRING_AGG(' +
    'CONVERT(VARCHAR(MAX), BLKODU), ''|''' +
    '), '''') + ''|#END#'' ' +
    'FROM CARI ' +
    'WHERE OZELALANTANIM_390 = 1';

  try
    Sonuc := SQLCalistir1(
      Wolvox_DB,
      SQL,
      ''
    );

    { EKSIK VEYA KESILMIS SONUC KULLANILMAZ }

    if Pos('|#END#', Sonuc) > 0 then
    begin
      BB4_IzinListesi := Sonuc;
      BB4_ListeHazir := True;
    end;

  except
    BB4_IzinListesi := '';
    BB4_ListeHazir := False;
  end;

  BB4_CariHazir := False;
end;


{ ================================================== }
{ 2. FATURANIN AKTIF CARISINI BUL                    }
{ SQL YOK                                            }
{ ================================================== }

function BB4_FaturaCariId: Integer;
var
  C: TComponent;
  D: TDataSet;
  F: TField;
begin
  Result := 0;

  C := Self.FindComponent('Fatura_Ds');

  if not Assigned(C) then Exit;
  if not (C is TDataSet) then Exit;

  D := TDataSet(C);

  if not D.Active then Exit;

  if D.IsEmpty and
     (D.State <> dsInsert) then
    Exit;

  F := D.FindField('BLCRKODU');

  if not Assigned(F) then Exit;
  if F.IsNull then Exit;

  Result := F.AsInteger;
end;


{ ================================================== }
{ 3. CARI IZIN KONTROLU                              }
{ AYNI CARI ICIN LISTE TEKRAR TARANMAZ               }
{ SQL YOK                                            }
{ ================================================== }

function BB4_CariIzinli: Boolean;
var
  CariId: Integer;
  Anahtar: String;
begin
  Result := False;

  CariId := BB4_FaturaCariId;

  if CariId <= 0 then Exit;
  if not BB4_ListeHazir then Exit;

  { AYNI CARI ISE BELLEKTEKI SONUCU KULLAN }

  if BB4_CariHazir then
  begin
    if BB4_SonCariId = CariId then
    begin
      Result := BB4_SonCariIzinli;
      Exit;
    end;
  end;

  { CARI DEGISMISSE BELLEKTEKI LISTEYE BAK }

  Anahtar :=
    '|' + IntToStr(CariId) + '|';

  Result :=
    Pos(Anahtar, BB4_IzinListesi) > 0;

  BB4_SonCariId := CariId;
  BB4_SonCariIzinli := Result;
  BB4_CariHazir := True;
end;


{ ================================================== }
{ 4. EVRAK NO BUTONU VE GRID GORUNUMU                }
{ SQL YOK                                            }
{ ================================================== }

procedure BB4_GorunumuGuncelle;
var
  C: TComponent;
  G: TComponent;
  Izinli: Boolean;
  Yenile: Boolean;
begin
  if BB4_Guncelleniyor then Exit;

  BB4_Guncelleniyor := True;

  try

    Izinli := BB4_CariIzinli;

    { EVRAK NO BUTONU }

    C := Self.FindComponent('AsWinButton9');

    if Assigned(C) then
    begin
      if C is TControl then
      begin
        if TControl(C).Visible <> Izinli then
          TControl(C).Visible := Izinli;
      end;
    end;


    { GRID YALNIZCA IZIN DEGISIRSE YENILENIR }

    Yenile := not BB4_GorunumHazir;

    if BB4_GorunumHazir then
    begin
      if BB4_SonGorunumIzinli <> Izinli then
        Yenile := True;
    end;

    BB4_SonGorunumIzinli := Izinli;
    BB4_GorunumHazir := True;

    if Yenile then
    begin
      G := Self.FindComponent('DBGridMODUL');

      if Assigned(G) then
      begin
        if G is TControl then
          TControl(G).Invalidate;
      end;
    end;

  finally
    BB4_Guncelleniyor := False;
  end;
end;


{ ================================================== }
{ 5. BAGLANTILARDA SERVIS FIS NUMARASINI GIZLE       }
{ SADECE SERVIS SATIRLARI ETKILENIR                  }
{ SQL YOK                                            }
{ ================================================== }

procedure BB4_EvrakHucreCiz(
  Sender: TObject;
  const Rect: TRect;
  Column: TColumn
);
var
  D: TDataSet;
  C: TComponent;
  FModul: TField;
begin
  if not Assigned(Column) then Exit;

  if UpperCase(Trim(Column.FieldName))
     <> 'EVRAK_NO' then
    Exit;

  { IZINLI CARI ISE NORMAL CIZIMI KORU }

  if BB4_CariIzinli then Exit;

  { BAGLANTI DATASETINI BUL }

  C := Self.FindComponent('FatModul_Ds');

  if not Assigned(C) then Exit;
  if not (C is TDataSet) then Exit;

  D := TDataSet(C);

  if not D.Active then Exit;
  if D.IsEmpty then Exit;

  FModul := D.FindField('MODUL');

  if not Assigned(FModul) then Exit;

  { SERVIS DISINDAKI BAGLANTILARA DOKUNMA }

  if UpperCase(Trim(FModul.AsString))
     <> 'SERVIS' then
    Exit;

  { SADECE GORSEL OLARAK GIZLE }

  if Sender is TDBGrid then
    TDBGrid(Sender).Canvas.FillRect(Rect);
end;


{ ================================================== }
{ 6. FATURA CARISI DEGISTIGINDE                      }
{ SQL YOK                                            }
{ ================================================== }

procedure BB4_FaturaDegisti(
  Sender: TObject;
  Field: TField
);
begin
  if BB4_Baglaniyor then Exit;
  if BB4_Guncelleniyor then Exit;

  if Assigned(Field) then
  begin
    if UpperCase(Trim(Field.FieldName))
       <> 'BLCRKODU' then
      Exit;
  end;

  BB4_GorunumuGuncelle;
end;


{ ================================================== }
{ 7. FATURA DATASET IZLEYICISI                       }
{ TEK IZLEYICI - SQL YOK                             }
{ ================================================== }

procedure BB4_IzleyiciBagla;
var
  C: TComponent;
  D: TComponent;
begin
  if BB4_Baglaniyor then Exit;

  BB4_Baglaniyor := True;

  try

    C := Self.FindComponent('Fatura_Ds');

    if not Assigned(C) then Exit;
    if not (C is TDataSet) then Exit;

    D := Self.FindComponent(
      'BB4_FaturaIzleyici'
    );

    if Assigned(D) then
    begin
      if D is TDataSource then
        BB4_Izleyici := TDataSource(D);
    end;

    if not Assigned(BB4_Izleyici) then
    begin
      BB4_Izleyici :=
        TDataSource.Create(Self);

      BB4_Izleyici.Name :=
        'BB4_FaturaIzleyici';

      SetEventMethod(
        BB4_Izleyici,
        'OnDataChange',
        'BB4_FaturaDegisti'
      );
    end;

    if BB4_Izleyici.DataSet <>
       TDataSet(C) then
    begin
      BB4_Izleyici.DataSet :=
        TDataSet(C);
    end;

  finally
    BB4_Baglaniyor := False;
  end;
end;


{ ================================================== }
{ 8. FORM BASLATMA                                   }
{ ================================================== }

procedure BB4_Baslat;
begin
  BB4_IzinleriYukle;
  BB4_IzleyiciBagla;
  BB4_GorunumuGuncelle;
end;
