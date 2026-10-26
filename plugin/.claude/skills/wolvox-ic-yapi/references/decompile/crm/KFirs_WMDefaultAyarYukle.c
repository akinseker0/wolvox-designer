// KFirs_WMDefaultAyarYukle  entry=01d69240  body=256 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x261a55c  DmGenelU.ProjeSatisDurumComboAktar
//   0x43a294  Variants.@VarFromInt
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x617d7c  DB.TDataSet.Insert
//   0x43a3dc  Variants.@VarFromInt64
//   0x40a20c  System.@FinalizeArray



void KFirs_WMDefaultAyarYukle(int param_1)

{
  undefined *puVar1;
  undefined4 *in_FS_OFFSET;
  byte bVar2;
  undefined *apuStack_1814 [8];
  int aiStack_17f4 [501];
  undefined *apuStack_1020 [8];
  int aiStack_1000 [1010];
  undefined1 auStack_38 [4];
  undefined *apuStack_34 [6];
  undefined1 *puStack_1c;
  int aiStack_10 [3];
  
  bVar2 = 0;
  puStack_1c = &stack0xfffffffc;
  aiStack_10[0] = 6;
  do {
    aiStack_10[0] = aiStack_10[0] + -1;
  } while (aiStack_10[0] != 0);
  apuStack_34[5] = &UNK_01d69340;
  apuStack_34[4] = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_34 + 4;
  aiStack_10[2] = *(undefined4 *)(param_1 + 0x404);
  apuStack_34[3] = (undefined *)0x1d69275;
  DmGenelU_ProjeSatisDurumComboAktar(aiStack_10 + 2,0,0);
  if (*(int *)(PTR_DAT_026cfcfc + 4) == 0) {
    if (*(int *)PTR_DAT_026cfcfc == 0) {
LAB_01d692d9:
      apuStack_34[3] = (undefined *)0x0;
      apuStack_34[2] = (undefined *)0x1d692e7;
      Variants__VarFromInt(auStack_38,0,1);
      *(undefined **)(&stack0xffffffec + (uint)bVar2 * -8) = apuStack_34[(uint)bVar2 * -2];
      aiStack_10[(uint)bVar2 * -2 + (uint)bVar2 * -2] =
           (int)apuStack_34[(uint)bVar2 * -2 + (uint)bVar2 * -2 + 1];
      (aiStack_10 + (uint)bVar2 * -2 + (uint)bVar2 * -2)[(uint)bVar2 * -2 + 1] =
           (int)(apuStack_34 + (uint)bVar2 * -2 + (uint)bVar2 * -2 + 1)[(uint)bVar2 * -2 + 1];
      apuStack_34[2] = (undefined *)0x1d6930d;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x18c)
                   ,&stack0xffffffe8);
      apuStack_34[2] = (undefined *)0x1d6931f;
      TDataSet_Insert(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x18c));
      goto LAB_01d6931f;
    }
  }
  else if (*(int *)(PTR_DAT_026cfcfc + 4) < 1) goto LAB_01d692d9;
  apuStack_34[3] = (undefined *)0x0;
  apuStack_34[2] = *(undefined **)(PTR_DAT_026cfcfc + 4);
  apuStack_34[1] = *(undefined **)PTR_DAT_026cfcfc;
  apuStack_34[0] = (undefined *)0x1d6929f;
  Variants__VarFromInt64(apuStack_34 + 3);
  *(undefined **)(&stack0xffffffec + (uint)bVar2 * -8) = apuStack_34[(uint)bVar2 * -2 + 4];
  aiStack_10[(uint)bVar2 * -2 + (uint)bVar2 * -2] =
       (int)apuStack_34[(uint)bVar2 * -2 + (uint)bVar2 * -2 + 5];
  (aiStack_10 + (uint)bVar2 * -2 + (uint)bVar2 * -2)[(uint)bVar2 * -2 + 1] =
       (int)(apuStack_34 + (uint)bVar2 * -2 + (uint)bVar2 * -2 + 5)[(uint)bVar2 * -2 + 1];
  apuStack_34[2] = (undefined *)0x1d692c5;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x18c),
               &stack0xffffffe8);
  puVar1 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = 0;
  *(undefined4 *)(puVar1 + 4) = 0;
LAB_01d6931f:
  *in_FS_OFFSET = apuStack_34[3];
  apuStack_34[5] = &UNK_01d69347;
  apuStack_34[4] = (undefined *)0x1d6933f;
  System__FinalizeArray(auStack_38,&DAT_00401304,2);
  return;
}

