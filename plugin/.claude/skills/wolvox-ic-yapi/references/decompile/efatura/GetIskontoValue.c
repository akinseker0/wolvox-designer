// AsEFatura_WolvoxU_GetIskontoValue  entry=018b9240  body=132 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b9240  AsEFatura_WolvoxU.GetIskontoValue
//   0x40867c  System.@LStrAddRef
//   0x18cbc78  AsEFatura_WolvoxU.TMyDataSet.FieldByName
//   0x407e58  System.@LStrArrayClr



void AsEFatura_WolvoxU_GetIskontoValue(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  unkuint10 in_ST0;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  unkuint10 local_1c;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_20 = (undefined1 *)0x18b9254;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_20 = (undefined1 *)0x18b925c;
  System__LStrAddRef(local_c);
  puStack_24 = &DAT_018b92c4;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  local_1c = (unkuint10)0;
  puStack_20 = &stack0xfffffffc;
  piVar2 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(param_4 + -8) + 0x58),local_8);
  iVar3 = (**(code **)(*piVar2 + 100))();
  if (iVar3 == 1) {
    piVar2 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(param_4 + -8) + 0x5c),local_c);
    (**(code **)(*piVar2 + 0x5c))();
    local_1c = in_ST0;
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_018b92cb;
  puStack_24 = (undefined *)0x18b92c3;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

