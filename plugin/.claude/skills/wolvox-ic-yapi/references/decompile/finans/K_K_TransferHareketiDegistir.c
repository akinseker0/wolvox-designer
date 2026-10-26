// K_K_TransferHareketiDegistir  entry=019fb868  body=1872 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x43a294  Variants.@VarFromInt
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x439a8c  Variants.@VarToUStr
//   0x17b99d8  AsGenelU.TAsGenelCmp.SQLTarihCevir
//   0x41c4b4  SysUtils.QuotedStr
//   0x17b956c  AsGenelU.TAsGenelCmp.SQLSayiCevirIns
//   0x19fb6e0  K_KasaHrkU.AciklamaBul_2
//   0x25f4728  DmGenelU.GMEntegrasyonYap
//   0x409764  System.@UStrCat3
//   0x197c450  GMGenelU.GMYevmiyeFisSil
//   0x19787f8  GMGenelU.GMTempTableBosalt
//   0x24ed69c  Genel._
//   0x19788e0  GMGenelU.GMTempFisAktar
//   0x18379b4  WolvoxGenel.TERPGM.GetHrkDovizValue
//   0x416370  Math.IfThen
//   0x25f4958  DmGenelU.GMKasaHsKoduBul
//   0x1978c44  GMGenelU.GMTempHrkAktar
//   0x1979e44  GMGenelU.GMTempToSList
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x19fc038  "NULL"
//   0x19fc20c  "KH_"



