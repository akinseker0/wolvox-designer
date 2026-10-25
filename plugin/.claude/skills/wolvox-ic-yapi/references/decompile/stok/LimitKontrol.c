// stok_LimitKontrol  entry=01e5f220  body=2023 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409a08  System.@UStrEqual
//   0x4092d4  System.@UStrLAsg
//   0x409764  System.@UStrCat3
//   0x1e5e374  D_StokU.TD_Stok.LimitHareketTopla
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x6178cc  DB.TDataSet.First
//   0x25bd11c  AnaFormU.DepoKullan
//   0x43a4d8  Variants.@VarFromReal
//   0x617e34  DB.TDataSet.Append
//   0x617ce8  DB.TDataSet.Edit
//   0x43a5cc  Variants.@VarFromUStr
//   0x43d5f8  Variants.VarArrayOf
//   0x1e5f0d0  D_StokU.LimitLocate
//   0x6052b8  DB.TFields.GetField
//   0x617be8  DB.TDataSet.Next
//   0x199b364  K_StokLimitKontrolU.StokLimitleriniAyarla
//   0x24ed260  Genel.FormGosterModal
//   0x406a0c  System.TObject.Free
//   0x426e4c  SysUtils.Abort
//   0x409278  System.@UStrArrayClr
//   0x434f1c  Variants.@VarClr
//   0x409270  System.@UStrClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x1e5fa24  "BAKIYE_UYARI"
//   0x1e5fa6c  "MIKTAR_MINIMUM"
//   0x1e5fa9c  "TUTAR_TURU"
//   0x1e5fac0  "MIKTAR_MAXIMUM"
//   0x1e5fafc  "BLKODU"
//   0x1e5fb18  " AND BLKODU<>"
//   0x1e5fb94  "BLSTKODU"
//   0x1e5fb44  "DEPO_ADI"
//   0x1e5fb64  "BLSTKODU;DEPO_ADI"
//   0x1e5fbb4  "STOKKODU"
//   0x1e5fbd4  "STOK_ADI"
//   0x1e5fbf4  "MIKTARI"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void stok_LimitKontrol(int param_1,int param_2)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  float10 fVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  char cVar7;
  undefined2 uVar8;
  int *piVar9;
  undefined4 uVar10;
  int iVar11;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  int *piVar12;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar13;
  undefined1 uVar14;
  byte bVar15;
  float10 in_ST0;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  float10 fVar19;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  undefined4 auStack_1858 [1510];
  float10 fStack_c0;
  double dStack_b4;
  undefined4 uStack_ac;
  undefined4 uStack_a8;
  undefined4 uStack_a4;
  undefined4 uStack_a0;
  undefined4 uStack_9c;
  undefined4 uStack_98;
  undefined4 uStack_94;
  undefined1 auStack_90 [16];
  undefined4 uStack_80;
  undefined4 uStack_7c;
  undefined4 auStack_78 [4];
  undefined4 uStack_68;
  undefined8 uStack_64;
  undefined8 uStack_5c;
  undefined8 uStack_54;
  undefined8 uStack_4c;
  undefined8 uStack_44;
  undefined8 uStack_3c;
  undefined4 uStack_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_c;
  int iStack_8;
  
  bVar15 = 0;
  puStack_20 = &stack0xfffffffc;
  iVar11 = 0x18;
  do {
    uStack_c = 0;
    iVar11 = iVar11 + -1;
  } while (iVar11 != 0);
  LOCK();
  UNLOCK();
  piVar12 = &iStack_8;
  uVar13 = 1;
  puStack_24 = &UNK_01e5fa07;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  *(undefined2 *)(*_DAT_026cdad8 + 0x66) = 6;
  uStack_2c = 0x1e5f268;
  iStack_8 = param_1;
  piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fa24);
  uStack_2c = 0x1e5f270;
  (**(code **)(*piVar9 + 0x74))(piVar9,&stack0xffffffec);
  uStack_2c = 0x1e5f27d;
  System__UStrEqual(unaff_EBX,&UNK_01e5fa4c);
  fVar16 = in_ST0;
  if (!(bool)uVar13) {
    uStack_2c = 0x1e5f28f;
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fa24);
    uStack_2c = 0x1e5f297;
    (**(code **)(*piVar9 + 0x74))(piVar9,&stack0xffffffe8);
    uStack_2c = 0x1e5f2a4;
    System__UStrEqual(unaff_ESI,&UNK_01e5fa5c);
    uVar14 = false;
    fVar17 = in_ST0;
    fVar19 = in_ST1;
    fVar18 = in_ST2;
    fVar3 = in_ST3;
    fVar4 = in_ST4;
    fVar5 = in_ST5;
    fVar6 = in_ST6;
    if ((bool)uVar13) {
      uStack_2c = 0x1e5f2b2;
      piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fa6c);
      uStack_2c = 0x1e5f2b7;
      fVar16 = in_ST1;
      in_ST1 = in_ST2;
      in_ST2 = in_ST3;
      in_ST3 = in_ST4;
      in_ST4 = in_ST5;
      in_ST5 = in_ST6;
      in_ST6 = in_ST7;
      (**(code **)(*piVar9 + 0x5c))();
      uVar13 = in_ST0 == (float10)0.0;
      uVar14 = uVar13;
      fVar17 = fVar16;
      fVar19 = in_ST1;
      fVar18 = in_ST2;
      fVar3 = in_ST3;
      fVar4 = in_ST4;
      fVar5 = in_ST5;
      fVar6 = in_ST6;
      in_ST7 = in_ST6;
      if ((float10)0.0 < in_ST0) {
        uStack_2c = 0x1e5f2d0;
        piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fa9c);
        uStack_2c = 0x1e5f2d8;
        (**(code **)(*piVar9 + 0x74))(piVar9,&stack0xffffffe4);
        uStack_2c = 0x1e5f2e5;
        System__UStrEqual(unaff_EDI,&UNK_01e5fa4c);
        uVar14 = false;
        fVar17 = fVar16;
        fVar19 = in_ST1;
        fVar18 = in_ST2;
        fVar3 = in_ST3;
        fVar4 = in_ST4;
        fVar5 = in_ST5;
        fVar6 = in_ST6;
        if ((bool)uVar13) goto LAB_01e5f357;
      }
    }
    in_ST6 = in_ST7;
    in_ST5 = fVar6;
    in_ST4 = fVar5;
    in_ST3 = fVar4;
    in_ST2 = fVar3;
    in_ST1 = fVar18;
    fVar16 = fVar19;
    uStack_2c = 0x1e5f2f3;
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fa24);
    uStack_2c = 0x1e5f2fb;
    (**(code **)(*piVar9 + 0x74))(piVar9,&puStack_20);
    uStack_2c = 0x1e5f308;
    System__UStrEqual(puStack_20,&UNK_01e5fa5c);
    if (!(bool)uVar14) goto LAB_01e5f983;
    uStack_2c = 0x1e5f31a;
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fac0);
    uStack_2c = 0x1e5f31f;
    (**(code **)(*piVar9 + 0x5c))();
    uVar13 = fVar17 == (float10)0.0;
    if (fVar17 <= (float10)0.0) goto LAB_01e5f983;
    uStack_2c = 0x1e5f33c;
    in_ST7 = in_ST6;
    piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fa9c);
    uStack_2c = 0x1e5f344;
    (**(code **)(*piVar9 + 0x74))(piVar9,&puStack_24);
    uStack_2c = 0x1e5f351;
    System__UStrEqual(puStack_24,&UNK_01e5faec);
    if (!(bool)uVar13) goto LAB_01e5f983;
  }
