// KPers_FR_Yetki1CheckTree1Toggled  entry=0256aec8  body=60 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2565fb8  FR_AsPersonelYetkiU.TFR_AsPersonelYetki.CheckTree1Toggled
//   0x4fbeb0  Controls.TControl.SetVisible



void KPers_FR_Yetki1CheckTree1Toggled(int param_1)

{
  TFR_AsPersonelYetki_CheckTree1Toggled(*(undefined4 *)(param_1 + 0x5d8));
  if (*(int *)(*(int *)(*(int *)(param_1 + 0x5d8) + 0x294) + 0xc) == 0) {
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x390),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x394),1);
  }
  return;
}