void K_K_TransferHareketiDegistir(int param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  undefined1 *puVar3;
  char cVar4;
  undefined4 uVar5;
  undefined2 extraout_var;
  int iVar6;
  undefined2 extraout_var_00;
  int iVar7;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  unkbyte10 in_ST1;
  unkbyte10 in_ST2;
  unkbyte10 in_ST3;
  unkbyte10 in_ST4;
  unkbyte10 in_ST5;
  unkbyte10 in_ST6;
  float10 in_ST7;
  undefined8 uVar16;
  undefined2 uVar17;
  undefined4 uStack_138;
  undefined4 uStack_134;
  undefined2 uStack_130;
  undefined2 uStack_12e;
  undefined4 uStack_12c;
  undefined4 uStack_128;
  undefined2 uStack_124;
  undefined2 uStack_122;
  undefined4 uStack_120;
  undefined4 uStack_11c;
  undefined4 uStack_118;
  undefined4 uStack_114;
  undefined4 uStack_110;
  undefined4 uStack_10c;
  undefined4 uStack_108;
  undefined4 uStack_104;
  undefined4 uStack_100;
  undefined4 uStack_fc;
  undefined4 uStack_f8;
  undefined4 uStack_f4;
  undefined4 uStack_f0;
  undefined2 uStack_ec;
  undefined2 uStack_ea;
  undefined4 uStack_e8;
  undefined4 uStack_e4;
  undefined2 uStack_e0;
  undefined2 uStack_de;
  undefined4 uStack_dc;
  undefined4 uStack_d8;
  undefined4 uStack_d4;
  undefined4 uStack_d0;
  undefined4 uStack_cc;
  undefined4 uStack_c8;
  undefined4 uStack_c4;
  undefined4 uStack_c0;
  undefined2 uStack_bc;
  undefined2 uStack_ba;
  undefined4 uStack_b8;
  undefined4 uStack_b4;
  undefined1 uStack_b0;
  undefined1 uStack_af;
  undefined2 uStack_ae;
  undefined4 uStack_ac;
  undefined4 uStack_a8;
  undefined4 uStack_a4;
  undefined4 uStack_a0;
  undefined4 uStack_9c;
  undefined *puStack_98;
  undefined4 uStack_94;
  undefined8 uStack_90;
  uint uStack_88;
  undefined2 uStack_84;
  undefined2 uStack_82;
  undefined *puStack_80;
  undefined4 uStack_7c;
  undefined1 uStack_78;
  undefined1 uStack_77;
  undefined2 uStack_76;
  undefined4 uStack_74;
  undefined4 uStack_70;
  undefined2 uStack_6c;
  undefined2 uStack_6a;
  undefined4 uStack_68;
  undefined4 uStack_64;
  undefined1 uStack_60;
  undefined1 uStack_5f;
  undefined2 uStack_5e;
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined2 uStack_54;
  undefined2 uStack_52;
  undefined4 uStack_50;
  undefined4 ***pppuStack_4c;
  undefined1 uStack_48;
  undefined1 uStack_47;
  undefined2 uStack_46;
  undefined4 *puStack_44;
  undefined8 uStack_40;
  undefined4 **ppuStack_38;
  undefined1 **ppuStack_34;
  undefined4 *puStack_30;
  undefined4 *puStack_2c;
  undefined4 **ppuStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_c;
  int iStack_8;
  
  puVar1 = PTR_DAT_026cdad8;
  puStack_1c = &stack0xfffffffc;
  iVar7 = 0x26;
  do {
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  puStack_20 = &UNK_019fbfb8;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  ppuStack_28 = (undefined4 **)0x19fb8a0;
  iStack_8 = param_1;
  Variants__VarFromInt(&puStack_2c,0,1);
  ppuStack_28 = &puStack_2c;
  puStack_2c = (undefined4 *)0x0;
  puStack_30 = (undefined4 *)0x0;
  ppuStack_34 = &puStack_1c;
  ppuStack_38 = &puStack_30;
  uStack_40 = (double)CONCAT44(0x19fb8bd,(undefined4)uStack_40);
  uVar5 = (**(code **)(**(int **)(iStack_8 + 0x504) + 0x68))();
  ppuStack_38 = (undefined4 **)&uStack_40;
  ppuStack_34 = (undefined1 **)CONCAT31(ppuStack_34._1_3_,0x10);
  uStack_40 = (double)CONCAT44(0x19fb8dc,uVar5);
  SysUtils_Format(L"SELECT KASA_ADI FROM KASAHR WHERE BLKODU=%d",&ppuStack_38,0);
  ppuStack_38 = (undefined4 **)0x19fb8f0;
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)puVar1,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),puStack_30);
  ppuStack_38 = (undefined4 **)0x19fb8fb;
  Variants__VarToUStr(&uStack_c,&puStack_1c);
  ppuStack_38 = &puStack_44;
  uStack_40 = (double)CONCAT44(0x19fb90c,(undefined4)uStack_40);
  (**(code **)(**(int **)(iStack_8 + 0x4c0) + 0x54))();
  uStack_40 = (double)in_ST0;
  puStack_44 = &uStack_c4;
  uStack_48 = 0x28;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  fVar8 = in_ST7;
  TAsGenelCmp_SQLTarihCevir(*(undefined4 *)puVar1,&UNK_019fc038,0);
  uStack_48 = 0x39;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  SysUtils_QuotedStr(uStack_c4,&uStack_c0);
  uStack_bc = (undefined2)uStack_c0;
  uStack_ba = (undefined2)((uint)uStack_c0 >> 0x10);
  uStack_b8 = CONCAT31(uStack_b8._1_3_,0x11);
  uStack_48 = 0x5f;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x4cc) + 0x74))(*(int **)(iStack_8 + 0x4cc),&uStack_cc);
  uStack_48 = 0x70;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  SysUtils_QuotedStr(uStack_cc,&uStack_c8);
  uStack_b4 = uStack_c8;
  uStack_b0 = 0x11;
  uStack_48 = 0x96;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x4d0) + 0x74))(*(int **)(iStack_8 + 0x4d0),&uStack_d4);
  uStack_48 = 0xa7;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  SysUtils_QuotedStr(uStack_d4,&uStack_d0);
  uStack_ac = uStack_d0;
  uStack_a8 = CONCAT31(uStack_a8._1_3_,0x11);
  uStack_48 = 0xcd;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x4d4) + 0x74))(*(int **)(iStack_8 + 0x4d4),&uStack_dc);
  uStack_48 = 0xde;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  SysUtils_QuotedStr(uStack_dc,&uStack_d8);
  uStack_a4 = uStack_d8;
  uStack_a0 = CONCAT31(uStack_a0._1_3_,0x11);
  uStack_48 = 0xfe;
  uStack_47 = 0xb9;
  uStack_46 = 0x19f;
  uStack_9c = (**(code **)(**(int **)(iStack_8 + 0x4d8) + 100))();
  puStack_98 = (undefined *)((uint)puStack_98 & 0xffffff00);
  uStack_48 = 0x1e;
  uStack_47 = 0xba;
  uStack_46 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x4dc) + 0x74))(*(int **)(iStack_8 + 0x4dc),&uStack_e4);
  uStack_48 = 0x2f;
  uStack_47 = 0xba;
  uStack_46 = 0x19f;
  SysUtils_QuotedStr(uStack_e4,&uStack_e0);
  uStack_90._0_4_ = (undefined1 *)CONCAT31(uStack_90._1_3_,0x11);
  uStack_48 = 0x4f;
  uStack_47 = 0xba;
  uStack_46 = 0x19f;
  uStack_90._4_4_ = (**(code **)(**(int **)(iStack_8 + 0x4e8) + 100))();
  uStack_88 = uStack_88 & 0xffffff00;
  uStack_48 = 0x69;
  uStack_47 = 0xba;
  uStack_46 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x4e0) + 0x5c))();
  uStack_50 = (undefined4)in_ST1;
  pppuStack_4c = (undefined4 ***)((unkuint10)in_ST1 >> 0x20);
  uStack_48 = (undefined1)((unkuint10)in_ST1 >> 0x40);
  uStack_47 = (undefined1)((unkuint10)in_ST1 >> 0x48);
  uStack_54 = 0xba82;
  uStack_52 = 0x19f;
  fVar9 = fVar8;
  TAsGenelCmp_SQLSayiCevirIns(*(undefined4 *)puVar1,&UNK_019fc038,&uStack_e8);
  uStack_84 = (undefined2)uStack_e8;
  uStack_82 = (undefined2)((uint)uStack_e8 >> 0x10);
  puStack_80 = (undefined *)CONCAT31(puStack_80._1_3_,0x11);
  uStack_54 = 0xba9c;
  uStack_52 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x4e4) + 0x5c))();
  uStack_5c = (undefined4)in_ST2;
  uStack_58 = (undefined4)((unkuint10)in_ST2 >> 0x20);
  uStack_54 = (undefined2)((unkuint10)in_ST2 >> 0x40);
  uStack_60 = 0xb5;
  uStack_5f = 0xba;
  uStack_5e = 0x19f;
  fVar10 = fVar9;
  TAsGenelCmp_SQLSayiCevirIns(*(undefined4 *)puVar1,&UNK_019fc038,&uStack_ec);
  uStack_78 = 0x11;
  uStack_60 = 0xcf;
  uStack_5f = 0xba;
  uStack_5e = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x50c) + 0x5c))();
  uStack_68 = (undefined4)in_ST3;
  uStack_64 = (undefined4)((unkuint10)in_ST3 >> 0x20);
  uStack_60 = (undefined1)((unkuint10)in_ST3 >> 0x40);
  uStack_5f = (undefined1)((unkuint10)in_ST3 >> 0x48);
  uStack_6c = 0xbae8;
  uStack_6a = 0x19f;
  fVar11 = fVar10;
  TAsGenelCmp_SQLSayiCevirIns(*(undefined4 *)puVar1,&UNK_019fc038,&uStack_f0);
  uStack_74 = uStack_f0;
  uStack_70 = CONCAT31(uStack_70._1_3_,0x11);
  uStack_6c = 0xbb02;
  uStack_6a = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x508) + 0x5c))();
  uStack_74 = (undefined4)in_ST4;
  uStack_70 = (undefined4)((unkuint10)in_ST4 >> 0x20);
  uStack_6c = (undefined2)((unkuint10)in_ST4 >> 0x40);
  uStack_78 = 0x1b;
  uStack_77 = 0xbb;
  uStack_76 = 0x19f;
  fVar12 = fVar11;
  TAsGenelCmp_SQLSayiCevirIns(*(undefined4 *)puVar1,&UNK_019fc038,&uStack_f4);
  uStack_6c = (undefined2)uStack_f4;
  uStack_6a = (undefined2)((uint)uStack_f4 >> 0x10);
  uStack_68 = CONCAT31(uStack_68._1_3_,0x11);
  uStack_78 = 0x35;
  uStack_77 = 0xbb;
  uStack_76 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x514) + 0x5c))();
  puStack_80 = (undefined *)in_ST5;
  uStack_7c = (undefined4)((unkuint10)in_ST5 >> 0x20);
  uStack_78 = (undefined1)((unkuint10)in_ST5 >> 0x40);
  uStack_77 = (undefined1)((unkuint10)in_ST5 >> 0x48);
  uStack_84 = 0xbb4e;
  uStack_82 = 0x19f;
  fVar13 = fVar12;
  TAsGenelCmp_SQLSayiCevirIns(*(undefined4 *)puVar1,&UNK_019fc038,&uStack_f8);
  uStack_64 = uStack_f8;
  uStack_60 = 0x11;
  uStack_84 = 0xbb68;
  uStack_82 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x510) + 0x5c))();
  uStack_90._4_4_ = (undefined4)in_ST6;
  uStack_88 = (uint)((unkuint10)in_ST6 >> 0x20);
  uStack_84 = (undefined2)((unkuint10)in_ST6 >> 0x40);
  uStack_90._0_4_ = (undefined1 *)0x19fbb81;
  fVar14 = fVar13;
  TAsGenelCmp_SQLSayiCevirIns(*(undefined4 *)puVar1,&UNK_019fc038,&uStack_fc);
  uStack_5c = uStack_fc;
  uStack_58 = CONCAT31(uStack_58._1_3_,0x11);
  uStack_94 = 0x19fbb9a;
  uStack_90._0_4_ = &stack0xfffffffc;
  K_KasaHrkU_AciklamaBul_2(&uStack_104);
  puVar3 = (undefined1 *)uStack_90;
  uStack_90._0_4_ = (undefined1 *)0x19fbbac;
  SysUtils_QuotedStr(uStack_104,&uStack_100,puVar3);
  uStack_54 = (undefined2)uStack_100;
  uStack_52 = (undefined2)((uint)uStack_100 >> 0x10);
  uStack_50 = CONCAT31(uStack_50._1_3_,0x11);
  uStack_90._0_4_ = (undefined1 *)0x19fbbc6;
  ppuStack_38 = (undefined4 **)(**(code **)(**(int **)(iStack_8 + 0x504) + 0x68))();
  pppuStack_4c = &ppuStack_38;
  uStack_48 = 0x10;
  uStack_90._0_4_ = (undefined1 *)0x19fbbeb;
  SysUtils_Format(L"UPDATE KASAHR SET TARIHI=%s,GRUBU=%s,ARA_GRUBU=%s,ALT_GRUBU=%s,DOVIZ_KULLAN=%d,DOVIZ_BIRIMI=%s,KPBDVZ=%d,DOVIZ_ALIS=%s,DOVIZ_SATIS=%s,KPB_GLTUT=%s,KPB_GDTUT=%s,DVZ_GLTUT=%s,DVZ_GDTUT=%s, ACIKLAMA=%s WHERE BLKODU=%d"
               ,&uStack_bc,0xe);
  uStack_90._4_4_ = 0x19fbbfb;
  (**(code **)(**(int **)(iStack_8 + 0x578) + 0x38))(*(int **)(iStack_8 + 0x578),puStack_44);
  uStack_90._4_4_ = 0x19fbc00;
  cVar4 = DmGenelU_GMEntegrasyonYap();
  if (cVar4 == '\0') goto LAB_019fbf6f;
  uStack_90._4_4_ = 0x19fbc1a;
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
  uStack_90._4_4_ = 0x19fbc2d;
  (**(code **)(**(int **)(iStack_8 + 0x4bc) + 0x74))(*(int **)(iStack_8 + 0x4bc),&uStack_10c);
  uStack_90._4_4_ = 0x19fbc43;
  System__UStrCat3(&uStack_108,&UNK_019fc20c,uStack_10c);
  uStack_90._4_4_ = 0x19fbc50;
  GMGenelU_GMYevmiyeFisSil(1,uStack_108);
  uStack_90._4_4_ = 0x19fbc63;
  (**(code **)(**(int **)(iStack_8 + 0x504) + 0x74))(*(int **)(iStack_8 + 0x504),&uStack_114);
  uStack_90._4_4_ = 0x19fbc79;
  System__UStrCat3(&uStack_110,&UNK_019fc20c,uStack_114);
  uStack_90._4_4_ = 0x19fbc86;
  GMGenelU_GMYevmiyeFisSil(1,uStack_110);
  uStack_90._4_4_ = 0x19fbc93;
  iVar7 = (**(code **)(**(int **)(iStack_8 + 0x52c) + 100))();
  if (iVar7 != 1) goto LAB_019fbf6f;
  uStack_90._4_4_ = 0x19fbc9f;
  GMGenelU_GMTempTableBosalt();
  uStack_90._4_4_ = 0x19fbcac;
  (**(code **)(**(int **)(iStack_8 + 0x4c0) + 0x54))();
  uStack_90 = (double)in_ST7;
  uStack_94 = 0x19fbcc3;
  fVar15 = fVar14;
  Genel__(L"Kasa Transferi",&uStack_118);
  uStack_94 = uStack_118;
  puStack_98 = &UNK_019fc24c;
  uStack_9c = 0x19fbce2;
  (**(code **)(**(int **)(iStack_8 + 0x4bc) + 0x74))(*(int **)(iStack_8 + 0x4bc),&uStack_120);
  uStack_9c = 0x19fbcf8;
  System__UStrCat3(&uStack_11c,&UNK_019fc20c,uStack_120);
  uStack_9c = uStack_11c;
  uStack_a0 = 0;
  uStack_a4 = 0;
  uStack_a8 = 0;
  uStack_ac = 0;
  uStack_b0 = 0x1a;
  uStack_af = 0xbd;
  uStack_ae = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x4c8) + 0x74))(*(int **)(iStack_8 + 0x4c8),&uStack_124);
  uStack_b0 = 0x2c;
  uStack_af = 0xbd;
  uStack_ae = 0x19f;
  GMGenelU_GMTempFisAktar(3,CONCAT22(uStack_122,uStack_124),0);
  uStack_b0 = 0x39;
  uStack_af = 0xbd;
  uStack_ae = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x508) + 0x5c))();
  uStack_b8 = SUB104(fVar8,0);
  uStack_b4 = (undefined4)((unkuint10)fVar8 >> 0x20);
  uStack_b0 = (undefined1)((unkuint10)fVar8 >> 0x40);
  uStack_af = (undefined1)((unkuint10)fVar8 >> 0x48);
  uStack_bc = 0xbd4d;
  uStack_ba = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x50c) + 0x5c))();
  uStack_c4 = SUB104(fVar9,0);
  uStack_c0 = (undefined4)((unkuint10)fVar9 >> 0x20);
  uStack_bc = (undefined2)((unkuint10)fVar9 >> 0x40);
  uStack_c8 = 0;
  uStack_cc = 0;
  uStack_d0 = 0;
  uStack_d4 = 0;
  uStack_d8 = 0;
  uStack_dc = 0x19fbd71;
  fVar8 = fVar15;
  (**(code **)(**(int **)(iStack_8 + 0x4dc) + 0x74))(*(int **)(iStack_8 + 0x4dc),&uStack_128);
  uStack_dc = uStack_128;
  uStack_e0 = 0xbd85;
  uStack_de = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x510) + 0x5c))();
  uStack_e8 = SUB104(fVar10,0);
  uStack_e4 = (undefined4)((unkuint10)fVar10 >> 0x20);
  uStack_e0 = (undefined2)((unkuint10)fVar10 >> 0x40);
  uStack_ec = 0xbd99;
  uStack_ea = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x514) + 0x5c))();
  uStack_f4 = SUB104(fVar11,0);
  uStack_f0 = (undefined4)((unkuint10)fVar11 >> 0x20);
  uStack_ec = (undefined2)((unkuint10)fVar11 >> 0x40);
  uStack_f8 = 0x19fbdad;
  iVar7 = (**(code **)(**(int **)(iStack_8 + 0x4e8) + 100))();
  uStack_f8 = CONCAT31((int3)((uint)iVar7 >> 8),iVar7 == 0);
  uStack_fc = 0x19fbdc0;
  iVar7 = (**(code **)(**(int **)(iStack_8 + 0x4e8) + 100))();
  if (iVar7 == 0) {
    uStack_fc = 0x19fbdd1;
    iVar7 = (**(code **)(**(int **)(iStack_8 + 0x4d8) + 100))();
    if (iVar7 != 1) goto LAB_019fbdd4;
    uVar5 = 1;
  }
  else {
LAB_019fbdd4:
    uVar5 = 0;
  }
  uVar2 = uStack_f8;
  uStack_f8 = 0x19fbde5;
  uStack_f8 = TERPGM_GetHrkDovizValue(&LAB_0180c994,uVar5,uVar2);
  uStack_fc = 0;
  uStack_100 = 0;
  uStack_104 = 0;
  uStack_108 = 1;
  uStack_10c = 0;
  uStack_110 = 0;
  uStack_114 = 0;
  uStack_118 = 0;
  uStack_11c = 1;
  uStack_120 = 0;
  uStack_124 = 0xbe07;
  uStack_122 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x508) + 0x5c))();
  fVar9 = (float10)0.0;
  uStack_124 = 0xbe23;
  uStack_122 = 0x19f;
  uVar5 = Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var,
                                                (ushort)(fVar12 < fVar9) << 8 |
                                                (ushort)(NAN(fVar12) || NAN(fVar9)) << 10 |
                                                (ushort)(fVar12 == fVar9) << 0xe) >> 8),
                                fVar12 < fVar9 == 0 && (fVar12 == fVar9) == 0),1,2);
  uStack_124 = (undefined2)uVar5;
  uStack_122 = (undefined2)((uint)uVar5 >> 0x10);
  uStack_128 = 0x19fbe37;
  (**(code **)(**(int **)(iStack_8 + 0x4ec) + 0x74))(*(int **)(iStack_8 + 0x4ec),&uStack_130);
  uStack_128 = 0x19fbe48;
  DmGenelU_GMKasaHsKoduBul(CONCAT22(uStack_12e,uStack_130),&uStack_12c);
  uVar5 = CONCAT22(uStack_122,uStack_124);
  uStack_124 = 0xbe56;
  uStack_122 = 0x19f;
  GMGenelU_GMTempHrkAktar(uStack_12c,0,uVar5);
  uStack_124 = 0xbe63;
  uStack_122 = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x50c) + 0x5c))();
  uStack_12c = SUB104(fVar13,0);
  uStack_128 = (undefined4)((unkuint10)fVar13 >> 0x20);
  uStack_124 = (undefined2)((unkuint10)fVar13 >> 0x40);
  uStack_130 = 0xbe77;
  uStack_12e = 0x19f;
  (**(code **)(**(int **)(iStack_8 + 0x508) + 0x5c))();
  uStack_138 = SUB104(fVar14,0);
  uStack_134 = (undefined4)((unkuint10)fVar14 >> 0x20);
  uStack_130 = (undefined2)((unkuint10)fVar14 >> 0x40);
  iVar7 = **(int **)(iStack_8 + 0x4dc);
  (**(code **)(iVar7 + 0x74))(*(int **)(iStack_8 + 0x4dc),&uStack_134,iVar7,0,0,0,0,0);
  (**(code **)(**(int **)(iStack_8 + 0x514) + 0x5c))();
  (**(code **)(**(int **)(iStack_8 + 0x510) + 0x5c))();
  uVar16 = SUB108(fVar15,0);
  uVar17 = (undefined2)((unkuint10)fVar15 >> 0x40);
  iVar7 = (**(code **)(**(int **)(iStack_8 + 0x4e8) + 100))();
  iVar6 = (**(code **)(**(int **)(iStack_8 + 0x4e8) + 100))();
  if (iVar6 == 0) {
    iVar6 = (**(code **)(**(int **)(iStack_8 + 0x4d8) + 100))();
    if (iVar6 != 1) goto LAB_019fbefe;
    uVar5 = 1;
  }
  else {
LAB_019fbefe:
    uVar5 = 0;
  }
  TERPGM_GetHrkDovizValue(&LAB_0180c994,uVar5,iVar7 == 0,uVar16,uVar17);
  (**(code **)(**(int **)(iStack_8 + 0x50c) + 0x5c))();
  fVar9 = (float10)0.0;
  uStack_90._4_4_ = 0x19fbf4d;
  uStack_90._4_4_ =
       Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var_00,
                                             (ushort)(fVar8 < fVar9) << 8 |
                                             (ushort)(NAN(fVar8) || NAN(fVar9)) << 10 |
                                             (ushort)(fVar8 == fVar9) << 0xe) >> 8),
                             fVar8 < fVar9 == 0 && (fVar8 == fVar9) == 0),1,2);
  uStack_90._0_4_ = (undefined1 *)0x19fbf5c;
  DmGenelU_GMKasaHsKoduBul(uStack_c,&uStack_138);
  uVar5 = uStack_90._4_4_;
  uStack_90._4_4_ = 0x19fbf6a;
  GMGenelU_GMTempHrkAktar(uStack_138,0,uVar5);
  uStack_90._4_4_ = 0x19fbf6f;
  GMGenelU_GMTempToSList();
LAB_019fbf6f:
  puVar1 = puStack_80;
  *in_FS_OFFSET = uStack_88;
  puStack_80 = &UNK_019fbfbf;
  uStack_84 = 0xbf8c;
  uStack_82 = 0x19f;
  System__LStrArrayClr(&uStack_138,0x1f,puVar1);
  uStack_84 = 0xbf94;
  uStack_82 = 0x19f;
  System__LStrClr(&puStack_44);
  uStack_84 = 0xbf9c;
  uStack_82 = 0x19f;
  System__LStrClr(&puStack_30);
  uStack_84 = 0xbfaf;
  uStack_82 = 0x19f;
  System__FinalizeArray(&puStack_2c,&DAT_00401304,2);
  uStack_84 = 0xbfb7;
  uStack_82 = 0x19f;
  System__LStrClr(&uStack_c);
  return;
}

