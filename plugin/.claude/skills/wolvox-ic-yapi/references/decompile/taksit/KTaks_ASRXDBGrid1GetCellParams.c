// KTaks_ASRXDBGrid1GetCellParams  entry=01bf5660  body=61 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x47d65c  Graphics.TFont.SetColor



void KTaks_ASRXDBGrid1GetCellParams
               (int param_1,undefined4 param_2,undefined4 param_3,char param_4,undefined4 *param_5,
               undefined4 param_6)

{
  int iVar1;
  
  iVar1 = (**(code **)(**(int **)(param_1 + 0x7ec) + 100))();
  if (iVar1 == 1) {
    *param_5 = 0xff;
  }
  if (param_4 != '\0') {
    *param_5 = 0xff00000d;
    TFont_SetColor(param_6,0xff00000e);
  }
  return;
}

