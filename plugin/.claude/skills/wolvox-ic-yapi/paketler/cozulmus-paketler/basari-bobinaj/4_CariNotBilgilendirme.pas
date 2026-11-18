{ ================================================================
  PAKET : 4_CariNotBilgilendirme
  FORM  : ['TK_ServisF']
  OLAY  : ['OnChange', 'OnStart']
  (BASARI BOBINAJ - WOLVOX9_SIRKET.SCRIPT - salt-okunur cozuldu)
  ================================================================ }

{ ----- offset 122  TK_ServisF ----- }
begin
lbl.Caption :=Cari

{ ----- offset 212  OnChange ----- }
begin
lbl.Caption :=Cari_Q.FieldByName('RISK_NOTU').AsString;

// Cari_Q.FieldByName('OZELALANTANIM_197').AsString;

{ ----- offset 344   ----- }
cript	EventNameOnStartBeforeScriptÈ
begin
  Lbl := TLabel.Create(self);
  Lb

{ ----- offset 383  OnStart ----- }

begin
  Lbl := TLabel.Create(self);
  Lbl.Parent := TabSheet1;
  Lbl.Caption := ' ';
  Lbl.Left := 244;
  Lbl.Top :=120;
  Lbl.Font.Size := 12;
	lbl.Font.Color:=clRed;
	lbl.name:='lbldurum';
