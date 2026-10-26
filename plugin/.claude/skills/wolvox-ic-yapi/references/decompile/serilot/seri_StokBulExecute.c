// TK_SeriNoF_StokBulExecute  entry=01e45e54  body=327 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e45e54  K_SeriNoU.TK_SeriNoF.StokBulExecute
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x24ed260  Genel.FormGosterModal
//   0x1e46874  K_SeriNoU.TK_SeriNoF.StokAc
//   0x43a294  Variants.@VarFromInt
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x617d7c  DB.TDataSet.Insert
//   0x406a0c  System.TObject.Free
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr



/* WARNING: Type propagation algorithm not settling */

void TK_SeriNoF_StokBulExecute(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  int *in_FS_OFFSET;
  byte bVar4;
  float10 fVar5;
  undefined4 auStackY_1808 [1524];
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined2 local_2c;
  undefined2 uStack_2a;
  undefined *puStack_28;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *local_1c;
  undefined4 local_c;
  undefined4 local_8;
  
  bVar4 = 0;
  local_1c = &stack0xfffffffc;
  iVar3 = 5;
  do {
    local_8 = 0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_20 = &DAT_01e45f9b;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  puStack_28 = (undefined *)0x1e45e8a;
  cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x4ac),0);
  if (cVar2 != '\0') {
    puStack_28 = *(undefined **)(param_1 + 0x3f8);
    local_2c = 0x5ea2;
    uStack_2a = 0x1e4;
    System_LoadResString(PTR_PTR_026ccc64,&local_c);
    local_2c = 0x5ead;
    uStack_2a = 0x1e4;
    Genel__(local_c,&local_8);
    local_2c = 0x5ec7;
    uStack_2a = 0x1e4;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_8,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
    goto LAB_01e45f78;
  }
  puStack_28 = (undefined *)0x0;
  local_2c = 0xffff;
  uStack_2a = 0xffff;
  Genel_FormGosterModal(&PTR_FUN_01cf0134,PTR_DAT_026cfd30,0,0);
  *(undefined1 *)(*(int *)PTR_DAT_026cfd30 + 0x7b0) = 1;
  puStack_28 = (undefined *)0x1e45f01;
  (**(code **)(**(int **)PTR_DAT_026cfd30 + 0x110))();
  if (*(int *)(PTR_DAT_026cd740 + 4) == 0) {
    if (*(int *)PTR_DAT_026cd740 != 0) {
LAB_01e45f15:
      fVar5 = (float10)*(longlong *)PTR_DAT_026cd740;
      uVar7 = SUB104(fVar5,0);
      uVar8 = (undefined4)((unkuint10)fVar5 >> 0x20);
      local_2c = (undefined2)((unkuint10)fVar5 >> 0x40);
      uVar6 = 0x1e45f2a;
      TK_SeriNoF_StokAc(param_1);
      puStack_28 = (undefined *)0x0;
      Variants__VarFromInt(&local_2c,0,1,uVar6,uVar7,uVar8);
      local_1c = (undefined1 *)CONCAT22(uStack_2a,local_2c);
      *(undefined **)(&stack0xffffffe8 + (uint)bVar4 * -8) = (&puStack_28)[(uint)bVar4 * -2];
      *(int *)(&stack0xffffffec + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
           (&iStack_24)[(uint)bVar4 * -2 + (uint)bVar4 * -2];
      *(int *)((int)(&stack0xffffffec + (uint)bVar4 * -8 + (uint)bVar4 * -8) +
              ((uint)bVar4 * -2 + 1) * 4) =
           (&iStack_24 + (uint)bVar4 * -2 + (uint)bVar4 * -2)[(uint)bVar4 * -2 + 1];
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x4ac),&local_1c);
      TDataSet_Insert(*(undefined4 *)(param_1 + 0x4ac));
    }
  }
  else if (0 < *(int *)(PTR_DAT_026cd740 + 4)) goto LAB_01e45f15;
  uVar6 = *(undefined4 *)PTR_DAT_026cfd30;
  *(undefined4 *)PTR_DAT_026cfd30 = 0;
  local_2c = 0x5f78;
  uStack_2a = 0x1e4;
  TObject_Free(uVar6);
LAB_01e45f78:
  puVar1 = puStack_20;
  *in_FS_OFFSET = (int)puStack_28;
  puStack_20 = &LAB_01e45fa2;
  iStack_24 = 0x1e45f8d;
  Variants__VarClr(&local_2c,puStack_28,puVar1);
  iStack_24 = 0x1e45f9a;
  System__LStrArrayClr(&local_c,2);
  return;
}

