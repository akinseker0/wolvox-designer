{ ================================================================
  PAKET : 9_TEKLIF
  FORM  : ['TK_TeklifF']
  OLAY  : ['OnActivate']
  (BASARI BOBINAJ - WOLVOX9_SIRKET.SCRIPT - salt-okunur cozuldu)
  ================================================================ }

{ ----- offset 202  OnActivate ----- }
begin
T2S_ButonOlustur;

{ ----- offset 289  GENELSCRIPT ----- }
{ ============================================= }
{ WOLVOX 9 - VERILEN TEKLIF -> ALINAN SIPARIS   }
{ YEREL KOPYALA EYLEMI                         }
{ ============================================= }


procedure T2S_SipariseAktarClick(Sender: TObject);
var
  C: TComponent;
begin
  C := Self.FindComponent('Kopyala');

  if not Assigned(C) then
  begin
    ShowMessage(
      'Wolvox Kopyala eylemi bulunamadi.'
    );
    Exit;
  end;

  if not (C is TAction) then
  begin
    ShowMessage(
      'Kopyala eyleminin turu uygun degil.'
    );
    Exit;
  end;

  { WOLVOX'UN YEREL KOPYALAMA ISLEMI }

  TAction(C).Execute;
end;


procedure T2S_ButonOlustur;
var
  B: TToolButton;
begin
  if Assigned(
    ToolBar1.FindComponent('BB_TeklifSiparis')
  ) then Exit;

  B := TToolButton.Create(ToolBar1);
  B.Parent := ToolBar1;

  B.Name := 'BB_TeklifSiparis';
  B.Caption := 'Siparise Aktar';
  B.ImageIndex := 58;

  SetEventMethod(
    B,
    'OnClick',
    'T2S_SipariseAktarClick'
  );
end;
