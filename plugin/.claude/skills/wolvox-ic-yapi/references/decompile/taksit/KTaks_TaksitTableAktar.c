// TK_TaksitOdeF_TaksitTableAktar  entry=01beaac4  body=2023 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1beaac4  K_TaksitOdeU.TK_TaksitOdeF.TaksitTableAktar
//   0x409848  System.@UStrCatN
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0xb2a340  JvBaseEdits.TJvCustomNumEdit.SetValue
//   0x616e34  DB.TDataSet.EnableControls
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409a08  System.@UStrEqual
//   0x4092d4  System.@UStrLAsg
//   0x17aad1c  AsGenelU.TAsGenelCmp.JvCalcHassAyarla
//   0x17a2078  AsGenelU.TAsGenelCmp.FieldHassAyarla
//   0x24ed69c  Genel._
//   0x1beaa40  K_TaksitOdeU.AddPaymentMethod
//   0x17c59b0  AsGenelU.TAsWolvoxGenelCmp.YetkiKontrol
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x2533b90  D_GenelU.CariHrOzelIsTuruYukle
//   0x1bec7cc  K_TaksitOdeU.TK_TaksitOdeF.ComboODEMEChange
//   0x5aa468  Mask.TCustomMaskEdit.SetText
//   0x4fbfc8  Controls.TControl.SetText
//   0x1bec3e8  K_TaksitOdeU.TK_TaksitOdeF.ToplamAl
//   0x407e58  System.@LStrArrayClr
//   0x617e34  DB.TDataSet.Append
//   0x17b2888  AsGenelU.TAsGenelCmp.AssignDsRecord
//   0x71cad0  sToolEdit.TsCustomDateEdit.GetDate
//   0x1bdbbcc  D_TaksitU.TD_Taksit.GecikmeCezaBul
//   0x253a278  D_GenelU.TD_Genel.ResmiTatilVadeAyarla
//   0x617be8  DB.TDataSet.Next
// --- Referans verilen string'ler ---
//   0x1beb3e8  "Pos"
//   0x1beb4b8  "Çek"
//   0x1beb504  "Kredi Kartı"



void TK_TaksitOdeF_TaksitTableAktar(int param_1)

