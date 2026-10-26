// KFirs_CariDatasetAc  entry=01d698d0  body=252 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409764  System.@UStrCat3
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr



void KFirs_CariDatasetAc(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  int extraout_EDX;
  int extraout_EDX_00;
  undefined4 *in_FS_OFFSET;
  byte bVar3;
  undefined1 *apuStack_1808 [1532];
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  bVar3 = 0;
  apuStack_1808[0x5fb] = &stack0xfffffffc;
  iVar2 = 5;
  do {
    uStack_8 = 0;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  apuStack_1808[0x5fa] = &UNK_01d699cc;
  apuStack_1808[0x5f9] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1808 + 0x5f9;
  apuStack_1808[0x5f8] = (undefined1 *)0x1d69904;
  iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x198) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar2 != 0) {
LAB_01d69912:
      apuStack_1808[0x5f8] = (undefined1 *)0x1d69927;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x198) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x198),&uStack_c);
      apuStack_1808[0x5f8] = (undefined1 *)0x1d69937;
      System__UStrCat3(&uStack_8,L"SELECT * FROM CARI WHERE BLKODU=",uStack_c);
      apuStack_1808[0x5f8] = (undefined1 *)0x1d6994c;
      TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x4c0),uStack_8);
    }
  }
  else if (0 < extraout_EDX) goto LAB_01d69912;
  apuStack_1808[0x5f8] = (undefined1 *)0x1d6995e;
  iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x6e8) + 0x68))();
  if (extraout_EDX_00 == 0) {
    if (iVar2 == 0) goto LAB_01d699a9;
  }
  else if (extraout_EDX_00 < 1) goto LAB_01d699a9;
  apuStack_1808[0x5f8] = (undefined1 *)0x0;
  apuStack_1808[0x5f7] = (undefined1 *)0x1d69980;
  apuStack_1808[0x5f7] =
       (undefined1 *)(**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x6e8) + 0x68))();
  Variants__VarFromInt64(apuStack_1808 + 0x5f7);
  apuStack_1808[0x5fb] = apuStack_1808[0x5f7];
  *(undefined1 **)(&stack0xffffffe8 + (uint)bVar3 * -8) = apuStack_1808[(uint)bVar3 * -2 + 0x5f8];
  *(undefined1 **)(&stack0xffffffec + (uint)bVar3 * -8 + (uint)bVar3 * -8) =
       apuStack_1808[(uint)bVar3 * -2 + (uint)bVar3 * -2 + 0x5f9];
  *(undefined1 **)
   ((int)(&stack0xffffffec + (uint)bVar3 * -8 + (uint)bVar3 * -8) + ((uint)bVar3 * -2 + 1) * 4) =
       (apuStack_1808 + (uint)bVar3 * -2 + (uint)bVar3 * -2 + 0x5f9)[(uint)bVar3 * -2 + 1];
  apuStack_1808[0x5f8] = (undefined1 *)0x1d699a9;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x580),
               apuStack_1808 + 0x5fb);
LAB_01d699a9:
  puVar1 = apuStack_1808[0x5fb];
  *in_FS_OFFSET = apuStack_1808[0x5f9];
  apuStack_1808[0x5fb] = &UNK_01d699d3;
  apuStack_1808[0x5fa] = (undefined1 *)0x1d699be;
  Variants__VarClr(apuStack_1808 + 0x5f7,apuStack_1808[0x5f9],puVar1);
  apuStack_1808[0x5fa] = (undefined1 *)0x1d699cb;
  System__LStrArrayClr(&uStack_c,2);
  return;
}

