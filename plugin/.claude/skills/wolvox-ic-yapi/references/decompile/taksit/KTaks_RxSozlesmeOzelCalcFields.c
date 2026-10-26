// TK_TaksitKayitF_RxSozlesmeOzelCalcFields  entry=01bf50d0  body=75 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1bf50d0  K_TaksitKayitU.TK_TaksitKayitF.RxSozlesmeOzelCalcFields
//   0x407e34  System.@LStrClr



void TK_TaksitKayitF_RxSozlesmeOzelCalcFields(int param_1)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = &stack0xfffffffc;
  local_8 = 0;
  puStack_14 = &DAT_01bf511b;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  (**(code **)(**(int **)(param_1 + 0x484) + 0x74))(*(int **)(param_1 + 0x484),&local_8);
  (**(code **)(**(int **)(param_1 + 0x804) + 0xe4))(*(int **)(param_1 + 0x804),local_8);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_01bf5122;
  puStack_14 = (undefined *)0x1bf511a;
  System__LStrClr(&local_8,uStack_18,puVar1);
  return;
}

