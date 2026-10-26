// TK_DepoLokasyonHrF_HrkAc  entry=02284274  body=121 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2284274  K_DepoLokasyonHrU.TK_DepoLokasyonHrF.HrkAc
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x617d7c  DB.TDataSet.Insert
//   0x434f1c  Variants.@VarClr



/* WARNING: Type propagation algorithm not settling */

void TK_DepoLokasyonHrF_HrkAc(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5)

{
  undefined *puVar1;
  undefined4 *in_FS_OFFSET;
  byte bVar2;
  undefined1 *apuStackY_1800 [1518];
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 local_24;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  
  bVar2 = 0;
  puStack_34 = &stack0xfffffffc;
  local_24 = 0;
  local_20 = 0;
  local_1c = 0;
  local_18 = 0;
  puStack_38 = &DAT_022842ed;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffc4;
  uStack_40 = 0;
  Variants__VarFromInt64(&stack0xffffffdc,param_5,param_3,param_4,param_5);
  local_14 = local_24;
  *(undefined4 *)((int)&stack0xfffffff0 + (uint)bVar2 * 0xfffffffe * 4) =
       (&stack0xffffffe0)[(uint)bVar2 * 0xfffffffe];
  *(undefined4 *)(&stack0xfffffff4 + (uint)bVar2 * -8 + (uint)bVar2 * -8) =
       *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar2 * -8 + (uint)bVar2 * -8);
  *(undefined4 *)
   ((int)(&stack0xfffffff4 + (uint)bVar2 * -8 + (uint)bVar2 * -8) + ((uint)bVar2 * -2 + 1) * 4) =
       ((undefined4 *)((int)&stack0xffffffe4 + (uint)bVar2 * -8 + (uint)bVar2 * -8))
       [(uint)bVar2 * -2 + 1];
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x470),&stack0xffffffec);
  TDataSet_Insert(*(undefined4 *)(param_1 + 0x470));
  puVar1 = puStack_38;
  *in_FS_OFFSET = uStack_40;
  puStack_38 = &LAB_022842f4;
  uStack_3c = 0x22842ec;
  Variants__VarClr(&stack0xffffffdc,uStack_40,puVar1);
  return;
}

