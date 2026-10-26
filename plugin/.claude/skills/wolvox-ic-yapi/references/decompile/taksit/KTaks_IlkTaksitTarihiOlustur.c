// KTaks_IlkTaksitTarihiOlustur  entry=01be4388  body=147 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x71cba4  sToolEdit.TsCustomDateEdit.SetDate
//   0xb2a37c  JvBaseEdits.TJvCustomNumEdit.GetAsInteger
//   0x422d58  SysUtils.IncMonth



void KTaks_IlkTaksitTarihiOlustur(int param_1)

{
  float10 in_ST0;
  
  if (*(int *)(param_1 + 0x520) != 0) {
    (**(code **)(**(int **)(*(int *)(param_1 + 0x520) + 0x488) + 0x54))();
    if (in_ST0 <= (float10)0.0) {
      TsCustomDateEdit_SetDate(*(undefined4 *)(param_1 + 0x3d8));
    }
    else {
      (**(code **)(**(int **)(*(int *)(param_1 + 0x520) + 0x488) + 0x54))();
      TJvCustomNumEdit_GetAsInteger(*(undefined4 *)(param_1 + 0x3f4));
      SysUtils_IncMonth();
      TJvCustomNumEdit_GetAsInteger(*(undefined4 *)(param_1 + 0x3f8));
      TsCustomDateEdit_SetDate(*(undefined4 *)(param_1 + 0x3d8));
    }
  }
  return;
}

