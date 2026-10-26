// TDizaynAnaF_EditKeyDown  entry=0161a378  body=82 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x161a378  DizaynAnaU.TDizaynAnaF.EditKeyDown
//   0x1622094  DizaynAnaU.TDizaynAnaF.SetItemIndex



void TDizaynAnaF_EditKeyDown(int param_1,undefined4 param_2,short *param_3)

{
  if (*param_3 == 0x26) {
    *param_3 = 0;
    if (1 < *(int *)(param_1 + 0x658)) {
      TDizaynAnaF_SetItemIndex(param_1,*(int *)(param_1 + 0x658) + -1);
    }
  }
  if (*param_3 == 0x28) {
    *param_3 = 0;
    if (*(int *)(param_1 + 0x658) < *(int *)(param_1 + 0x65c)) {
      TDizaynAnaF_SetItemIndex(param_1,*(int *)(param_1 + 0x658) + 1);
    }
  }
  return;
}

