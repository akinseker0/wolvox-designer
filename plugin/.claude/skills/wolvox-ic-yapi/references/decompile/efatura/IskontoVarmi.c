// AsEFatura_WolvoxU_IskontoVarmi  entry=018b92d4  body=106 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b92d4  AsEFatura_WolvoxU.IskontoVarmi
//   0x40867c  System.@LStrAddRef
//   0x18b9240  AsEFatura_WolvoxU.GetIskontoValue
//   0x407e58  System.@LStrArrayClr



void AsEFatura_WolvoxU_IskontoVarmi(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_10 = (undefined1 *)0x18b92e8;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_10 = (undefined1 *)0x18b92f0;
  System__LStrAddRef(local_c);
  puStack_14 = &DAT_018b933e;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puStack_10 = &stack0xfffffffc;
  AsEFatura_WolvoxU_GetIskontoValue(local_8,local_c);
  puVar1 = puStack_10;
  if ((float10)0.0 < in_ST0) {
    *(int *)(param_4 + -4) = *(int *)(param_4 + -4) + 1;
  }
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_018b9345;
  puStack_14 = (undefined *)0x18b933d;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

