// TK_CrmF_CRMMusteriListesiDatasetAc  entry=01d9b818  body=194 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d9b818  K_CrmU.TK_CrmF.CRMMusteriListesiDatasetAc
//   0x67c8a4  sPageControl.TsPageControl.GetActivePage
//   0x43a4d8  Variants.@VarFromReal
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x434f1c  Variants.@VarClr



/* WARNING: Type propagation algorithm not settling */

void TK_CrmF_CRMMusteriListesiDatasetAc(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  int iVar3;
  int extraout_EDX;
  int extraout_EDX_00;
  int extraout_EDX_01;
  undefined4 *in_FS_OFFSET;
  byte bVar4;
  undefined1 *apuStack_1800 [1524];
  undefined4 local_24;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  
  bVar4 = 0;
  apuStack_1800[0x5f3] = &stack0xfffffffc;
  local_24 = 0;
  local_20 = 0;
  local_1c = 0;
  local_18 = 0;
  apuStack_1800[0x5f2] = &DAT_01d9b8da;
  apuStack_1800[0x5f1] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1800 + 0x5f1;
  iVar2 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar2 == 0) goto LAB_01d9b8c4;
  }
  else if (extraout_EDX < 1) goto LAB_01d9b8c4;
  iVar2 = TsPageControl_GetActivePage(*(undefined4 *)(param_1 + 0xea8));
  if (iVar2 == *(int *)(param_1 + 0x18c4)) {
    iVar2 = (**(code **)(**(int **)(param_1 + 0x18d4) + 0x68))();
    iVar3 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0x68))();
    if (extraout_EDX_01 != extraout_EDX_00 || iVar3 != iVar2) {
      (**(code **)(**(int **)(param_1 + 0x3c4) + 0x5c))();
      Variants__VarFromReal(&stack0xffffffdc);
      local_14 = local_24;
      *(undefined4 *)((int)&stack0xfffffff0 + (uint)bVar4 * 0xfffffffe * 4) =
           (&stack0xffffffe0)[(uint)bVar4 * 0xfffffffe];
      *(undefined4 *)(&stack0xfffffff4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
           *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8);
      *(undefined4 *)
       ((int)(&stack0xfffffff4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4)
           = ((undefined4 *)((int)&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8))
             [(uint)bVar4 * -2 + 1];
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x18cc),
                   &stack0xffffffec);
    }
  }
LAB_01d9b8c4:
  puVar1 = apuStack_1800[0x5f3];
  *in_FS_OFFSET = apuStack_1800[0x5f1];
  apuStack_1800[0x5f3] = &LAB_01d9b8e1;
  apuStack_1800[0x5f2] = (undefined1 *)0x1d9b8d9;
  Variants__VarClr(&stack0xffffffdc,apuStack_1800[0x5f1],puVar1);
  return;
}

