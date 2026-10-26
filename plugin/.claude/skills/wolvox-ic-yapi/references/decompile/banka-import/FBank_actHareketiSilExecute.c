// FBank_actHareketiSilExecute  entry=0215f728  body=3002 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x41c2c0  SysUtils.Trim
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x426e4c  SysUtils.Abort
//   0x4096a4  System.@UStrCat
//   0x43a294  Variants.@VarFromInt
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x435d1c  Variants.@VarToInteger
//   0x25f4728  DmGenelU.GMEntegrasyonYap
//   0x409848  System.@UStrCatN
//   0x437954  Variants.@VarToReal
//   0x1977e84  GMGenelU.GMOnayKontrol
//   0x409764  System.@UStrCat3
//   0x197c450  GMGenelU.GMYevmiyeFisSil
//   0x17b7e74  AsGenelU.TAsGenelCmp.SQLCalistirScr
//   0x41c4b4  SysUtils.QuotedStr
//   0x436854  Variants.@VarToInt64
//   0x439a8c  Variants.@VarToUStr
//   0x409a08  System.@UStrEqual
//   0x41d048  SysUtils.IntToStr
//   0x618028  DB.TDataSet.Delete
//   0x17bdc7c  AsGenelU.TAsGenelCmp.TrsCommitA
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x2160300  "İlgili extre hareketi için ön muhasebe hareketi mevcut. Silme işlemin de bağlı olduğu hare"
//   0x2160460  "Dikkat : Aktif kaydın genel muhasebe entegrasyonuda silinecektir!"
//   0x21604f0  "\n"
//   0x21605c0  "CH_"
//   0x21605e4  "CH"
//   0x21607a0  "BH_"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FBank_actHareketiSilExecute(int param_1)

