// K_MRPEmirleriU_MlytHesapla  entry=01c4ca80  body=2629 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1c4ca80  K_MRPEmirleriU.MlytHesapla
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x618880  DB.TDataSet.GotoBookmark
//   0x43a3dc  Variants.@VarFromInt64
//   0x616e34  DB.TDataSet.EnableControls
//   0x434f1c  Variants.@VarClr
//   0x40b2f0  System.@DynArrayClear
//   0x1c755c4  K_MRPEmirDsU.TK_MRPEmirDsF.EmirDt_DsAfterScroll
//   0x6179a4  DB.TDataSet.Last
//   0x6163b0  DB.TDataSet.FieldByName
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x617be8  DB.TDataSet.Next
//   0x617c18  DB.TDataSet.Prior
//   0x1ca8270  D_MRPU.TD_MRP.BirimFiyatiBul
//   0x1c4c508  K_MRPEmirleriU.FasonMaliyetiAl
//   0x1c7b5b0  K_MRPEmirDsU.TK_MRPEmirDsF.GetOrtalamaMaliyet
//   0x8f6828  uADCompDataSet.TADAggregates.GetItems
//   0x8f64ec  uADCompDataSet.TADAggregate.SetActive
//   0x8f6694  uADCompDataSet.TADAggregate.GetValue
//   0x17bbf94  AsGenelU.TAsGenelCmp.VarToFloat
//   0x1c52fd8  K_MRPEmirleriU.TK_MRPEmirleriF.GeriDonusumMaliyetHesapla
//   0x1c4c58c  K_MRPEmirleriU.GetStokKullanMaliyet
//   0x1c75458  K_MRPEmirDsU.TK_MRPEmirDsF.EmirDtSeriLotMlyEsl
//   0x617ce8  DB.TDataSet.Edit



void K_MRPEmirleriU_MlytHesapla(char param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5,
                 int param_6)

