// TK_DovizKurGirisiF_DovizHrDsAcInt  entry=01a7ef68  body=309 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a7ef68  K_DovizKurGirisiU.TK_DovizKurGirisiF.DovizHrDsAcInt
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x4092d4  System.@UStrLAsg
//   0x41ff84  SysUtils.Format
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr



/* WARNING: Type propagation algorithm not settling */

void TK_DovizKurGirisiF_DovizHrDsAcInt(int param_1)

{
  bool bVar1;
  undefined *puVar2;
  int *piVar3;
  undefined4 *in_FS_OFFSET;
  byte bVar4;
  undefined1 *apuStackY_1810 [1520];
  undefined4 uVar5;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  undefined4 local_34;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined4 local_14;
  undefined1 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  bVar4 = 0;
  puStack_44 = &stack0xfffffffc;
  local_34 = 0;
  local_30 = 0;
  local_2c = 0;
  local_28 = 0;
  local_c = 0;
  local_8 = 0;
  puStack_48 = &DAT_01a7f09d;
  uStack_4c = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffb4;
  TDataSet_Close(*(undefined4 *)(param_1 + 0x43c));
  piVar3 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x43c));
  (**(code **)(*piVar3 + 0x44))();
  piVar3 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x43c));
  if ((*(char *)(*(int *)(param_1 + 0x478) + 0x59) == '\0') ||
     (*(int *)(*(int *)(param_1 + 0x478) + 0x2a8) == 1)) {
    bVar1 = true;
  }
  else {
    bVar1 = false;
  }
  if (bVar1) {
    System__UStrLAsg(&local_8,L"DOVIZ_HAREKET");
  }
  else {
    System__UStrLAsg(&local_8,L"OTEL_DOVIZ_HAREKET");
  }
  local_14 = local_8;
  local_10 = 0x11;
  SysUtils_Format(L"SELECT * FROM %s",&stack0xffffffec,0,&local_c);
  (**(code **)(*piVar3 + 0x38))(piVar3,local_c);
  piVar3 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x43c));
  (**(code **)(*piVar3 + 0x38))(piVar3,L"WHERE BLKODU=:PARAM1");
  piVar3 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x43c));
  (**(code **)(*piVar3 + 0x38))(piVar3,L"ORDER BY TARIHI");
  uVar5 = 0;
  Variants__VarFromInt64(&stack0xffffffcc);
  local_24 = local_34;
  *(undefined4 *)((int)&stack0xffffffe0 + (uint)bVar4 * 0xfffffffe * 4) =
       (&stack0xffffffd0)[(uint)bVar4 * 0xfffffffe];
  *(undefined4 *)(&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
       *(undefined4 *)((int)&stack0xffffffd4 + (uint)bVar4 * -8 + (uint)bVar4 * -8);
  *(undefined4 *)
   ((int)(&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
       ((undefined4 *)((int)&stack0xffffffd4 + (uint)bVar4 * -8 + (uint)bVar4 * -8))
       [(uint)bVar4 * -2 + 1];
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x43c),&stack0xffffffdc);
  puVar2 = puStack_48;
  *in_FS_OFFSET = uVar5;
  puStack_48 = &LAB_01a7f0a4;
  uStack_4c = 0x1a7f08f;
  Variants__VarClr(&stack0xffffffcc,uVar5,puVar2);
  uStack_4c = 0x1a7f09c;
  System__LStrArrayClr(&local_c,2);
  return;
}

