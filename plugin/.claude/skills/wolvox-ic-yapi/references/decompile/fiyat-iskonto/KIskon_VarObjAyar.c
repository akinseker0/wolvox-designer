// KIskon_VarObjAyar  entry=021f49e8  body=75 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x5199c4  ActnList.TCustomAction.SetVisible
//   0x17a8578  AsGenelU.TAsGenelCmp.GriddeAlanSil



void KIskon_VarObjAyar(int param_1,undefined4 param_2,wchar_t *param_3)

{
  wchar_t *pwStack_8;
  
  pwStack_8 = param_3;
  TCustomAction_SetVisible(*(undefined4 *)(param_1 + 0x544),*PTR_DAT_026ccbec);
  if (*(char *)(*(int *)(param_1 + 0x544) + 0x86) == '\0') {
    pwStack_8 = L"VARYANT_KODU";
    TAsGenelCmp_GriddeAlanSil(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x514),&pwStack_8,0);
  }
  return;
}