LAB_01e5f357:
  uStack_2c = 0x1e5f361;
  System__UStrLAsg(&uStack_c,0);
  uStack_2c = 0x1e5f36e;
  piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fafc);
  uStack_2c = 0x1e5f373;
  (**(code **)(*piVar9 + 0x5c))();
  fVar17 = in_ST7;
  if ((float10)0.0 < fVar16) {
    uStack_2c = 0x1e5f38c;
    piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fafc);
    uStack_2c = 0x1e5f394;
    (**(code **)(*piVar9 + 0x74))(piVar9,&uStack_28);
    uStack_2c = 0x1e5f3a4;
    System__UStrCat3(&uStack_c,&UNK_01e5fb18,uStack_28);
  }
  uStack_2c = 0;
  uStack_30 = 1;
  uStack_34 = 0x1e5f3b4;
  piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fafc);
  uStack_34 = 0x1e5f3bc;
  (**(code **)(*piVar9 + 0x74))(piVar9,&uStack_2c);
  uStack_34 = 0x1e5f3c9;
  TD_Stok_LimitHareketTopla(iStack_8,uStack_2c,uStack_c);
  uStack_34 = 0x1e5f3db;
  (**(code **)(**(int **)(iStack_8 + 0x84) + 0x1a8))(*(int **)(iStack_8 + 0x84),1);
  uStack_34 = 0x1e5f3e8;
  TJvMemoryData_EmptyTable(*(undefined4 *)(iStack_8 + 0x84));
  *(undefined1 *)(iStack_8 + 0x6c8) = 1;
  uStack_34 = 0x1e5f3f8;
  TDataSet_First(param_2);
  while (uVar13 = *(char *)(param_2 + 0xa5) == '\0', (bool)uVar13) {
    uStack_34 = 0x1e5f402;
    cVar7 = AnaFormU_DepoKullan();
    if (cVar7 == '\0') {
      uStack_34 = 0;
      uStack_3c = (double)CONCAT44(0x1e5f4c1,(undefined4)uStack_3c);
      piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fafc);
      uStack_3c = (double)CONCAT44(0x1e5f4c6,(undefined4)uStack_3c);
      (**(code **)(*piVar9 + 0x5c))();
      uStack_3c = (double)CONCAT44(0x1e5f4d1,(undefined4)uStack_3c);
      Variants__VarFromReal(auStack_90);
      uStack_3c = (double)CONCAT44(0x1e5f4ec,(undefined4)uStack_3c);
      cVar7 = (**(code **)(**(int **)(*piVar12 + 0x84) + 0x298))
                        (*(int **)(*piVar12 + 0x84),&UNK_01e5fb94,auStack_90);
      if (cVar7 == '\0') {
        uStack_3c = (double)CONCAT44(0x1e5f50c,(undefined4)uStack_3c);
        TDataSet_Append(*(undefined4 *)(*piVar12 + 0x84));
      }
      else {
        uStack_3c = (double)CONCAT44(0x1e5f4fd,(undefined4)uStack_3c);
        TDataSet_Edit(*(undefined4 *)(*piVar12 + 0x84));
      }
    }
    else {
      uStack_34 = 0;
      uStack_3c = (double)CONCAT44(0x1e5f41e,(undefined4)uStack_3c);
      piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fafc);
      uStack_3c = (double)CONCAT44(0x1e5f423,(undefined4)uStack_3c);
      (**(code **)(*piVar9 + 0x5c))();
      uStack_3c = (double)CONCAT44(0x1e5f42b,(undefined4)uStack_3c);
      Variants__VarFromReal(auStack_78 + 3);
      uStack_3c._4_4_ = piVar12;
      uStack_5c = (double)CONCAT44(uStack_5c._4_4_,auStack_78[3]);
      *(undefined4 *)((int)&uStack_5c + (uint)bVar15 * -8 + 4) = auStack_78[(uint)bVar15 * -2 + 4];
      piVar12 = uStack_3c._4_4_;
      *(undefined4 *)(&uStack_54 + (-(uint)bVar15 - (uint)bVar15)) =
           *(undefined4 *)(&uStack_64 + (-(uint)bVar15 - (uint)bVar15));
      *(undefined4 *)
       ((int)(&uStack_54 + (-(uint)bVar15 - (uint)bVar15)) + ((uint)bVar15 * -2 + 1) * 4) =
           *(undefined4 *)
            ((int)(&uStack_64 + (-(uint)bVar15 - (uint)bVar15)) + ((uint)bVar15 * -2 + 1) * 4);
      uStack_3c = (double)CONCAT44(0x1e5f444,(undefined4)uStack_3c);
      piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fb44);
      uStack_3c = (double)CONCAT44(0x1e5f44c,(undefined4)uStack_3c);
      (**(code **)(*piVar9 + 0x74))(piVar9,&uStack_80);
      uStack_3c = (double)CONCAT44(0x1e5f457,(undefined4)uStack_3c);
      Variants__VarFromUStr(&uStack_7c,uStack_80);
      uStack_3c._4_4_ = piVar12;
      uStack_4c = (double)CONCAT44(uStack_4c._4_4_,uStack_7c);
      *(undefined4 *)((int)&uStack_4c + (uint)bVar15 * -8 + 4) = auStack_78[(uint)bVar15 * -2];
      piVar12 = uStack_3c._4_4_;
      *(undefined4 *)(&uStack_44 + (-(uint)bVar15 - (uint)bVar15)) =
           auStack_78[(uint)bVar15 * -2 + (uint)bVar15 * -2 + 1];
      *(undefined4 *)
       ((int)(&uStack_44 + (-(uint)bVar15 - (uint)bVar15)) + ((uint)bVar15 * -2 + 1) * 4) =
           (auStack_78 + (uint)bVar15 * -2 + (uint)bVar15 * -2 + 1)[(uint)bVar15 * -2 + 1];
      uStack_3c = (double)CONCAT44(0x1e5f473,(undefined4)uStack_3c);
      Variants_VarArrayOf(&uStack_5c,1,&uStack_3c);
      uStack_3c = (double)CONCAT44(0x1e5f48b,(undefined4)uStack_3c);
      cVar7 = (**(code **)(**(int **)(*piVar12 + 0x84) + 0x298))
                        (*(int **)(*piVar12 + 0x84),&UNK_01e5fb64,&uStack_3c);
      if (cVar7 == '\0') {
        uStack_3c = (double)CONCAT44(0x1e5f4ab,(undefined4)uStack_3c);
        TDataSet_Append(*(undefined4 *)(*piVar12 + 0x84));
      }
      else {
        uStack_3c = (double)CONCAT44(0x1e5f49c,(undefined4)uStack_3c);
        TDataSet_Edit(*(undefined4 *)(*piVar12 + 0x84));
      }
    }
    uStack_3c = (double)CONCAT44(0x1e5f518,(undefined4)uStack_3c);
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fafc);
    uStack_3c = (double)CONCAT44(0x1e5f51d,(undefined4)uStack_3c);
    (**(code **)(*piVar9 + 0x5c))();
    uStack_3c = (double)in_ST1;
    uStack_44 = (double)CONCAT44(0x1e5f534,(undefined4)uStack_44);
    fVar19 = fVar17;
    (**(code **)(**(int **)(*piVar12 + 0xac) + 0xcc))();
    uStack_44 = (double)CONCAT44(0x1e5f541,(undefined4)uStack_44);
    piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fb44);
    uStack_44 = (double)CONCAT44(0x1e5f54c,(undefined4)uStack_44);
    (**(code **)(*piVar9 + 0x74))(piVar9,&uStack_94);
    uStack_44 = (double)CONCAT44(0x1e5f562,(undefined4)uStack_44);
    (**(code **)(**(int **)(*piVar12 + 0x118) + 0xe4))(*(int **)(*piVar12 + 0x118),uStack_94);
    uStack_44 = (double)CONCAT44(0x1e5f56e,(undefined4)uStack_44);
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fbb4);
    uStack_44 = (double)CONCAT44(0x1e5f579,(undefined4)uStack_44);
    (**(code **)(*piVar9 + 0x74))(piVar9,&uStack_98);
    uStack_44 = (double)CONCAT44(0x1e5f58f,(undefined4)uStack_44);
    (**(code **)(**(int **)(*piVar12 + 0x88) + 0xe4))(*(int **)(*piVar12 + 0x88),uStack_98);
    uStack_44 = (double)CONCAT44(0x1e5f59b,(undefined4)uStack_44);
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fbd4);
    uStack_44 = (double)CONCAT44(0x1e5f5a6,(undefined4)uStack_44);
    (**(code **)(*piVar9 + 0x74))(piVar9,&uStack_9c);
    uStack_44 = (double)CONCAT44(0x1e5f5bc,(undefined4)uStack_44);
    (**(code **)(**(int **)(*piVar12 + 0x8c) + 0xe4))(*(int **)(*piVar12 + 0x8c),uStack_9c);
    uStack_44 = (double)CONCAT44(0x1e5f5c8,(undefined4)uStack_44);
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fa24);
    uStack_44 = (double)CONCAT44(0x1e5f5d3,(undefined4)uStack_44);
    (**(code **)(*piVar9 + 0x74))(piVar9,&uStack_a0);
    uStack_44 = (double)CONCAT44(0x1e5f5e9,(undefined4)uStack_44);
    (**(code **)(**(int **)(*piVar12 + 0x90) + 0xe4))(*(int **)(*piVar12 + 0x90),uStack_a0);
    uStack_44 = (double)CONCAT44(&stack0xfffffffc,(undefined4)uStack_44);
    uStack_44._0_4_ = 0x1e5f5fd;
    uStack_44._4_4_ = &stack0xfffffffc;
    (**(code **)(**(int **)(*piVar12 + 0x118) + 0x74))(*(int **)(*piVar12 + 0x118),&uStack_a4);
    uStack_44._0_4_ = uStack_a4;
    uStack_4c = (double)CONCAT44(0x1e5f611,(undefined4)uStack_4c);
    uVar10 = (**(code **)(**(int **)(*piVar12 + 0xac) + 100))();
    uVar1 = (undefined4)uStack_44;
    uStack_44 = (double)CONCAT44(uStack_44._4_4_,0x1e5f61c);
    cVar7 = D_StokU_LimitLocate(uVar10,1,uVar1);
    uVar1 = uStack_44._4_4_;
    fVar16 = in_ST2;
    if (cVar7 != '\0') {
      uStack_44 = (double)CONCAT44(0x1e5f636,(undefined4)uStack_44);
      piVar9 = (int *)TFields_GetField(*(undefined4 *)(*(int *)(*piVar12 + 0x11c) + 0x34),3,uVar1);
      uStack_44 = (double)CONCAT44(0x1e5f63b,(undefined4)uStack_44);
      fVar16 = in_ST3;
      in_ST3 = in_ST4;
      in_ST4 = in_ST5;
      in_ST5 = in_ST6;
      in_ST6 = in_ST7;
      in_ST7 = fVar17;
      fVar17 = fVar19;
      (**(code **)(*piVar9 + 0x5c))();
      uStack_44 = (double)in_ST2;
      uStack_4c = (double)CONCAT44(0x1e5f652,(undefined4)uStack_4c);
      fVar19 = fVar17;
      (**(code **)(**(int **)(*piVar12 + 0x94) + 0xcc))();
    }
    uStack_44 = (double)CONCAT44(&stack0xfffffffc,(undefined4)uStack_44);
    uStack_44._0_4_ = 0x1e5f666;
    uStack_44._4_4_ = &stack0xfffffffc;
    (**(code **)(**(int **)(*piVar12 + 0x118) + 0x74))(*(int **)(*piVar12 + 0x118),&uStack_a8);
    uStack_44._0_4_ = uStack_a8;
    uStack_4c = (double)CONCAT44(0x1e5f67a,(undefined4)uStack_4c);
    uVar10 = (**(code **)(**(int **)(*piVar12 + 0xac) + 100))();
    uVar1 = (undefined4)uStack_44;
    uStack_44 = (double)CONCAT44(uStack_44._4_4_,0x1e5f685);
    cVar7 = D_StokU_LimitLocate(uVar10,2,uVar1);
    uVar1 = uStack_44._4_4_;
    fVar18 = fVar16;
    if (cVar7 != '\0') {
      iVar11 = **(int **)(*_DAT_026ccd80 + 0x56c);
      uStack_44 = (double)CONCAT44(0x1e5f69c,(undefined4)uStack_44);
      iVar11 = (**(code **)(iVar11 + 100))(*(int **)(*_DAT_026ccd80 + 0x56c),iVar11,uVar1);
      fVar18 = fVar16;
      if (iVar11 == 1) {
        uStack_44 = (double)CONCAT44(0x1e5f6b4,(undefined4)uStack_44);
        piVar9 = (int *)TFields_GetField(*(undefined4 *)(*(int *)(*piVar12 + 0x11c) + 0x34),3);
        uStack_44 = (double)CONCAT44(0x1e5f6b9,(undefined4)uStack_44);
        fVar18 = in_ST3;
        in_ST3 = in_ST4;
        in_ST4 = in_ST5;
        in_ST5 = in_ST6;
        in_ST6 = in_ST7;
        in_ST7 = fVar17;
        fVar17 = fVar19;
        (**(code **)(*piVar9 + 0x5c))();
        uStack_44 = (double)fVar16;
        uStack_4c = (double)CONCAT44(0x1e5f6d0,(undefined4)uStack_4c);
        fVar19 = fVar17;
        (**(code **)(**(int **)(*piVar12 + 0x98) + 0xcc))();
      }
    }
    uStack_44 = (double)CONCAT44(&stack0xfffffffc,(undefined4)uStack_44);
    uStack_44._0_4_ = 0x1e5f6e4;
    uStack_44._4_4_ = &stack0xfffffffc;
    (**(code **)(**(int **)(*piVar12 + 0x118) + 0x74))(*(int **)(*piVar12 + 0x118),&uStack_ac);
    uStack_44._0_4_ = uStack_ac;
    uStack_4c = (double)CONCAT44(0x1e5f6f8,(undefined4)uStack_4c);
    uVar10 = (**(code **)(**(int **)(*piVar12 + 0xac) + 100))();
    uVar1 = (undefined4)uStack_44;
    uStack_44 = (double)CONCAT44(uStack_44._4_4_,0x1e5f703);
    cVar7 = D_StokU_LimitLocate(uVar10,3,uVar1);
    uVar1 = uStack_44._4_4_;
    fVar16 = fVar18;
    if (cVar7 != '\0') {
      iVar11 = **(int **)(*_DAT_026ccd80 + 0xc18);
      uStack_44 = (double)CONCAT44(0x1e5f71a,(undefined4)uStack_44);
      iVar11 = (**(code **)(iVar11 + 100))(*(int **)(*_DAT_026ccd80 + 0xc18),iVar11,uVar1);
      fVar16 = fVar18;
      if (iVar11 == 1) {
        uStack_44 = (double)CONCAT44(0x1e5f732,(undefined4)uStack_44);
        piVar9 = (int *)TFields_GetField(*(undefined4 *)(*(int *)(*piVar12 + 0x11c) + 0x34),3);
        uStack_44 = (double)CONCAT44(0x1e5f737,(undefined4)uStack_44);
        fVar16 = in_ST3;
        in_ST3 = in_ST4;
        in_ST4 = in_ST5;
        in_ST5 = in_ST6;
        in_ST6 = in_ST7;
        in_ST7 = fVar17;
        fVar17 = fVar19;
        (**(code **)(*piVar9 + 0x5c))();
        uStack_44 = (double)fVar18;
        uStack_4c = (double)CONCAT44(0x1e5f74e,(undefined4)uStack_4c);
        fVar19 = fVar17;
        (**(code **)(**(int **)(*piVar12 + 0x6b8) + 0xcc))();
      }
    }
    uStack_44 = (double)CONCAT44(0x1e5f75b,(undefined4)uStack_44);
    (**(code **)(**(int **)(*piVar12 + 0x94) + 0x5c))();
    dStack_b4 = (double)fVar16;
    uStack_44 = (double)CONCAT44(0x1e5f76f,(undefined4)uStack_44);
    in_ST1 = fVar19;
    (**(code **)(**(int **)(*piVar12 + 0x98) + 0x5c))();
    fStack_c0 = (float10)dStack_b4 - in_ST3;
    uStack_44 = (double)CONCAT44(0x1e5f789,(undefined4)uStack_44);
    (**(code **)(**(int **)(*piVar12 + 0x6b8) + 0x5c))();
    uStack_44 = (double)(fStack_c0 + in_ST4);
    uStack_4c = (double)CONCAT44(0x1e5f7a8,(undefined4)uStack_4c);
    in_ST2 = in_ST1;
    in_ST3 = in_ST1;
    (**(code **)(**(int **)(*piVar12 + 0x9c) + 0xcc))();
    uStack_4c = (double)CONCAT44(0x1e5f7b4,(undefined4)uStack_4c);
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fa6c);
    uStack_4c = (double)CONCAT44(0x1e5f7b9,(undefined4)uStack_4c);
    (**(code **)(*piVar9 + 0x5c))();
    uStack_4c = (double)in_ST5;
    uStack_54 = (double)CONCAT44(0x1e5f7d0,(undefined4)uStack_54);
    in_ST4 = in_ST3;
    (**(code **)(**(int **)(*piVar12 + 0xa4) + 0xcc))();
    uStack_54 = (double)CONCAT44(0x1e5f7dc,(undefined4)uStack_54);
    piVar9 = (int *)TDataSet_FieldByName(param_2,&UNK_01e5fac0);
    uStack_54 = (double)CONCAT44(0x1e5f7e1,(undefined4)uStack_54);
    (**(code **)(*piVar9 + 0x5c))();
    uVar13 = &stack0x00000000 == (undefined1 *)0x54;
    uStack_54 = (double)in_ST6;
    uStack_5c = (double)CONCAT44(0x1e5f7f8,(undefined4)uStack_5c);
    in_ST5 = in_ST4;
    (**(code **)(**(int **)(*piVar12 + 0xa8) + 0xcc))();
    uStack_5c = (double)CONCAT44(0x1e5f805,(undefined4)uStack_5c);
    piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fa9c);
    uStack_5c = (double)CONCAT44(0x1e5f810,(undefined4)uStack_5c);
    (**(code **)(*piVar9 + 0x74))(piVar9,auStack_1858 + 0x5e5);
    uStack_5c = (double)CONCAT44(0x1e5f820,(undefined4)uStack_5c);
    System__UStrEqual(auStack_1858[0x5e5],&UNK_01e5fa4c);
    if ((bool)uVar13) {
      uStack_5c = (double)CONCAT44(0x1e5f82f,(undefined4)uStack_5c);
      piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fbf4);
      uStack_5c = (double)CONCAT44(0x1e5f834,(undefined4)uStack_5c);
      (**(code **)(*piVar9 + 0x5c))();
      uStack_5c = (double)in_ST7;
      uStack_64 = (double)CONCAT44(0x1e5f84b,(undefined4)uStack_64);
      in_ST6 = in_ST5;
      (**(code **)(**(int **)(*piVar12 + 0xb0) + 0xcc))();
    }
    else {
      uStack_5c = (double)CONCAT44(0x1e5f85a,(undefined4)uStack_5c);
      piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fbf4);
      uStack_5c = (double)CONCAT44(0x1e5f85f,(undefined4)uStack_5c);
      (**(code **)(*piVar9 + 0x5c))();
      uStack_5c = (double)(in_ST7 * (float10)-1.0);
      uStack_64 = (double)CONCAT44(0x1e5f87c,(undefined4)uStack_64);
      in_ST6 = in_ST5;
      (**(code **)(**(int **)(*piVar12 + 0xb0) + 0xcc))();
    }
    uStack_64 = (double)CONCAT44(0x1e5f889,(undefined4)uStack_64);
    (**(code **)(**(int **)(*piVar12 + 0x9c) + 0x5c))();
    dStack_b4 = (double)fVar17;
    uStack_64 = (double)CONCAT44(0x1e5f89d,(undefined4)uStack_64);
    in_ST7 = in_ST6;
    (**(code **)(**(int **)(*piVar12 + 0xb0) + 0x5c))();
    uStack_64 = (double)(fVar19 + (float10)dStack_b4);
    uStack_68 = 0x1e5f8ba;
    fVar17 = in_ST7;
    (**(code **)(**(int **)(*piVar12 + 0xb8) + 0xcc))();
    uStack_68 = 0x1e5f8ca;
    (**(code **)(**(int **)(*piVar12 + 0x84) + 0x2a4))();
    uStack_68 = 0x1e5f8d1;
    TDataSet_Next(param_2);
  }
  *(undefined1 *)(*piVar12 + 0x6c8) = 0;
  uStack_34 = 0x1e5f8f4;
  piVar9 = (int *)TDataSet_FieldByName(0,&UNK_01e5fa9c);
  uStack_34 = 0x1e5f8ff;
  (**(code **)(*piVar9 + 0x74))(piVar9,auStack_1858 + 0x5e4);
  uStack_34 = 0x1e5f90f;
  System__UStrEqual(auStack_1858[0x5e4],&UNK_01e5fa4c);
  uStack_34 = 0x1e5f919;
  K_StokLimitKontrolU_StokLimitleriniAyarla(uVar13,0);
  *(undefined2 *)(*_DAT_026cdad8 + 0x66) = 6;
  uStack_34 = 0x1e5f936;
  iVar11 = (**(code **)(**(int **)(*piVar12 + 0x84) + 0x17c))();
  if (0 < iVar11) {
    uStack_2c = 0;
    uStack_30 = 0xffffffff;
    uStack_34 = 0;
    uStack_3c = (double)CONCAT44(0x1e5f952,(undefined4)uStack_3c);
    Genel_FormGosterModal(&UNK_0199ae10,_DAT_026d0708,0);
    uStack_3c = (double)CONCAT44(0x1e5f961,(undefined4)uStack_3c);
    uVar8 = (**(code **)(*(int *)*_DAT_026d0708 + 0x110))();
    *(undefined2 *)(*_DAT_026cdad8 + 0x66) = uVar8;
    uVar1 = *_DAT_026d0708;
    *_DAT_026d0708 = 0;
    uStack_3c = (double)CONCAT44(0x1e5f983,(undefined4)uStack_3c);
    TObject_Free(uVar1);
  }
LAB_01e5f983:
  if (*(short *)(*_DAT_026cdad8 + 0x66) == 7) {
    uStack_2c = 0x1e5f996;
    SysUtils_Abort();
  }
  puVar2 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_01e5fa0e;
  puStack_24 = (undefined *)0x1e5f9b3;
  System__UStrArrayClr(auStack_1858 + 0x5e4,2,puVar2);
  puStack_24 = (undefined *)0x1e5f9c3;
  System__UStrArrayClr(&uStack_ac,7);
  puStack_24 = (undefined *)0x1e5f9ce;
  Variants__VarClr(auStack_90);
  puStack_24 = (undefined *)0x1e5f9d6;
  System__UStrClr(&uStack_80);
  puStack_24 = (undefined *)0x1e5f9e9;
  System__FinalizeArray(&uStack_7c,&UNK_00401304,2);
  puStack_24 = (undefined *)0x1e5f9f1;
  Variants__VarClr(&uStack_3c);
  puStack_24 = (undefined *)0x1e5f9fe;
  System__UStrArrayClr(&uStack_2c,7);
  puStack_24 = (undefined *)0x1e5fa06;
  System__UStrClr(&uStack_c);
  return;
}

