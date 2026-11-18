{ ================================================================
  PAKET : 10_SERVIS
  FORM  : ['TK_ServisF']
  OLAY  : ['OnLoaded']
  (BASARI BOBINAJ - WOLVOX9_SIRKET.SCRIPT - salt-okunur cozuldu)
  ================================================================ }

{ ----- offset 201  OnLoaded ----- }
begin
BBK_Baslat;

{ ----- offset 282  GENELSCRIPT ----- }

{ ================================================== }
{ BASARI BOBINAJ - PARCA KUTUSU V2                   }
{ WOLVOX 9 - MSSQL                                   }
{ NATIVE COMBOBOX ENTEGRASYONU                       }
{ ================================================== }

var
  BBK_Combo: TDBComboBox;
  BBK_Yonetim: TComboBox;
  BBK_LblYonetim: TLabel;

  BBK_BtnBosalt: TButton;
  BBK_BtnEkle: TButton;
  BBK_BtnPasif: TButton;
  BBK_BtnAktif: TButton;

  BBK_Kuruldu: Boolean;
  BBK_Calisiyor: Boolean;


{ ================================================== }
{ 1. MEVCUT KUTU DEGERI                              }
{ ================================================== }

function BBK_MevcutKutu: String;
var
  F: TField;
begin
  Result := '';

  if not Assigned(Servis_Ds) then Exit;
  if not Servis_Ds.Active then Exit;

  if Servis_Ds.IsEmpty and
     (Servis_Ds.State <> dsInsert) then
    Exit;

  F := Servis_Ds.FindField(
    'OZELALANTANIM_398'
  );

  if not Assigned(F) then Exit;
  if F.IsNull then Exit;

  Result := Trim(F.AsString);
end;


{ ================================================== }
{ 2. DINAMIK KUTU LISTESI                            }
{ SADECE COMBOBOX ACILDIGINDA CALISIR                }
{ ================================================== }

procedure BBK_KutuListele(Sender: TObject);
var
  SQL: String;
  Mevcut: String;
begin
  if BBK_Calisiyor then Exit;
  if not Assigned(BBK_Combo) then Exit;

  BBK_Calisiyor := True;

  try

    Mevcut := BBK_MevcutKutu;

    { ATANMIS KUTU VARSA ONCE BOSALTILMALI }

    if Mevcut <> '' then
    begin
      BBK_Combo.Items.Clear;
      BBK_Combo.Items.Add(Mevcut);
      Exit;
    end;

    { SADECE BOS VE AKTIF KUTULAR }

    SQL :=
      'SELECT K.KUTU_KODU ' +
      'FROM dbo.BB_KUTULAR K ' +
      'WHERE K.AKTIF = 1 ' +
      'AND NOT EXISTS (' +
      'SELECT 1 FROM dbo.SERVIS S ' +
      'WHERE S.OZELALANTANIM_398 = ' +
      'K.KUTU_KODU) ' +
      'ORDER BY K.BLKODU';

    try

      BBK_Combo.Items.Clear;

      StringsVeriAktar(
        Wolvox_DB,
        SQL,
        BBK_Combo.Items,
        True
      );

    except

      BBK_Combo.Items.Clear;

      ShowMessage(
        'Kutu listesi yüklenemedi.'
      );

    end;

  finally
    BBK_Calisiyor := False;
  end;
end;


{ ================================================== }
{ 3. KUTUYU BOSALT                                  }
{ ================================================== }

procedure BBK_KutuBosalt(Sender: TObject);
var
  F: TField;
begin
  if not Assigned(Servis_Ds) then Exit;
  if not Servis_Ds.Active then Exit;

  if BBK_MevcutKutu = '' then
  begin
    ShowMessage(
      'Bu fişe atanmış bir kutu bulunmuyor.'
    );
    Exit;
  end;

  if not (
    Servis_Ds.State in [dsInsert, dsEdit]
  ) then
  begin

    ShowMessage(
      'Önce Düzenle butonuna basınız.'
    );

    Exit;
  end;

  F := Servis_Ds.FindField(
    'OZELALANTANIM_398'
  );

  if not Assigned(F) then Exit;

  F.Clear;

  ShowMessage(
    'Kutu ataması kaldırıldı.' +
    #13#10 +
    'İşlemi tamamlamak için fişi kaydediniz.'
  );
end;


{ ================================================== }
{ 4. YONETIM LISTESI                                 }
{ AKTIF VE PASIF KUTULAR                             }
{ ================================================== }

