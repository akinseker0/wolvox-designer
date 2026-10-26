// TAsEFatura_Wolvox_GetSenaryo  entry=018c9264  body=23 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18c9264  AsEFatura_WolvoxU.TAsEFatura_Wolvox.GetSenaryo
//   0x18cbc78  AsEFatura_WolvoxU.TMyDataSet.FieldByName



void TAsEFatura_Wolvox_GetSenaryo(int param_1)

{
  int *piVar1;
  
  piVar1 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"EFATURA_SENARYO");
  (**(code **)(*piVar1 + 100))();
  return;
}