{
  undefined4 *puVar1;
  undefined4 uVar2;
  char cVar3;
  char cVar4;
  undefined2 extraout_var;
  undefined2 extraout_var_00;
  int iVar5;
  undefined2 extraout_var_01;
  undefined *extraout_EDX;
  undefined *extraout_EDX_00;
  int extraout_EDX_01;
  undefined4 *in_FS_OFFSET;
  bool bVar6;
  float10 in_ST0;
  float10 in_ST1;
  undefined4 uStack_254;
  undefined4 uStack_250;
  undefined4 uStack_24c;
  undefined4 uStack_248;
  undefined4 uStack_244;
  undefined4 uStack_240;
  undefined4 *puStack_23c;
  undefined1 *puStack_238;
  undefined1 auStack_234 [16];
  undefined4 *apuStack_224 [4];
  undefined4 *puStack_214;
  undefined4 uStack_210;
  undefined4 auStack_20c [4];
  undefined4 auStack_1fc [4];
  undefined4 *puStack_1ec;
  undefined4 uStack_1e8;
  undefined8 auStack_1e4 [2];
  undefined1 auStack_1d4 [16];
  undefined4 *puStack_1c4;
  undefined4 uStack_1c0;
  undefined4 auStack_1bc [4];
  undefined4 *apuStack_1ac [4];
  undefined4 uStack_19c;
  undefined4 uStack_198;
  undefined4 uStack_194;
  undefined4 uStack_190;
  undefined4 *puStack_18c;
  undefined4 uStack_188;
  undefined1 auStack_184 [16];
  undefined1 auStack_174 [16];
  undefined4 uStack_164;
  undefined4 uStack_160;
  undefined4 *puStack_15c;
  undefined4 uStack_158;
  undefined4 auStack_154 [4];
  undefined1 auStack_144 [16];
  undefined4 uStack_134;
  undefined4 uStack_130;
  undefined4 *puStack_12c;
  undefined4 uStack_128;
  undefined1 auStack_124 [16];
  undefined1 auStack_114 [16];
  undefined4 uStack_104;
  undefined4 uStack_100;
  undefined4 *puStack_fc;
  undefined4 uStack_f8;
  undefined1 auStack_f4 [16];
  undefined1 auStack_e4 [16];
  undefined4 uStack_d4;
  undefined4 uStack_d0;
  undefined4 uStack_cc;
  undefined4 *puStack_c8;
  undefined1 *puStack_c4;
  undefined4 uStack_c0;
  undefined4 uStack_bc;
  undefined1 *puStack_b8;
  undefined4 uStack_b4;
  undefined4 *puStack_b0;
  undefined1 *puStack_ac;
  undefined4 uStack_a8;
  undefined4 uStack_a4;
  undefined4 *puStack_a0;
  undefined1 *puStack_9c;
  undefined4 uStack_98;
  undefined4 uStack_94;
  undefined4 *puStack_90;
  undefined1 *puStack_8c;
  undefined4 uStack_88;
  undefined4 uStack_84;
  undefined1 *puStack_80;
  undefined4 uStack_7c;
  undefined *puStack_78;
  undefined1 *puStack_74;
  undefined1 **ppuStack_70;
  undefined4 **ppuStack_6c;
  undefined4 *puStack_68;
  undefined4 *puStack_64;
  undefined4 *puStack_60;
  undefined8 uStack_5c;
  undefined4 *puStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined4 *puStack_48;
  undefined1 *puStack_44;
  undefined *puStack_40;
  undefined1 **ppuStack_3c;
  undefined8 *puStack_38;
  undefined4 **ppuStack_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 *puStack_28;
  undefined4 *puStack_24;
  undefined *puStack_20;
  undefined8 uStack_1c;
  undefined4 uStack_8;
  
  iVar5 = 0x4a;
  do {
    uStack_8 = 0;
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  uStack_1c = (double)CONCAT44(&stack0xfffffffc,&UNK_021602e2);
  puStack_20 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_20;
  puStack_24 = (undefined4 *)0x215f757;
  iVar5 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0x17c))();
  if (iVar5 < 1) goto LAB_0216011b;
  puStack_24 = (undefined4 *)0x215f76d;
  (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&uStack_2c);
  puStack_24 = (undefined4 *)0x215f778;
  SysUtils_Trim(uStack_2c,&puStack_28);
  if (puStack_28 == (undefined4 *)0x0) {
    puStack_24 = (undefined4 *)0x20;
    puStack_28 = (undefined4 *)0x2160055;
    System_LoadResString(_DAT_026cf34c,&uStack_24c);
    puStack_28 = (undefined4 *)0x2160066;
    Genel__(uStack_24c,&uStack_248);
    puStack_28 = (undefined4 *)0x216007d;
    iVar5 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,uStack_248,0x100);
    if (iVar5 == 7) {
      puStack_28 = (undefined4 *)0x2160087;
      SysUtils_Abort();
    }
  }
  else {
    puStack_24 = (undefined4 *)0x20;
    puStack_28 = (undefined4 *)0x215f791;
    Genel__(&UNK_02160300,&uStack_30);
    puStack_28 = &uStack_30;
    uStack_2c = 0x215f7a2;
    System_LoadResString(_DAT_026cf34c,&puStack_38);
    uStack_2c = 0x215f7ad;
    Genel__(puStack_38,&ppuStack_34);
    puVar1 = puStack_28;
    puStack_28 = (undefined4 *)0x215f7b6;
    System__UStrCat(puVar1,ppuStack_34);
    puStack_28 = (undefined4 *)0x215f7ca;
    iVar5 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,uStack_30,0x100);
    if (iVar5 == 7) {
      puStack_28 = (undefined4 *)0x215f7d4;
      SysUtils_Abort();
    }
    puStack_28 = (undefined4 *)0x215f7df;
    iVar5 = (**(code **)(**(int **)(param_1 + 0x408) + 100))();
    if (iVar5 == 1) {
      puStack_28 = (undefined4 *)0x215f7fa;
      Variants__VarFromInt((int)&uStack_5c + 4,0,1);
      puStack_28 = (undefined4 *)((int)&uStack_5c + 4);
      uStack_2c = 0;
      uStack_30 = 0;
      ppuStack_34 = &puStack_48;
      puStack_38 = &uStack_5c;
      ppuStack_3c = (undefined1 **)0x215f818;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&puStack_68);
      puStack_64 = puStack_68;
      puStack_60 = (undefined4 *)CONCAT31(puStack_60._1_3_,0x11);
      ppuStack_3c = (undefined1 **)0x215f831;
      SysUtils_Format(L"SELECT GM_ENTEGRASYON FROM CARIHR WHERE BLKODU = %s",&puStack_64,0);
      puStack_38 = (undefined8 *)0x215f84a;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   (undefined4)uStack_5c);
      puStack_38 = (undefined8 *)0x215f852;
      cVar4 = Variants__VarToInteger(&puStack_48);
      puStack_38 = (undefined8 *)0x215f859;
      cVar3 = DmGenelU_GMEntegrasyonYap();
      if ((cVar3 != '\0') && (cVar4 == '\x01')) {
        puStack_38 = (undefined8 *)0x20;
        ppuStack_3c = (undefined1 **)0x215f871;
        Genel__(&UNK_02160460,&ppuStack_70);
        ppuStack_3c = ppuStack_70;
        puStack_40 = &UNK_021604f0;
        puStack_44 = (undefined1 *)0x215f886;
        System_LoadResString(PTR_PTR_026cdc68,&puStack_78);
        puStack_44 = (undefined1 *)0x215f891;
        Genel__(puStack_78,&puStack_74);
        puStack_44 = puStack_74;
        puStack_48 = (undefined4 *)0x215f8a1;
        System__UStrCatN(&ppuStack_6c,3);
        puStack_48 = (undefined4 *)0x215f8b5;
        iVar5 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,ppuStack_6c,0x100);
        if (iVar5 == 7) {
          puStack_48 = (undefined4 *)0x215f8bf;
          SysUtils_Abort();
        }
      }
      puStack_48 = (undefined4 *)0x215f8ce;
      Variants__VarFromInt(&uStack_98,0,1);
      puStack_48 = &uStack_98;
      uStack_4c = 0;
      uStack_50 = 0;
      puStack_54 = &uStack_88;
      uStack_5c._4_4_ = &puStack_9c;
      uStack_5c._0_4_ = 0x215f8f8;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&puStack_a0);
      puStack_64 = puStack_a0;
      puStack_60 = (undefined4 *)CONCAT31(puStack_60._1_3_,0x11);
      uStack_5c._0_4_ = 0x215f914;
      SysUtils_Format(L"SELECT TARIHI FROM CARIHR WHERE BLKODU = %s",&puStack_64,0);
      uStack_5c._4_4_ = (undefined1 **)0x215f930;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   puStack_9c);
      uStack_5c._4_4_ = (undefined1 **)0x215f93b;
      Variants__VarToReal(&uStack_88);
      uStack_5c._4_4_ = (undefined1 **)0x215f944;
      cVar3 = DmGenelU_GMEntegrasyonYap();
      uStack_5c = (double)CONCAT44(uStack_5c._4_4_,(undefined4)uStack_5c);
      if ((cVar3 != '\0') &&
         (uStack_5c = (double)CONCAT44(uStack_5c._4_4_,(undefined4)uStack_5c), cVar4 == '\x01')) {
        puStack_60 = (undefined4 *)0x215f95e;
        uStack_5c = (double)in_ST0;
        cVar4 = GMGenelU_GMOnayKontrol(2,param_1);
        if (cVar4 == '\0') {
          puStack_60 = (undefined4 *)0x215f967;
          SysUtils_Abort();
        }
      }
      puStack_60 = (undefined4 *)0x215f976;
      Variants__VarFromInt(&uStack_c0,0,1);
      puStack_60 = &uStack_c0;
      puStack_64 = (undefined4 *)0x0;
      puStack_68 = (undefined4 *)0x0;
      ppuStack_6c = &puStack_b0;
      ppuStack_70 = &puStack_c4;
      puStack_74 = (undefined1 *)0x215f9a0;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&puStack_c8);
      puStack_64 = puStack_c8;
      puStack_60._0_1_ = 0x11;
      puStack_74 = (undefined1 *)0x215f9bc;
      SysUtils_Format(L"DELETE FROM CARIHR WHERE BLKODU = %s",&puStack_64,0);
      ppuStack_70 = (undefined1 **)0x215f9d8;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   puStack_c4);
      ppuStack_70 = (undefined1 **)0x215f9ea;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
      ppuStack_70 = (undefined1 **)0x215f9fb;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&uStack_d0);
      ppuStack_70 = (undefined1 **)0x215fa11;
      System__UStrCat3(&uStack_cc,&UNK_021605c0,uStack_d0);
      ppuStack_70 = (undefined1 **)0x215fa1e;
      GMGenelU_GMYevmiyeFisSil(1,uStack_cc);
      ppuStack_70 = (undefined1 **)0x0;
      puStack_74 = (undefined1 *)0x1;
      puStack_78 = &UNK_021605d4;
      uStack_7c = 1;
      uStack_d4 = *(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x274);
      puStack_80 = (undefined1 *)0x215fa58;
      TAsGenelCmp_SQLCalistirScr(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x60),
                   &uStack_d4);
      puStack_80 = (undefined1 *)0x215fa67;
      Variants__VarFromInt(auStack_f4,0,1);
      puStack_80 = auStack_f4;
      uStack_84 = 0;
      uStack_88 = 0;
      puStack_8c = auStack_e4;
      puStack_90 = &uStack_f8;
      uStack_94 = 0x215fa91;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&uStack_104);
      uStack_94 = 0x215faa7;
      System__UStrCat3(&uStack_100,&UNK_021605e4,uStack_104);
      uStack_94 = 0x215fab8;
      SysUtils_QuotedStr(uStack_100,&puStack_fc);
      puStack_64 = puStack_fc;
      puStack_60._0_1_ = 0x11;
      uStack_94 = 0x215fad4;
      SysUtils_Format(L"SELECT BLKODU FROM BANKAHR WHERE BAG_NO = %s",&puStack_64,0);
      puStack_90 = (undefined4 *)0x215faf0;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_f8);
      puStack_90 = (undefined4 *)0x215fafb;
      puStack_24 = (undefined4 *)Variants__VarToInt64(auStack_e4);
      puStack_90 = (undefined4 *)0x215fb10;
      puStack_20 = extraout_EDX;
      Variants__VarFromInt(auStack_124,0,1);
      puStack_90 = (undefined4 *)auStack_124;
      uStack_94 = 0;
      uStack_98 = 0;
      puStack_9c = auStack_114;
      puStack_a0 = &uStack_128;
      uStack_a4 = 0x215fb3a;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&uStack_134);
      uStack_a4 = 0x215fb50;
      System__UStrCat3(&uStack_130,&UNK_021605e4,uStack_134);
      uStack_a4 = 0x215fb61;
      SysUtils_QuotedStr(uStack_130,&puStack_12c);
      puStack_64 = puStack_12c;
      puStack_60._0_1_ = 0x11;
      uStack_a4 = 0x215fb7d;
      SysUtils_Format(L"SELECT ISLEM_TURU FROM BANKAHR WHERE BAG_NO = %s",&puStack_64,0);
      puStack_a0 = (undefined4 *)0x215fb99;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_128);
      puStack_a0 = (undefined4 *)0x215fba7;
      Variants__VarToUStr(&uStack_8,auStack_114);
      puStack_a0 = (undefined4 *)0x215fbb6;
      Variants__VarFromInt(auStack_154,0,1);
      puStack_a0 = auStack_154;
      uStack_a4 = 0;
      uStack_a8 = 0;
      puStack_ac = auStack_144;
      puStack_b0 = &uStack_158;
      uStack_b4 = 0x215fbe0;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&uStack_164);
      uStack_b4 = 0x215fbf6;
      System__UStrCat3(&uStack_160,&UNK_021605e4,uStack_164);
      uStack_b4 = 0x215fc07;
      SysUtils_QuotedStr(uStack_160,&puStack_15c);
      puStack_64 = puStack_15c;
      puStack_60 = (undefined4 *)CONCAT31(puStack_60._1_3_,0x11);
      uStack_b4 = 0x215fc23;
      SysUtils_Format(L"SELECT TARIHI FROM BANKAHR WHERE BAG_NO = %s",&puStack_64,0);
      puStack_b0 = (undefined4 *)0x215fc3f;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_158);
      puStack_b0 = (undefined4 *)0x215fc4a;
      Variants__VarToReal(auStack_144);
      uStack_1c = (double)in_ST1;
      puStack_b0 = (undefined4 *)0x215fc53;
      cVar4 = DmGenelU_GMEntegrasyonYap();
      bVar6 = cVar4 == '\0';
      if (!bVar6) {
        puStack_b0 = (undefined4 *)0x215fc64;
        System__UStrEqual(uStack_8,&UNK_02160738);
        if (bVar6) {
          puStack_b0 = uStack_1c._4_4_;
          uStack_b4 = (undefined4)uStack_1c;
          puStack_b8 = (undefined1 *)0x215fc77;
          cVar4 = GMGenelU_GMOnayKontrol(CONCAT22(extraout_var,2),0);
          if (cVar4 == '\0') {
            puStack_b8 = (undefined1 *)0x215fc80;
            SysUtils_Abort();
          }
        }
      }
      puStack_b8 = (undefined1 *)0x215fc8f;
      Variants__VarFromInt(auStack_184,0,1);
      puStack_b8 = auStack_184;
      uStack_bc = 0;
      uStack_c0 = 0;
      puStack_c4 = auStack_174;
      puStack_c8 = &uStack_188;
      uStack_cc = 0x215fcb9;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&uStack_194);
      uStack_cc = 0x215fccf;
      System__UStrCat3(&uStack_190,&UNK_021605e4,uStack_194);
      uStack_cc = 0x215fce0;
      SysUtils_QuotedStr(uStack_190,&puStack_18c);
      puStack_64 = puStack_18c;
      puStack_60 = (undefined4 *)CONCAT31(puStack_60._1_3_,0x11);
      uStack_cc = 0x215fcfc;
      SysUtils_Format(L"DELETE FROM BANKAHR WHERE BAG_NO = %s",&puStack_64,0);
      puStack_c8 = (undefined4 *)0x215fd18;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_188);
      puStack_c8 = (undefined4 *)0x215fd2a;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
      uStack_1c = (double)CONCAT44(puStack_20,puStack_24);
      puStack_20 = (undefined *)0x215fd3b;
      SysUtils_IntToStr(&uStack_19c);
      uStack_1c = (double)CONCAT44(0x215fd51,(undefined4)uStack_1c);
      System__UStrCat3(&uStack_198,&UNK_021607a0,uStack_19c);
      uStack_1c = (double)CONCAT44(0x215fd5e,(undefined4)uStack_1c);
      GMGenelU_GMYevmiyeFisSil(1,uStack_198);
      uStack_1c = 4.94065645841247e-324;
      puStack_20 = &UNK_021605d4;
      puStack_24 = (undefined4 *)0x1;
      uStack_d4 = *(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x274);
      puStack_28 = (undefined4 *)0x215fd98;
      TAsGenelCmp_SQLCalistirScr(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x60),
                   &uStack_d4);
    }
    else if (iVar5 == 2) {
      puStack_28 = (undefined4 *)0x215fdac;
      Variants__VarFromInt(auStack_1bc,0,1);
      puStack_28 = auStack_1bc;
      uStack_2c = 0;
      uStack_30 = 0;
      ppuStack_34 = apuStack_1ac;
      puStack_38 = (undefined8 *)&uStack_1c0;
      ppuStack_3c = (undefined1 **)0x215fdd6;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&puStack_1c4);
      puStack_64 = puStack_1c4;
      puStack_60._0_1_ = 0x11;
      ppuStack_3c = (undefined1 **)0x215fdf2;
      SysUtils_Format(L"SELECT BLKODU FROM BANKAHR WHERE BLKODU = %s",&puStack_64,0);
      puStack_38 = (undefined8 *)0x215fe0e;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_1c0);
      puStack_38 = (undefined8 *)0x215fe19;
      puStack_24 = (undefined4 *)Variants__VarToInt64(apuStack_1ac);
      puStack_38 = (undefined8 *)0x215fe2e;
      puStack_20 = extraout_EDX_00;
      Variants__VarFromInt(auStack_1e4,0,1);
      puStack_38 = auStack_1e4;
      ppuStack_3c = (undefined1 **)0x0;
      puStack_40 = (undefined *)0x0;
      puStack_44 = auStack_1d4;
      puStack_48 = &uStack_1e8;
      uStack_4c = 0x215fe58;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&puStack_1ec);
      puStack_64 = puStack_1ec;
      puStack_60._0_1_ = 0x11;
      uStack_4c = 0x215fe74;
      SysUtils_Format(L"SELECT ISLEM_TURU FROM BANKAHR WHERE BLKODU = %s",&puStack_64,0);
      puStack_48 = (undefined4 *)0x215fe90;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_1e8);
      puStack_48 = (undefined4 *)0x215fe9e;
      Variants__VarToUStr(&uStack_8,auStack_1d4);
      puStack_48 = (undefined4 *)0x215fead;
      Variants__VarFromInt(auStack_20c,0,1);
      puStack_48 = auStack_20c;
      uStack_4c = 0;
      uStack_50 = 0;
      puStack_54 = auStack_1fc;
      uStack_5c._4_4_ = (undefined1 **)&uStack_210;
      uStack_5c._0_4_ = 0x215fed7;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&puStack_214);
      puStack_64 = puStack_214;
      puStack_60 = (undefined4 *)CONCAT31(puStack_60._1_3_,0x11);
      uStack_5c._0_4_ = 0x215fef3;
      SysUtils_Format(L"SELECT TARIHI FROM BANKAHR WHERE BLKODU = %s",&puStack_64,0);
      uStack_5c._4_4_ = (undefined1 **)0x215ff0f;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_210);
      uStack_5c._4_4_ = (undefined1 **)0x215ff1a;
      Variants__VarToReal(auStack_1fc);
      uStack_1c = (double)in_ST0;
      uStack_5c._4_4_ = (undefined1 **)0x215ff23;
      cVar4 = DmGenelU_GMEntegrasyonYap();
      bVar6 = cVar4 == '\0';
      if (!bVar6) {
        uStack_5c._4_4_ = (undefined1 **)0x215ff34;
        System__UStrEqual(uStack_8,&UNK_02160738);
        if (bVar6) {
          uStack_5c._4_4_ = (undefined1 **)uStack_1c._4_4_;
          uStack_5c._0_4_ = (undefined4)uStack_1c;
          puStack_60 = (undefined4 *)0x215ff47;
          cVar4 = GMGenelU_GMOnayKontrol(CONCAT22(extraout_var_00,2),0);
          if (cVar4 == '\0') {
            puStack_60 = (undefined4 *)0x215ff50;
            SysUtils_Abort();
          }
        }
      }
      puStack_60 = (undefined4 *)0x215ff5f;
      Variants__VarFromInt(auStack_234,0,1);
      puStack_60 = (undefined4 *)auStack_234;
      puStack_64 = (undefined4 *)0x0;
      puStack_68 = (undefined4 *)0x0;
      ppuStack_6c = apuStack_224;
      ppuStack_70 = &puStack_238;
      puStack_74 = (undefined1 *)0x215ff89;
      (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&puStack_23c);
      puStack_64 = puStack_23c;
      puStack_60 = (undefined4 *)CONCAT31(puStack_60._1_3_,0x11);
      puStack_74 = (undefined1 *)0x215ffa5;
      SysUtils_Format(L"DELETE FROM BANKAHR WHERE BLKODU = %s",&puStack_64,0);
      ppuStack_70 = (undefined1 **)0x215ffc1;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   puStack_238);
      ppuStack_70 = (undefined1 **)0x215ffd3;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
      uStack_1c = (double)CONCAT44(puStack_20,puStack_24);
      puStack_20 = (undefined *)0x215ffe4;
      SysUtils_IntToStr(&uStack_244);
      uStack_1c = (double)CONCAT44(0x215fffa,(undefined4)uStack_1c);
      System__UStrCat3(&uStack_240,&UNK_021607a0,uStack_244);
      uStack_1c = (double)CONCAT44(0x2160007,(undefined4)uStack_1c);
      GMGenelU_GMYevmiyeFisSil(1,uStack_240);
      uStack_1c = 4.94065645841247e-324;
      puStack_20 = &UNK_021605d4;
      puStack_24 = (undefined4 *)0x1;
      uStack_d4 = *(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x274);
      puStack_28 = (undefined4 *)0x2160041;
      TAsGenelCmp_SQLCalistirScr(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x60),
                   &uStack_d4);
    }
  }
  puStack_28 = (undefined4 *)0x2160092;
  iVar5 = (**(code **)(**(int **)(param_1 + 0x3c8) + 0x68))();
  if (extraout_EDX_01 == 0) {
    if (iVar5 != 0) {
LAB_021600a0:
      puStack_20 = (undefined *)0x21600ab;
      TDataSet_Delete(*(undefined4 *)(param_1 + 0x3c4));
    }
  }
  else if (0 < extraout_EDX_01) goto LAB_021600a0;
  puStack_20 = (undefined *)0x0;
  puStack_24 = &uStack_24c;
  puStack_28 = (undefined4 *)0xffffffff;
  uStack_2c = 1;
  uStack_30 = 1;
  uStack_d4 = *(undefined4 *)(param_1 + 0x3c4);
  ppuStack_34 = (undefined4 **)0x21600e2;
  TAsGenelCmp_TrsCommitA(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
               &uStack_d4);
  puStack_20 = (undefined *)0x0;
  puStack_24 = (undefined4 *)0x21600f4;
  System_LoadResString(PTR_PTR_026cf22c,&uStack_254);
  puStack_24 = (undefined4 *)0x2160105;
  Genel__(uStack_254,&uStack_250);
  puStack_24 = (undefined4 *)0x216011b;
  TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,uStack_250,CONCAT22(extraout_var_01,1));