procedure BBK_YonetimListele(Sender: TObject);
begin
  if BBK_Calisiyor then Exit;
  if not Assigned(BBK_Yonetim) then Exit;

  BBK_Calisiyor := True;

  try

    try

      BBK_Yonetim.Items.Clear;

      StringsVeriAktar(
        Wolvox_DB,
        'SELECT KUTU_KODU ' +
        'FROM dbo.BB_KUTULAR ' +
        'ORDER BY BLKODU',
        BBK_Yonetim.Items,
        True
      );

    except

      BBK_Yonetim.Items.Clear;

      ShowMessage(
        'Kutu listesi yüklenemedi.'
      );

    end;

  finally
    BBK_Calisiyor := False;
  end;
end;


{ ================================================== }
{ 5. KUTU YONETIM ISLEMLERI                         }
{ ================================================== }

procedure BBK_YonetimIslem(Islem: String);
var
  Kod: String;
  SQL: String;
  Sonuc: String;
begin
  if BBK_Calisiyor then Exit;
  if not Assigned(BBK_Yonetim) then Exit;

  Kod := UpperCase(
    Trim(BBK_Yonetim.Text)
  );

  if Kod = '' then
  begin

    ShowMessage(
      'Kutu kodunu giriniz veya seçiniz.'
    );

    Exit;
  end;

  if Length(Kod) > 30 then
  begin

    ShowMessage(
      'Kutu kodu en fazla 30 karakter olabilir.'
    );

    Exit;
  end;

  if Assigned(Servis_Ds) then
  begin
    if Servis_Ds.Active then
    begin
      if Servis_Ds.State in
         [dsEdit, dsInsert] then
      begin

        ShowMessage(
          'Kutu yönetiminden önce servis fişini ' +
          'kaydediniz veya değişiklikten vazgeçiniz.'
        );

        Exit;
      end;
    end;
  end;

  BBK_Calisiyor := True;

  try

    SQL :=
      'EXEC dbo.BB_KUTU_YONET ' +
      '@ISLEM = ' + QuotedStr(Islem) +
      ', @KUTU_KODU = ' + QuotedStr(Kod);

    Sonuc := '';

    try

      Sonuc := Trim(
        SQLCalistir1(
          Wolvox_DB,
          SQL,
          ''
        )
      );

    except

      ShowMessage(
        'Kutu işlemi tamamlanamadı.' +
        #13#10 +
        'Kutu dolu, kayıt kilitli veya ' +
        'veritabanında hata oluşmuş olabilir.'
      );

      Exit;

    end;

    if Sonuc = 'OK' then
    begin

      BBK_Yonetim.Items.Clear;
      BBK_Yonetim.Text := '';

      if Islem = 'EKLE' then
        ShowMessage(
          Kod + ' oluşturuldu.'
        );

      if Islem = 'PASIF' then
        ShowMessage(
          Kod + ' pasife alındı.'
        );

      if Islem = 'AKTIF' then
        ShowMessage(
          Kod + ' aktifleştirildi.'
        );

    end

    else if Sonuc = 'ZATEN_MEVCUT' then
      ShowMessage(
        'Bu kutu zaten mevcut.'
      )

    else if Sonuc = 'BULUNAMADI' then
      ShowMessage(
        'Kutu bulunamadı.'
      )

    else if Sonuc = 'GECERSIZ_KOD' then
      ShowMessage(
        'Geçersiz kutu kodu.'
      )

    else
      ShowMessage(
        'İşlem sonucu doğrulanamadı.' +
        #13#10 +
        'Kutu durumunu kontrol ediniz.'
      );

  finally
    BBK_Calisiyor := False;
  end;
end;


{ ================================================== }
{ 6. BUTON OLAYLARI                                 }
{ ================================================== }

procedure BBK_EkleClick(Sender: TObject);
begin
  BBK_YonetimIslem('EKLE');
end;


procedure BBK_PasifClick(Sender: TObject);
begin
  BBK_YonetimIslem('PASIF');
end;


procedure BBK_AktifClick(Sender: TObject);
begin
  BBK_YonetimIslem('AKTIF');
end;


{ ================================================== }
{ 7. SERVIS FISI SEKMESINI BUL                       }
{ ================================================== }

function BBK_HedefSekme: TWinControl;
var
  C: TComponent;
  O: TComponent;
begin
  Result := nil;

  C := Self.FindComponent('TabSheet_387');

  if not Assigned(C) then
  begin

    O := Self.FindComponent('ASOzelAlan1');

    if Assigned(O) then
      C := O.FindComponent('TabSheet_387');

  end;

  if not Assigned(C) then Exit;

  if C is TWinControl then
    Result := TWinControl(C);
end;


{ ================================================== }
{ 8. NATIVE COMBOBOX BUL                             }
{ ================================================== }

function BBK_NativeComboBul(
  P: TWinControl
): TDBComboBox;
var
  I: Integer;
  C: TControl;
  Bulunan: TDBComboBox;
