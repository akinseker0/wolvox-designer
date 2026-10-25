// cari_CariHrkGMAktar  entry=01ebf484  body=242 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409268  System.@UStrAddRef
//   0x18375d0  WolvoxGenel.TERPGM.GetDovizValueFromCariHr
//   0x6163b0  DB.TDataSet.FieldByName
//   0x181e294  WolvoxGenel.TCariGenel.GetCHIslemTuru
//   0x409764  System.@UStrCat3
//   0x416370  Math.IfThen
//   0x24ed69c  Genel._
//   0x41ff84  SysUtils.Format
//   0x25f4958  DmGenelU.GMKasaHsKoduBul
//   0x1978c44  GMGenelU.GMTempHrkAktar
//   0x406a0c  System.TObject.Free
//   0x1ec2b70  D_CariU.TD_Cari.GetCHBankaIslemUcretiToKPB
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x18379b4  WolvoxGenel.TERPGM.GetHrkDovizValue
//   0x25f4ab0  DmGenelU.GMBankaAdiHsKoduBul
//   0x4096a4  System.@UStrCat
//   0x25f1fa4  DmGenelU.BankaKKPosAdiBul
//   0x25f5050  DmGenelU.GMBankaKKHsKoduBul
//   0x25f53a0  DmGenelU.GMBankaPosHsKoduBul
//   0x4163ac  Math.IfThen
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x6178cc  DB.TDataSet.First
//   0x409848  System.@UStrCatN
//   0x19788e0  GMGenelU.GMTempFisAktar
//   0x617be8  DB.TDataSet.Next
//   0x618880  DB.TDataSet.GotoBookmark
//   0x1ebf324  D_CariU.OzelIslemHesapBul
//   0x409278  System.@UStrArrayClr
//   0x40b2f0  System.@DynArrayClear
// --- Referans verilen string'ler ---
//   0x1ec0a00  "ISLEM_TURU"
//   0x1ec0a24  "KPB_ATUT"
//   0x1ec0a44  "KPB_BTUT"
//   0x1ec0a64  "SUBE_KODU"
//   0x1ec0a84  "subeKodu="
//   0x1ec0aa8  "KASA_ADI"
//   0x1ec0ac8  "kasasına ait"
//   0x1ec0af0  ""%s" "
//   0x1ec0b08  "BANKA_ISLEM_UCRETI"
//   0x1ec0b3c  "DOVIZ_BIRIMI"
//   0x1ec0b64  "KPBDVZ"
//   0x1ec0b80  "DOVIZ_KULLAN"
//   0x1ec0ba8  "banka işlem ücretine ait"
//   0x1ec0be8  "DVZ_ATUT"
//   0x1ec0c08  "DVZ_BTUT"
//   0x1ec0c28  "BLBNHSKODU"
//   0x1ec0c4c  "BANKA_ADI"
//   0x1ec0c6c  "bankasına ait"
//   0x1ec0c94  " (İşlem Ücreti)"
//   0x1ec0cc0  "bankasına ait kredi kartı"
//   0x1ec0d00  "KKARTI_DETAY"
//   0x1ec0d28  "POS_DETAY"
//   0x1ec0d48  "bankası pos işlemine ait"
//   0x1ec0d98  "belgeTuru="
//   0x1ec0dbc  "EDF_BELGE_TURU"
//   0x1ec0de8  "\n"
//   0x1ec0dfc  "belgeTuruDiger="
//   0x1ec0e28  "EDF_BELGE_TURU_DIG"
//   0x1ec0e5c  "bankası pos provizyon işlemine ait"
//   0x1ec0eb0  "MUH_HESKODU"
//   0x1ec0ed4  "Tahakkuk"
//   0x1ec0ef4  "Bonus işlem türüne ait"
//   0x1ec0f30  "özel işlem türüne ait "



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void cari_CariHrkGMAktar(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4
                        ,undefined4 ***param_5,undefined4 param_6,undefined4 param_7)

