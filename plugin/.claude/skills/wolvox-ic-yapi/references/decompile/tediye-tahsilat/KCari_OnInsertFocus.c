// KCari_OnInsertFocus  entry=01ff1a78  body=112 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17b60e0  AsGenelU.TAsGenelCmp.SetFocus



void KCari_OnInsertFocus(int param_1)

{
  int iVar1;
  
  iVar1 = (**(code **)(**(int **)(param_1 + 0x734) + 0xec))();
  if (iVar1 == 0) {
    TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x44c));
    return;
  }
  if (iVar1 == 1) {
    TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x45c));
    return;
  }
  if (iVar1 == 2) {
    TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x454));
    return;
  }
  if (iVar1 == 3) {
    TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x450));
  }
  return;
}