begin
  Result := nil;

  if not Assigned(P) then Exit;

  for I := 0 to P.ControlCount - 1 do
  begin

    C := P.Controls[I];

    if C is TDBComboBox then
    begin

      if C.Name =
        'AsDBComboBox_OZELALANTANIM_398' then
      begin

        Result := TDBComboBox(C);
        Exit;

      end;

    end;

    if C is TWinControl then
    begin

      Bulunan := BBK_NativeComboBul(
        TWinControl(C)
      );

      if Assigned(Bulunan) then
      begin
        Result := Bulunan;
        Exit;
      end;

    end;

  end;
end;


{ ================================================== }
{ 9. ARAYUZ OLUSTUR                                 }
{ NATIVE COMBOBOX TEKRAR OLUSTURULMAZ                }
{ ================================================== }

procedure BBK_Baslat;
var
  Sekme: TWinControl;
  Panel: TWinControl;
  F: TField;
begin
  if BBK_Kuruldu then Exit;

  if not Assigned(Servis_Ds) then Exit;

  F := Servis_Ds.FindField(
    'OZELALANTANIM_398'
  );

  if not Assigned(F) then Exit;

  Sekme := BBK_HedefSekme;

  if not Assigned(Sekme) then Exit;


  { WOLVOX NATIVE COMBOBOX }

  BBK_Combo := BBK_NativeComboBul(Sekme);

  if not Assigned(BBK_Combo) then
  begin

    ShowMessage(
      'Parça Kutusu seçim bileşeni bulunamadı.'
    );

    Exit;
  end;


  { NATIVE COMBOBOX ILE AYNI PANEL }

  Panel := BBK_Combo.Parent;

  if not Assigned(Panel) then Exit;

  if Assigned(
    Self.FindComponent('BBK_BosaltButton')
  ) then Exit;


  { NATIVE COMBOBOX DINAMIK LISTE OLAYI }

  SetEventMethod(
    BBK_Combo,
    'OnDropDown',
    'BBK_KutuListele'
  );


  { KUTUYU BOSALT BUTONU }

  BBK_BtnBosalt := TButton.Create(Self);

  with BBK_BtnBosalt do
  begin

    Name := 'BBK_BosaltButton';
    Parent := Panel;

    Caption := 'Kutuyu Boşalt';

    Left := 363;
    Top := 39;
    Width := 341;
    Height := 25;

  end;

  SetEventMethod(
    BBK_BtnBosalt,
    'OnClick',
    'BBK_KutuBosalt'
  );


  { KUTU YONETIM BASLIGI }

  BBK_LblYonetim := TLabel.Create(Self);

  with BBK_LblYonetim do
  begin

    Name := 'BBK_YonetimBaslik';
    Parent := Panel;

    Caption := 'Kutu Yönetimi';

    Left := 363;
    Top := 76;

    Font.Name := 'Tahoma';
    Font.Size := 9;
    Font.Style := [fsBold];

  end;


  { KUTU YONETIM COMBOBOX }

  BBK_Yonetim := TComboBox.Create(Self);

  with BBK_Yonetim do
  begin

    Name := 'BBK_YonetimCombo';
    Parent := Panel;

    Left := 363;
    Top := 96;
    Width := 341;
    Height := 24;

    Style := csDropDown;
    Text := '';

  end;

  SetEventMethod(
    BBK_Yonetim,
    'OnDropDown',
    'BBK_YonetimListele'
  );


  { KUTU EKLE BUTONU }

  BBK_BtnEkle := TButton.Create(Self);

  with BBK_BtnEkle do
  begin

    Name := 'BBK_EkleButton';
    Parent := Panel;

    Caption := 'Ekle';

    Left := 363;
    Top := 126;
    Width := 110;
    Height := 25;

  end;

  SetEventMethod(
    BBK_BtnEkle,
    'OnClick',
    'BBK_EkleClick'
  );


  { PASIFE AL BUTONU }

  BBK_BtnPasif := TButton.Create(Self);

  with BBK_BtnPasif do
  begin

    Name := 'BBK_PasifButton';
    Parent := Panel;

    Caption := 'Pasife Al';

    Left := 478;
    Top := 126;
    Width := 110;
    Height := 25;

  end;

  SetEventMethod(
    BBK_BtnPasif,
    'OnClick',
    'BBK_PasifClick'
  );


  { AKTIFLESTIR BUTONU }

  BBK_BtnAktif := TButton.Create(Self);

  with BBK_BtnAktif do
  begin

    Name := 'BBK_AktifButton';
    Parent := Panel;

    Caption := 'Aktifleştir';

    Left := 593;
    Top := 126;
    Width := 111;
    Height := 25;

  end;

  SetEventMethod(
    BBK_BtnAktif,
    'OnClick',
    'BBK_AktifClick'
  );

  BBK_Kuruldu := True;
end;
