// TK_CariHrkF_OpenIthalatDs  entry=01ff1ae8  body=184 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1ff1ae8  K_CariHrkU.TK_CariHrkF.OpenIthalatDs
//   0x61503c  DB.TDataSet.Close
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x434f1c  Variants.@VarClr



/* WARNING: Type propagation algorithm not settling */

void TK_CariHrkF_OpenIthalatDs(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  int extraout_EDX;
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
  apuStack_1800[0x5f2] = &DAT_01ff1ba0;
  apuStack_1800[0x5f1] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1800 + 0x5f1;
  TDataSet_Close(*(undefined4 *)(param_1 + 0x6d4));
  iVar3 = (**(code **)(**(int **)(param_1 + 0x700) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar3 == 0) goto LAB_01ff1b8a;
  }
  else if (extraout_EDX < 1) goto LAB_01ff1b8a;
  cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x40);
  if ((cVar2 != '\0') && (*(char *)(*(int *)(param_1 + 0x6f0) + 0x59) != '\0')) {
    (**(code **)(**(int **)(param_1 + 0x700) + 0x68))();
    Variants__VarFromInt64(&stack0xffffffdc);
    local_14 = local_24;
    *(undefined4 *)((int)&stack0xfffffff0 + (uint)bVar4 * 0xfffffffe * 4) =
         (&stack0xffffffe0)[(uint)bVar4 * 0xfffffffe];
    *(undefined4 *)(&stack0xfffffff4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
         *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8);
    *(undefined4 *)
     ((int)(&stack0xfffffff4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
         ((undefined4 *)((int)&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8))
         [(uint)bVar4 * -2 + 1];
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x6d4),&stack0xffffffec);
  }
LAB_01ff1b8a:
  puVar1 = apuStack_1800[0x5f3];
  *in_FS_OFFSET = apuStack_1800[0x5f1];
  apuStack_1800[0x5f3] = &LAB_01ff1ba7;
  apuStack_1800[0x5f2] = (undefined1 *)0x1ff1b9f;
  Variants__VarClr(&stack0xffffffdc,apuStack_1800[0x5f1],puVar1);
  return;
}

