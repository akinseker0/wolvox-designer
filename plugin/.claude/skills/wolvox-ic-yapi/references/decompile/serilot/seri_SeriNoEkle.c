// K_SeriNoBulU_SeriNoEkle  entry=01b1c020  body=1944 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b1c020  K_SeriNoBulU.SeriNoEkle
//   0x40867c  System.@LStrAddRef
//   0x41d048  SysUtils.IntToStr
//   0x409a70  System.@UStrCopy
//   0x409764  System.@UStrCat3
//   0x6163b0  DB.TDataSet.FieldByName
//   0x1813724  WolvoxGenel.TSeriLot.GetIzlemeTipi
//   0x43a294  Variants.@VarFromInt
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x43f270  Variants.@VarCmpEQ
//   0x25fd6f0  DmGenelU.BirimleCarpBol
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x6052b8  DB.TFields.GetField
//   0x43a5cc  Variants.@VarFromUStr
//   0x617ce8  DB.TDataSet.Edit
//   0x617e34  DB.TDataSet.Append
//   0x616438  DB.TDataSet.FindField
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray
//   0x407e34  System.@LStrClr



void K_SeriNoBulU_SeriNoEkle(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,undefined2 param_6,int param_7)

{
  double dVar1;
  undefined2 uVar2;
  undefined1 *puVar3;
  float10 fVar4;
  char cVar5;
  int iVar6;
  int *piVar7;
  undefined4 uVar8;
  int iVar9;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  int iVar10;
  int *piVar11;
  undefined4 unaff_EDI;
  int *in_FS_OFFSET;
  undefined1 uVar12;
  float10 in_ST0;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 fVar16;
  undefined1 local_c8 [4];
  undefined1 local_c4 [4];
  undefined1 local_c0 [4];
  undefined1 local_bc [16];
  undefined1 local_ac [16];
  undefined4 local_9c;
  undefined4 local_98;
  undefined1 local_94 [16];
  undefined1 local_84 [16];
  undefined4 local_74;
  int local_70;
  int local_6c;
  int local_68;
  undefined4 local_64;
  undefined4 local_60;
  undefined2 local_5c;
  undefined4 local_54;
  undefined4 uStack_50;
  undefined2 uStack_4c;
  undefined4 uStack_48;
  undefined4 local_44;
  undefined1 *local_40;
  undefined1 *local_3c;
  int iStack_38;
  undefined4 local_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  int iStack_28;
  undefined2 local_24;
  undefined2 uStack_22;
  undefined1 *puStack_20;
  undefined2 uStack_1c;
  undefined2 uStack_1a;
  undefined8 local_14;
  undefined1 *puStack_10;
  undefined2 uStack_c;
  int local_8;
  
  iVar9 = 0x18;
  do {
    iVar9 = iVar9 + -1;
  } while (iVar9 != 0);
  uStack_1c = (undefined2)unaff_EDI;
  uStack_1a = (undefined2)((uint)unaff_EDI >> 0x10);
  puStack_20 = (undefined1 *)0x1b1c03e;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  iVar9 = local_8;
  piVar11 = (int *)(param_7 + -8);
  local_24 = 0xc7b8;
  uStack_22 = 0x1b1;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  puStack_20 = &stack0xfffffffc;
  uStack_2c = (undefined4 *)CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c);
  if (*(char *)(param_7 + -2) != '\0') {
    if (*(int *)(PTR_DAT_026cee3c + 4) == 0) {
      puStack_20 = &stack0xfffffffc;
      uStack_2c = (undefined4 *)CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c);
      if (*(int *)PTR_DAT_026cee3c != 0) {
LAB_01b1c07b:
        puStack_20 = &stack0xfffffffc;
        uStack_2c = (undefined4 *)CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c);
        if (*(int *)PTR_DAT_026cf868 != 0) {
          iVar10 = 0;
          if (local_8 != 0) {
            iVar10 = *(int *)(local_8 + -4);
          }
          uStack_2c._0_2_ = (undefined2)*(undefined4 *)(PTR_DAT_026cee3c + 4);
          uStack_2c._2_2_ = (undefined2)((uint)*(undefined4 *)(PTR_DAT_026cee3c + 4) >> 0x10);
          uStack_30._0_2_ = (undefined2)*(undefined4 *)PTR_DAT_026cee3c;
          uStack_30._2_2_ = (undefined2)((uint)*(undefined4 *)PTR_DAT_026cee3c >> 0x10);
          local_34 = 0x1b1c0a9;
          puStack_20 = &stack0xfffffffc;
          SysUtils_IntToStr(&local_68);
          local_6c = local_68;
          iVar6 = 0;
          if (local_68 != 0) {
            iVar6 = *(int *)(local_68 + -4);
          }
          uStack_2c = (undefined4 *)CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c);
          if (iVar6 <= iVar10) {
            local_6c = *(int *)PTR_DAT_026cf868;
            iVar10 = 0;
            if (local_6c != 0) {
              iVar10 = *(int *)(local_6c + -4);
            }
            iVar6 = 0;
            if (iVar9 != 0) {
              iVar6 = *(int *)(iVar9 + -4);
            }
            uStack_2c._0_2_ = (undefined2)*(undefined4 *)(PTR_DAT_026cee3c + 4);
            uStack_2c._2_2_ = (undefined2)((uint)*(undefined4 *)(PTR_DAT_026cee3c + 4) >> 0x10);
            uStack_30._0_2_ = (undefined2)*(undefined4 *)PTR_DAT_026cee3c;
            uStack_30._2_2_ = (undefined2)((uint)*(undefined4 *)PTR_DAT_026cee3c >> 0x10);
            local_34 = 0x1b1c0f0;
            SysUtils_IntToStr(&local_70);
            local_6c = local_70;
            iVar9 = 0;
            if (local_70 != 0) {
              iVar9 = *(int *)(local_70 + -4);
            }
            uStack_2c = &local_74;
            uStack_30._0_2_ = 0xc129;
            uStack_30._2_2_ = 0x1b1;
            System__UStrCopy(*(undefined4 *)PTR_DAT_026cf868,1,iVar10 - (iVar6 - iVar9));
            uStack_30._0_2_ = 0xc137;
            uStack_30._2_2_ = 0x1b1;
            System__UStrCat3(&local_8,local_74,local_8);
          }
        }
      }
    }
    else {
      puStack_20 = &stack0xfffffffc;
      uStack_2c = (undefined4 *)CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c);
      if (0 < *(int *)(PTR_DAT_026cee3c + 4)) goto LAB_01b1c07b;
    }
  }
  uStack_30._0_2_ = 0xc149;
  uStack_30._2_2_ = 0x1b1;
  piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"IZLEME_TIPI");
  uStack_30._0_2_ = 0xc14e;
  uStack_30._2_2_ = 0x1b1;
  uVar8 = (**(code **)(*piVar7 + 100))();
  uStack_30._0_2_ = 0xc15a;
  uStack_30._2_2_ = 0x1b1;
  cVar5 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar8);
  if (cVar5 == '\x02') {
    _local_14 = in_ST0;
    fVar13 = in_ST1;
    fVar14 = in_ST2;
    fVar15 = in_ST3;
    fVar4 = in_ST4;
    if (*(float10 *)(param_7 + 0x14) == (float10)-999.0) {
      uVar12 = 1;
      uStack_30._0_2_ = 0xc187;
      uStack_30._2_2_ = 0x1b1;
      fVar16 = in_ST6;
      Variants__VarFromInt(local_94,0,1);
      uStack_30 = local_94;
      local_34 = 0;
      iStack_38 = 0;
      local_3c = local_84;
      local_40 = (undefined1 *)0x1b1c1a8;
      piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"BLSTKODU");
      local_40 = (undefined1 *)0x1b1c1ad;
      local_34 = (**(code **)(*piVar7 + 0x68))();
      uStack_30._0_2_ = (undefined2)extraout_EDX;
      uStack_30._2_2_ = (undefined2)((uint)extraout_EDX >> 0x10);
      iStack_38 = 0x1b1c1ba;
      SysUtils_IntToStr(&local_9c);
      uStack_30._0_2_ = 0xc1d0;
      uStack_30._2_2_ = 0x1b1;
      System__UStrCat3(&local_98,L"SELECT LOT_PARCALANABILIR FROM STOK WHERE BLKODU=",local_9c);
      uStack_30._0_2_ = 0xc1ec;
      uStack_30._2_2_ = 0x1b1;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   local_98);
      uStack_30 = local_84;
      local_34 = 0x1b1c202;
      Variants__VarFromInt(local_ac,1,1);
      puVar3 = uStack_30;
      uStack_30._0_2_ = 0xc20e;
      uStack_30._2_2_ = 0x1b1;
      Variants__VarCmpEQ(puVar3,local_ac);
      if ((bool)uVar12) {
        uStack_30._0_2_ = 0x3fff;
        uStack_30._2_2_ = 0;
        local_34 = 0x80000000;
        iStack_38 = 0;
        local_3c = (undefined1 *)(uint)*(ushort *)(param_7 + 0x10);
        local_40 = *(undefined1 **)(param_7 + 0xc);
        uStack_2c._0_2_ = (undefined2)*(undefined4 *)(param_7 + 8);
        uStack_2c._2_2_ = (undefined2)((uint)*(undefined4 *)(param_7 + 8) >> 0x10);
        uStack_48 = 0x1b1c231;
        DmGenelU_BirimleCarpBol(0);
        iStack_38 = SUB104(in_ST0,0);
        local_34 = (undefined4)((unkuint10)in_ST0 >> 0x20);
        uStack_30._0_2_ = (undefined2)((unkuint10)in_ST0 >> 0x40);
        fVar13 = (float10)*(short *)PTR_DAT_026cdad4;
        uStack_2c._0_2_ = SUB102(fVar13,0);
        uStack_2c._2_2_ = (undefined2)((unkuint10)fVar13 >> 0x10);
        iStack_28 = (int)((unkuint10)fVar13 >> 0x20);
        local_24 = (undefined2)((unkuint10)fVar13 >> 0x40);
        uStack_48 = 0x1b1c254;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        *(float10 *)(param_7 + 0x14) = in_ST1;
        _local_14 = in_ST2;
        fVar13 = in_ST3;
        fVar14 = in_ST4;
        fVar15 = in_ST5;
        fVar4 = in_ST6;
        in_ST5 = fVar16;
      }
      else {
        *(undefined4 *)(param_7 + 0x14) = 0;
        *(undefined4 *)(param_7 + 0x18) = 0x80000000;
        *(undefined2 *)(param_7 + 0x1c) = 0xbfff;
        _local_14 = in_ST0;
        fVar13 = in_ST1;
        fVar14 = in_ST2;
        fVar15 = in_ST3;
        fVar4 = in_ST4;
      }
    }
    in_ST4 = in_ST5;
    in_ST3 = fVar4;
    in_ST2 = fVar15;
    in_ST1 = fVar14;
    in_ST0 = fVar13;
    if (*(float10 *)(param_7 + 0x14) == (float10)-1.0) {
      if ((float10)CONCAT28(param_6,CONCAT44(param_5,param_4)) <= (float10)0.0) {
        uStack_30._0_2_ = 0xc395;
        uStack_30._2_2_ = 0x1b1;
        piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"BAKIYE");
        uStack_30._0_2_ = 0xc39a;
        uStack_30._2_2_ = 0x1b1;
        (**(code **)(*piVar7 + 0x5c))();
      }
      else {
        uStack_30._0_2_ = 0xc32c;
        uStack_30._2_2_ = 0x1b1;
        piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"BAKIYE");
        uStack_30._0_2_ = 0xc331;
        uStack_30._2_2_ = 0x1b1;
        (**(code **)(*piVar7 + 0x5c))();
        if ((float10)CONCAT28(param_6,CONCAT44(param_5,param_4)) <= _local_14) {
          local_64 = param_4;
          local_60 = param_5;
          local_5c = param_6;
        }
        else {
          local_54 = SUB104(_local_14,0);
          local_64 = local_54;
          uStack_50 = (undefined4)((unkuint10)_local_14 >> 0x20);
          local_60 = uStack_50;
          uStack_4c = (undefined2)((unkuint10)_local_14 >> 0x40);
          local_5c = uStack_4c;
        }
        local_14 = CONCAT44(local_60,local_64);
        _local_14 = (float10)CONCAT28(local_5c,local_14);
      }
    }
    else {
      uStack_30._0_2_ = 0xc29a;
      uStack_30._2_2_ = 0x1b1;
      piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"BAKIYE");
      uStack_30._0_2_ = 0xc29f;
      uStack_30._2_2_ = 0x1b1;
      (**(code **)(*piVar7 + 0x5c))();
      local_24 = SUB102(_local_14,0);
      uStack_22 = (undefined2)((unkuint10)_local_14 >> 0x10);
      puStack_20 = (undefined1 *)((unkuint10)_local_14 >> 0x20);
      uStack_1c = (undefined2)((unkuint10)_local_14 >> 0x40);
      local_34 = *(undefined4 *)(param_7 + 0x14);
      local_40 = *(undefined1 **)(param_7 + 0x18);
      uStack_30._0_2_ = SUB42(local_40,0);
      uStack_30._2_2_ = (undefined2)((uint)local_40 >> 0x10);
      uVar2 = *(undefined2 *)(param_7 + 0x1c);
      uStack_2c = (undefined4 *)CONCAT22(uStack_2c._2_2_,uVar2);
      local_44 = local_34;
      if (_local_14 <
          (float10)CONCAT28(uVar2,CONCAT26(uStack_30._2_2_,*(undefined6 *)(param_7 + 0x14)))) {
        local_40 = puStack_20;
        local_44 = SUB104(_local_14,0);
        uVar2 = uStack_1c;
      }
      local_3c = (undefined1 *)CONCAT22(local_3c._2_2_,uVar2);
      local_14 = CONCAT44(local_40,local_44);
      _local_14 = (float10)CONCAT28(uVar2,local_14);
    }
  }
  else {
    _local_14 = (float10)CONCAT28(0x3fff,0x8000000000000000);
  }
  if (*(short *)(param_7 + 0x22) != 0) {
    if (*(short *)(param_7 + 0x22) == 0) goto LAB_01b1c741;
    uStack_30._0_2_ = 0xc3dc;
    uStack_30._2_2_ = 0x1b1;
    piVar7 = (int *)TFields_GetField(*(undefined4 *)(*(int *)(*piVar11 + 0x3a0) + 0x34),0);
    uStack_30._0_2_ = 0xc3e1;
    uStack_30._2_2_ = 0x1b1;
    local_34 = (**(code **)(*piVar7 + 0x68))();
    uStack_30._0_2_ = (undefined2)extraout_EDX_00;
    uStack_30._2_2_ = (undefined2)((uint)extraout_EDX_00 >> 0x10);
    iStack_38 = param_7 + -1;
    local_3c = (undefined1 *)0x1b1c3fa;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"IZLEME_TIPI");
    local_3c = (undefined1 *)0x1b1c3ff;
    uVar8 = (**(code **)(*piVar7 + 100))();
    local_3c = (undefined1 *)0x1b1c40b;
    local_3c = (undefined1 *)TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar8);
    local_40 = (undefined1 *)0x1b1c41d;
    cVar5 = (**(code **)(param_7 + 0x20))(*(undefined4 *)(param_7 + 0x24),local_8,&stack0xffffffec);
    if (cVar5 == '\0') goto LAB_01b1c741;
  }
  *(undefined1 *)(param_7 + -1) = 1;
  uStack_30._0_2_ = 0xc43e;
  uStack_30._2_2_ = 0x1b1;
  piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"IZLEME_TIPI");
  uStack_30._0_2_ = 0xc443;
  uStack_30._2_2_ = 0x1b1;
  uVar8 = (**(code **)(*piVar7 + 100))();
  uStack_30._0_2_ = 0xc44f;
  uStack_30._2_2_ = 0x1b1;
  cVar5 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar8);
  if (cVar5 == '\x02') {
    uStack_30._0_2_ = 0;
    uStack_30._2_2_ = 0;
    local_34 = 0x1b1c469;
    Variants__VarFromUStr(local_bc,local_8);
    local_34 = 0x1b1c484;
    cVar5 = (**(code **)(**(int **)(*piVar11 + 0x3cc) + 0x298))
                      (*(int **)(*piVar11 + 0x3cc),L"SERINO",local_bc);
    if (cVar5 == '\0') goto LAB_01b1c497;
    uStack_30._0_2_ = 0xc495;
    uStack_30._2_2_ = 0x1b1;
    TDataSet_Edit(*(undefined4 *)(*piVar11 + 0x3cc));
  }
  else {
LAB_01b1c497:
    uStack_30._0_2_ = 0xc4a4;
    uStack_30._2_2_ = 0x1b1;
    TDataSet_Append(*(undefined4 *)(*piVar11 + 0x3cc));
  }
  uStack_30._0_2_ = 0xc4b6;
  uStack_30._2_2_ = 0x1b1;
  piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3cc),L"SERINO");
  uStack_30._0_2_ = 0xc4c1;
  uStack_30._2_2_ = 0x1b1;
  (**(code **)(*piVar7 + 0xe4))(piVar7,local_8);
  uStack_30._0_2_ = 0xc4d3;
  uStack_30._2_2_ = 0x1b1;
  iVar9 = TDataSet_FindField(*(undefined4 *)(*piVar11 + 0x3cc),L"ANA_SERINO");
  if (iVar9 != 0) {
    uStack_30._0_2_ = 0xc4e9;
    uStack_30._2_2_ = 0x1b1;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3ac),L"ANA_SERINO");
    uStack_30._0_2_ = 0xc4f4;
    uStack_30._2_2_ = 0x1b1;
    (**(code **)(*piVar7 + 0x74))(piVar7,local_c0);
    uStack_30._0_2_ = local_c0._0_2_;
    uStack_30._2_2_ = local_c0._2_2_;
    local_34 = 0x1b1c50d;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3cc),L"ANA_SERINO");
    uVar8 = CONCAT22(uStack_30._2_2_,(undefined2)uStack_30);
    uStack_30._0_2_ = 0xc516;
    uStack_30._2_2_ = 0x1b1;
    (**(code **)(*piVar7 + 0xe4))(piVar7,uVar8);
  }
  uStack_30._0_2_ = 0xc528;
  uStack_30._2_2_ = 0x1b1;
  iVar9 = TDataSet_FindField(*(undefined4 *)(*piVar11 + 0x3cc),L"OZEL_KODU");
  if (iVar9 != 0) {
    uStack_30._0_2_ = 0xc53e;
    uStack_30._2_2_ = 0x1b1;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3ac),L"OZEL_KODU");
    uStack_30._0_2_ = 0xc549;
    uStack_30._2_2_ = 0x1b1;
    (**(code **)(*piVar7 + 0x74))(piVar7,local_c4);
    uStack_30._0_2_ = local_c4._0_2_;
    uStack_30._2_2_ = local_c4._2_2_;
    local_34 = 0x1b1c562;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3cc),L"OZEL_KODU");
    uVar8 = CONCAT22(uStack_30._2_2_,(undefined2)uStack_30);
    uStack_30._0_2_ = 0xc56b;
    uStack_30._2_2_ = 0x1b1;
    (**(code **)(*piVar7 + 0xe4))(piVar7,uVar8);
  }
  uStack_30._0_2_ = 0xc57d;
  uStack_30._2_2_ = 0x1b1;
  iVar9 = TDataSet_FindField(*(undefined4 *)(*piVar11 + 0x3cc),L"ACIKLAMA");
  if (iVar9 != 0) {
    uStack_30._0_2_ = 0xc593;
    uStack_30._2_2_ = 0x1b1;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3ac),L"ACIKLAMA");
    uStack_30._0_2_ = 0xc59e;
    uStack_30._2_2_ = 0x1b1;
    (**(code **)(*piVar7 + 0x74))(piVar7,local_c8);
    uStack_30._0_2_ = local_c8._0_2_;
    uStack_30._2_2_ = local_c8._2_2_;
    local_34 = 0x1b1c5b7;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3cc),L"ACIKLAMA");
    uVar8 = CONCAT22(uStack_30._2_2_,(undefined2)uStack_30);
    uStack_30._0_2_ = 0xc5c0;
    uStack_30._2_2_ = 0x1b1;
    (**(code **)(*piVar7 + 0xe4))(piVar7,uVar8);
  }
  uStack_30._0_2_ = 0xc5d2;
  uStack_30._2_2_ = 0x1b1;
  iVar9 = TDataSet_FindField(*(undefined4 *)(*piVar11 + 0x3cc),L"SON_KULLANMA_TARIHI");
  fVar13 = in_ST0;
  fVar14 = in_ST1;
  if (iVar9 != 0) {
    uStack_30._0_2_ = 0xc5e8;
    uStack_30._2_2_ = 0x1b1;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3ac),L"SON_KULLANMA_TARIHI");
    uStack_30._0_2_ = 0xc5ed;
    uStack_30._2_2_ = 0x1b1;
    fVar14 = in_ST2;
    in_ST2 = in_ST3;
    (**(code **)(*piVar7 + 0x54))();
    fVar13 = in_ST1;
    if ((float10)0.0 < in_ST0) {
      uStack_30._0_2_ = 0xc60b;
      uStack_30._2_2_ = 0x1b1;
      piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3ac),L"SON_KULLANMA_TARIHI");
      uStack_30._0_2_ = 0xc610;
      uStack_30._2_2_ = 0x1b1;
      fVar13 = fVar14;
      fVar14 = in_ST2;
      in_ST2 = in_ST4;
      (**(code **)(*piVar7 + 0x54))();
      dVar1 = (double)in_ST1;
      local_34 = SUB84(dVar1,0);
      uStack_30._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_30._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
      iStack_38 = 0x1b1c629;
      piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3cc),L"SON_KULLANMA_TARIHI");
      iStack_38 = 0x1b1c631;
      (**(code **)(*piVar7 + 0xc4))();
    }
  }
  uStack_30._0_2_ = 0xc643;
  uStack_30._2_2_ = 0x1b1;
  iVar9 = TDataSet_FindField(*(undefined4 *)(*piVar11 + 0x3cc),L"URETIM_TARIHI");
  fVar15 = fVar13;
  if (iVar9 != 0) {
    uStack_30._0_2_ = 0xc659;
    uStack_30._2_2_ = 0x1b1;
    piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3ac),L"URETIM_TARIHI");
    uStack_30._0_2_ = 0xc65e;
    uStack_30._2_2_ = 0x1b1;
    (**(code **)(*piVar7 + 0x54))();
    fVar15 = fVar14;
    if ((float10)0.0 < fVar13) {
      uStack_30._0_2_ = 0xc67c;
      uStack_30._2_2_ = 0x1b1;
      piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3ac),L"URETIM_TARIHI");
      uStack_30._0_2_ = 0xc681;
      uStack_30._2_2_ = 0x1b1;
      fVar15 = in_ST2;
      (**(code **)(*piVar7 + 0x54))();
      dVar1 = (double)fVar14;
      local_34 = SUB84(dVar1,0);
      uStack_30._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_30._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
      iStack_38 = 0x1b1c69a;
      piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3cc),L"URETIM_TARIHI");
      iStack_38 = 0x1b1c6a2;
      (**(code **)(*piVar7 + 0xc4))();
    }
  }
  uStack_30._0_2_ = 0xc6b4;
  uStack_30._2_2_ = 0x1b1;
  piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3a0),L"IZLEME_TIPI");
  uStack_30._0_2_ = 0xc6b9;
  uStack_30._2_2_ = 0x1b1;
  uVar8 = (**(code **)(*piVar7 + 100))();
  uStack_30._0_2_ = 0xc6c5;
  uStack_30._2_2_ = 0x1b1;
  cVar5 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar8);
  if (cVar5 == '\x02') {
    iVar9 = *(int *)(*piVar11 + 0x3cc);
    if (*(char *)(iVar9 + 0xa1) == '\x03') {
      dVar1 = (double)_local_14;
      local_34 = SUB84(dVar1,0);
      uStack_30._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_30._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
      iStack_38 = 0x1b1c6f0;
      piVar7 = (int *)TDataSet_FieldByName(iVar9,L"MIKTARI");
      iStack_38 = 0x1b1c6f8;
      (**(code **)(*piVar7 + 0xcc))();
    }
    else {
      uStack_30._0_2_ = 0xc70c;
      uStack_30._2_2_ = 0x1b1;
      piVar7 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar11 + 0x3cc),L"MIKTARI");
      uStack_30._0_2_ = 0xc711;
      uStack_30._2_2_ = 0x1b1;
      (**(code **)(*piVar7 + 0x5c))();
      dVar1 = (double)(_local_14 + fVar15);
      local_34 = SUB84(dVar1,0);
      uStack_30._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_30._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
      iStack_38 = 0x1b1c729;
      piVar7 = (int *)TDataSet_FieldByName(iVar9,L"MIKTARI");
      iStack_38 = 0x1b1c731;
      (**(code **)(*piVar7 + 0xcc))();
    }
  }
  uStack_30._0_2_ = 0xc741;
  uStack_30._2_2_ = 0x1b1;
  (**(code **)(**(int **)(*piVar11 + 0x3cc) + 0x2a4))();
LAB_01b1c741:
  uVar8 = CONCAT22(uStack_22,local_24);
  *in_FS_OFFSET = (int)uStack_2c;
  local_24 = 0xc7bf;
  uStack_22 = 0x1b1;
  iStack_28 = 0x1b1c75e;
  System__LStrArrayClr(local_c8,3,uVar8);
  iStack_28 = 0x1b1c774;
  System__FinalizeArray(local_bc,&DAT_00401304,2);
  iStack_28 = 0x1b1c784;
  System__LStrArrayClr(&local_9c,2);
  iStack_28 = 0x1b1c79a;
  System__FinalizeArray(local_94,&DAT_00401304,2);
  iStack_28 = 0x1b1c7a7;
  System__LStrArrayClr(&local_74,2);
  iStack_28 = 0x1b1c7af;
  System__LStrClr(&local_68);
  iStack_28 = 0x1b1c7b7;
  System__LStrClr(&local_8);
  return;
}