{
  undefined4 uVar1;
  bool bVar2;
  undefined1 *puVar3;
  undefined **ppuVar4;
  float10 fVar5;
  char cVar6;
  int iVar7;
  int unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar8;
  float10 in_ST0;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 fVar14;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 fVar15;
  float10 in_ST7;
  undefined4 local_80;
  undefined4 local_7c;
  undefined4 local_78;
  undefined4 local_74;
  undefined4 local_70;
  undefined4 local_6c;
  undefined8 local_68;
  undefined8 local_60;
  undefined8 local_58;
  undefined8 local_50;
  undefined8 local_48;
  undefined8 local_40;
  undefined4 local_38;
  undefined **local_34;
  wchar_t *local_30;
  int local_2c;
  undefined8 local_28;
  undefined *local_20;
  undefined1 *local_1c;
  int local_10;
  undefined **local_c;
  int local_8;
  
  local_1c = &stack0xfffffffc;
  local_10 = 0xf;
  do {
    local_10 = local_10 + -1;
  } while (local_10 != 0);
  local_20 = &DAT_01beb2ab;
  uVar1 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_28 + 4;
  local_28 = (double)CONCAT44(uVar1,
                              L"SELECT * FROM CARIHR,TAKSITHR WHERE CARIHR.BLKODU=TAKSITHR.BLCRHRKODU  AND TAKSITHR.BLCRKODU="
                             );
  local_2c = 0x1beaaff;
  local_8 = param_1;
  (**(code **)(**(int **)(param_1 + 0x3ec) + 0x74))(*(int **)(param_1 + 0x3ec),&stack0xffffffec);
  local_30 = L" ORDER BY VADE";
  local_34 = (undefined **)0x1beab14;
  local_2c = unaff_EBX;
  System__UStrCatN(&local_10,3);
  local_34 = (undefined **)0x1beab2b;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_8 + 0x424),local_10);
  local_34 = (undefined **)0x1beab38;
  TDataSet_DisableControls(*(undefined4 *)(local_8 + 0x424));
  local_34 = (undefined **)0x1beab45;
  TDataSet_First(*(undefined4 *)(local_8 + 0x424));
  local_34 = (undefined **)0x1beab52;
  TJvMemoryData_EmptyTable(*(undefined4 *)(local_8 + 0x4e4));
  do {
    uVar8 = *(char *)(*(int *)(local_8 + 0x424) + 0xa5) == '\0';
    if (!(bool)uVar8) {
      local_34 = (undefined **)0x0;
      local_38 = 0;
      local_40 = 1.44631932311312e-316;
      TJvCustomNumEdit_SetValue(*(undefined4 *)(local_8 + 0x6c4));
      local_34 = (undefined **)0x1beaef2;
      TDataSet_First(*(undefined4 *)(local_8 + 0x4e4));
      local_34 = (undefined **)0x1beaeff;
      TDataSet_EnableControls(*(undefined4 *)(local_8 + 0x424));
      local_34 = (undefined **)0x1beaf07;
      DmGenelU_KPBSimge(&local_34);
      ppuVar4 = local_34;
      local_34 = (undefined **)0x1beaf17;
      System__UStrEqual(*(undefined4 *)(local_8 + 0x7a0),ppuVar4);
      if ((bool)uVar8) {
        local_34 = (undefined **)0x1beaf29;
        System__UStrLAsg(&local_c,*(undefined4 *)PTR_DAT_026ce6c0);
      }
      else {
        local_34 = (undefined **)0x1beaf43;
        System__UStrLAsg(&local_c,*(undefined4 *)PTR_DAT_026cce64);
      }
      local_34 = local_c;
      local_38 = *(undefined4 *)(local_8 + 0x6e0);
      local_48 = *(double *)(local_8 + 0x6e4);
      local_40 = (double)CONCAT44(0x1beafa1,*(undefined4 *)(local_8 + 0x66c));
      local_50._4_4_ = (undefined1 *)local_38;
      TAsGenelCmp_JvCalcHassAyarla(*(undefined4 *)PTR_DAT_026cdad8,(int)&local_50 + 4,5);
      local_50 = (double)CONCAT44(local_50._4_4_,*(undefined4 *)(local_8 + 0x5a4));
      local_48 = (double)CONCAT44(0x1beafc5,(undefined4)local_48);
      TAsGenelCmp_FieldHassAyarla(*(undefined4 *)PTR_DAT_026cdad8,&local_50,0);
      local_48 = (double)CONCAT44(*(undefined4 *)PTR_DAT_026ce6c0,(int)*(short *)PTR_DAT_026d0dd4);
      local_28 = (double)CONCAT44(*(undefined4 *)(local_8 + 0x6c4),*(undefined4 *)(local_8 + 0x644))
      ;
      local_50 = (double)CONCAT44(0x1beb000,(undefined1 *)local_50);
      TAsGenelCmp_JvCalcHassAyarla(*(undefined4 *)PTR_DAT_026cdad8,&local_28,1);
      local_50 = (double)CONCAT44(0x1beb013,(undefined1 *)local_50);
      (**(code **)(**(int **)(*(int *)(local_8 + 0x648) + 0x2ac) + 0x44))();
      local_50 = (double)CONCAT44(0x1beb026,(undefined1 *)local_50);
      (**(code **)(**(int **)(*(int *)(local_8 + 0x648) + 0x340) + 0x44))();
      if (*(int *)(*(int *)(local_8 + 0x708) + 0x2a8) == 0) {
        local_50._0_4_ = (undefined1 *)0x1beb049;
        local_50._4_4_ = &stack0xfffffffc;
        Genel__(L"Nakit",(int)&local_58 + 4);
        local_50._0_4_ = (undefined1 *)0x1beb056;
        K_TaksitOdeU_AddPaymentMethod(local_58._4_4_,&DAT_01beb3d8);
        puVar3 = local_50._4_4_;
        local_50._0_4_ = (undefined1 *)0x1beb065;
        local_50._4_4_ = &stack0xfffffffc;
        Genel__(&DAT_01beb3e8,&local_58,puVar3);
        local_50._0_4_ = (undefined1 *)0x1beb072;
        K_TaksitOdeU_AddPaymentMethod((undefined4)local_58,&DAT_01beb3fc);
        puVar3 = local_50._4_4_;
        local_50._0_4_ = (undefined1 *)0x1beb081;
        local_50._4_4_ = &stack0xfffffffc;
        Genel__(L"Dekont",(int)&local_60 + 4,puVar3);
        local_50._0_4_ = (undefined1 *)0x1beb08e;
        K_TaksitOdeU_AddPaymentMethod(local_60._4_4_,&DAT_01beb428);
        local_50._4_4_ = (undefined1 *)0x0;
        local_50._0_4_ = (undefined1 *)0x1beb0a4;
        cVar6 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,
                             L"WO_FNN_YNT_ISL_THS_CR_THS_ISL_TUR_EVR",1);
        if (cVar6 != '\0') {
          local_58 = (double)CONCAT44(0x1beb0b6,(undefined4)local_58);
          local_50._0_4_ = &stack0xfffffffc;
          Genel__(L"Evrak",&local_60);
          local_58 = (double)CONCAT44(0x1beb0c3,(undefined4)local_58);
          K_TaksitOdeU_AddPaymentMethod((undefined4)local_60,&DAT_01beb4a8);
        }
        local_50._0_4_ = (undefined1 *)0x1beb0d5;
        cVar6 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0xb);
        if (cVar6 != '\0') {
          local_58 = (double)CONCAT44(0x1beb0eb,(undefined4)local_58);
          local_50._0_4_ = &stack0xfffffffc;
          Genel__(&DAT_01beb4b8,(int)&local_68 + 4);
          local_58 = (double)CONCAT44(0x1beb0f8,(undefined4)local_58);
          K_TaksitOdeU_AddPaymentMethod(local_68._4_4_,&DAT_01beb4cc);
          puVar3 = (undefined1 *)local_50;
          local_58 = (double)CONCAT44(0x1beb107,(undefined4)local_58);
          local_50._0_4_ = &stack0xfffffffc;
          Genel__(L"Senet",&local_68,puVar3);
          local_58 = (double)CONCAT44(0x1beb114,(undefined4)local_58);
          K_TaksitOdeU_AddPaymentMethod((undefined4)local_68,&DAT_01beb4f4);
        }
      }
      else {
        local_50._0_4_ = (undefined1 *)0x1beb128;
        local_50._4_4_ = &stack0xfffffffc;
        Genel__(L"Nakit",&local_6c);
        local_50._0_4_ = (undefined1 *)0x1beb135;
        K_TaksitOdeU_AddPaymentMethod(local_6c,&DAT_01beb3d8);
        puVar3 = local_50._4_4_;
        local_50._0_4_ = (undefined1 *)0x1beb144;
        local_50._4_4_ = &stack0xfffffffc;
        Genel__(&DAT_01beb504,&local_70,puVar3);
        local_50._0_4_ = (undefined1 *)0x1beb151;
        K_TaksitOdeU_AddPaymentMethod(local_70,&DAT_01beb528);
        puVar3 = local_50._4_4_;
        local_50._0_4_ = (undefined1 *)0x1beb160;
        local_50._4_4_ = &stack0xfffffffc;
        Genel__(L"Dekont",&local_74,puVar3);
        local_50._0_4_ = (undefined1 *)0x1beb16d;
        K_TaksitOdeU_AddPaymentMethod(local_74,&DAT_01beb428);
        local_50._4_4_ = (undefined1 *)0x0;
        local_50._0_4_ = (undefined1 *)0x1beb183;
        cVar6 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,
                             L"WO_FNN_YNT_ISL_TDY_CR_TDY_ISL_TUR_EVR",1);
        if (cVar6 != '\0') {
          local_58 = (double)CONCAT44(0x1beb195,(undefined4)local_58);
          local_50._0_4_ = &stack0xfffffffc;
          Genel__(L"Evrak",&local_78);
          local_58 = (double)CONCAT44(0x1beb1a2,(undefined4)local_58);
          K_TaksitOdeU_AddPaymentMethod(local_78,&DAT_01beb4a8);
        }
        local_50._0_4_ = (undefined1 *)0x1beb1b4;
        cVar6 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0xb);
        if (cVar6 != '\0') {
          local_58 = (double)CONCAT44(0x1beb1c6,(undefined4)local_58);
          local_50._0_4_ = &stack0xfffffffc;
          Genel__(&DAT_01beb4b8,&local_7c);
          local_58 = (double)CONCAT44(0x1beb1d3,(undefined4)local_58);
          K_TaksitOdeU_AddPaymentMethod(local_7c,&DAT_01beb4cc);
          puVar3 = (undefined1 *)local_50;
          local_58 = (double)CONCAT44(0x1beb1e2,(undefined4)local_58);
          local_50._0_4_ = &stack0xfffffffc;
          Genel__(L"Senet",&local_80,puVar3);
          local_58 = (double)CONCAT44(0x1beb1ef,(undefined4)local_58);
          K_TaksitOdeU_AddPaymentMethod(local_80,&DAT_01beb4f4);
        }
      }
      local_50._0_4_ = (undefined1 *)0x1beb205;
      D_GenelU_CariHrOzelIsTuruYukle(&local_50,0);
      if (*(char *)(local_8 + 0x768) == '\0') {
        local_50._0_4_ = (undefined1 *)0x1beb222;
        (**(code **)(**(int **)(local_8 + 0x648) + 0xf0))(*(int **)(local_8 + 0x648),0);
        local_50._0_4_ = (undefined1 *)0x1beb22b;
        TK_TaksitOdeF_ComboODEMEChange(local_8,local_8);
      }
      local_50._0_4_ = (undefined1 *)0x1beb23e;
      (**(code **)(**(int **)(*(int *)(local_8 + 0x654) + 0x2ac) + 0x44))();
      local_50._0_4_ = (undefined1 *)0x1beb251;
      (**(code **)(**(int **)(local_8 + 0x654) + 0xf0))(*(int **)(local_8 + 0x654),0xffffffff);
      local_50._0_4_ = (undefined1 *)0x1beb260;
      TCustomMaskEdit_SetText(*(undefined4 *)(local_8 + 0x650),0);
      local_50._0_4_ = (undefined1 *)0x1beb26f;
      TControl_SetText(*(undefined4 *)(local_8 + 0x65c),0);
      local_50._0_4_ = (undefined1 *)0x1beb276;
      TK_TaksitOdeF_ToplamAl(local_8);
      uVar1 = local_48._4_4_;
      *in_FS_OFFSET = local_50._4_4_;
      local_48._4_4_ = &LAB_01beb2b2;
      local_48._0_4_ = 0x1beb290;
      System__LStrArrayClr(&local_80,0xc,uVar1);
      local_48._0_4_ = 0x1beb29d;
      System__LStrArrayClr(&local_34,3);
      local_48 = (double)CONCAT44(local_48._4_4_,0x1beb2aa);
      System__LStrArrayClr(&local_20,6);
      return;
    }
    bVar2 = false;
    uVar8 = 1;
    local_34 = (undefined **)0x1beab61;
    DmGenelU_KPBSimge(&stack0xffffffe8);
    local_34 = (undefined **)0x1beab71;
    System__UStrEqual(*(undefined4 *)(local_8 + 0x7a0),unaff_ESI);
    fVar9 = in_ST0;
    if ((bool)uVar8) {
      local_34 = (undefined **)0x1beab80;
      iVar7 = (**(code **)(**(int **)(local_8 + 0x44c) + 100))();
      fVar9 = in_ST0;
      if (iVar7 == 1) {
        local_34 = (undefined **)0x1beab90;
        iVar7 = (**(code **)(**(int **)(local_8 + 0x460) + 100))();
        uVar8 = 1;
        fVar9 = in_ST0;
        if (iVar7 == 1) goto LAB_01beab97;
      }
      bVar2 = true;
    }
    else {
LAB_01beab97:
      local_34 = (undefined **)0x1beab9f;
      DmGenelU_KPBSimge(&local_1c);
      local_34 = (undefined **)0x1beabaf;
      System__UStrEqual(*(undefined4 *)(local_8 + 0x7a0),local_1c);
      if (!(bool)uVar8) {
        local_34 = (undefined **)0x1beabbe;
        iVar7 = (**(code **)(**(int **)(local_8 + 0x44c) + 100))();
        if (iVar7 == 1) {
          local_34 = (undefined **)0x1beabce;
          iVar7 = (**(code **)(**(int **)(local_8 + 0x460) + 100))();
          uVar8 = iVar7 == 1;
          if ((bool)uVar8) {
            local_34 = (undefined **)0x1beabe1;
            (**(code **)(**(int **)(local_8 + 0x45c) + 0x74))(*(int **)(local_8 + 0x45c),&local_20);
            local_34 = (undefined **)0x1beabf1;
            System__UStrEqual(local_20,*(undefined4 *)(local_8 + 0x7a0));
            if ((bool)uVar8) {
              bVar2 = true;
            }
          }
        }
      }
    }
    in_ST0 = fVar9;
    if (bVar2) {
      local_34 = (undefined **)0x1beac0a;
      iVar7 = (**(code **)(**(int **)(local_8 + 0x4cc) + 100))();
      in_ST0 = fVar9;
      if (iVar7 == 0) {
        local_34 = (undefined **)0x1beac1f;
        iVar7 = (**(code **)(**(int **)(local_8 + 0x704) + 100))();
        in_ST0 = fVar9;
        if (iVar7 != 1) {
          fVar10 = fVar9;
          if (*(int *)(*(int *)(local_8 + 0x708) + 0x2a8) == 0) {
            local_34 = (undefined **)0x1beac44;
            in_ST0 = in_ST1;
            in_ST1 = in_ST2;
            in_ST2 = in_ST3;
            in_ST3 = in_ST4;
            in_ST4 = in_ST5;
            in_ST5 = in_ST6;
            in_ST6 = in_ST7;
            (**(code **)(**(int **)(local_8 + 0x478) + 0x5c))();
            fVar10 = in_ST0;
            fVar13 = in_ST6;
            in_ST7 = in_ST6;
            if (fVar9 <= (float10)0.0) goto LAB_01beac50;
LAB_01beac82:
            local_34 = (undefined **)0x1beac8f;
            fVar9 = fVar13;
            TDataSet_Append(*(undefined4 *)(local_8 + 0x4e4));
            local_34 = (undefined **)0x1beaca1;
            (**(code **)(**(int **)(local_8 + 0x698) + 0xe4))(*(int **)(local_8 + 0x698),0);
            local_34 = &local_20;
            local_38 = 0xffffffff;
            local_40 = (double)CONCAT44(0x1beacc3,(undefined4)local_40);
            TAsGenelCmp_AssignDsRecord(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_8 + 0x424),
                         *(undefined4 *)(local_8 + 0x4e4));
            if ((*(int *)(local_8 + 0x76c) == 0) ||
               ((fVar10 = in_ST1, *(int *)(local_8 + 0x76c) != 0 &&
                (*(char *)(*(int *)(local_8 + 0x76c) + 0x810) == '\0')))) {
              local_40 = (double)CONCAT44(0x1beacf7,(undefined4)local_40);
              fVar10 = in_ST3;
              in_ST3 = in_ST5;
              in_ST5 = fVar9;
              (**(code **)(**(int **)(local_8 + 0x574) + 0x54))();
              local_28 = (double)in_ST0;
              local_40 = (double)CONCAT44(0x1bead08,(undefined4)local_40);
              in_ST0 = in_ST2;
              in_ST2 = in_ST4;
              in_ST4 = fVar13;
              fVar13 = in_ST5;
              TsCustomDateEdit_GetDate(*(undefined4 *)(local_8 + 0x748));
              local_40 = (double)CONCAT44(0x1bead28,(undefined4)local_40);
              fVar9 = fVar13;
              (**(code **)(**(int **)(local_8 + 0x5a0) + 0xb8))
                        (*(int **)(local_8 + 0x5a0),(float10)local_28 <= in_ST1 + (float10)15.0);
            }
            fVar11 = fVar10;
            fVar12 = in_ST2;
            fVar14 = in_ST3;
            in_ST1 = in_ST4;
            fVar5 = in_ST5;
            if ((*(int *)(local_8 + 0x76c) != 0) &&
               (*(char *)(*(int *)(local_8 + 0x76c) + 0x810) != '\0')) {
              iVar7 = *(int *)(*(int *)(local_8 + 0x76c) + 0x82c);
              if (iVar7 == 0) {
                if (*(int *)(*(int *)(local_8 + 0x76c) + 0x828) != 0) {
LAB_01bead62:
                  local_40 = (double)CONCAT44(0x1bead6f,(undefined4)local_40);
                  (**(code **)(**(int **)(local_8 + 0x56c) + 0x5c))();
                  bVar2 = (float10)*(longlong *)(*(int *)(local_8 + 0x76c) + 0x828) == in_ST0;
                  in_ST0 = fVar10;
                  fVar11 = in_ST2;
                  fVar12 = in_ST3;
                  fVar14 = in_ST4;
                  in_ST1 = in_ST5;
                  fVar5 = fVar13;
                  fVar9 = fVar13;
                  if (bVar2) {
                    local_40 = (double)CONCAT44(0x1bead97,(undefined4)local_40);
                    fVar15 = fVar13;
                    (**(code **)(**(int **)(local_8 + 0x5a0) + 0xb8))(*(int **)(local_8 + 0x5a0),1);
                    in_ST0 = fVar10;
                    fVar11 = in_ST2;
                    fVar12 = in_ST3;
                    fVar14 = in_ST4;
                    in_ST1 = in_ST5;
                    fVar5 = fVar13;
                    fVar13 = fVar15;
                  }
                }
              }
              else if (0 < iVar7) goto LAB_01bead62;
            }
            in_ST4 = fVar9;
            in_ST2 = fVar5;
            local_40 = (double)CONCAT44(0x1beada4,(undefined4)local_40);
            TsCustomDateEdit_GetDate(*(undefined4 *)(local_8 + 0x748));
            local_40 = (double)in_ST0;
            local_48 = (double)CONCAT44(0x1beadbf,(undefined4)local_48);
            in_ST0 = fVar14;
            in_ST5 = in_ST4;
            TD_Taksit_GecikmeCezaBul(*(undefined4 *)PTR_DAT_026cf9c8,*(undefined4 *)(local_8 + 0x4e4));
            local_48 = (double)fVar11;
            local_50 = (double)CONCAT44(0x1beadd6,(undefined1 *)local_50);
            in_ST6 = in_ST5;
            (**(code **)(**(int **)(local_8 + 0x5a4) + 0xcc))();
            local_50 = (double)CONCAT44(0x1beade3,(undefined1 *)local_50);
            (**(code **)(**(int **)(local_8 + 0x5a4) + 0x5c))();
            in_ST3 = fVar13;
            in_ST7 = in_ST6;
            if ((float10)0.0 < fVar12) {
              local_50 = (double)CONCAT44(0x1beae08,(undefined1 *)local_50);
              (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5bc) + 0x74))
                        (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5bc),&local_2c);
              in_ST3 = fVar13;
              if (local_2c != 0) {
                local_50 = (double)CONCAT44(0x1beae1f,(undefined1 *)local_50);
                in_ST3 = in_ST7;
                (**(code **)(**(int **)(local_8 + 0x574) + 0x54))();
                local_50 = (double)in_ST0;
                local_58 = (double)CONCAT44(0x1beae3b,(undefined4)local_58);
                fVar9 = in_ST3;
                (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5bc) + 0x74))
                          (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5bc),&local_30);
                local_58 = (double)CONCAT44(0x1beae4a,(undefined4)local_58);
                in_ST0 = in_ST4;
                in_ST4 = fVar9;
                TD_Genel_ResmiTatilVadeAyarla(*(undefined4 *)PTR_DAT_026ccd80,local_30);
                local_58 = (double)in_ST1;
                local_60 = (double)CONCAT44(0x1beae61,(undefined4)local_60);
                fVar9 = in_ST4;
                (**(code **)(**(int **)(local_8 + 0x698) + 0xc4))();
                local_60 = (double)CONCAT44(0x1beae6e,(undefined4)local_60);
                in_ST1 = in_ST5;
                in_ST5 = fVar9;
                TsCustomDateEdit_GetDate(*(undefined4 *)(local_8 + 0x748));
                local_60 = (double)in_ST2;
                local_68 = (double)CONCAT44(0x1beae89,(undefined4)local_68);
                in_ST2 = in_ST6;
                in_ST6 = in_ST5;
                TD_Taksit_GecikmeCezaBul(*(undefined4 *)PTR_DAT_026cf9c8,*(undefined4 *)(local_8 + 0x4e4));
                local_68 = (double)fVar13;
                local_6c = 0x1beaea0;
                in_ST7 = in_ST6;
                (**(code **)(**(int **)(local_8 + 0x5a4) + 0xcc))();
              }
            }
            local_50 = (double)CONCAT44(0x1beaeb0,(undefined1 *)local_50);
            (**(code **)(**(int **)(local_8 + 0x4e4) + 0x2a4))();
          }
          else {
LAB_01beac50:
            in_ST0 = fVar10;
            if (*(int *)(*(int *)(local_8 + 0x708) + 0x2a8) == 1) {
              local_34 = (undefined **)0x1beac72;
              in_ST0 = in_ST1;
              in_ST1 = in_ST2;
              in_ST2 = in_ST3;
              in_ST3 = in_ST4;
              in_ST4 = in_ST5;
              in_ST5 = in_ST6;
              in_ST6 = in_ST7;
              (**(code **)(**(int **)(local_8 + 0x47c) + 0x5c))();
              in_ST7 = in_ST6;
              fVar13 = in_ST6;
              if ((float10)0.0 < fVar10) goto LAB_01beac82;
            }
          }
        }
      }
    }
    local_34 = (undefined **)0x1beaebd;
    TDataSet_Next(*(undefined4 *)(local_8 + 0x424));
  } while( true );
}

