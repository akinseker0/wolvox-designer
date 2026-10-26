// KGMTop_TempToFile  entry=02426b90  body=2064 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1979a3c  GMGenelU.GMTempTopla
//   0x6178cc  DB.TDataSet.First
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x17b99d8  AsGenelU.TAsGenelCmp.SQLTarihCevir
//   0x17b94d8  AsGenelU.TAsGenelCmp.SQLSayiCevir
//   0x25ed27c  AnaFormU.EDefterKullan
//   0x41c2c0  SysUtils.Trim
//   0x197ca7c  GMGenelU.GMPlanLocate
//   0x4094ac  System.@UStrFromLStr
//   0x4092d4  System.@UStrLAsg
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x617be8  DB.TDataSet.Next
// --- Referans verilen string'ler ---
//   0x24273bc  "<Fis>"
//   0x24273d0  "NULL"
//   0x2427404  "OZEL_KODU"
//   0x2427464  "EVRAK_NO"
//   0x24276bc  "BORC"
//   0x2427714  "EBELGE"
//   0x2427754  "TARIHHR"
//   0x2427834  "DOVIZ_KURU"
//   0x242788c  "</Fis>"



void KGMTop_TempToFile(int param_1)

{
  undefined *puVar1;
  undefined *puVar2;
  undefined1 *puVar3;
  float10 fVar4;
  float10 fVar5;
  char cVar6;
  undefined4 uVar7;
  int iVar8;
  int extraout_EDX;
  int extraout_EDX_00;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  bool bVar9;
  float10 in_ST0;
  float10 fVar10;
  float10 fVar11;
  float10 in_ST1;
  float10 in_ST2;
  float10 fVar12;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  undefined8 uVar13;
  undefined2 uVar14;
  undefined4 uStack_bc;
  undefined4 uStack_b8;
  undefined2 uStack_b4;
  undefined2 uStack_b2;
  undefined4 uStack_b0;
  int iStack_ac;
  undefined4 uStack_a8;
  undefined2 uStack_a4;
  undefined2 uStack_a2;
  int iStack_a0;
  int iStack_9c;
  undefined4 uStack_98;
  undefined4 uStack_94;
  undefined8 uStack_90;
  int iStack_88;
  undefined4 uStack_84;
  undefined4 uStack_80;
  undefined4 uStack_7c;
  undefined4 uStack_78;
  undefined4 uStack_74;
  undefined4 uStack_70;
  undefined2 uStack_6c;
  undefined2 uStack_6a;
  undefined4 uStack_68;
  undefined4 uStack_64;
  undefined4 uStack_60;
  undefined2 uStack_5c;
  undefined2 uStack_5a;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined2 uStack_4c;
  undefined2 uStack_4a;
  undefined4 uStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined1 **ppuStack_34;
  undefined8 uStack_30;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puVar2 = PTR_DAT_026cf018;
  puVar1 = PTR_DAT_026cdad8;
  puStack_1c = &stack0xfffffffc;
  iVar8 = 0x17;
  do {
    uStack_8 = 0;
    iVar8 = iVar8 + -1;
  } while (iVar8 != 0);
  puStack_20 = &UNK_024273a0;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  uStack_28 = 0x2426bc3;
  GMGenelU_GMTempTopla();
  uStack_28 = 0x2426bd0;
  TDataSet_First(*(undefined4 *)(*(int *)puVar2 + 0xa8));
  do {
    puVar3 = puStack_1c;
    if (*(char *)(*(int *)(*(int *)puVar2 + 0xa8) + 0xa5) != '\0') {
      *in_FS_OFFSET = uStack_24;
      puStack_1c = &UNK_024273a7;
      puStack_20 = (undefined *)0x242736d;
      System__LStrArrayClr(&uStack_bc,0x10,puVar3);
      puStack_20 = (undefined *)0x2427375;
      System__LStrClr(&uStack_7c);
      puStack_20 = (undefined *)0x242737d;
      System__LStrClr(&uStack_78);
      puStack_20 = (undefined *)0x2427385;
      System__LStrClr(&uStack_74);
      puStack_20 = (undefined *)0x2427392;
      System__LStrArrayClr(&uStack_70,0x16);
      puStack_20 = (undefined *)0x242739f;
      System__LStrArrayClr(&stack0xfffffff0,3);
      return;
    }
    uStack_28 = 0x2426be1;
    KGMTop_WriteStr(param_1,&UNK_024273bc);
    uStack_28 = 1;
    uStack_30 = (double)CONCAT44(0x2426bf0,(undefined4)uStack_30);
    (**(code **)(**(int **)(*(int *)puVar2 + 0xac) + 0x54))();
    uStack_30 = (double)in_ST0;
    ppuStack_34 = &puStack_1c;
    uStack_38 = 0x2426c09;
    fVar10 = in_ST7;
    TAsGenelCmp_SQLTarihCevir(*(undefined4 *)puVar1,&UNK_024273d0,0);
    uStack_38 = 0x2426c18;
    KGMTop_XMLValueAktar_1(L"TARIHI",puStack_1c,0);
    uStack_38 = 1;
    uStack_3c = 0x2426c2a;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xb0) + 0x74))
              (*(int **)(*(int *)puVar2 + 0xb0),&puStack_20);
    uStack_3c = 0x2426c39;
    KGMTop_XMLValueAktar_1(&UNK_02427404,puStack_20,0);
    uStack_3c = 1;
    uStack_40 = 0x2426c4b;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xb4) + 0x74))
              (*(int **)(*(int *)puVar2 + 0xb4),&uStack_24);
    uStack_40 = 0x2426c5a;
    KGMTop_XMLValueAktar_1(L"ACIKLAMA",uStack_24,0);
    uStack_40 = 1;
    uStack_44 = 0x2426c6c;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xb8) + 0x74))
              (*(int **)(*(int *)puVar2 + 0xb8),&uStack_28);
    uStack_44 = 0x2426c7b;
    KGMTop_XMLValueAktar_1(L"FIS_TIPI",uStack_28,0);
    uStack_44 = 1;
    uStack_48 = 0x2426c8d;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xbc) + 0x74))
              (*(int **)(*(int *)puVar2 + 0xbc),(int)&uStack_30 + 4);
    uStack_48 = 0x2426c9c;
    KGMTop_XMLValueAktar_1(&UNK_02427464,uStack_30._4_4_,0);
    uStack_48 = 1;
    uStack_4c = 0x6cab;
    uStack_4a = 0x242;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xc0) + 0x5c))();
    uStack_54 = SUB104(in_ST1,0);
    uStack_50 = (undefined4)((unkuint10)in_ST1 >> 0x20);
    uStack_4c = (undefined2)((unkuint10)in_ST1 >> 0x40);
    uStack_58 = 0x2426cbc;
    fVar11 = fVar10;
    TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&uStack_30);
    uStack_58 = 0x2426ccb;
    KGMTop_XMLValueAktar_1(L"TOPLAM_BORC",(undefined4)uStack_30,0);
    uStack_58 = 1;
    uStack_5c = 0x6cda;
    uStack_5a = 0x242;
    in_ST1 = in_ST5;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xc4) + 0x5c))();
    uStack_64 = SUB104(in_ST2,0);
    uStack_60 = (undefined4)((unkuint10)in_ST2 >> 0x20);
    uStack_5c = (undefined2)((unkuint10)in_ST2 >> 0x40);
    uStack_68 = 0x2426ceb;
    fVar12 = fVar11;
    TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&ppuStack_34);
    uStack_68 = 0x2426cfa;
    KGMTop_XMLValueAktar_1(L"TOPLAM_ALACAK",ppuStack_34,0);
    uStack_68 = 1;
    uStack_6c = 0x6d09;
    uStack_6a = 0x242;
    in_ST2 = in_ST6;
    in_ST6 = fVar12;
    (**(code **)(**(int **)(*(int *)puVar2 + 200) + 0x5c))();
    uStack_74 = SUB104(in_ST3,0);
    uStack_70 = (undefined4)((unkuint10)in_ST3 >> 0x20);
    uStack_6c = (undefined2)((unkuint10)in_ST3 >> 0x40);
    uStack_78 = 0x2426d1a;
    fVar12 = in_ST6;
    TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&uStack_38);
    uStack_78 = 0x2426d29;
    KGMTop_XMLValueAktar_1(L"TOPLAM_BAKIYE",uStack_38,0);
    uStack_78 = 1;
    uStack_7c = 0x2426d3b;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xcc) + 0x74))
              (*(int **)(*(int *)puVar2 + 0xcc),&uStack_3c);
    uStack_7c = 0x2426d4a;
    KGMTop_XMLValueAktar_1(L"TOPLAM_BTR",uStack_3c,0);
    uStack_7c = 1;
    uStack_80 = 0x2426d5c;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xd0) + 0x74))
              (*(int **)(*(int *)puVar2 + 0xd0),&uStack_40);
    uStack_80 = 0x2426d6b;
    KGMTop_XMLValueAktar_1(L"ZAMANLANMIS",uStack_40,0);
    uStack_80 = 1;
    uStack_84 = 0x2426d7b;
    KGMTop_XMLValueAktar_1(L"ENTEGRASYON",0,0);
    uStack_84 = 1;
    iStack_88 = 0x2426d8d;
    (**(code **)(**(int **)(*(int *)puVar2 + 0xe0) + 0x74))
              (*(int **)(*(int *)puVar2 + 0xe0),&uStack_44);
    iStack_88 = 0x2426d9c;
    KGMTop_XMLValueAktar_1(L"DISHRKODU",uStack_44,0);
    iStack_88 = 0x2426da9;
    iVar8 = (**(code **)(**(int **)(*(int *)puVar2 + 0xf8) + 100))();
    in_ST3 = in_ST7;
    if (0 < iVar8) {
      iStack_88 = 1;
      uStack_90 = (double)CONCAT44(0x2426dbf,(undefined4)uStack_90);
      (**(code **)(**(int **)(*(int *)puVar2 + 0xf8) + 0x74))
                (*(int **)(*(int *)puVar2 + 0xf8),&uStack_48);
      uStack_90 = (double)CONCAT44(0x2426dce,(undefined4)uStack_90);
      KGMTop_XMLValueAktar_1(L"FATURA_DURUMU",uStack_48,0);
      in_ST3 = in_ST7;
    }
    in_ST7 = fVar12;
    iStack_88 = 0x2426dd3;
    cVar6 = AnaFormU_EDefterKullan();
    in_ST0 = in_ST4;
    in_ST5 = fVar11;
    if (cVar6 != '\0') {
      iStack_88 = 0x2426deb;
      (**(code **)(**(int **)(*(int *)puVar2 + 0x234) + 0x74))
                (*(int **)(*(int *)puVar2 + 0x234),&uStack_4c);
      in_ST0 = in_ST4;
      in_ST5 = fVar11;
      if (CONCAT22(uStack_4a,uStack_4c) != 0) {
        iStack_88 = 1;
        uStack_90 = (double)CONCAT44(0x2426e00,(undefined4)uStack_90);
        in_ST0 = in_ST1;
        in_ST1 = in_ST2;
        in_ST2 = in_ST3;
        in_ST3 = fVar10;
        in_ST5 = in_ST6;
        in_ST6 = in_ST7;
        (**(code **)(**(int **)(*(int *)puVar2 + 0xac) + 0x54))();
        uStack_90 = (double)in_ST4;
        uStack_94 = &uStack_50;
        uStack_98 = 0x2426e19;
        in_ST7 = in_ST6;
        TAsGenelCmp_SQLTarihCevir(*(undefined4 *)puVar1,&UNK_024273d0,0);
        uStack_98 = 0x2426e28;
        KGMTop_XMLValueAktar_1(L"BELGE_TARIHI",uStack_50,0);
        uStack_98 = 1;
        iStack_9c = 0x2426e3a;
        (**(code **)(**(int **)(*(int *)puVar2 + 0x234) + 0x74))
                  (*(int **)(*(int *)puVar2 + 0x234),&uStack_54);
        iStack_9c = 0x2426e49;
        KGMTop_XMLValueAktar_1(L"BELGE_TURU",uStack_54,0);
        iStack_9c = 1;
        iStack_a0 = 0x2426e5b;
        (**(code **)(**(int **)(*(int *)puVar2 + 0x238) + 0x74))
                  (*(int **)(*(int *)puVar2 + 0x238),&uStack_58);
        iStack_a0 = 0x2426e6a;
        KGMTop_XMLValueAktar_1(L"BELGE_TURU_DIGER",uStack_58,0);
        fVar10 = fVar11;
      }
    }
    in_ST4 = fVar10;
    iStack_88 = 0x2426e76;
    KGMTop_WriteStr(param_1,"<Hareketler>");
    iStack_88 = 0x2426e83;
    TDataSet_First(*(undefined4 *)(*(int *)puVar2 + 0x8c));
    while (*(char *)(*(int *)(*(int *)puVar2 + 0x8c) + 0xa5) == '\0') {
      iStack_88 = 0x2426e95;
      uVar7 = (**(code **)(**(int **)(*(int *)puVar2 + 0xd8) + 0x68))();
      uStack_90 = (double)CONCAT44(uVar7,0x2426ea4);
      iStack_88 = extraout_EDX;
      iVar8 = (**(code **)(**(int **)(*(int *)puVar2 + 0xdc) + 0x68))();
      bVar9 = false;
      if (extraout_EDX_00 == iStack_88) {
        bVar9 = iVar8 == uStack_90._4_4_;
      }
      if (bVar9) {
        iStack_88 = 0x2426ec5;
        (**(code **)(**(int **)(*(int *)puVar2 + 500) + 0x74))
                  (*(int **)(*(int *)puVar2 + 500),&uStack_8);
        iStack_88 = 0x2426ed0;
        SysUtils_Trim(uStack_8,&uStack_5c);
        fVar10 = in_ST3;
        fVar11 = in_ST5;
        if (CONCAT22(uStack_5a,uStack_5c) == 0) {
          iStack_88 = 0x2426ee6;
          (**(code **)(**(int **)(*(int *)puVar2 + 0x1f8) + 0x74))
                    (*(int **)(*(int *)puVar2 + 0x1f8),&uStack_8);
          fVar10 = in_ST3;
          fVar11 = in_ST5;
        }
        in_ST3 = in_ST7;
        iStack_88 = 0x2426ef2;
        KGMTop_WriteStr(param_1,"<Hareket>");
        iStack_88 = 0;
        uStack_90 = (double)CONCAT44(0x2426f04,(undefined4)uStack_90);
        (**(code **)(**(int **)(*(int *)puVar2 + 0x90) + 0x74))
                  (*(int **)(*(int *)puVar2 + 0x90),&uStack_60);
        uStack_90 = (double)CONCAT44(0x2426f13,(undefined4)uStack_90);
        KGMTop_XMLValueAktar_1(L"HESAP_KODU",uStack_60,0);
        uStack_90 = (double)CONCAT44(0x2426f23,(undefined4)uStack_90);
        (**(code **)(**(int **)(*(int *)puVar2 + 0x90) + 0x74))
                  (*(int **)(*(int *)puVar2 + 0x90),&uStack_64);
        uStack_90 = (double)CONCAT44(0x2426f30,(undefined4)uStack_90);
        cVar6 = GMGenelU_GMPlanLocate(L"HESAP_KODU",uStack_64);
        if (cVar6 != '\0') {
          uStack_90._4_4_ = 1;
          uStack_90._0_4_ = 0x2426f46;
          (**(code **)(**(int **)(*(int *)puVar2 + 0x194) + 0x74))
                    (*(int **)(*(int *)puVar2 + 0x194),&uStack_68);
          uStack_90 = (double)CONCAT44(uStack_90._4_4_,0x2426f55);
          KGMTop_XMLValueAktar_1(L"HESAP_ADI",uStack_68,0);
        }
        uStack_90 = (double)CONCAT44(0x2426f65,(undefined4)uStack_90);
        (**(code **)(**(int **)(*(int *)puVar2 + 0xa0) + 0x7c))
                  (*(int **)(*(int *)puVar2 + 0xa0),&uStack_74);
        uStack_90 = (double)CONCAT44(0x2426f70,(undefined4)uStack_90);
        System__UStrFromLStr(&uStack_70,uStack_74);
        uStack_90 = (double)CONCAT44(0x2426f7b,(undefined4)uStack_90);
        SysUtils_Trim(uStack_70,&uStack_6c);
        iVar8 = CONCAT22(uStack_6a,uStack_6c);
        uStack_90 = (double)CONCAT44(0x2426f93,(undefined4)uStack_90);
        (**(code **)(**(int **)(*(int *)puVar2 + 0xa0) + 0x7c))
                  (*(int **)(*(int *)puVar2 + 0xa0),&uStack_7c);
        uStack_90 = (double)CONCAT44(0x2426f9e,(undefined4)uStack_90);
        System__UStrFromLStr(&uStack_78,uStack_7c);
        uVar7 = uStack_78;
        uStack_90 = (double)CONCAT44(0x2426fb4,(undefined4)uStack_90);
        (**(code **)(**(int **)(*(int *)puVar2 + 0xb4) + 0x74))
                  (*(int **)(*(int *)puVar2 + 0xb4),&uStack_c);
        if (iVar8 == 0) {
          uStack_90 = (double)CONCAT44(0x2426fd2,(undefined4)uStack_90);
          System__UStrLAsg(&stack0xfffffff0,uStack_c);
        }
        else {
          uStack_90 = (double)CONCAT44(0x2426fc5,(undefined4)uStack_90);
          System__UStrLAsg(&stack0xfffffff0,uVar7);
        }
        uStack_90._4_4_ = 1;
        uStack_90._0_4_ = 0x2426fe3;
        KGMTop_XMLValueAktar_1(L"ACIKLAMA",unaff_EBX,0);
        uStack_90 = (double)CONCAT44(uStack_90._4_4_,1);
        uStack_94._0_2_ = 0x6ff2;
        uStack_94._2_2_ = 0x242;
        (**(code **)(**(int **)(*(int *)puVar2 + 0xa4) + 0x5c))();
        iStack_9c = SUB104(in_ST0,0);
        uStack_98 = (undefined4)((unkuint10)in_ST0 >> 0x20);
        uStack_94._0_2_ = (undefined2)((unkuint10)in_ST0 >> 0x40);
        iStack_a0 = 0x2427003;
        fVar12 = in_ST3;
        TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&uStack_80);
        iStack_a0 = 0x2427012;
        KGMTop_XMLValueAktar_1(L"MIKTARI",uStack_80,1);
        iStack_a0 = 1;
        uStack_a4 = 0x7021;
        uStack_a2 = 0x242;
        in_ST0 = in_ST4;
        in_ST4 = fVar12;
        (**(code **)(**(int **)(*(int *)puVar2 + 0x94) + 0x5c))();
        iStack_ac = SUB104(in_ST1,0);
        uStack_a8 = (undefined4)((unkuint10)in_ST1 >> 0x20);
        uStack_a4 = (undefined2)((unkuint10)in_ST1 >> 0x40);
        uStack_b0 = 0x2427032;
        in_ST5 = in_ST4;
        TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&uStack_84);
        uStack_b0 = 0x2427041;
        KGMTop_XMLValueAktar_1(&UNK_024276bc,uStack_84,1);
        uStack_b0 = 1;
        uStack_b4 = 0x7050;
        uStack_b2 = 0x242;
        (**(code **)(**(int **)(*(int *)puVar2 + 0x98) + 0x5c))();
        uStack_bc = SUB104(in_ST2,0);
        uStack_b8 = (undefined4)((unkuint10)in_ST2 >> 0x20);
        uStack_b4 = (undefined2)((unkuint10)in_ST2 >> 0x40);
        fVar12 = in_ST5;
        TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&iStack_88);
        KGMTop_XMLValueAktar_1(L"ALACAK",iStack_88,1);
        iVar8 = **(int **)(*(int *)puVar2 + 0xe8);
        (**(code **)(iVar8 + 0x74))(*(int **)(*(int *)puVar2 + 0xe8),(int)&uStack_90 + 4,iVar8,1);
        KGMTop_XMLValueAktar_1(L"BFORMU_TIPI",uStack_90._4_4_,1);
        iVar8 = **(int **)(*(int *)puVar2 + 0x260);
        (**(code **)(iVar8 + 0x74))(*(int **)(*(int *)puVar2 + 0x260),&uStack_90,iVar8,1);
        KGMTop_XMLValueAktar_1(&UNK_02427714,(undefined4)uStack_90,1);
        iVar8 = **(int **)(*(int *)puVar2 + 0xec);
        (**(code **)(iVar8 + 0x74))(*(int **)(*(int *)puVar2 + 0xec),&uStack_94,iVar8,1);
        KGMTop_XMLValueAktar_1(L"FIRMA_KODU",CONCAT22(uStack_94._2_2_,(undefined2)uStack_94),1);
        uVar7 = 1;
        in_ST2 = in_ST6;
        in_ST6 = fVar12;
        (**(code **)(**(int **)(*(int *)puVar2 + 0xac) + 0x54))();
        in_ST7 = in_ST6;
        TAsGenelCmp_SQLTarihCevir(*(undefined4 *)puVar1,&UNK_024273d0,0,&uStack_98,(double)fVar10,uVar7);
        KGMTop_XMLValueAktar_1(&UNK_02427754,uStack_98,0);
        SysUtils_Trim(uStack_8,&iStack_9c);
        if (iStack_9c != 0) {
          KGMTop_XMLValueAktar_1(L"BELGETURU_KODU",uStack_8,0,1);
        }
        (**(code **)(**(int **)(*(int *)puVar2 + 0x1fc) + 0x74))
                  (*(int **)(*(int *)puVar2 + 0x1fc),&uStack_a4);
        SysUtils_Trim(CONCAT22(uStack_a2,uStack_a4),&iStack_a0);
        if (iStack_a0 != 0) {
          iVar8 = **(int **)(*(int *)puVar2 + 0x1fc);
          (**(code **)(iVar8 + 0x74))(*(int **)(*(int *)puVar2 + 0x1fc),&uStack_a8,iVar8,1);
          KGMTop_XMLValueAktar_1(L"SUBE_KODU",uStack_a8,0);
        }
        cVar6 = AnaFormU_DovizKullan();
        in_ST1 = fVar11;
        if (cVar6 != '\0') {
          iVar8 = (**(code **)(**(int **)(*(int *)puVar2 + 0x200) + 100))();
          in_ST1 = fVar11;
          if (iVar8 == 1) {
            (**(code **)(**(int **)(*(int *)puVar2 + 0x204) + 0x74))
                      (*(int **)(*(int *)puVar2 + 0x204),&iStack_ac);
            in_ST1 = fVar11;
            if (iStack_ac != 0) {
              in_ST1 = in_ST2;
              in_ST2 = in_ST4;
              in_ST4 = in_ST5;
              in_ST5 = in_ST7;
              (**(code **)(**(int **)(*(int *)puVar2 + 0x208) + 0x5c))();
              bVar9 = in_ST0 <= (float10)0.0;
              in_ST0 = fVar11;
              fVar10 = in_ST3;
              fVar12 = in_ST2;
              fVar4 = in_ST6;
              fVar5 = in_ST5;
              if (bVar9) {
                in_ST0 = in_ST1;
                in_ST1 = in_ST3;
                in_ST3 = in_ST4;
                in_ST4 = in_ST6;
                in_ST6 = in_ST5;
                (**(code **)(**(int **)(*(int *)puVar2 + 0x20c) + 0x5c))();
                fVar10 = in_ST2;
                fVar12 = in_ST3;
                fVar4 = in_ST5;
                in_ST7 = in_ST6;
                fVar5 = in_ST6;
                if (fVar11 <= (float10)0.0) goto LAB_024272e1;
              }
              in_ST3 = fVar5;
              in_ST2 = fVar4;
              iVar8 = **(int **)(*(int *)puVar2 + 0x204);
              fVar11 = in_ST3;
              (**(code **)(iVar8 + 0x74))(*(int **)(*(int *)puVar2 + 0x204),&uStack_b0,iVar8,1);
              KGMTop_XMLValueAktar_1(L"DOVIZ_HESABI",uStack_b0,0);
              uVar7 = 1;
              (**(code **)(**(int **)(*(int *)puVar2 + 0x208) + 0x5c))();
              uVar13 = SUB108(in_ST0,0);
              uVar14 = (undefined2)((unkuint10)in_ST0 >> 0x40);
              in_ST5 = fVar11;
              TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&uStack_b4);
              KGMTop_XMLValueAktar_1
                        (L"DOVIZ_BORC",CONCAT22(uStack_b2,uStack_b4),1,uVar13,uVar14,uVar7);
              uVar7 = 1;
              in_ST0 = fVar12;
              (**(code **)(**(int **)(*(int *)puVar2 + 0x20c) + 0x5c))();
              uVar13 = SUB108(in_ST1,0);
              uVar14 = (undefined2)((unkuint10)in_ST1 >> 0x40);
              in_ST6 = in_ST5;
              TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&uStack_b8);
              KGMTop_XMLValueAktar_1(L"DOVIZ_ALACAK",uStack_b8,1,uVar13,uVar14,uVar7);
              uVar7 = 1;
              in_ST1 = in_ST4;
              in_ST4 = fVar11;
              (**(code **)(**(int **)(*(int *)puVar2 + 0x210) + 0x5c))();
              uVar13 = SUB108(fVar10,0);
              uVar14 = (undefined2)((unkuint10)fVar10 >> 0x40);
              in_ST7 = in_ST6;
              TAsGenelCmp_SQLSayiCevir(*(undefined4 *)puVar1,&uStack_bc);
              KGMTop_XMLValueAktar_1(&UNK_02427834,uStack_bc,1,uVar13,uVar14,uVar7);
            }
          }
        }
LAB_024272e1:
        KGMTop_WriteStr(param_1,"</Hareket>");
      }
      iStack_88 = 0x24272fa;
      TDataSet_Next(*(undefined4 *)(*(int *)puVar2 + 0x8c));
    }
    iStack_88 = 0x242731b;
    KGMTop_WriteStr(param_1,"</Hareketler>");
    iStack_88 = 0x2427327;
    KGMTop_WriteStr(param_1,&UNK_0242788c);
    uStack_28 = 0x2427334;
    TDataSet_Next(*(undefined4 *)(*(int *)puVar2 + 0xa8));
    *(undefined1 *)(param_1 + 0x3ce) = 1;
  } while( true );
}

