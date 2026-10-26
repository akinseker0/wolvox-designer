// KKamp_WMDefaultAyarYukle  entry=01d65d98  body=234 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x43a294  Variants.@VarFromInt
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x617d7c  DB.TDataSet.Insert
//   0x43a3dc  Variants.@VarFromInt64
//   0x40a20c  System.@FinalizeArray



void KKamp_WMDefaultAyarYukle(void)

{
  undefined *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  byte bVar3;
  undefined *apuStack_1810 [1527];
  undefined1 auStack_34 [4];
  undefined *apuStack_30 [6];
  undefined1 *puStack_18;
  undefined4 auStack_c [2];
  
  bVar3 = 0;
  puStack_18 = &stack0xfffffffc;
  iVar2 = 6;
  do {
    auStack_c[1] = 0;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  apuStack_30[5] = &UNK_01d65e82;
  apuStack_30[4] = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_30 + 4;
  if (*(int *)(PTR_DAT_026cfcfc + 4) == 0) {
    if (*(int *)PTR_DAT_026cfcfc == 0) {
LAB_01d65e1b:
      apuStack_30[3] = (undefined *)0x0;
      apuStack_30[2] = (undefined *)0x1d65e29;
      Variants__VarFromInt(auStack_34,0,1);
      *(undefined **)(&stack0xfffffff0 + (uint)bVar3 * -8) = apuStack_30[(uint)bVar3 * -2];
      auStack_c[(uint)bVar3 * -2 + (uint)bVar3 * -2] =
           apuStack_30[(uint)bVar3 * -2 + (uint)bVar3 * -2 + 1];
      (auStack_c + (uint)bVar3 * -2 + (uint)bVar3 * -2)[(uint)bVar3 * -2 + 1] =
           (apuStack_30 + (uint)bVar3 * -2 + (uint)bVar3 * -2 + 1)[(uint)bVar3 * -2 + 1];
      apuStack_30[2] = (undefined *)0x1d65e4f;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x130)
                   ,&stack0xffffffec);
      apuStack_30[2] = (undefined *)0x1d65e61;
      TDataSet_Insert(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x130));
      goto LAB_01d65e61;
    }
  }
  else if (*(int *)(PTR_DAT_026cfcfc + 4) < 1) goto LAB_01d65e1b;
  apuStack_30[3] = (undefined *)0x0;
  apuStack_30[2] = *(undefined **)(PTR_DAT_026cfcfc + 4);
  apuStack_30[1] = *(undefined **)PTR_DAT_026cfcfc;
  apuStack_30[0] = (undefined *)0x1d65de1;
  puStack_18 = &stack0xfffffffc;
  Variants__VarFromInt64(apuStack_30 + 3);
  *(undefined **)(&stack0xfffffff0 + (uint)bVar3 * -8) = apuStack_30[(uint)bVar3 * -2 + 4];
  auStack_c[(uint)bVar3 * -2 + (uint)bVar3 * -2] =
       apuStack_30[(uint)bVar3 * -2 + (uint)bVar3 * -2 + 5];
  (auStack_c + (uint)bVar3 * -2 + (uint)bVar3 * -2)[(uint)bVar3 * -2 + 1] =
       (apuStack_30 + (uint)bVar3 * -2 + (uint)bVar3 * -2 + 5)[(uint)bVar3 * -2 + 1];
  apuStack_30[2] = (undefined *)0x1d65e07;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x130),
               &stack0xffffffec);
  puVar1 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = 0;
  *(undefined4 *)(puVar1 + 4) = 0;
LAB_01d65e61:
  *in_FS_OFFSET = apuStack_30[3];
  apuStack_30[5] = &UNK_01d65e89;
  apuStack_30[4] = (undefined *)0x1d65e81;
  System__FinalizeArray(auStack_34,&DAT_00401304,2);
  return;
}