{
  undefined1 *puVar1;
  undefined8 *puVar2;
  undefined4 **ppuVar3;
  undefined **ppuVar4;
  char cVar5;
  char cVar6;
  undefined4 ***pppuVar7;
  int *piVar8;
  undefined4 uVar9;
  undefined2 extraout_var;
  undefined2 extraout_var_00;
  undefined2 extraout_var_01;
  undefined2 extraout_var_02;
  undefined2 extraout_var_03;
  undefined2 extraout_var_04;
  undefined2 extraout_var_05;
  int iVar10;
  undefined2 extraout_var_06;
  undefined2 extraout_var_07;
  undefined1 *extraout_EDX;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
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
  undefined4 *puVar20;
  undefined *puVar21;
  undefined4 uVar22;
  undefined4 uVar23;
  undefined4 uVar24;
  undefined8 uVar25;
  undefined2 uVar26;
  undefined4 uVar27;
  undefined4 uVar28;
  double dVar29;
  undefined8 uVar30;
  undefined2 uVar31;
  undefined4 uStack_198;
  undefined *puStack_194;
  undefined8 uStack_190;
  undefined4 **ppuStack_188;
  undefined4 **ppuStack_184;
  undefined4 uStack_180;
  undefined4 **ppuStack_17c;
  undefined4 uStack_178;
  undefined4 ***pppuStack_174;
  undefined4 uStack_170;
  undefined4 **ppuStack_16c;
  undefined4 uStack_168;
  undefined4 ***pppuStack_164;
  undefined *puStack_160;
  undefined4 **ppuStack_15c;
  undefined4 uStack_158;
  undefined4 uStack_154;
  undefined4 **ppuStack_150;
  undefined4 uStack_14c;
  undefined4 uStack_148;
  undefined2 uStack_144;
  undefined2 uStack_142;
  undefined *puStack_140;
  undefined *puStack_13c;
  undefined4 uStack_138;
  undefined4 uStack_134;
  undefined4 uStack_130;
  undefined4 uStack_12c;
  undefined4 uStack_128;
  undefined4 uStack_124;
  undefined2 uStack_120;
  undefined2 uStack_11e;
  undefined4 uStack_11c;
  undefined4 uStack_118;
  undefined8 uStack_114;
  undefined4 uStack_10c;
  undefined *puStack_108;
  undefined2 uStack_104;
  undefined2 uStack_102;
  undefined *puStack_100;
  undefined4 **ppuStack_fc;
  undefined8 uStack_f8;
  undefined4 **ppuStack_f0;
  undefined *puStack_ec;
  undefined *puStack_e8;
  undefined4 ***pppuStack_e4;
  undefined *puStack_e0;
  undefined *puStack_dc;
  undefined4 uStack_d8;
  undefined4 uStack_d4;
  undefined4 uStack_d0;
  undefined4 uStack_cc;
  undefined4 **ppuStack_c8;
  undefined4 **ppuStack_c4;
  undefined8 uStack_c0;
  undefined *puStack_b8;
  undefined4 ***pppuStack_b4;
  undefined4 **ppuStack_b0;
  undefined4 **ppuStack_ac;
  undefined4 **ppuStack_a8;
  undefined4 **ppuStack_a4;
  undefined4 uStack_a0;
  undefined4 uStack_9c;
  undefined4 **ppuStack_98;
  undefined *puStack_94;
  undefined1 *puStack_90;
  undefined4 **ppuStack_8c;
  undefined4 ***pppuStack_88;
  undefined4 **ppuStack_84;
  undefined4 **ppuStack_80;
  undefined4 uStack_7c;
  undefined4 **ppuStack_78;
  undefined *puStack_74;
  undefined4 uStack_70;
  undefined2 uStack_6c;
  undefined2 uStack_6a;
  undefined2 uStack_68;
  undefined2 uStack_66;
  undefined4 **ppuStack_64;
  undefined4 **ppuStack_60;
  undefined2 uStack_5c;
  undefined2 uStack_5a;
  undefined4 **ppuStack_58;
  undefined4 **ppuStack_54;
  undefined2 uStack_50;
  undefined2 uStack_4e;
  undefined4 uStack_4c;
  undefined4 uStack_48;
  undefined1 auStack_44 [8];
  undefined4 **ppuStack_3c;
  undefined4 uStack_38;
  uint uStack_34;
  undefined4 **ppuStack_30;
  ushort uStack_2c;
  undefined2 uStack_2a;
  undefined4 **ppuStack_28;
  ushort uStack_24;
  undefined2 uStack_22;
  undefined1 *puStack_20;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  iVar10 = 0x32;
  do {
    iVar10 = iVar10 + -1;
  } while (iVar10 != 0);
  LOCK();
  UNLOCK();
  uStack_c = 0;
  puStack_20 = (undefined1 *)0x1ebf4aa;
  uStack_8 = param_2;
  System__UStrAddRef(0);
  puStack_20 = (undefined1 *)0x1ebf4b2;
  System__UStrAddRef(param_7);
  puStack_20 = (undefined1 *)0x1ebf4ba;
  System__UStrAddRef(param_6);
  puStack_20 = (undefined1 *)0x1ebf4c2;
  System__UStrAddRef(param_5);
  puStack_20 = (undefined1 *)0x1ebf4ca;
  System__UStrAddRef(param_4);
  uStack_24 = 0x9e1;
  uStack_22 = 0x1ec;
  ppuStack_28 = (undefined4 **)*in_FS_OFFSET;
  *in_FS_OFFSET = &ppuStack_28;
  uStack_2c = 0xf4e7;
  uStack_2a = 0x1eb;
  puStack_20 = &stack0xfffffffc;
  pppuVar7 = (undefined4 ***)TERPGM_GetDovizValueFromCariHr(&UNK_0180c994,uStack_8,0);
  uStack_2c = 0xf4f6;
  uStack_2a = 0x1eb;
  piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a00);
  uStack_2c = 0xf4fb;
  uStack_2a = 0x1eb;
  uVar9 = (**(code **)(*piVar8 + 100))();
  uStack_2c = 0xf507;
  uStack_2a = 0x1eb;
  cVar5 = TCariGenel_GetCHIslemTuru(&UNK_018097d8,uVar9);
  switch(cVar5) {
  case '\x03':
    uStack_2c = 0xf56e;
    uStack_2a = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    uStack_2c = 0xf573;
    uStack_2a = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_34 = SUB104(in_ST0,0);
    ppuStack_30 = (undefined4 **)((unkuint10)in_ST0 >> 0x20);
    uStack_2c = (ushort)((unkuint10)in_ST0 >> 0x40);
    uStack_38._0_2_ = 0xf587;
    uStack_38._2_2_ = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
    uStack_38._0_2_ = 0xf58c;
    uStack_38._2_2_ = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    auStack_44._4_4_ = SUB104(in_ST1,0);
    ppuStack_3c = (undefined4 **)((unkuint10)in_ST1 >> 0x20);
    uStack_38._0_2_ = (ushort)((unkuint10)in_ST1 >> 0x40);
    auStack_44._0_4_ = (undefined4 ***)0x0;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_4e = 0;
    ppuStack_54 = (undefined4 **)&UNK_01ebf5a8;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    ppuStack_54 = (undefined4 **)&UNK_01ebf5b0;
    (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_34);
    ppuStack_54 = (undefined4 **)&UNK_01ebf5c0;
    System__UStrCat3(&ppuStack_30,&UNK_01ec0a84,uStack_34);
    ppuStack_54 = ppuStack_30;
    uStack_5c = 0;
    uStack_5a = 0;
    ppuStack_60 = (undefined4 ***)0x0;
    ppuStack_64 = (undefined4 **)0x0;
    uStack_68 = 1;
    uStack_66 = 0;
    uStack_6c = 0;
    uStack_6a = 0;
    uStack_70 = 0;
    puStack_74 = (undefined *)0x0;
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 1;
    ppuStack_80 = (undefined4 ***)0x0;
    ppuStack_84 = (undefined4 **)&UNK_01ebf5e6;
    ppuStack_58 = pppuVar7;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    ppuStack_84 = (undefined4 **)&UNK_01ebf5eb;
    (**(code **)(*piVar8 + 0x5c))();
    fVar11 = (float10)0.0;
    ppuStack_84 = (undefined4 **)&UNK_01ebf607;
    ppuStack_84 = (undefined4 **)
                  Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var,
                                                           (ushort)(in_ST2 < fVar11) << 8 |
                                                           (ushort)(NAN(in_ST2) || NAN(fVar11)) <<
                                                           10 | (ushort)(in_ST2 == fVar11) << 0xe)
                                                 >> 8),
                                           in_ST2 < fVar11 == 0 && (in_ST2 == fVar11) == 0),1,2);
    pppuStack_88 = (undefined4 ***)&uStack_38;
    ppuStack_8c = (undefined4 **)&UNK_01ebf619;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0aa8);
    ppuStack_8c = (undefined4 **)&UNK_01ebf621;
    (**(code **)(*piVar8 + 0x74))(piVar8,auStack_44);
    auStack_44._4_4_ = auStack_44._0_4_;
    ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
    ppuStack_8c = (undefined4 **)(auStack_44 + 4);
    puStack_90 = &UNK_01ebf63c;
    Genel__(&UNK_01ec0ac8,&uStack_4c);
    puStack_90 = &UNK_01ebf64c;
    System__UStrCat3(&uStack_48,&UNK_01ec0af0,uStack_4c);
    ppuVar3 = ppuStack_8c;
    ppuStack_8c = (undefined4 **)&UNK_01ebf657;
    SysUtils_Format(uStack_48,ppuVar3,0);
    ppuStack_8c = (undefined4 **)CONCAT22(uStack_38._2_2_,(ushort)uStack_38);
    puStack_90 = &UNK_01ebf668;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0aa8);
    puStack_90 = &UNK_01ebf670;
    (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_54);
    puStack_90 = &UNK_01ebf67b;
    DmGenelU_GMKasaHsKoduBul(ppuStack_54,&uStack_50);
    pppuVar7 = pppuStack_88;
    pppuStack_88 = (undefined4 ***)&UNK_01ebf685;
    GMGenelU_GMTempHrkAktar(CONCAT22(uStack_4e,uStack_50),ppuStack_8c,pppuVar7);
    break;
  case '\x04':
    uStack_2c = 0xf691;
    uStack_2a = 0x1eb;
    TObject_Free(pppuVar7);
    ppuStack_28 = (undefined4 ***)0x0;
    uStack_24 = 0;
    uStack_2c = 0xf6aa;
    uStack_2a = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a00);
    uStack_2c = 0xf6af;
    uStack_2a = 0x1eb;
    iVar10 = (**(code **)(*piVar8 + 100))();
    fVar11 = in_ST0;
    fVar12 = in_ST1;
    fVar13 = in_ST2;
    if (iVar10 == 4) {
      uStack_2c = 0xf6c1;
      uStack_2a = 0x1eb;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
      uStack_2c = 0xf6c6;
      uStack_2a = 0x1eb;
      fVar13 = in_ST3;
      in_ST3 = in_ST4;
      in_ST4 = in_ST5;
      in_ST5 = in_ST6;
      in_ST6 = in_ST7;
      (**(code **)(*piVar8 + 0x5c))();
      fVar11 = in_ST1;
      fVar12 = in_ST2;
      if ((float10)0.0 < in_ST0) {
        uStack_2c = 0xf6df;
        uStack_2a = 0x1eb;
        fVar11 = in_ST6;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b08);
        uStack_2c = 0xf6e4;
        uStack_2a = 0x1eb;
        fVar12 = fVar13;
        fVar13 = in_ST3;
        in_ST3 = in_ST4;
        in_ST4 = in_ST5;
        in_ST5 = in_ST6;
        in_ST6 = fVar11;
        (**(code **)(*piVar8 + 0x5c))();
        fVar11 = in_ST2;
        if ((float10)0.0 < in_ST1) {
          uStack_2c = 0xf6fa;
          uStack_2a = 0x1eb;
          fVar11 = fVar12;
          fVar12 = fVar13;
          fVar13 = in_ST3;
          in_ST3 = in_ST4;
          in_ST4 = in_ST5;
          in_ST5 = in_ST6;
          TD_Cari_GetCHBankaIslemUcretiToKPB(param_1,uStack_8);
          uStack_2c = SUB102(in_ST2,0);
          uStack_2a = (undefined2)((unkuint10)in_ST2 >> 0x10);
          ppuStack_28 = (undefined4 **)((unkuint10)in_ST2 >> 0x20);
          uStack_24 = (ushort)((unkuint10)in_ST2 >> 0x40);
        }
      }
    }
    fVar14 = fVar11;
    fVar15 = in_ST6;
    if ((float10)0.0 <
        (float10)CONCAT28(uStack_24,CONCAT44(ppuStack_28,CONCAT22(uStack_2a,uStack_2c)))) {
      uStack_2c = uStack_24;
      uStack_2a = 0;
      ppuStack_30 = ppuStack_28;
      uStack_34 = (uint)uStack_24;
      uStack_38._0_2_ = 0;
      uStack_38._2_2_ = 0;
      ppuStack_3c = (undefined4 **)0x0;
      auStack_44._4_4_ = 0;
      auStack_44._0_4_ = (undefined4 ***)0x0;
      uStack_48 = 0;
      uStack_4c = 0;
      uStack_50 = 0;
      uStack_4e = 0;
      ppuStack_54 = (undefined4 **)&UNK_01ebf737;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
      ppuStack_54 = (undefined4 **)&UNK_01ebf73f;
      (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_5c);
      ppuStack_54 = (undefined4 **)&UNK_01ebf74f;
      System__UStrCat3(&ppuStack_58,&UNK_01ec0a84,CONCAT22(uStack_5a,uStack_5c));
      ppuStack_54 = ppuStack_58;
      ppuStack_58 = (undefined4 **)&UNK_01ebf760;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b3c);
      ppuStack_58 = (undefined4 **)&UNK_01ebf768;
      (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_60);
      ppuStack_58 = ppuStack_60;
      uStack_5c = 0xf779;
      uStack_5a = 0x1eb;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b08);
      uStack_5c = 0xf77e;
      uStack_5a = 0x1eb;
      fVar14 = fVar12;
      fVar12 = fVar13;
      fVar13 = in_ST3;
      in_ST3 = in_ST4;
      in_ST4 = in_ST5;
      in_ST5 = in_ST6;
      in_ST6 = fVar15;
      (**(code **)(*piVar8 + 0x5c))();
      ppuStack_64 = SUB104(fVar11,0);
      ppuStack_60 = (undefined4 **)((unkuint10)fVar11 >> 0x20);
      uStack_5c = (undefined2)((unkuint10)fVar11 >> 0x40);
      uStack_68 = 0;
      uStack_66 = 0;
      uStack_6c = 0;
      uStack_6a = 0;
      uStack_70 = 0;
      puStack_74 = &UNK_01ebf798;
      fVar15 = in_ST6;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
      puStack_74 = &UNK_01ebf79d;
      iVar10 = (**(code **)(*piVar8 + 100))();
      puStack_74 = (undefined *)CONCAT31((int3)((uint)iVar10 >> 8),iVar10 == 0);
      ppuStack_78 = (undefined4 **)&UNK_01ebf7a8;
      cVar5 = AnaFormU_DovizKullan();
      if (cVar5 == '\0') {
code_r0x01ebf7d7:
        uVar9 = 0;
      }
      else {
        ppuStack_78 = (undefined4 **)&UNK_01ebf7b9;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b80);
        ppuStack_78 = (undefined4 **)&UNK_01ebf7be;
        iVar10 = (**(code **)(*piVar8 + 100))();
        if (iVar10 != 1) goto code_r0x01ebf7d7;
        ppuStack_78 = (undefined4 **)&UNK_01ebf7ce;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
        ppuStack_78 = (undefined4 **)&UNK_01ebf7d3;
        iVar10 = (**(code **)(*piVar8 + 100))();
        if (iVar10 != 0) goto code_r0x01ebf7d7;
        uVar9 = 1;
      }
      puVar21 = puStack_74;
      puStack_74 = &UNK_01ebf7e8;
      puStack_74 = (undefined *)TERPGM_GetHrkDovizValue(&UNK_0180c994,uVar9,puVar21);
      ppuStack_78 = (undefined4 ***)0x0;
      uStack_7c = 0;
      ppuStack_80 = (undefined4 ***)0x0;
      ppuStack_84 = (undefined4 ***)0x1;
      pppuStack_88 = (undefined4 ***)0x0;
      ppuStack_8c = (undefined4 ***)0x0;
      puStack_90 = (undefined *)0x0;
      puStack_94 = (undefined *)0x0;
      ppuStack_98 = (undefined4 ***)0x1;
      uStack_9c = 0;
      uStack_a0 = &ppuStack_64;
      ppuStack_a4 = (undefined4 **)&UNK_01ebf816;
      (**(code **)(**(int **)(*_DAT_026ccd80 + 0x634) + 0x74))
                (*(int **)(*_DAT_026ccd80 + 0x634),&uStack_68);
      auStack_44._4_4_ = CONCAT22(uStack_66,uStack_68);
      ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
      ppuStack_a4 = (undefined4 **)(auStack_44 + 4);
      ppuStack_a8 = (undefined4 **)&UNK_01ebf831;
      Genel__(&UNK_01ec0ba8,&uStack_70);
      ppuStack_a8 = (undefined4 **)&UNK_01ebf841;
      System__UStrCat3(&uStack_6c,&UNK_01ec0af0,uStack_70);
      ppuVar3 = ppuStack_a4;
      ppuStack_a4 = (undefined4 **)&UNK_01ebf84c;
      SysUtils_Format(CONCAT22(uStack_6a,uStack_6c),ppuVar3,0);
      ppuStack_a4 = ppuStack_64;
      ppuStack_a8 = (undefined4 **)&UNK_01ebf865;
      (**(code **)(**(int **)(*_DAT_026ccd80 + 0x634) + 0x74))
                (*(int **)(*_DAT_026ccd80 + 0x634),&puStack_74);
      ppuVar3 = ppuStack_a4;
      ppuStack_a4 = (undefined4 **)&UNK_01ebf872;
      GMGenelU_GMTempHrkAktar(puStack_74,ppuVar3,CONCAT22(extraout_var_06,1));
    }
    uStack_2c = 0xf87f;
    uStack_2a = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    uStack_2c = 0xf884;
    uStack_2a = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_34 = SUB104(fVar14,0);
    ppuStack_30 = (undefined4 **)((unkuint10)fVar14 >> 0x20);
    uStack_2c = (ushort)((unkuint10)fVar14 >> 0x40);
    uStack_38._0_2_ = 0xf898;
    uStack_38._2_2_ = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
    uStack_38._0_2_ = 0xf89d;
    uStack_38._2_2_ = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    auStack_44._4_4_ = SUB104(fVar12,0);
    ppuStack_3c = (undefined4 **)((unkuint10)fVar12 >> 0x20);
    uStack_38._0_2_ = (ushort)((unkuint10)fVar12 >> 0x40);
    auStack_44._0_4_ = (undefined4 ***)0x0;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_4e = 0;
    ppuStack_54 = (undefined4 **)&UNK_01ebf8b9;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    ppuStack_54 = (undefined4 **)&UNK_01ebf8c1;
    (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_7c);
    ppuStack_54 = (undefined4 **)&UNK_01ebf8d1;
    System__UStrCat3(&ppuStack_78,&UNK_01ec0a84,uStack_7c);
    ppuStack_54 = ppuStack_78;
    ppuStack_58 = (undefined4 **)&UNK_01ebf8e2;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b3c);
    ppuStack_58 = (undefined4 **)&UNK_01ebf8ea;
    (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_80);
    ppuStack_58 = ppuStack_80;
    uStack_5c = 0xf8fb;
    uStack_5a = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0be8);
    uStack_5c = 0xf900;
    uStack_5a = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    ppuStack_64 = SUB104(fVar13,0);
    ppuStack_60 = (undefined4 **)((unkuint10)fVar13 >> 0x20);
    uStack_5c = (undefined2)((unkuint10)fVar13 >> 0x40);
    uStack_68 = 0xf914;
    uStack_66 = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c08);
    uStack_68 = 0xf919;
    uStack_66 = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_70 = SUB104(in_ST3,0);
    uStack_6c = (undefined2)((unkuint10)in_ST3 >> 0x20);
    uStack_6a = (undefined2)((unkuint10)in_ST3 >> 0x30);
    uStack_68 = (undefined2)((unkuint10)in_ST3 >> 0x40);
    puStack_74 = &UNK_01ebf92d;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
    puStack_74 = &UNK_01ebf932;
    iVar10 = (**(code **)(*piVar8 + 100))();
    puStack_74 = (undefined *)CONCAT31((int3)((uint)iVar10 >> 8),iVar10 == 0);
    ppuStack_78 = (undefined4 **)&UNK_01ebf93d;
    cVar5 = AnaFormU_DovizKullan();
    if (cVar5 == '\0') {
code_r0x01ebf96c:
      uVar9 = 0;
    }
    else {
      ppuStack_78 = (undefined4 **)&UNK_01ebf94e;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b80);
      ppuStack_78 = (undefined4 **)&UNK_01ebf953;
      iVar10 = (**(code **)(*piVar8 + 100))();
      if (iVar10 != 1) goto code_r0x01ebf96c;
      ppuStack_78 = (undefined4 **)&UNK_01ebf963;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
      ppuStack_78 = (undefined4 **)&UNK_01ebf968;
      iVar10 = (**(code **)(*piVar8 + 100))();
      if (iVar10 != 0) goto code_r0x01ebf96c;
      uVar9 = 1;
    }
    puVar21 = puStack_74;
    puStack_74 = &UNK_01ebf97d;
    puStack_74 = (undefined *)TERPGM_GetHrkDovizValue(&UNK_0180c994,uVar9,puVar21);
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 0;
    ppuStack_80 = (undefined4 ***)0x0;
    ppuStack_84 = (undefined4 ***)0x1;
    pppuStack_88 = (undefined4 ***)0x0;
    ppuStack_8c = (undefined4 ***)0x0;
    puStack_90 = (undefined *)0x0;
    puStack_94 = (undefined *)0x0;
    ppuStack_98 = (undefined4 ***)0x1;
    uStack_9c = 0;
    uStack_a0._0_2_ = 0xf99f;
    uStack_a0._2_2_ = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c28);
    uStack_a0._0_2_ = 0xf9a4;
    uStack_a0._2_2_ = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    ppuStack_a8 = SUB104(in_ST4,0);
    ppuStack_a4 = (undefined4 **)((unkuint10)in_ST4 >> 0x20);
    uStack_a0._0_2_ = (undefined2)((unkuint10)in_ST4 >> 0x40);
    ppuStack_ac = (undefined4 **)&UNK_01ebf9b7;
    DmGenelU_GMBankaAdiHsKoduBul(CONCAT22(extraout_var_00,1),&ppuStack_84);
    ppuStack_ac = ppuStack_84;
    ppuStack_b0 = (undefined4 **)&UNK_01ebf9c8;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    ppuStack_b0 = (undefined4 **)&UNK_01ebf9cd;
    (**(code **)(*piVar8 + 0x5c))();
    fVar11 = (float10)0.0;
    ppuStack_b0 = (undefined4 **)&UNK_01ebf9e9;
    ppuStack_b0 = (undefined4 **)
                  Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var_01,
                                                           (ushort)(in_ST5 < fVar11) << 8 |
                                                           (ushort)(NAN(in_ST5) || NAN(fVar11)) <<
                                                           10 | (ushort)(in_ST5 == fVar11) << 0xe)
                                                 >> 8),
                                           in_ST5 < fVar11 == 0 && (in_ST5 == fVar11) == 0),1,2);
    pppuStack_b4 = &pppuStack_88;
    puStack_b8 = &UNK_01ebf9fe;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c4c);
    puStack_b8 = &UNK_01ebfa09;
    (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_8c);
    auStack_44._4_4_ = ppuStack_8c;
    ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
    puStack_b8 = auStack_44 + 4;
    uStack_c0 = (double)CONCAT44(&UNK_01ebfa2a,(undefined1 *)uStack_c0);
    Genel__(&UNK_01ec0c6c,&puStack_94);
    uStack_c0 = (double)CONCAT44(&UNK_01ebfa40,(undefined1 *)uStack_c0);
    System__UStrCat3(&puStack_90,&UNK_01ec0af0,puStack_94);
    puVar21 = puStack_b8;
    puStack_b8 = &UNK_01ebfa4e;
    SysUtils_Format(puStack_90,puVar21,0);
    ppuVar3 = ppuStack_b0;
    ppuStack_b0 = (undefined4 **)&UNK_01ebfa5b;
    GMGenelU_GMTempHrkAktar(ppuVar3,pppuStack_88,pppuStack_b4);
    if ((float10)CONCAT28(uStack_24,CONCAT44(ppuStack_28,CONCAT22(uStack_2a,uStack_2c))) <=
        (float10)0.0) break;
    uStack_2c = 0;
    uStack_2a = 0;
    ppuStack_30 = (undefined4 ***)0x0;
    uStack_34 = 0;
    uStack_38._0_2_ = uStack_24;
    uStack_38._2_2_ = 0;
    ppuStack_3c = ppuStack_28;
    auStack_44._4_4_ = 0;
    auStack_44._0_4_ = (undefined4 ***)0x0;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_4e = 0;
    ppuStack_54 = (undefined4 **)&UNK_01ebfa94;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    ppuStack_54 = (undefined4 **)&UNK_01ebfa9f;
    (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_9c);
    ppuStack_54 = (undefined4 **)&UNK_01ebfab5;
    System__UStrCat3(&ppuStack_98,&UNK_01ec0a84,uStack_9c);
    ppuStack_54 = ppuStack_98;
    ppuStack_58 = (undefined4 **)&UNK_01ebfac9;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b3c);
    ppuStack_58 = (undefined4 **)&UNK_01ebfad4;
    (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_a0);
    ppuStack_58 = (undefined4 **)CONCAT22(uStack_a0._2_2_,(undefined2)uStack_a0);
    uStack_5c = 0;
    uStack_5a = 0;
    ppuStack_60 = (undefined4 ***)0x0;
    ppuStack_64 = (undefined4 **)0x0;
    uStack_68 = 0xfaee;
    uStack_66 = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b08);
    uStack_68 = 0xfaf3;
    uStack_66 = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_70 = SUB104(in_ST6,0);
    uStack_6c = (undefined2)((unkuint10)in_ST6 >> 0x20);
    uStack_6a = (undefined2)((unkuint10)in_ST6 >> 0x30);
    uStack_68 = (undefined2)((unkuint10)in_ST6 >> 0x40);
    puStack_74 = &UNK_01ebfb07;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
    puStack_74 = &UNK_01ebfb0c;
    iVar10 = (**(code **)(*piVar8 + 100))();
    puStack_74 = (undefined *)CONCAT31((int3)((uint)iVar10 >> 8),iVar10 == 0);
    ppuStack_78 = (undefined4 **)&UNK_01ebfb17;
    cVar5 = AnaFormU_DovizKullan();
    if (cVar5 == '\0') {
code_r0x01ebfb46:
      uVar9 = 0;
    }
    else {
      ppuStack_78 = (undefined4 **)&UNK_01ebfb28;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b80);
      ppuStack_78 = (undefined4 **)&UNK_01ebfb2d;
      iVar10 = (**(code **)(*piVar8 + 100))();
      if (iVar10 != 1) goto code_r0x01ebfb46;
      ppuStack_78 = (undefined4 **)&UNK_01ebfb3d;
      piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
      ppuStack_78 = (undefined4 **)&UNK_01ebfb42;
      iVar10 = (**(code **)(*piVar8 + 100))();
      if (iVar10 != 0) goto code_r0x01ebfb46;
      uVar9 = 1;
    }
    puVar21 = puStack_74;
    puStack_74 = &UNK_01ebfb57;
    puStack_74 = (undefined *)TERPGM_GetHrkDovizValue(&UNK_0180c994,uVar9,puVar21);
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 0;
    ppuStack_80 = (undefined4 **)&UNK_01ebfb74;
    (**(code **)(**(int **)(*_DAT_026cf018 + 0xb4) + 0x74))
              (*(int **)(*_DAT_026cf018 + 0xb4),&ppuStack_a4);
    ppuStack_80 = (undefined4 **)&UNK_01ebfb84;
    System__UStrCat(&ppuStack_a4,&UNK_01ec0c94);
    ppuStack_80 = ppuStack_a4;
    ppuStack_84 = (undefined4 ***)0x0;
    pppuStack_88 = (undefined4 ***)0x0;
    ppuStack_8c = (undefined4 ***)0x0;
    puStack_90 = (undefined *)0x0;
    puStack_94 = (undefined *)0x0;
    ppuStack_98 = (undefined4 ***)0x1;
    uStack_9c = 0;
    uStack_a0._0_2_ = 0xfba6;
    uStack_a0._2_2_ = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c28);
    uStack_a0._0_2_ = 0xfbab;
    uStack_a0._2_2_ = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    ppuStack_a8 = SUB104(fVar15,0);
    ppuStack_a4 = (undefined4 **)((unkuint10)fVar15 >> 0x20);
    uStack_a0._0_2_ = (undefined2)((unkuint10)fVar15 >> 0x40);
    ppuStack_ac = (undefined4 **)&UNK_01ebfbc1;
    DmGenelU_GMBankaAdiHsKoduBul(CONCAT22(extraout_var_02,1),&ppuStack_a8);
    ppuStack_ac = ppuStack_a8;
    ppuStack_b0 = &ppuStack_ac;
    pppuStack_b4 = (undefined4 ***)&UNK_01ebfbdc;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c4c);
    pppuStack_b4 = (undefined4 ***)&UNK_01ebfbe7;
    (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_b0);
    auStack_44._4_4_ = ppuStack_b0;
    ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
    pppuStack_b4 = (undefined4 ***)(auStack_44 + 4);
    puStack_b8 = &UNK_01ebfc08;
    Genel__(&UNK_01ec0c6c,&puStack_b8);
    puVar21 = puStack_b8;
    puStack_b8 = &UNK_01ebfc1e;
    System__UStrCat3(&pppuStack_b4,&UNK_01ec0af0,puVar21);
    pppuVar7 = pppuStack_b4;
    pppuStack_b4 = (undefined4 ***)&UNK_01ebfc2c;
    SysUtils_Format(pppuVar7,pppuVar7,0);
    ppuVar3 = ppuStack_b0;
    ppuStack_b0 = (undefined4 **)&UNK_01ebfc3c;
    GMGenelU_GMTempHrkAktar(ppuVar3,ppuStack_ac,CONCAT22(extraout_var_07,2));
    break;
  case '\x05':
  case '\x11':
    uStack_2c = 0xfc4e;
    uStack_2a = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    uStack_2c = 0xfc53;
    uStack_2a = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_34 = SUB104(in_ST0,0);
    ppuStack_30 = (undefined4 **)((unkuint10)in_ST0 >> 0x20);
    uStack_2c = (ushort)((unkuint10)in_ST0 >> 0x40);
    uStack_38._0_2_ = 0xfc67;
    uStack_38._2_2_ = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
    uStack_38._0_2_ = 0xfc6c;
    uStack_38._2_2_ = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    auStack_44._4_4_ = SUB104(in_ST1,0);
    ppuStack_3c = (undefined4 **)((unkuint10)in_ST1 >> 0x20);
    uStack_38._0_2_ = (ushort)((unkuint10)in_ST1 >> 0x40);
    auStack_44._0_4_ = (undefined4 ***)0x0;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_4e = 0;
    ppuStack_54 = (undefined4 **)&UNK_01ebfc88;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    ppuStack_54 = (undefined4 **)&UNK_01ebfc93;
    (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_c0);
    ppuStack_54 = (undefined4 **)&UNK_01ebfca9;
    System__UStrCat3((int)&uStack_c0 + 4,&UNK_01ec0a84,(undefined1 *)uStack_c0);
    ppuStack_54 = uStack_c0._4_4_;
    uStack_5c = 0;
    uStack_5a = 0;
    ppuStack_60 = (undefined4 ***)0x0;
    ppuStack_64 = (undefined4 **)0x0;
    uStack_68 = 1;
    uStack_66 = 0;
    uStack_6c = 0;
    uStack_6a = 0;
    uStack_70 = 0;
    puStack_74 = (undefined *)0x0;
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 1;
    ppuStack_80 = (undefined4 ***)0x0;
    ppuStack_84 = (undefined4 **)&UNK_01ebfcd2;
    ppuStack_58 = pppuVar7;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a00);
    ppuStack_84 = (undefined4 **)&UNK_01ebfcd7;
    uVar9 = (**(code **)(*piVar8 + 100))();
    ppuStack_84 = (undefined4 **)&UNK_01ebfce3;
    cVar5 = TCariGenel_GetCHIslemTuru(&UNK_018097d8,uVar9);
    ppuStack_84 = (undefined4 **)&UNK_01ebfcf7;
    ppuStack_84 = (undefined4 **)Math_IfThen(cVar5 == '\x05',2,1);
    pppuStack_88 = &ppuStack_c4;
    ppuStack_8c = (undefined4 **)&UNK_01ebfd0c;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c4c);
    ppuStack_8c = (undefined4 **)&UNK_01ebfd17;
    (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_c8);
    auStack_44._4_4_ = ppuStack_c8;
    ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
    ppuStack_8c = (undefined4 **)(auStack_44 + 4);
    puStack_90 = &UNK_01ebfd38;
    Genel__(&UNK_01ec0cc0,&uStack_d0);
    puStack_90 = &UNK_01ebfd4e;
    System__UStrCat3(&uStack_cc,&UNK_01ec0af0,uStack_d0);
    ppuVar3 = ppuStack_8c;
    ppuStack_8c = (undefined4 **)&UNK_01ebfd5c;
    SysUtils_Format(uStack_cc,ppuVar3,0);
    ppuStack_8c = ppuStack_c4;
    puStack_90 = &UNK_01ebfd70;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c28);
    puStack_90 = &UNK_01ebfd75;
    puStack_94 = (undefined *)(**(code **)(*piVar8 + 0x68))();
    ppuStack_98 = (undefined4 **)&UNK_01ebfd84;
    puStack_90 = extraout_EDX;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0d00);
    ppuStack_98 = (undefined4 **)&UNK_01ebfd8f;
    (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_dc);
    ppuStack_98 = (undefined4 **)&UNK_01ebfda0;
    DmGenelU_BankaKKPosAdiBul(puStack_dc,&uStack_d8);
    ppuStack_98 = (undefined4 **)&UNK_01ebfdb1;
    DmGenelU_GMBankaKKHsKoduBul(uStack_d8,&uStack_d4);
    puVar1 = puStack_90;
    puStack_90 = &UNK_01ebfdbe;
    GMGenelU_GMTempHrkAktar(uStack_d4,puStack_94,puVar1);
    break;
  case '\x06':
  case '\x12':
    uStack_2c = 0xfdd0;
    uStack_2a = 0x1eb;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c28);
    uStack_2c = 0xfdd5;
    uStack_2a = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_34 = SUB104(in_ST0,0);
    ppuStack_30 = (undefined4 **)((unkuint10)in_ST0 >> 0x20);
    uStack_2c = (ushort)((unkuint10)in_ST0 >> 0x40);
    uStack_38 = &stack0xffffffe8;
    ppuStack_3c._0_1_ = cVar5 == '\x12';
    ppuStack_3c._1_3_ = (undefined3)((uint)uStack_38 >> 8);
    auStack_44._4_4_ = &UNK_01ebfdf4;
    fVar11 = in_ST7;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0d28);
    auStack_44._4_4_ = &UNK_01ebfdff;
    (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_e0);
    auStack_44._4_4_ = &UNK_01ebfe10;
    DmGenelU_GMBankaPosHsKoduBul(puStack_e0,&uStack_10,&stack0xffffffec);
    auStack_44._4_4_ = &UNK_01ebfe1d;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    auStack_44._4_4_ = &UNK_01ebfe22;
    (**(code **)(*piVar8 + 0x5c))();
    auStack_44 = (undefined1  [8])(double)in_ST1;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0xfe38;
    uStack_4e = 0x1eb;
    fVar12 = fVar11;
    Math_IfThen(cVar5 == '\x06');
    ppuStack_58 = SUB104(in_ST2,0);
    ppuStack_54 = (undefined4 **)((unkuint10)in_ST2 >> 0x20);
    uStack_50 = (undefined2)((unkuint10)in_ST2 >> 0x40);
    uStack_5c = 0xfe4c;
    uStack_5a = 0x1eb;
    fVar13 = fVar12;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
    uStack_5c = 0xfe51;
    uStack_5a = 0x1eb;
    (**(code **)(*piVar8 + 0x5c))();
    dVar29 = (double)in_ST3;
    ppuStack_60 = SUB84(dVar29,0);
    uStack_5c = (undefined2)((ulonglong)dVar29 >> 0x20);
    uStack_5a = (undefined2)((ulonglong)dVar29 >> 0x30);
    ppuStack_64 = (undefined4 **)0x0;
    uStack_68 = 0;
    uStack_66 = 0;
    uStack_6c = 0xfe67;
    uStack_6a = 0x1eb;
    fVar14 = fVar13;
    Math_IfThen(cVar5 == '\x12');
    puStack_74 = SUB104(in_ST4,0);
    uStack_70 = (undefined4)((unkuint10)in_ST4 >> 0x20);
    uStack_6c = (undefined2)((unkuint10)in_ST4 >> 0x40);
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 0;
    ppuStack_80 = (undefined4 ***)0x0;
    ppuStack_84 = (undefined4 ***)0x0;
    pppuStack_88 = (undefined4 ***)&UNK_01ebfe83;
    fVar15 = fVar14;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    pppuStack_88 = (undefined4 ***)&UNK_01ebfe8e;
    (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_e8);
    pppuStack_88 = (undefined4 ***)&UNK_01ebfea4;
    System__UStrCat3(&pppuStack_e4,&UNK_01ec0a84,puStack_e8);
    pppuStack_88 = pppuStack_e4;
    puStack_90 = (undefined *)0x0;
    puStack_94 = (undefined *)0x0;
    ppuStack_98 = (undefined4 ***)0x0;
    uStack_9c = 1;
    uStack_a0._0_2_ = 0;
    uStack_a0._2_2_ = 0;
    ppuStack_a4 = (undefined4 ***)0x0;
    ppuStack_a8 = (undefined4 ***)0x0;
    ppuStack_ac = (undefined4 ***)0x0;
    ppuStack_b0 = (undefined4 **)0x1;
    pppuStack_b4 = (undefined4 ****)0x0;
    puStack_b8 = &UNK_01ebfed5;
    ppuStack_8c = pppuVar7;
    puStack_b8 = (undefined *)Math_IfThen(cVar5 == '\x06',1,2);
    uStack_c0._4_4_ = (undefined4 ***)&puStack_ec;
    uStack_c0._0_4_ = &UNK_01ebfeea;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c4c);
    uStack_c0._0_4_ = &UNK_01ebfef5;
    (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_f0);
    auStack_44._4_4_ = ppuStack_f0;
    ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
    uStack_c0._0_4_ = auStack_44 + 4;
    ppuStack_c4 = (undefined4 **)&UNK_01ebff16;
    Genel__(&UNK_01ec0d48,&uStack_f8);
    ppuStack_c4 = (undefined4 **)&UNK_01ebff2c;
    System__UStrCat3((int)&uStack_f8 + 4,&UNK_01ec0af0,(undefined4)uStack_f8);
    puVar1 = (undefined1 *)uStack_c0;
    uStack_c0._0_4_ = &UNK_01ebff3a;
    SysUtils_Format(uStack_f8._4_4_,puVar1,0);
    ppuVar4 = (undefined **)uStack_c0._4_4_;
    uStack_c0 = (double)CONCAT44(&UNK_01ebff49,(undefined1 *)uStack_c0);
    GMGenelU_GMTempHrkAktar(unaff_EBX,puStack_ec,ppuVar4);
    uStack_c0 = (double)CONCAT44(&UNK_01ebff61,(undefined1 *)uStack_c0);
    (**(code **)(**(int **)(*_DAT_026cf018 + 0xa8) + 0x26c))
              (*(int **)(*_DAT_026cf018 + 0xa8),&stack0xffffffe4);
    uStack_c0 = (double)CONCAT44(&UNK_01ebff72,(undefined1 *)uStack_c0);
    cVar6 = TAsWolvoxGenelCmp_LisansKontrolGet(*_DAT_026cdad8,0xf);
    if (cVar6 != '\0') {
      uStack_c0 = (double)CONCAT44(&UNK_01ebff8c,(undefined1 *)uStack_c0);
      TDataSet_First(*(undefined4 *)(*piRam026ce0e4 + 0x1e4));
      while (*(char *)(*(int *)(*piRam026ce0e4 + 0x1e4) + 0xa5) == '\0') {
        uStack_c0 = (double)CONCAT44(&UNK_01ebffa3,(undefined1 *)uStack_c0);
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1e8) + 0x54))();
        uStack_c0 = (double)in_ST5;
        ppuStack_c4 = param_5;
        ppuStack_c8 = (undefined4 **)&UNK_01ec0d88;
        uStack_cc = param_4;
        uStack_d0 = 0;
        uStack_d4 = 0;
        uStack_d8 = 0;
        puStack_dc = &UNK_01ec0d98;
        puStack_e0 = &UNK_01ebffcf;
        fVar16 = fVar15;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0dbc);
        puStack_e0 = &UNK_01ebffda;
        (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_100);
        puStack_e0 = puStack_100;
        pppuStack_e4 = (undefined4 ***)&UNK_01ec0de8;
        puStack_e8 = &UNK_01ec0dfc;
        puStack_ec = &UNK_01ebfff7;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0e28);
        puStack_ec = &UNK_01ec0002;
        (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_104);
        puStack_ec = (undefined *)CONCAT22(uStack_102,uStack_104);
        ppuStack_f0 = (undefined4 **)&UNK_01ec0018;
        System__UStrCatN(&ppuStack_fc,5);
        ppuStack_f0 = ppuStack_fc;
        uStack_f8 = (double)CONCAT44(&UNK_01ec002f,(undefined4)uStack_f8);
        GMGenelU_GMTempFisAktar(3,uStack_c,param_7);
        uStack_f8 = (double)CONCAT44(&UNK_01ec0041,(undefined4)uStack_f8);
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1fc) + 0x5c))();
        unique0x0000aa00 = (double)in_ST6;
        uStack_f8 = (double)CONCAT44(&UNK_01ec0057,(undefined4)uStack_f8);
        fVar17 = fVar16;
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x200) + 0x5c))();
        in_ST7 = (float10)stack0xffffffc0 - in_ST7;
        uStack_2c = SUB102(in_ST7,0);
        uStack_2a = (undefined2)((unkuint10)in_ST7 >> 0x10);
        ppuStack_28 = (undefined4 **)((unkuint10)in_ST7 >> 0x20);
        uStack_24 = (ushort)((unkuint10)in_ST7 >> 0x40);
        uStack_f8 = (double)in_ST7;
        ppuStack_fc = (undefined4 ***)0x0;
        puStack_100 = (undefined *)0x0;
        uStack_104 = 0x77;
        uStack_102 = 0x1ec;
        fVar18 = fVar17;
        Math_IfThen(cVar5 == '\x06');
        uStack_10c = SUB104(fVar11,0);
        puStack_108 = (undefined *)((unkuint10)fVar11 >> 0x20);
        uStack_104 = (undefined2)((unkuint10)fVar11 >> 0x40);
        uStack_114 = (double)(float10)CONCAT28(uStack_24,
                                               CONCAT44(ppuStack_28,CONCAT22(uStack_2a,uStack_2c)));
        uStack_118 = 0;
        uStack_11c = 0;
        uStack_120 = 0x97;
        uStack_11e = 0x1ec;
        fVar19 = fVar18;
        Math_IfThen(cVar5 == '\x12');
        uStack_128 = SUB104(fVar12,0);
        uStack_124 = (undefined4)((unkuint10)fVar12 >> 0x20);
        uStack_120 = (undefined2)((unkuint10)fVar12 >> 0x40);
        uStack_12c = 0;
        uStack_130 = 0;
        uStack_134 = 0;
        uStack_138 = 0;
        puStack_13c = &UNK_01ec00b3;
        in_ST5 = fVar19;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
        puStack_13c = &UNK_01ec00be;
        (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_10c);
        puStack_13c = &UNK_01ec00d4;
        System__UStrCat3(&puStack_108,&UNK_01ec0a84,uStack_10c);
        puStack_13c = puStack_108;
        puStack_140 = &UNK_01ec00e8;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b3c);
        puStack_140 = &UNK_01ec00f3;
        (**(code **)(*piVar8 + 0x74))(piVar8,(int)&uStack_114 + 4);
        puStack_140 = uStack_114._4_4_;
        uStack_144 = 0x10c;
        uStack_142 = 0x1ec;
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1ec) + 0x5c))();
        unique0x0000aa00 = (double)fVar13;
        uStack_144 = 0x122;
        uStack_142 = 0x1ec;
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1f0) + 0x5c))();
        fVar14 = (float10)stack0xffffffc0 - fVar14;
        uStack_14c = SUB104(fVar14,0);
        uStack_148 = (undefined4)((unkuint10)fVar14 >> 0x20);
        uStack_144 = (undefined2)((unkuint10)fVar14 >> 0x40);
        ppuStack_150 = (undefined4 ***)0x0;
        uStack_154 = 0;
        uStack_158 = 0;
        ppuStack_15c = (undefined4 **)&UNK_01ec013f;
        in_ST6 = in_ST5;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
        ppuStack_15c = (undefined4 **)&UNK_01ec0144;
        iVar10 = (**(code **)(*piVar8 + 100))();
        ppuStack_15c = (undefined4 **)CONCAT31((int3)((uint)(iVar10 + -1) >> 8),iVar10 + -1 == 0);
        puStack_160 = &UNK_01ec0156;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
        puStack_160 = &UNK_01ec015b;
        iVar10 = (**(code **)(*piVar8 + 100))();
        if (iVar10 == 0) {
          puStack_160 = &UNK_01ec016c;
          piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b80);
          puStack_160 = &UNK_01ec0171;
          iVar10 = (**(code **)(*piVar8 + 100))();
          if (iVar10 != 1) goto code_r0x01ec0174;
          uVar9 = 1;
        }
        else {
code_r0x01ec0174:
          uVar9 = 0;
        }
        ppuVar3 = ppuStack_15c;
        ppuStack_15c = (undefined4 **)&UNK_01ec0185;
        ppuStack_15c = (undefined4 **)TERPGM_GetHrkDovizValue(&UNK_0180c994,uVar9,ppuVar3);
        puStack_160 = (undefined *)0x0;
        pppuStack_164 = (undefined4 ***)0x0;
        uStack_168 = 0;
        ppuStack_16c = (undefined4 ***)0x1;
        uStack_170 = 0;
        pppuStack_174 = (undefined4 ***)0x0;
        uStack_178 = 0;
        ppuStack_17c = (undefined4 ***)0x0;
        uStack_180 = 1;
        ppuStack_184 = (undefined4 ***)0x0;
        ppuStack_188 = (undefined4 **)&UNK_01ec01af;
        ppuStack_188 = (undefined4 **)Math_IfThen(cVar5 == '\x06',1,2);
        uStack_190._4_4_ = &uStack_114;
        uStack_190._0_4_ = &UNK_01ec01c4;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c4c);
        uStack_190._0_4_ = &UNK_01ec01cf;
        (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_118);
        dVar29 = stack0xffffffc0;
        auStack_44._4_4_ = uStack_118;
        ppuStack_3c._1_3_ = SUB83(dVar29,5);
        ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
        uStack_190._0_4_ = auStack_44 + 4;
        puStack_194 = &UNK_01ec01f0;
        Genel__(&UNK_01ec0c6c,&uStack_120);
        puStack_194 = &UNK_01ec0206;
        System__UStrCat3(&uStack_11c,&UNK_01ec0af0,CONCAT22(uStack_11e,uStack_120));
        puVar1 = (undefined1 *)uStack_190;
        uStack_190._0_4_ = &UNK_01ec0214;
        SysUtils_Format(uStack_11c,puVar1,0);
        puVar2 = uStack_190._4_4_;
        uStack_190 = (double)CONCAT44(&UNK_01ec0223,(undefined1 *)uStack_190);
        GMGenelU_GMTempHrkAktar(uStack_10,(undefined4)uStack_114,puVar2);
        uStack_190 = (double)CONCAT44(&UNK_01ec0235,(undefined1 *)uStack_190);
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1f0) + 0x5c))();
        in_ST7 = in_ST6;
        if ((float10)0.0 < fVar15) {
          uStack_190 = (double)CONCAT44(&UNK_01ec0257,(undefined1 *)uStack_190);
          fVar11 = in_ST6;
          (**(code **)(**(int **)(*piRam026ce0e4 + 0x200) + 0x5c))();
          uStack_190 = (double)fVar16;
          puStack_194 = (undefined *)0x0;
          uStack_198 = 0;
          fVar16 = in_ST5;
          fVar12 = fVar11;
          Math_IfThen(cVar5 == '\x06');
          uVar30 = SUB108(fVar17,0);
          uVar31 = (undefined2)((unkuint10)fVar17 >> 0x40);
          fVar17 = in_ST6;
          in_ST5 = fVar12;
          (**(code **)(**(int **)(*piRam026ce0e4 + 0x200) + 0x5c))();
          dVar29 = (double)fVar18;
          uVar28 = 0;
          uVar27 = 0;
          fVar18 = fVar11;
          Math_IfThen(cVar5 == '\x12');
          uVar25 = SUB108(fVar19,0);
          uVar26 = (undefined2)((unkuint10)fVar19 >> 0x40);
          uVar24 = 0;
          uVar23 = 0;
          uVar22 = 0;
          uVar9 = 0;
          in_ST6 = in_ST5;
          piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
          (**(code **)(*piVar8 + 0x74))
                    (piVar8,&uStack_128,*piVar8,uVar9,uVar22,uVar23,uVar24,uVar25,uVar26,uVar27,
                     uVar28,dVar29,uVar30,uVar31);
          System__UStrCat3(&uStack_124,&UNK_01ec0a84,uStack_128);
          uVar9 = uStack_124;
          piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b3c);
          (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_12c,*piVar8,uVar9);
          fVar19 = fVar12;
          (**(code **)(**(int **)(*piRam026ce0e4 + 0x1f0) + 0x5c))();
          in_ST7 = in_ST6;
          piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
          iVar10 = (**(code **)(*piVar8 + 100))();
          uVar9 = CONCAT31((int3)((uint)(iVar10 + -1) >> 8),iVar10 + -1 == 0);
          piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
          iVar10 = (**(code **)(*piVar8 + 100))();
          if (iVar10 == 0) {
            piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b80);
            iVar10 = (**(code **)(*piVar8 + 100))();
            if (iVar10 != 1) goto code_r0x01ec0360;
            uVar22 = 1;
          }
          else {
code_r0x01ec0360:
            uVar22 = 0;
          }
          uVar9 = TERPGM_GetHrkDovizValue(&UNK_0180c994,uVar22,uVar9);
          uVar9 = Math_IfThen(cVar5 == '\x06',1,2,0,1,0,0,0,0,1,0,0,0,uVar9);
          puVar20 = &uStack_130;
          piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c4c);
          (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_134,*piVar8,puVar20,uVar9);
          auStack_44._4_4_ = uStack_134;
          ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
          Genel__(&UNK_01ec0e5c,&puStack_13c);
          System__UStrCat3(&uStack_138,&UNK_01ec0af0,puStack_13c);
          SysUtils_Format(uStack_138,auStack_44 + 4,0);
          GMGenelU_GMTempHrkAktar(unaff_ESI,uStack_130,puVar20);
        }
        uStack_190 = (double)CONCAT44(&UNK_01ec0421,(undefined1 *)uStack_190);
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1fc) + 0x5c))();
        uStack_190 = (double)fVar16;
        puStack_194 = (undefined *)0x0;
        uStack_198 = 0;
        fVar11 = in_ST7;
        Math_IfThen(cVar5 == '\x12');
        uVar30 = SUB108(fVar17,0);
        uVar31 = (undefined2)((unkuint10)fVar17 >> 0x40);
        fVar12 = fVar11;
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1fc) + 0x5c))();
        dVar29 = (double)fVar18;
        uVar28 = 0;
        uVar27 = 0;
        fVar13 = fVar12;
        Math_IfThen(cVar5 == '\x06');
        uVar25 = SUB108(fVar19,0);
        uVar26 = (undefined2)((unkuint10)fVar19 >> 0x40);
        uVar24 = 0;
        uVar23 = 0;
        uVar22 = 0;
        uVar9 = 0;
        fVar14 = fVar13;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
        (**(code **)(*piVar8 + 0x74))
                  (piVar8,&uStack_144,*piVar8,uVar9,uVar22,uVar23,uVar24,uVar25,uVar26,uVar27,uVar28
                   ,dVar29,uVar30,uVar31);
        System__UStrCat3(&puStack_140,&UNK_01ec0a84,CONCAT22(uStack_142,uStack_144));
        puVar21 = puStack_140;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b3c);
        (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_148,*piVar8,puVar21);
        (**(code **)(**(int **)(*piRam026ce0e4 + 0x1ec) + 0x5c))();
        fVar15 = fVar14;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
        iVar10 = (**(code **)(*piVar8 + 100))();
        uVar9 = CONCAT31((int3)((uint)(iVar10 + -1) >> 8),iVar10 + -1 == 0);
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b64);
        iVar10 = (**(code **)(*piVar8 + 100))();
        if (iVar10 == 0) {
          piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0b80);
          iVar10 = (**(code **)(*piVar8 + 100))();
          if (iVar10 != 1) goto code_r0x01ec052a;
          uVar22 = 1;
        }
        else {
code_r0x01ec052a:
          uVar22 = 0;
        }
        uVar9 = TERPGM_GetHrkDovizValue(&UNK_0180c994,uVar22,uVar9);
        uVar9 = Math_IfThen(cVar5 == '\x06',2,1,0,1,0,0,0,0,1,0,0,0,uVar9);
        puVar20 = &uStack_14c;
        piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0c4c);
        (**(code **)(*piVar8 + 0x74))(piVar8,&ppuStack_150,*piVar8,puVar20,uVar9);
        auStack_44._4_4_ = ppuStack_150;
        ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
        Genel__(&UNK_01ec0d48,&uStack_158);
        System__UStrCat3(&uStack_154,&UNK_01ec0af0,uStack_158);
        SysUtils_Format(uStack_154,auStack_44 + 4,0);
        GMGenelU_GMTempHrkAktar(unaff_EBX,uStack_14c,puVar20);
        TDataSet_Next(*(undefined4 *)(*piRam026ce0e4 + 0x1e4));
      }
    }
    uStack_c0 = (double)CONCAT44(&UNK_01ec061a,(undefined1 *)uStack_c0);
    TDataSet_GotoBookmark(*(undefined4 *)(*_DAT_026cf018 + 0xa8),unaff_EDI);
    uStack_c0 = (double)CONCAT44(&UNK_01ec0632,(undefined1 *)uStack_c0);
    (**(code **)(**(int **)(*_DAT_026cf018 + 0xa8) + 0x268))
              (*(int **)(*_DAT_026cf018 + 0xa8),unaff_EDI);
    break;
  case '\r':
    uStack_2c = 0x644;
    uStack_2a = 0x1ec;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    uStack_2c = 0x649;
    uStack_2a = 0x1ec;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_34 = SUB104(in_ST0,0);
    ppuStack_30 = (undefined4 **)((unkuint10)in_ST0 >> 0x20);
    uStack_2c = (ushort)((unkuint10)in_ST0 >> 0x40);
    uStack_38._0_2_ = 0x65d;
    uStack_38._2_2_ = 0x1ec;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
    uStack_38._0_2_ = 0x662;
    uStack_38._2_2_ = 0x1ec;
    (**(code **)(*piVar8 + 0x5c))();
    auStack_44._4_4_ = SUB104(in_ST1,0);
    ppuStack_3c = (undefined4 **)((unkuint10)in_ST1 >> 0x20);
    uStack_38._0_2_ = (ushort)((unkuint10)in_ST1 >> 0x40);
    auStack_44._0_4_ = (undefined4 ***)0x0;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_4e = 0;
    ppuStack_54 = (undefined4 **)&UNK_01ec067e;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    ppuStack_54 = (undefined4 **)&UNK_01ec0689;
    (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_160);
    ppuStack_54 = (undefined4 **)&UNK_01ec069f;
    System__UStrCat3(&ppuStack_15c,&UNK_01ec0a84,puStack_160);
    ppuStack_54 = ppuStack_15c;
    uStack_5c = 0;
    uStack_5a = 0;
    ppuStack_60 = (undefined4 ***)0x0;
    ppuStack_64 = (undefined4 **)0x0;
    uStack_68 = 1;
    uStack_66 = 0;
    uStack_6c = 0;
    uStack_6a = 0;
    uStack_70 = 0;
    puStack_74 = (undefined *)0x0;
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 1;
    ppuStack_80 = (undefined4 ***)0x0;
    ppuStack_84 = (undefined4 **)&UNK_01ec06c8;
    ppuStack_58 = pppuVar7;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    ppuStack_84 = (undefined4 **)&UNK_01ec06cd;
    (**(code **)(*piVar8 + 0x5c))();
    fVar11 = (float10)0.0;
    ppuStack_84 = (undefined4 **)&UNK_01ec06e9;
    ppuStack_84 = (undefined4 **)
                  Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var_03,
                                                           (ushort)(in_ST2 < fVar11) << 8 |
                                                           (ushort)(NAN(in_ST2) || NAN(fVar11)) <<
                                                           10 | (ushort)(in_ST2 == fVar11) << 0xe)
                                                 >> 8),
                                           in_ST2 < fVar11 == 0 && (in_ST2 == fVar11) == 0),1,2);
    pppuStack_88 = (undefined4 ***)&UNK_01ec06f7;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0eb0);
    pppuStack_88 = (undefined4 ***)&UNK_01ec0702;
    (**(code **)(*piVar8 + 0x74))(piVar8,&pppuStack_164);
    pppuStack_88 = pppuStack_164;
    ppuStack_8c = (undefined4 **)&UNK_01ec0719;
    Genel__(&UNK_01ec0ed4,&uStack_168);
    ppuVar3 = ppuStack_84;
    ppuStack_84 = (undefined4 **)&UNK_01ec0726;
    GMGenelU_GMTempHrkAktar(pppuStack_88,uStack_168,ppuVar3);
    break;
  case '\x0e':
    uStack_2c = 0x738;
    uStack_2a = 0x1ec;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    uStack_2c = 0x73d;
    uStack_2a = 0x1ec;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_34 = SUB104(in_ST0,0);
    ppuStack_30 = (undefined4 **)((unkuint10)in_ST0 >> 0x20);
    uStack_2c = (ushort)((unkuint10)in_ST0 >> 0x40);
    uStack_38._0_2_ = 0x751;
    uStack_38._2_2_ = 0x1ec;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
    uStack_38._0_2_ = 0x756;
    uStack_38._2_2_ = 0x1ec;
    (**(code **)(*piVar8 + 0x5c))();
    auStack_44._4_4_ = SUB104(in_ST1,0);
    ppuStack_3c = (undefined4 **)((unkuint10)in_ST1 >> 0x20);
    uStack_38._0_2_ = (ushort)((unkuint10)in_ST1 >> 0x40);
    auStack_44._0_4_ = (undefined4 ***)0x0;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_4e = 0;
    ppuStack_54 = (undefined4 **)&UNK_01ec0772;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    ppuStack_54 = (undefined4 **)&UNK_01ec077d;
    (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_170);
    ppuStack_54 = (undefined4 **)&UNK_01ec0793;
    System__UStrCat3(&ppuStack_16c,&UNK_01ec0a84,uStack_170);
    ppuStack_54 = ppuStack_16c;
    ppuStack_58 = (undefined4 ***)0x0;
    uStack_5c = 0;
    uStack_5a = 0;
    ppuStack_60 = (undefined4 ***)0x0;
    ppuStack_64 = (undefined4 **)0x0;
    uStack_68 = 1;
    uStack_66 = 0;
    uStack_6c = 0;
    uStack_6a = 0;
    uStack_70 = 0;
    puStack_74 = (undefined *)0x0;
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 1;
    ppuStack_80 = (undefined4 ***)0x0;
    ppuStack_84 = (undefined4 **)&UNK_01ec07bd;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    ppuStack_84 = (undefined4 **)&UNK_01ec07c2;
    (**(code **)(*piVar8 + 0x5c))();
    fVar11 = (float10)0.0;
    ppuStack_84 = (undefined4 **)&UNK_01ec07de;
    ppuStack_84 = (undefined4 **)
                  Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var_04,
                                                           (ushort)(in_ST2 < fVar11) << 8 |
                                                           (ushort)(NAN(in_ST2) || NAN(fVar11)) <<
                                                           10 | (ushort)(in_ST2 == fVar11) << 0xe)
                                                 >> 8),
                                           in_ST2 < fVar11 == 0 && (in_ST2 == fVar11) == 0),1,2);
    pppuStack_88 = (undefined4 ***)&UNK_01ec07f7;
    (**(code **)(**(int **)(*_DAT_026ccd80 + 0x5cc) + 0x74))
              (*(int **)(*_DAT_026ccd80 + 0x5cc),&pppuStack_174);
    pppuStack_88 = pppuStack_174;
    ppuStack_8c = (undefined4 **)&UNK_01ec080e;
    Genel__(&UNK_01ec0ef4,&uStack_178);
    ppuVar3 = ppuStack_84;
    ppuStack_84 = (undefined4 **)&UNK_01ec081b;
    GMGenelU_GMTempHrkAktar(pppuStack_88,uStack_178,ppuVar3);
    break;
  case '\x14':
  case '\x15':
  case '\x16':
  case '\x17':
  case '\x18':
  case '\x19':
  case '\x1a':
  case '\x1b':
  case '\x1c':
  case '\x1d':
    uStack_2c = 0x82d;
    uStack_2a = 0x1ec;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    uStack_2c = 0x832;
    uStack_2a = 0x1ec;
    (**(code **)(*piVar8 + 0x5c))();
    uStack_34 = SUB104(in_ST0,0);
    ppuStack_30 = (undefined4 **)((unkuint10)in_ST0 >> 0x20);
    uStack_2c = (ushort)((unkuint10)in_ST0 >> 0x40);
    uStack_38._0_2_ = 0x846;
    uStack_38._2_2_ = 0x1ec;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a44);
    uStack_38._0_2_ = 0x84b;
    uStack_38._2_2_ = 0x1ec;
    (**(code **)(*piVar8 + 0x5c))();
    auStack_44._4_4_ = SUB104(in_ST1,0);
    ppuStack_3c = (undefined4 **)((unkuint10)in_ST1 >> 0x20);
    uStack_38._0_2_ = (ushort)((unkuint10)in_ST1 >> 0x40);
    auStack_44._0_4_ = (undefined4 ***)0x0;
    uStack_48 = 0;
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_4e = 0;
    ppuStack_54 = (undefined4 **)&UNK_01ec0867;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a64);
    ppuStack_54 = (undefined4 **)&UNK_01ec0872;
    (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_180);
    ppuStack_54 = (undefined4 **)&UNK_01ec0888;
    System__UStrCat3(&ppuStack_17c,&UNK_01ec0a84,uStack_180);
    ppuStack_54 = ppuStack_17c;
    uStack_5c = 0;
    uStack_5a = 0;
    ppuStack_60 = (undefined4 ***)0x0;
    ppuStack_64 = (undefined4 **)0x0;
    uStack_68 = 1;
    uStack_66 = 0;
    uStack_6c = 0;
    uStack_6a = 0;
    uStack_70 = 0;
    puStack_74 = (undefined *)0x0;
    ppuStack_78 = (undefined4 ***)0x0;
    uStack_7c = 1;
    ppuStack_80 = (undefined4 ***)0x0;
    ppuStack_84 = &ppuStack_184;
    pppuStack_88 = (undefined4 ***)&UNK_01ec08b8;
    ppuStack_58 = pppuVar7;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a00);
    pppuStack_88 = (undefined4 ***)&UNK_01ec08c3;
    (**(code **)(*piVar8 + 0x74))(piVar8,(int)&uStack_190 + 4);
    iVar10 = *(int *)(*_DAT_026d0c60 + 0x3dc);
    piVar8 = *(int **)(iVar10 + 0x340);
    pppuStack_88 = (undefined4 ***)&UNK_01ec08e1;
    uVar9 = (**(code **)(*piVar8 + 0x54))(piVar8,uStack_190._4_4_);
    piVar8 = *(int **)(iVar10 + 0x2ac);
    pppuStack_88 = (undefined4 ***)&UNK_01ec08f9;
    (**(code **)(*piVar8 + 0xc))(piVar8,uVar9,&ppuStack_188);
    auStack_44._4_4_ = ppuStack_188;
    ppuStack_3c = (undefined4 **)CONCAT31(ppuStack_3c._1_3_,0x11);
    pppuStack_88 = (undefined4 ***)(auStack_44 + 4);
    ppuStack_8c = (undefined4 **)&UNK_01ec091a;
    Genel__(&UNK_01ec0f30,&puStack_194);
    ppuStack_8c = (undefined4 **)&UNK_01ec0930;
    System__UStrCat3(&uStack_190,&UNK_01ec0af0,puStack_194);
    pppuVar7 = pppuStack_88;
    pppuStack_88 = (undefined4 ***)&UNK_01ec093e;
    SysUtils_Format((undefined1 *)uStack_190,pppuVar7,0);
    pppuStack_88 = (undefined4 ***)ppuStack_184;
    ppuStack_8c = (undefined4 **)&UNK_01ec0952;
    piVar8 = (int *)TDataSet_FieldByName(uStack_8,&UNK_01ec0a24);
    ppuStack_8c = (undefined4 **)&UNK_01ec0957;
    (**(code **)(*piVar8 + 0x5c))();
    fVar11 = (float10)0.0;
    ppuStack_8c = (undefined4 **)&UNK_01ec0973;
    ppuStack_8c = (undefined4 **)
                  Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var_05,
                                                           (ushort)(in_ST2 < fVar11) << 8 |
                                                           (ushort)(NAN(in_ST2) || NAN(fVar11)) <<
                                                           10 | (ushort)(in_ST2 == fVar11) << 0xe)
                                                 >> 8),
                                           in_ST2 < fVar11 == 0 && (in_ST2 == fVar11) == 0),1,2);
    puStack_94 = &UNK_01ec0980;
    puStack_90 = &stack0xfffffffc;
    D_CariU_OzelIslemHesapBul(&uStack_198);
    pppuVar7 = pppuStack_88;
    pppuStack_88 = (undefined4 ***)0x1ec098e;
    GMGenelU_GMTempHrkAktar(uStack_198,pppuVar7,ppuStack_8c);
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = ppuStack_28;
  puStack_20 = &UNK_01ec09e8;
  uStack_24 = 0x9ab;
  uStack_22 = 0x1ec;
  System__UStrArrayClr(&uStack_198,0x56,puVar1);
  uStack_24 = 0x9b8;
  uStack_22 = 0x1ec;
  System__UStrArrayClr(&uStack_38,3);
  uStack_24 = 0x9c6;
  uStack_22 = 0x1ec;
  System__DynArrayClear(&stack0xffffffe4,&UNK_0041648c);
  uStack_24 = 0x9d3;
  uStack_22 = 0x1ec;
  System__UStrArrayClr(&stack0xffffffe8,4);
  uStack_24 = 0x9e0;
  uStack_22 = 0x1ec;
  System__UStrArrayClr(&param_4,4);
  return;
}

