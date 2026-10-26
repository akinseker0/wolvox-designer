// TAsAdminUser_CompLoaded  entry=01765548  body=83 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1765548  AsAdminUserU.TAsAdminUser.CompLoaded
//   0x17656f8  AsAdminUserU.TAsAdminUser.OnShortCut



void TAsAdminUser_CompLoaded(int param_1)

{
  int iVar1;
  
  if (*(char *)(param_1 + 0x55) == '\0') {
    *(undefined1 *)(param_1 + 0x54) = 0;
    if (*(short *)(*(int *)PTR_DAT_026cf3f4 + 0x15a) != 0) {
      iVar1 = *(int *)PTR_DAT_026cf3f4;
      *(undefined4 *)(param_1 + 0x38) = *(undefined4 *)(iVar1 + 0x158);
      *(undefined4 *)(param_1 + 0x3c) = *(undefined4 *)(iVar1 + 0x15c);
    }
    iVar1 = *(int *)PTR_DAT_026cf3f4;
    *(int *)(iVar1 + 0x15c) = param_1;
    *(code **)(iVar1 + 0x158) = TAsAdminUser_OnShortCut;
    *(undefined1 *)(param_1 + 0x55) = 1;
  }
  return;
}