{
  double dVar1;
  bool bVar2;
  undefined2 uVar3;
  undefined2 uVar4;
  undefined *puVar5;
  char cVar6;
  int iVar7;
  undefined4 uVar8;
  int *piVar9;
  int iVar10;
  int extraout_EDX;
  undefined4 extraout_EDX_00;
  int extraout_EDX_01;
  undefined4 *puVar11;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 in_ST1;
  float10 fVar15;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  undefined1 local_f0 [16];
  float10 local_e0;
  float10 local_d4;
  float10 local_c8;
  undefined1 local_bc [16];
  float10 local_ac;
  double local_a0;
  undefined1 local_98 [16];
  int *local_88;
  undefined4 local_84;
  undefined4 uStack_80;
  undefined2 uStack_7c;
  undefined2 uStack_7a;
  undefined8 uStack_78;
  undefined4 uStack_70;
  undefined2 uStack_6c;
  undefined2 uStack_6a;
  undefined8 uStack_68;
  undefined4 uStack_60;
  undefined2 uStack_5c;
  undefined2 uStack_5a;
  undefined8 uStack_58;
  undefined2 uStack_50;
  undefined2 uStack_4e;
  undefined2 uStack_4c;
  undefined2 uStack_4a;
  undefined4 uStack_48;
  undefined2 local_44;
  undefined2 uStack_42;
  undefined4 uStack_40;
  undefined2 uStack_3c;
  undefined2 uStack_3a;
  undefined2 uStack_38;
  undefined2 uStack_36;
  int local_34;
  int iStack_30;
  undefined2 uStack_2c;
  undefined2 uStack_2a;
  undefined4 uStack_28;
  undefined *local_24;
  undefined4 uStack_20;
  undefined2 uStack_1c;
  undefined2 uStack_1a;
  undefined2 local_14;
  undefined2 uStack_12;
  undefined4 uStack_10;
  undefined2 uStack_c;
  undefined4 local_8;
  
  uStack_20 = &stack0xfffffffc;
  iVar10 = 0x1d;
  do {
    local_8 = 0;
    iVar10 = iVar10 + -1;
  } while (iVar10 != 0);
  uStack_1c = (undefined2)unaff_EDI;
  uStack_1a = (undefined2)((uint)unaff_EDI >> 0x10);
  puVar11 = (undefined4 *)(param_6 + -8);
  local_24 = &DAT_01c4d4c5;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  iVar10 = *(int *)(*(int *)(param_6 + -4) + 0xb20);
  local_88 = *(int **)(iVar10 + 0x424);
  uStack_2c = 0xcacd;
  uStack_2a = 0x1c4;
  TDataSet_DisableControls(local_88);
  uStack_2c = 0xcade;
  uStack_2a = 0x1c4;
  (**(code **)(*local_88 + 0x26c))(local_88,&local_8);
  uStack_2c = 0xcae9;
  uStack_2a = 0x1c4;
  TDataSet_First(local_88);
  do {
    if (*(char *)((int)local_88 + 0xa5) != '\0') {
      uStack_2c = 0xd438;
      uStack_2a = 0x1c4;
      TDataSet_GotoBookmark(local_88,local_8);
      uStack_2c = 0xd449;
      uStack_2a = 0x1c4;
      (**(code **)(*local_88 + 0x268))(local_88,local_8);
      uStack_2c = 0;
      uStack_2a = 0;
      iStack_30 = param_5;
      local_34 = param_4;
      uStack_38 = 0xd464;
      uStack_36 = 0x1c4;
      Variants__VarFromInt64(local_f0);
      iStack_30 = 0x1c4d47d;
      (**(code **)(**(int **)(iVar10 + 0x424) + 0x298))
                (*(int **)(iVar10 + 0x424),L"BLKODU",local_f0);
      iStack_30 = 0x1c4d488;
      TDataSet_EnableControls(local_88);
      puVar5 = local_24;
      *in_FS_OFFSET = CONCAT22(uStack_2a,uStack_2c);
      local_24 = &LAB_01c4d4cc;
      uStack_28 = 0x1c4d4a0;
      Variants__VarClr(local_f0,CONCAT22(uStack_2a,uStack_2c),puVar5);
      uStack_28 = 0x1c4d4ab;
      Variants__VarClr(local_bc);
      uStack_28 = 0x1c4d4b6;
      Variants__VarClr(local_98);
      uStack_28 = 0x1c4d4c4;
      System__DynArrayClear(&local_8,&DAT_0041648c);
      return;
    }
    uStack_2c = 0xcaf9;
    uStack_2a = 0x1c4;
    iVar7 = (**(code **)(**(int **)(iVar10 + 0x430) + 0x68))();
    if ((extraout_EDX == param_5) && (iVar7 == param_4)) {
      uStack_2c = 0xcb16;
      uStack_2a = 0x1c4;
      iVar7 = (**(code **)(**(int **)(iVar10 + 0x470) + 100))();
      uStack_2c = (undefined2)param_6;
      uVar3 = uStack_2c;
      uStack_2a = (undefined2)((uint)param_6 >> 0x10);
      uVar4 = uStack_2a;
      if ((iVar7 != 3) && (param_1 == '\0')) {
        iStack_30 = 0x1c4cb30;
        uVar8 = (**(code **)(**(int **)(iVar10 + 0x428) + 0x68))();
        uStack_2c = (undefined2)uVar8;
        uStack_2a = (undefined2)((uint)uVar8 >> 0x10);
        iStack_30 = 0x1c4cb39;
        uStack_28 = extraout_EDX_00;
        K_MRPEmirleriU_MlytHesapla(0);
      }
      local_24 = (undefined *)0x0;
      uStack_20._0_2_ = 0;
      uStack_20._2_2_ = 0;
      uStack_1c = 0;
      local_34 = 0;
      iStack_30 = 0;
      local_44 = 0;
      uStack_42 = 0;
      uStack_40 = 0;
      uStack_3c = 0;
      uStack_58._4_4_ = 0;
      uStack_50 = 0;
      uStack_4e = 0;
      uStack_4c = 0;
      uStack_78._4_4_ = 0;
      uStack_70 = 0;
      uStack_6c = 0;
      uStack_2c = 0xcb83;
      uStack_2a = 0x1c4;
      TK_MRPEmirDsF_EmirDt_DsAfterScroll(iVar10,*(undefined4 *)(iVar10 + 0x424));
      uStack_2c = 0xcb8e;
      uStack_2a = 0x1c4;
      TDataSet_Last(*(undefined4 *)(iVar10 + 0x4cc));
      while (*(char *)(*(int *)(iVar10 + 0x4cc) + 0xa4) == '\0') {
        uStack_2c = 0xcb9e;
        uStack_2a = 0x1c4;
        TDataSet_First(*(undefined4 *)(iVar10 + 0x500));
        while (*(char *)(*(int *)(iVar10 + 0x500) + 0xa5) == '\0') {
          uStack_2c = 0;
          uStack_2a = 0;
          iStack_30 = 0x1c4cbb6;
          local_34 = (**(code **)(**(int **)(iVar10 + 0x514) + 0x68))();
          uStack_38 = 0xcbc3;
          uStack_36 = 0x1c4;
          Variants__VarFromInt64(local_98);
          iStack_30 = 0x1c4cbd8;
          cVar6 = (**(code **)(*(int *)*puVar11 + 0x298))((int *)*puVar11,L"BLKODU",local_98);
          if (cVar6 != '\0') {
            uStack_2c = 0xcbec;
            uStack_2a = 0x1c4;
            piVar9 = (int *)TDataSet_FieldByName(*puVar11,L"ELEKTRIK_TUKETIMI");
            uStack_2c = 0xcbf1;
            uStack_2a = 0x1c4;
            (**(code **)(*piVar9 + 0x5c))();
            local_a0 = (double)in_ST0;
            uStack_2c = 0xcc03;
            uStack_2a = 0x1c4;
            fVar14 = in_ST7;
            (**(code **)(**(int **)(iVar10 + 0x528) + 0x5c))();
            local_ac = (in_ST1 / (float10)60.0) * (float10)local_a0;
            uStack_2c = 0xcc28;
            uStack_2a = 0x1c4;
            (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x6b0) + 0x5c))();
            in_ST2 = local_ac * in_ST2;
            local_34 = SUB104(in_ST2,0);
            iStack_30 = (int)((unkuint10)in_ST2 >> 0x20);
            uStack_2c = (undefined2)((unkuint10)in_ST2 >> 0x40);
            fVar12 = (float10)*(short *)PTR_DAT_026cd114;
            uStack_40 = SUB104(fVar12,0);
            uStack_3c = (undefined2)((unkuint10)fVar12 >> 0x20);
            uStack_3a = (undefined2)((unkuint10)fVar12 >> 0x30);
            uStack_38 = (undefined2)((unkuint10)fVar12 >> 0x40);
            local_44 = 0xcc53;
            uStack_42 = 0x1c4;
            fVar12 = fVar14;
            TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
            in_ST3 = (float10)CONCAT28(uStack_2c,CONCAT44(iStack_30,local_34)) + in_ST3;
            local_34 = SUB104(in_ST3,0);
            iStack_30 = (int)((unkuint10)in_ST3 >> 0x20);
            uStack_2c = (undefined2)((unkuint10)in_ST3 >> 0x40);
            local_44 = 0xcc68;
            uStack_42 = 0x1c4;
            fVar13 = fVar12;
            in_ST0 = fVar12;
            piVar9 = (int *)TDataSet_FieldByName(*puVar11,L"DOGALGAZ_TUKETIMI");
            local_44 = 0xcc6d;
            uStack_42 = 0x1c4;
            (**(code **)(*piVar9 + 0x5c))();
            local_a0 = (double)in_ST4;
            local_44 = 0xcc7f;
            uStack_42 = 0x1c4;
            in_ST1 = in_ST0;
            (**(code **)(**(int **)(iVar10 + 0x528) + 0x5c))();
            local_ac = (in_ST5 / (float10)60.0) * (float10)local_a0;
            local_44 = 0xcca4;
            uStack_42 = 0x1c4;
            (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x6b4) + 0x5c))();
            in_ST6 = local_ac * in_ST6;
            uStack_4c = SUB102(in_ST6,0);
            uStack_4a = (undefined2)((unkuint10)in_ST6 >> 0x10);
            uStack_48 = (undefined4)((unkuint10)in_ST6 >> 0x20);
            local_44 = (undefined2)((unkuint10)in_ST6 >> 0x40);
            fVar15 = (float10)*(short *)PTR_DAT_026cd114;
            uStack_58._0_4_ = SUB104(fVar15,0);
            uStack_58._4_4_ = (undefined4)((unkuint10)fVar15 >> 0x20);
            uStack_50 = (undefined2)((unkuint10)fVar15 >> 0x40);
            uStack_5c = 0xcccf;
            uStack_5a = 0x1c4;
            in_ST2 = in_ST1;
            TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
            in_ST7 = (float10)CONCAT28(uStack_2c,CONCAT44(iStack_30,local_34)) + in_ST7;
            local_34 = SUB104(in_ST7,0);
            iStack_30 = (int)((unkuint10)in_ST7 >> 0x20);
            uStack_2c = (undefined2)((unkuint10)in_ST7 >> 0x40);
            uStack_5c = 0xcce4;
            uStack_5a = 0x1c4;
            in_ST3 = in_ST2;
            in_ST4 = in_ST2;
            piVar9 = (int *)TDataSet_FieldByName(*puVar11,L"PERSONEL_MALIYETI");
            uStack_5c = 0xcce9;
            uStack_5a = 0x1c4;
            (**(code **)(*piVar9 + 0x5c))();
            local_a0 = (double)fVar14;
            uStack_5c = 0xccfb;
            uStack_5a = 0x1c4;
            in_ST5 = in_ST4;
            (**(code **)(**(int **)(iVar10 + 0x528) + 0x5c))();
            fVar12 = (fVar12 / (float10)60.0) * (float10)local_a0;
            uStack_1c = SUB102(fVar12,0);
            uStack_1a = (undefined2)((unkuint10)fVar12 >> 0x10);
            fVar12 = (float10)*(short *)PTR_DAT_026cd114;
            uStack_28 = SUB104(fVar12,0);
            local_24 = (undefined *)((unkuint10)fVar12 >> 0x20);
            uStack_20._0_2_ = (undefined2)((unkuint10)fVar12 >> 0x40);
            uStack_2c = 0xcd2a;
            uStack_2a = 0x1c4;
            TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
            fVar13 = (float10)CONCAT28(uStack_3c,CONCAT44(uStack_40,CONCAT22(uStack_42,local_44))) +
                     fVar13;
            local_44 = SUB102(fVar13,0);
            uStack_42 = (undefined2)((unkuint10)fVar13 >> 0x10);
            uStack_40 = (undefined4)((unkuint10)fVar13 >> 0x20);
            uStack_3c = (undefined2)((unkuint10)fVar13 >> 0x40);
            in_ST6 = in_ST5;
            in_ST7 = in_ST5;
          }
          uStack_2c = 0xcd3e;
          uStack_2a = 0x1c4;
          TDataSet_Next(*(undefined4 *)(iVar10 + 0x500));
        }
        uStack_2c = 0xcd5c;
        uStack_2a = 0x1c4;
        TDataSet_Prior(*(undefined4 *)(iVar10 + 0x4cc));
      }
      uStack_2c = 0xcd7a;
      uStack_2a = 0x1c4;
      (**(code **)(**(int **)(iVar10 + 0x448) + 0x5c))();
      if (in_ST0 <= (float10)0.0) {
        local_34 = 0;
        iStack_30 = 0;
        local_44 = 0;
        uStack_42 = 0;
        uStack_40 = 0;
        uStack_3c = 0;
      }
      else {
        uStack_2c = 0xcd95;
        uStack_2a = 0x1c4;
        (**(code **)(**(int **)(iVar10 + 0x448) + 0x5c))();
        local_ac = (float10)CONCAT28(uStack_2c,CONCAT44(iStack_30,local_34)) / in_ST1;
        uStack_2c = 0xcdac;
        uStack_2a = 0x1c4;
        in_ST1 = in_ST7;
        (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
        in_ST2 = local_ac * in_ST2;
        local_34 = SUB104(in_ST2,0);
        iStack_30 = (int)((unkuint10)in_ST2 >> 0x20);
        uStack_2c = (undefined2)((unkuint10)in_ST2 >> 0x40);
        fVar12 = (float10)*(short *)PTR_DAT_026cd114;
        uStack_40 = SUB104(fVar12,0);
        uStack_3c = (undefined2)((unkuint10)fVar12 >> 0x20);
        uStack_3a = (undefined2)((unkuint10)fVar12 >> 0x30);
        uStack_38 = (undefined2)((unkuint10)fVar12 >> 0x40);
        local_44 = 0xcdd7;
        uStack_42 = 0x1c4;
        in_ST2 = in_ST7;
        fVar12 = in_ST7;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        local_34 = SUB104(in_ST3,0);
        iStack_30 = (int)((unkuint10)in_ST3 >> 0x20);
        uStack_2c = (undefined2)((unkuint10)in_ST3 >> 0x40);
        local_44 = 0xcde6;
        uStack_42 = 0x1c4;
        in_ST3 = in_ST7;
        (**(code **)(**(int **)(iVar10 + 0x448) + 0x5c))();
        local_ac = (float10)CONCAT28(uStack_3c,CONCAT44(uStack_40,CONCAT22(uStack_42,local_44))) /
                   in_ST4;
        local_44 = 0xcdfd;
        uStack_42 = 0x1c4;
        in_ST4 = fVar12;
        (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
        uStack_1c = SUB102(local_ac * in_ST5,0);
        uStack_1a = (undefined2)((unkuint10)(local_ac * in_ST5) >> 0x10);
        fVar13 = (float10)*(short *)PTR_DAT_026cd114;
        uStack_28 = SUB104(fVar13,0);
        local_24 = (undefined *)((unkuint10)fVar13 >> 0x20);
        uStack_20._0_2_ = (undefined2)((unkuint10)fVar13 >> 0x40);
        uStack_2c = 0xce28;
        uStack_2a = 0x1c4;
        in_ST5 = fVar12;
        in_ST7 = fVar12;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        local_44 = SUB102(in_ST6,0);
        uStack_42 = (undefined2)((unkuint10)in_ST6 >> 0x10);
        uStack_40 = (undefined4)((unkuint10)in_ST6 >> 0x20);
        uStack_3c = (undefined2)((unkuint10)in_ST6 >> 0x40);
        in_ST6 = fVar12;
      }
      uStack_2c = 0xce51;
      uStack_2a = 0x1c4;
      in_ST0 = in_ST7;
      iVar7 = (**(code **)(**(int **)(iVar10 + 0x470) + 100))();
      if (iVar7 == 3) {
        uStack_2c = 0xce6c;
        uStack_2a = 0x1c4;
        fVar12 = in_ST6;
        TD_MRP_BirimFiyatiBul(*(undefined4 *)PTR_DAT_026cdde8,*(undefined4 *)(iVar10 + 0x424));
        local_14 = SUB102(in_ST1,0);
        uStack_12 = (undefined2)((unkuint10)in_ST1 >> 0x10);
        uStack_10 = (undefined4)((unkuint10)in_ST1 >> 0x20);
        uStack_c = (undefined2)((unkuint10)in_ST1 >> 0x40);
        uStack_2c = 0xce7b;
        uStack_2a = 0x1c4;
        fVar15 = in_ST0;
        iVar7 = (**(code **)(**(int **)(iVar10 + 0x4b0) + 0x68))();
        if (extraout_EDX_01 == 0) {
          if (iVar7 != 0) {
LAB_01c4ce89:
            iStack_30 = 0x1c4ce92;
            uStack_2c = uVar3;
            uStack_2a = uVar4;
            K_MRPEmirleriU_FasonMaliyetiAl();
            local_14 = SUB102(in_ST2,0);
            uStack_12 = (undefined2)((unkuint10)in_ST2 >> 0x10);
            uStack_10 = (undefined4)((unkuint10)in_ST2 >> 0x20);
            uStack_c = (undefined2)((unkuint10)in_ST2 >> 0x40);
            in_ST2 = in_ST3;
            in_ST3 = in_ST4;
            in_ST4 = in_ST5;
            in_ST5 = fVar12;
            fVar12 = in_ST7;
            in_ST7 = in_ST0;
            in_ST0 = fVar15;
          }
        }
        else if (0 < extraout_EDX_01) goto LAB_01c4ce89;
        uStack_2c = 0xcea2;
        uStack_2a = 0x1c4;
        (**(code **)(**(int **)(iVar10 + 0x43c) + 0x5c))();
        fVar13 = in_ST5;
        in_ST6 = fVar12;
        fVar14 = fVar15;
        if ((float10)0.0 < in_ST2) {
          uStack_2c = 0xcebd;
          uStack_2a = 0x1c4;
          in_ST6 = fVar15;
          (**(code **)(**(int **)(iVar10 + 0x444) + 0x5c))();
          local_a0 = (double)in_ST3;
          uStack_2c = 0xcecf;
          uStack_2a = 0x1c4;
          in_ST3 = in_ST7;
          (**(code **)(**(int **)(iVar10 + 0x43c) + 0x5c))();
          local_ac = (float10)CONCAT28(uStack_c,CONCAT44(uStack_10,CONCAT22(uStack_12,local_14))) *
                     ((float10)local_a0 / in_ST4);
          uStack_2c = 0xceec;
          uStack_2a = 0x1c4;
          in_ST4 = in_ST0;
          in_ST7 = in_ST6;
          (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
          in_ST5 = local_ac * in_ST5;
          uStack_1c = SUB102(in_ST5,0);
          uStack_1a = (undefined2)((unkuint10)in_ST5 >> 0x10);
          local_14 = (undefined2)((unkuint10)in_ST5 >> 0x40);
          fVar13 = (float10)*(short *)PTR_DAT_026cd114;
          uStack_28 = SUB104(fVar13,0);
          local_24 = (undefined *)((unkuint10)fVar13 >> 0x20);
          uStack_20._0_2_ = (undefined2)((unkuint10)fVar13 >> 0x40);
          uStack_2c = 0xcf17;
          uStack_2a = 0x1c4;
          in_ST0 = in_ST7;
          fVar14 = in_ST7;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          local_24 = SUB104(fVar12,0);
          uStack_20._0_2_ = (undefined2)((unkuint10)fVar12 >> 0x20);
          uStack_20._2_2_ = (undefined2)((unkuint10)fVar12 >> 0x30);
          uStack_1c = (undefined2)((unkuint10)fVar12 >> 0x40);
          fVar13 = fVar15;
        }
      }
      else {
        uStack_2c = 0xcf2b;
        uStack_2a = 0x1c4;
        iVar7 = (**(code **)(**(int **)(iVar10 + 0x4b0) + 100))();
        if (iVar7 < 1) {
          uStack_2c = 0xcf55;
          uStack_2a = 0x1c4;
          fVar12 = in_ST3;
          in_ST3 = in_ST4;
          in_ST4 = in_ST5;
          in_ST5 = in_ST6;
          in_ST6 = in_ST7;
          in_ST7 = in_ST0;
          TK_MRPEmirDsF_GetOrtalamaMaliyet(*(undefined4 *)(*(int *)(param_6 + -4) + 0xb20),L"ORTALAMA_MALIYET");
          uStack_2c = 0xcf67;
          uStack_2a = 0x1c4;
          local_ac = in_ST1;
          (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
          in_ST2 = local_ac * in_ST2;
          local_14 = SUB102(in_ST2,0);
          uStack_12 = (undefined2)((unkuint10)in_ST2 >> 0x10);
          uStack_10 = (undefined4)((unkuint10)in_ST2 >> 0x20);
          uStack_c = (undefined2)((unkuint10)in_ST2 >> 0x40);
          in_ST0 = in_ST7;
        }
        else {
          iStack_30 = 0x1c4cf38;
          fVar12 = in_ST2;
          uStack_2c = uVar3;
          uStack_2a = uVar4;
          K_MRPEmirleriU_FasonMaliyetiAl();
          local_14 = SUB102(in_ST1,0);
          uStack_12 = (undefined2)((unkuint10)in_ST1 >> 0x10);
          uStack_10 = (undefined4)((unkuint10)in_ST1 >> 0x20);
          uStack_c = (undefined2)((unkuint10)in_ST1 >> 0x40);
        }
        uStack_2c = 0xcf7e;
        uStack_2a = 0x1c4;
        fVar14 = in_ST0;
        (**(code **)(**(int **)(iVar10 + 0x43c) + 0x5c))();
        fVar13 = in_ST5;
        if ((float10)0.0 < fVar12) {
          uStack_2c = 0xcf95;
          uStack_2a = 0x1c4;
          fVar13 = in_ST0;
          in_ST0 = fVar14;
          (**(code **)(**(int **)(iVar10 + 0x444) + 0x5c))();
          local_a0 = (double)in_ST3;
          uStack_2c = 0xcfa7;
          uStack_2a = 0x1c4;
          in_ST3 = in_ST6;
          in_ST6 = fVar14;
          (**(code **)(**(int **)(iVar10 + 0x43c) + 0x5c))();
          fVar12 = (float10)CONCAT28(uStack_c,CONCAT44(uStack_10,CONCAT22(uStack_12,local_14))) *
                   ((float10)local_a0 / in_ST4);
          uStack_1c = SUB102(fVar12,0);
          uStack_1a = (undefined2)((unkuint10)fVar12 >> 0x10);
          local_14 = (undefined2)((unkuint10)fVar12 >> 0x40);
          fVar12 = (float10)*(short *)PTR_DAT_026cd114;
          uStack_28 = SUB104(fVar12,0);
          local_24 = (undefined *)((unkuint10)fVar12 >> 0x20);
          uStack_20._0_2_ = (undefined2)((unkuint10)fVar12 >> 0x40);
          uStack_2c = 0xcfd5;
          uStack_2a = 0x1c4;
          in_ST4 = in_ST7;
          in_ST7 = in_ST0;
          fVar14 = in_ST0;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          local_24 = SUB104(in_ST5,0);
          uStack_20._0_2_ = (undefined2)((unkuint10)in_ST5 >> 0x20);
          uStack_20._2_2_ = (undefined2)((unkuint10)in_ST5 >> 0x30);
          uStack_1c = (undefined2)((unkuint10)in_ST5 >> 0x40);
        }
      }
      fVar12 = in_ST3;
      if (param_1 != '\0') {
        uStack_2c = 0xcff2;
        uStack_2a = 0x1c4;
        fVar15 = fVar14;
        uVar8 = TADAggregates_GetItems(*(undefined4 *)(*(int *)(iVar10 + 0x40c) + 0x26c),0);
        uStack_2c = 0xcff9;
        uStack_2a = 0x1c4;
        TADAggregate_SetActive(uVar8,1);
        uStack_2c = 0;
        uStack_2a = 0;
        iStack_30 = 0;
        local_34 = 0;
        uStack_38 = 0xd012;
        uStack_36 = 0x1c4;
        uVar8 = TADAggregates_GetItems(*(undefined4 *)(*(int *)(iVar10 + 0x40c) + 0x26c),0);
        uStack_38 = 0xd01d;
        uStack_36 = 0x1c4;
        TADAggregate_GetValue(uVar8,local_bc);
        uStack_38 = 0xd02f;
        uStack_36 = 0x1c4;
        fVar12 = in_ST4;
        in_ST4 = fVar13;
        fVar13 = in_ST6;
        in_ST6 = in_ST7;
        in_ST7 = in_ST0;
        in_ST0 = fVar14;
        fVar14 = fVar15;
        TAsGenelCmp_VarToFloat(*(undefined4 *)PTR_DAT_026cdad8,local_bc);
        uStack_58._4_4_ = SUB104(in_ST3,0);
        uStack_50 = (undefined2)((unkuint10)in_ST3 >> 0x20);
        uStack_4e = (undefined2)((unkuint10)in_ST3 >> 0x30);
        uStack_4c = (undefined2)((unkuint10)in_ST3 >> 0x40);
        uStack_38 = 0xd046;
        uStack_36 = 0x1c4;
        uVar8 = TADAggregates_GetItems(*(undefined4 *)(*(int *)(iVar10 + 0x40c) + 0x26c),0);
        uStack_38 = 0xd04d;
        uStack_36 = 0x1c4;
        TADAggregate_SetActive(uVar8,1);
      }
      uStack_2c = 0xd058;
      uStack_2a = 0x1c4;
      iVar7 = (**(code **)(**(int **)(iVar10 + 0x470) + 100))();
      fVar15 = fVar12;
      if (iVar7 == 3) {
        uStack_2c = 0xd068;
        uStack_2a = 0x1c4;
        fVar15 = in_ST4;
        in_ST4 = fVar13;
        fVar13 = in_ST6;
        in_ST6 = in_ST7;
        in_ST7 = in_ST0;
        in_ST0 = fVar14;
        (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
        fVar12 = (float10)CONCAT28(uStack_c,CONCAT44(uStack_10,CONCAT22(uStack_12,local_14))) *
                 fVar12;
        local_14 = SUB102(fVar12,0);
        uStack_12 = (undefined2)((unkuint10)fVar12 >> 0x10);
        uStack_10 = (undefined4)((unkuint10)fVar12 >> 0x20);
        uStack_c = (undefined2)((unkuint10)fVar12 >> 0x40);
      }
      uStack_2c = 0;
      uStack_2a = 0;
      iStack_30 = 0;
      local_34 = 0;
      fVar12 = (float10)CONCAT28(uStack_4c,CONCAT26(uStack_4e,CONCAT24(uStack_50,uStack_58._4_4_)))
               + (float10)CONCAT28(uStack_3c,CONCAT44(uStack_40,CONCAT22(uStack_42,local_44))) +
                 (float10)(unkuint10)0 +
                 (float10)CONCAT28(uStack_1c,
                                   CONCAT26(uStack_20._2_2_,CONCAT24((undefined2)uStack_20,local_24)
                                           )) +
                 (float10)CONCAT28(uStack_c,CONCAT44(uStack_10,CONCAT22(uStack_12,local_14)));
      uStack_40 = SUB104(fVar12,0);
      uStack_3c = (undefined2)((unkuint10)fVar12 >> 0x20);
      uStack_3a = (undefined2)((unkuint10)fVar12 >> 0x30);
      uStack_38 = (undefined2)((unkuint10)fVar12 >> 0x40);
      local_44 = 0xd0a2;
      uStack_42 = 0x1c4;
      in_ST1 = in_ST0;
      TK_MRPEmirleriF_GeriDonusumMaliyetHesapla(*(undefined4 *)(param_6 + -4),1);
      local_84 = SUB104(fVar15,0);
      uStack_80 = (undefined4)((unkuint10)fVar15 >> 0x20);
      uStack_7c = (undefined2)((unkuint10)fVar15 >> 0x40);
      fVar15 = ((float10)CONCAT28(uStack_4c,CONCAT26(uStack_4e,CONCAT24(uStack_50,uStack_58._4_4_)))
               + (float10)CONCAT28(uStack_3c,CONCAT44(uStack_40,CONCAT22(uStack_42,local_44))) +
                 (float10)CONCAT28(uStack_2c,CONCAT44(iStack_30,local_34)) +
                 (float10)CONCAT28(uStack_1c,
                                   CONCAT26(uStack_20._2_2_,CONCAT24((undefined2)uStack_20,local_24)
                                           )) +
                 (float10)CONCAT28(uStack_c,CONCAT44(uStack_10,CONCAT22(uStack_12,local_14)))) -
               fVar15;
      uStack_68._4_4_ = SUB104(fVar15,0);
      uStack_60 = (undefined4)((unkuint10)fVar15 >> 0x20);
      uStack_5c = (undefined2)((unkuint10)fVar15 >> 0x40);
      local_44 = 0xd0d1;
      uStack_42 = 0x1c4;
      fVar12 = in_ST1;
      in_ST3 = in_ST1;
      (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
      if (in_ST4 == (float10)0.0) {
        uStack_68._4_4_ = 0;
        uStack_60 = 0;
        uStack_5c = 0;
      }
      else {
        local_44 = 0xd0e8;
        uStack_42 = 0x1c4;
        (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
        fVar13 = (float10)CONCAT28(uStack_5c,CONCAT44(uStack_60,uStack_68._4_4_)) / fVar13;
        uStack_4c = SUB102(fVar13,0);
        uStack_4a = (undefined2)((unkuint10)fVar13 >> 0x10);
        uStack_48 = (undefined4)((unkuint10)fVar13 >> 0x20);
        local_44 = (undefined2)((unkuint10)fVar13 >> 0x40);
        fVar13 = (float10)*(short *)PTR_DAT_026cd114;
        uStack_58._0_4_ = SUB104(fVar13,0);
        uStack_58._4_4_ = (undefined4)((unkuint10)fVar13 >> 0x20);
        uStack_50 = (undefined2)((unkuint10)fVar13 >> 0x40);
        uStack_5c = 0xd110;
        uStack_5a = 0x1c4;
        fVar13 = in_ST0;
        in_ST0 = in_ST3;
        fVar15 = in_ST3;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        uStack_5c = 0xd122;
        uStack_5a = 0x1c4;
        fVar14 = in_ST1;
        in_ST1 = in_ST3;
        local_ac = in_ST6;
        (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
        in_ST6 = fVar14;
        in_ST7 = local_ac * in_ST7;
        uStack_68._4_4_ = SUB104(in_ST7,0);
        uStack_60 = (undefined4)((unkuint10)in_ST7 >> 0x20);
        uStack_5c = (undefined2)((unkuint10)in_ST7 >> 0x40);
        in_ST7 = fVar12;
        fVar12 = fVar15;
        in_ST3 = fVar15;
      }
      local_44 = 0xd147;
      uStack_42 = 0x1c4;
      in_ST4 = in_ST3;
      (**(code **)(**(int **)(iVar10 + 0x458) + 0x5c))();
      in_ST5 = in_ST4;
      if (fVar13 <= (float10)0.0) {
        local_44 = 0xd23b;
        uStack_42 = 0x1c4;
        (**(code **)(**(int **)(iVar10 + 0xa50) + 0x5c))();
        bVar2 = (float10)0.0 < in_ST6;
        fVar13 = in_ST7;
        in_ST2 = fVar12;
        in_ST6 = in_ST5;
        if (bVar2) {
          uStack_48 = 0x1c4d252;
          fVar13 = in_ST0;
          in_ST0 = in_ST1;
          in_ST2 = in_ST3;
          in_ST3 = in_ST4;
          in_ST4 = in_ST5;
          local_44 = uVar3;
          uStack_42 = uVar4;
          K_MRPEmirleriU_GetStokKullanMaliyet(1);
          uStack_78._4_4_ = SUB104(in_ST7,0);
          uStack_70 = (undefined4)((unkuint10)in_ST7 >> 0x20);
          uStack_6c = (undefined2)((unkuint10)in_ST7 >> 0x40);
          local_44 = 0xd268;
          uStack_42 = 0x1c4;
          in_ST6 = in_ST5;
          cVar6 = TK_MRPEmirDsF_EmirDtSeriLotMlyEsl(*(undefined4 *)(*(int *)(param_6 + -4) + 0xb20));
          in_ST1 = fVar12;
          if (cVar6 == '\0') {
            local_44 = 0xd277;
            uStack_42 = 0x1c4;
            in_ST1 = in_ST4;
            (**(code **)(**(int **)(iVar10 + 0xa50) + 0x5c))();
            local_ac = (float10)CONCAT28(uStack_6c,CONCAT44(uStack_70,uStack_78._4_4_)) / fVar13;
            local_44 = 0xd28e;
            uStack_42 = 0x1c4;
            fVar13 = in_ST2;
            in_ST2 = in_ST5;
            (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
            in_ST0 = local_ac * in_ST0;
            local_34 = SUB104(in_ST0,0);
            iStack_30 = (int)((unkuint10)in_ST0 >> 0x20);
            uStack_2c = (undefined2)((unkuint10)in_ST0 >> 0x40);
            fVar14 = (float10)*(short *)PTR_DAT_026d0dd4;
            uStack_40 = SUB104(fVar14,0);
            uStack_3c = (undefined2)((unkuint10)fVar14 >> 0x20);
            uStack_3a = (undefined2)((unkuint10)fVar14 >> 0x30);
            uStack_38 = (undefined2)((unkuint10)fVar14 >> 0x40);
            local_44 = 0xd2b9;
            uStack_42 = 0x1c4;
            in_ST0 = in_ST3;
            in_ST3 = in_ST5;
            in_ST4 = in_ST5;
            TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
            uStack_78._4_4_ = SUB104(fVar12,0);
            uStack_70 = (undefined4)((unkuint10)fVar12 >> 0x20);
            uStack_6c = (undefined2)((unkuint10)fVar12 >> 0x40);
            in_ST6 = in_ST5;
          }
        }
      }
      else {
        local_44 = 0xd162;
        uStack_42 = 0x1c4;
        (**(code **)(**(int **)(iVar10 + 0xa50) + 0x5c))();
        if (in_ST6 <= (float10)0.0) {
          uStack_78._4_4_ = uStack_68._4_4_;
          uStack_70 = uStack_60;
          uStack_6c = uStack_5c;
          fVar13 = in_ST7;
          in_ST2 = fVar12;
          in_ST6 = in_ST5;
        }
        else {
          local_44 = 0xd17d;
          uStack_42 = 0x1c4;
          (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
          local_ac = (float10)CONCAT28(uStack_5c,CONCAT44(uStack_60,uStack_68._4_4_)) / in_ST7;
          local_44 = 0xd194;
          uStack_42 = 0x1c4;
          fVar14 = in_ST5;
          (**(code **)(**(int **)(iVar10 + 0x458) + 0x5c))();
          local_c8 = local_ac * in_ST0;
          uStack_48 = 0x1c4d1ae;
          in_ST0 = fVar14;
          local_44 = uVar3;
          uStack_42 = uVar4;
          K_MRPEmirleriU_GetStokKullanMaliyet(0);
          uVar8 = CONCAT22(uStack_42,local_44);
          local_d4 = local_c8 + in_ST1;
          iVar7 = **(int **)(iVar10 + 0x448);
          local_44 = 0xd1c9;
          uStack_42 = 0x1c4;
          in_ST2 = fVar14;
          (**(code **)(iVar7 + 0x5c))(*(int **)(iVar10 + 0x448),iVar7,uVar8);
          local_e0 = local_d4 / fVar12;
          local_44 = 0xd1e3;
          uStack_42 = 0x1c4;
          fVar12 = in_ST2;
          (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
          in_ST3 = local_e0 * in_ST3;
          local_34 = SUB104(in_ST3,0);
          iStack_30 = (int)((unkuint10)in_ST3 >> 0x20);
          uStack_2c = (undefined2)((unkuint10)in_ST3 >> 0x40);
          fVar13 = (float10)*(short *)PTR_DAT_026cd114;
          uStack_40 = SUB104(fVar13,0);
          uStack_3c = (undefined2)((unkuint10)fVar13 >> 0x20);
          uStack_3a = (undefined2)((unkuint10)fVar13 >> 0x30);
          uStack_38 = (undefined2)((unkuint10)fVar13 >> 0x40);
          local_44 = 0xd20e;
          uStack_42 = 0x1c4;
          in_ST3 = fVar12;
          in_ST6 = fVar12;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          uStack_78._4_4_ = SUB104(in_ST4,0);
          uStack_70 = (undefined4)((unkuint10)in_ST4 >> 0x20);
          uStack_6c = (undefined2)((unkuint10)in_ST4 >> 0x40);
          fVar13 = in_ST5;
          in_ST1 = fVar14;
          in_ST4 = fVar12;
          in_ST5 = in_ST6;
        }
      }
      local_44 = 0xd2c8;
      uStack_42 = 0x1c4;
      (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
      if (fVar13 <= (float10)0.0) {
        uStack_78._4_4_ = 0;
        uStack_70 = 0;
        uStack_6c = 0;
      }
      else {
        local_44 = 0xd2df;
        uStack_42 = 0x1c4;
        (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
        in_ST0 = (float10)CONCAT28(uStack_6c,CONCAT44(uStack_70,uStack_78._4_4_)) / in_ST0;
        uStack_4c = SUB102(in_ST0,0);
        uStack_4a = (undefined2)((unkuint10)in_ST0 >> 0x10);
        uStack_48 = (undefined4)((unkuint10)in_ST0 >> 0x20);
        local_44 = (undefined2)((unkuint10)in_ST0 >> 0x40);
        fVar12 = (float10)*(short *)PTR_DAT_026cd114;
        uStack_58._0_4_ = SUB104(fVar12,0);
        uStack_58._4_4_ = (undefined4)((unkuint10)fVar12 >> 0x20);
        uStack_50 = (undefined2)((unkuint10)fVar12 >> 0x40);
        uStack_5c = 0xd307;
        uStack_5a = 0x1c4;
        in_ST0 = in_ST3;
        in_ST3 = in_ST6;
        fVar13 = in_ST6;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        uStack_5c = 0xd319;
        uStack_5a = 0x1c4;
        fVar12 = in_ST4;
        in_ST4 = in_ST6;
        local_ac = in_ST1;
        (**(code **)(**(int **)(iVar10 + 0x434) + 0x5c))();
        in_ST1 = fVar12;
        in_ST2 = local_ac * in_ST2;
        uStack_78._4_4_ = SUB104(in_ST2,0);
        uStack_70 = (undefined4)((unkuint10)in_ST2 >> 0x20);
        uStack_6c = (undefined2)((unkuint10)in_ST2 >> 0x40);
        in_ST2 = in_ST5;
        in_ST5 = fVar13;
        in_ST6 = fVar13;
      }
      local_44 = 0xd33e;
      uStack_42 = 0x1c4;
      TDataSet_Edit(*(undefined4 *)(iVar10 + 0x424));
      dVar1 = (double)(float10)CONCAT28(uStack_c,CONCAT44(uStack_10,CONCAT22(uStack_12,local_14)));
      uStack_48 = SUB84(dVar1,0);
      local_44 = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_42 = (undefined2)((ulonglong)dVar1 >> 0x30);
      uStack_4c = 0xd356;
      uStack_4a = 0x1c4;
      (**(code **)(**(int **)(iVar10 + 0x474) + 0xcc))();
      dVar1 = (double)(float10)CONCAT28(uStack_1c,
                                        CONCAT26(uStack_20._2_2_,
                                                 CONCAT24((undefined2)uStack_20,local_24)));
      uStack_50 = SUB82(dVar1,0);
      uStack_4e = (undefined2)((ulonglong)dVar1 >> 0x10);
      uStack_4c = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_4a = (undefined2)((ulonglong)dVar1 >> 0x30);
      uStack_58._4_4_ = 0x1c4d36e;
      (**(code **)(**(int **)(iVar10 + 0x49c) + 0xcc))();
      uStack_58 = (double)(float10)CONCAT28(uStack_2c,CONCAT44(iStack_30,local_34));
      uStack_5c = 0xd386;
      uStack_5a = 0x1c4;
      (**(code **)(**(int **)(iVar10 + 0x478) + 0xcc))();
      dVar1 = (double)(float10)CONCAT28(uStack_3c,CONCAT44(uStack_40,CONCAT22(uStack_42,local_44)));
      uStack_60 = SUB84(dVar1,0);
      uStack_5c = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_5a = (undefined2)((ulonglong)dVar1 >> 0x30);
      uStack_68._4_4_ = 0x1c4d39e;
      (**(code **)(**(int **)(iVar10 + 0x47c) + 0xcc))();
      uStack_68 = (double)(float10)CONCAT28(uStack_4c,
                                            CONCAT26(uStack_4e,CONCAT24(uStack_50,uStack_58._4_4_)))
      ;
      uStack_6c = 0xd3b6;
      uStack_6a = 0x1c4;
      (**(code **)(**(int **)(iVar10 + 0x480) + 0xcc))();
      dVar1 = (double)(float10)CONCAT28(uStack_5c,CONCAT44(uStack_60,uStack_68._4_4_));
      uStack_70 = SUB84(dVar1,0);
      uStack_6c = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_6a = (undefined2)((ulonglong)dVar1 >> 0x30);
      uStack_78._4_4_ = 0x1c4d3ce;
      (**(code **)(**(int **)(iVar10 + 0x484) + 0xcc))();
      uStack_78 = (double)(float10)CONCAT28(uStack_6c,CONCAT44(uStack_70,uStack_78._4_4_));
      uStack_7c = 0xd3e6;
      uStack_7a = 0x1c4;
      (**(code **)(**(int **)(iVar10 + 0x4a8) + 0xcc))();
      dVar1 = (double)(float10)CONCAT28(uStack_7c,CONCAT44(uStack_80,local_84));
      uStack_80 = SUB84(dVar1,0);
      uStack_7c = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_7a = (undefined2)((ulonglong)dVar1 >> 0x30);
      local_84 = 0x1c4d3fe;
      in_ST7 = in_ST6;
      (**(code **)(**(int **)(iVar10 + 0xab0) + 0xcc))();
      local_84 = 0x1c4d40c;
      (**(code **)(**(int **)(iVar10 + 0x424) + 0x2a4))();
    }
    uStack_2c = 0xd417;
    uStack_2a = 0x1c4;
    TDataSet_Next(*(undefined4 *)(iVar10 + 0x424));
  } while( true );
}