LAB_0216011b:
  uVar2 = uStack_1c._4_4_;
  *in_FS_OFFSET = puStack_20;
  uStack_1c._4_4_ = (undefined4 *)&UNK_021602ec;
  uStack_1c._0_4_ = 0x2160138;
  System__LStrArrayClr(&uStack_254,8,uVar2);
  uStack_1c._0_4_ = 0x216014e;
  System__FinalizeArray(auStack_234,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x216015e;
  System__LStrArrayClr(&puStack_214,2);
  uStack_1c._0_4_ = 0x2160174;
  System__FinalizeArray(auStack_20c,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x2160184;
  System__LStrArrayClr(&puStack_1ec,2);
  uStack_1c._0_4_ = 0x216019a;
  System__FinalizeArray(auStack_1e4,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x21601aa;
  System__LStrArrayClr(&puStack_1c4,2);
  uStack_1c._0_4_ = 0x21601c0;
  System__FinalizeArray(auStack_1bc,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x21601d0;
  System__LStrArrayClr(&uStack_19c,6);
  uStack_1c._0_4_ = 0x21601e6;
  System__FinalizeArray(auStack_184,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x21601f6;
  System__LStrArrayClr(&uStack_164,4);
  uStack_1c._0_4_ = 0x216020c;
  System__FinalizeArray(auStack_154,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x216021c;
  System__LStrArrayClr(&uStack_134,4);
  uStack_1c._0_4_ = 0x2160232;
  System__FinalizeArray(auStack_124,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x2160242;
  System__LStrArrayClr(&uStack_104,4);
  uStack_1c._0_4_ = 0x2160258;
  System__FinalizeArray(auStack_f4,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x2160268;
  System__LStrArrayClr(&uStack_d0,4);
  uStack_1c._0_4_ = 0x216027e;
  System__FinalizeArray(&uStack_c0,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x216028e;
  System__LStrArrayClr(&puStack_a0,2);
  uStack_1c._0_4_ = 0x21602a4;
  System__FinalizeArray(&uStack_98,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x21602b1;
  System__LStrArrayClr(&puStack_78,5);
  uStack_1c._0_4_ = 0x21602b9;
  System__LStrClr(&uStack_5c);
  uStack_1c._0_4_ = 0x21602cc;
  System__FinalizeArray((int)&uStack_5c + 4,&DAT_00401304,2);
  uStack_1c._0_4_ = 0x21602d9;
  System__LStrArrayClr(&puStack_38,5);
  uStack_1c = (double)CONCAT44(uStack_1c._4_4_,0x21602e1);
  System__LStrClr(&uStack_8);
  return;
}

