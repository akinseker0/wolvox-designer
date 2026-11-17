// Kaynak: irsaliye_paletkolikarekodbarkodokuma1707222458.asspack
// PAKET_ADI: BKST-ÜTS-İTS Barkod Okuma | FORM: TK_IrsaliyeF | KORUMA: 0
// CompBaseName: ['TK_IrsaliyeF'] | EventName: ['OnStart']

// ===== BeforeScript =====
var
  bBtn: TsSpeedButton; 
begin
  bBtn           := TsSpeedButton.Create(Self);
  bBtn.Parent    := Panel4;
  bBtn.Hint      := 'Barkod Okuma';
  bBtn.ShowHint  := True;
  bBtn.Images    := SpeedBtnISL.Images;
  bBtn.ImageIndex:= 42;
  bBtn.Align     := alBottom;
  bBtn.Cursor    := crHandPoint;
  SetEventMethod(bBtn, 'OnClick', 'BtnFormClick');
