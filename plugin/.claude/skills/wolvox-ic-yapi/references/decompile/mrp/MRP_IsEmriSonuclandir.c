// MRP_IsEmriSonuclandir  entry=01c45648  body=6844 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x454f28  Classes.TStringList.Create
//   0x24ed69c  Genel._
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x6178cc  DB.TDataSet.First
//   0x1c44e50  K_MRPEmirleriU.PartileriOrtakDagit
//   0x4092d4  System.@UStrLAsg
//   0x17b9be0  AsGenelU.TAsGenelCmp.SQLTarihCevirQ
//   0x17b94d8  AsGenelU.TAsGenelCmp.SQLSayiCevir
//   0x41ff84  SysUtils.Format
//   0x41c4b4  SysUtils.QuotedStr
//   0x617ce8  DB.TDataSet.Edit
//   0x617be8  DB.TDataSet.Next
//   0x4e0a1c  Forms.TApplication.ProcessMessages
//   0x17b7e74  AsGenelU.TAsGenelCmp.SQLCalistirScr
//   0x43a294  Variants.@VarFromInt
//   0x179a894  AsGenelU.TAsGenelCmp.DsLocate
//   0x61503c  DB.TDataSet.Close
//   0x615030  DB.TDataSet.Open
//   0x616e14  DB.TDataSet.DisableControls
//   0x409764  System.@UStrCat3
//   0x43a3dc  Variants.@VarFromInt64
//   0x17b8fe0  AsGenelU.TAsGenelCmp.SQLInsertEkle
//   0x41ce04  SysUtils.IntToStr
//   0x409848  System.@UStrCatN
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x437954  Variants.@VarToReal
//   0x1c9f0ac  D_MRPU.TD_MRP.GetUstOperasyonKodu
//   0x616e34  DB.TDataSet.EnableControls
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x1c7688c  K_MRPEmirDsU.TK_MRPEmirDsF.EmirUretilebilirMikHesapla
//   0x43a4b0  Variants.@VarFromBool
//   0xca6a90  AsStorage.TAsStorage.GetStoredValue
//   0x43f228  Variants.@VarAnd
//   0x43f234  Variants.@VarOr
//   0x437398  Variants.@VarToBool
//   0x1c49578  K_MRPEmirleriU.TK_MRPEmirleriF.GanttSonucOlustur2
//   0x617c18  DB.TDataSet.Prior
//   0x1c44d60  K_MRPEmirleriU.TK_MRPEmirleriF.IsEmirleriOlustur
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
//   0x1c404e0  K_MRPEmirleriU.TK_MRPEmirleriF.CreateGantt
//   0x43f290  Variants.@VarCmpLT
//   0x26156e8  DmGenelU.MRPBlokeKullan
//   0x1e67b1c  D_StokU.TStokBloke.SQLEntegrasyonSil
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x18130b8  WolvoxGenel.TSeriLot.GetEntBagKodu
//   0x4096a4  System.@UStrCat
//   0x1e67be8  D_StokU.TStokBloke.SQLEntegrasyonSilSeriLot
//   0x25f0b18  DmGenelU.DataSetYenileInt
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1c47188  "İşemri sonuçları güncelleniyor..."
//   0x1c474fc  "BLKODU"
//   0x1c47518  "İşemri sonuçları işleniyor..."
//   0x1c47a94  "DURUMU"
//   0x1c47bc0  ",0))"
//   0x1c484b8  "MRP_"
//   0x1c484d0  "Üretim tamamlandı."



/* WARNING: Removing unreachable block (ram,0x01c45688) */

void MRP_IsEmriSonuclandir(int param_1,char param_2)

{
  undefined4 *puVar1;
  double dVar2;
  int iVar3;
  undefined1 *puVar4;
  undefined2 uVar5;
  undefined2 uVar6;
  undefined2 uVar7;
  undefined2 uVar8;
  undefined **ppuVar9;
  char cVar10;
  undefined4 uVar11;
  undefined4 uVar12;
  int iVar13;
  int iVar14;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 extraout_EDX_01;
  undefined4 extraout_EDX_02;
  undefined4 extraout_EDX_03;
  undefined4 extraout_EDX_04;
  undefined4 extraout_EDX_05;
  undefined4 extraout_EDX_06;
  undefined4 extraout_EDX_07;
  undefined4 extraout_EDX_08;
  undefined4 extraout_EDX_09;
  int *piVar15;
  int *piVar16;
  int *in_FS_OFFSET;
  byte bVar17;
  char cVar18;
  float10 in_ST0;
  float10 fVar19;
  float10 fVar20;
  float10 fVar21;
  float10 fVar22;
  float10 fVar23;
  float10 fVar24;
  float10 fVar25;
  float10 fVar26;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  int aiStack_1b54 [181];
  wchar_t *apwStack_1880 [328];
  int aiStack_1360 [181];
  wchar_t *apwStack_108c [779];
  int iStack_460;
  int iStack_45c;
  int iStack_458;
  int iStack_454;
  int iStack_450;
  int iStack_44c;
  int iStack_448;
  undefined1 auStack_444 [16];
  undefined1 auStack_434 [16];
  undefined1 auStack_424 [4];
  undefined4 uStack_420;
  undefined1 auStack_41c [16];
  undefined2 auStack_40c [8];
  undefined1 auStack_3fc [16];
  undefined4 uStack_3ec;
  undefined1 auStack_3e8 [16];
  undefined1 auStack_3d8 [16];
  undefined1 auStack_3c8 [16];
  undefined1 auStack_3b8 [16];
  undefined1 auStack_3a8 [16];
  undefined1 auStack_398 [16];
  undefined1 auStack_388 [16];
  undefined4 uStack_378;
  int aiStack_374 [3];
  undefined1 auStack_368 [4];
  undefined1 auStack_364 [4];
  undefined1 auStack_360 [4];
  undefined1 auStack_35c [4];
  undefined4 uStack_358;
  undefined4 uStack_354;
  undefined4 uStack_350;
  undefined4 uStack_34c;
  undefined1 auStack_348 [16];
  wchar_t awStack_338 [8];
  undefined4 uStack_328;
  int aiStack_324 [4];
  undefined1 auStack_314 [4];
  undefined4 uStack_310;
  undefined *apuStack_30c [4];
  undefined1 auStack_2fc [16];
  undefined4 uStack_2ec;
  undefined1 auStack_2e8 [4];
  undefined4 uStack_2e4;
  undefined1 auStack_2e0 [16];
  undefined4 auStack_2d0 [4];
  undefined4 uStack_2c0;
  int aiStack_2bc [7];
  undefined1 auStack_2a0 [16];
  undefined1 auStack_290 [16];
  undefined4 uStack_280;
  undefined4 uStack_27c;
  undefined4 uStack_278;
  undefined4 uStack_274;
  undefined4 uStack_270;
  undefined4 uStack_26c;
  undefined4 uStack_268;
  undefined4 uStack_264;
  undefined4 uStack_260;
  undefined4 uStack_25c;
  undefined4 uStack_258;
  undefined4 uStack_254;
  undefined4 uStack_250;
  undefined4 uStack_24c;
  undefined4 uStack_248;
  undefined4 uStack_244;
  wchar_t *pwStack_240;
  undefined4 uStack_23c;
  undefined4 uStack_238;
  undefined4 uStack_234;
  undefined4 uStack_230;
  undefined4 uStack_22c;
  undefined4 uStack_228;
  undefined4 uStack_224;
  undefined4 uStack_220;
  undefined4 uStack_21c;
  undefined4 uStack_218;
  undefined4 uStack_214;
  undefined4 uStack_210;
  undefined4 uStack_20c;
  undefined4 uStack_208;
  undefined4 uStack_204;
  undefined4 uStack_200;
  undefined *puStack_1fc;
  int iStack_1f8;
  undefined4 uStack_1f4;
  undefined4 uStack_1f0;
  undefined4 uStack_1ec;
  undefined4 uStack_1e8;
  undefined4 uStack_1e4;
  undefined4 uStack_1e0;
  undefined1 uStack_1dc;
  undefined4 uStack_1d8;
  undefined1 uStack_1d4;
  undefined4 uStack_1d0;
  undefined1 uStack_1cc;
  undefined4 uStack_1c8;
  undefined4 uStack_1c4;
  wchar_t *pwStack_1c0;
  undefined4 auStack_1bc [7];
  undefined1 auStack_1a0 [4];
  undefined4 auStack_19c [4];
  undefined4 uStack_18c;
  undefined1 auStack_188 [4];
  undefined4 uStack_184;
  int aiStack_180 [7];
  int iStack_164;
  undefined1 auStack_160 [4];
  int iStack_15c;
  uint uStack_158;
  undefined **ppuStack_154;
  undefined4 uStack_150;
  undefined8 uStack_14c;
  undefined8 uStack_144;
  undefined4 uStack_13c;
  undefined2 uStack_138;
  undefined2 uStack_136;
  undefined8 uStack_134;
  undefined2 uStack_12c;
  undefined2 uStack_12a;
  undefined4 uStack_128;
  undefined4 uStack_124;
  undefined2 uStack_120;
  undefined2 uStack_11e;
  undefined *puStack_11c;
  undefined *puStack_118;
  undefined1 uStack_114;
  undefined1 uStack_113;
  undefined2 uStack_112;
  wchar_t *pwStack_110;
  wchar_t *pwStack_10c;
  undefined2 uStack_108;
  undefined2 uStack_106;
  wchar_t *pwStack_104;
  wchar_t *pwStack_100;
  undefined1 uStack_fc;
  undefined1 uStack_fb;
  undefined2 uStack_fa;
  wchar_t *pwStack_f8;
  wchar_t *pwStack_f4;
  undefined4 uStack_f0;
  wchar_t *pwStack_ec;
  wchar_t *pwStack_e8;
  undefined1 uStack_e4;
  undefined1 uStack_e3;
  undefined2 uStack_e2;
  wchar_t *pwStack_e0;
  wchar_t *pwStack_dc;
  undefined2 uStack_d8;
  undefined2 uStack_d6;
  undefined *puStack_d4;
  undefined4 uStack_d0;
  undefined2 uStack_cc;
  undefined2 uStack_ca;
  wchar_t *pwStack_c8;
  undefined *puStack_c4;
  undefined2 uStack_c0;
  undefined2 uStack_be;
  undefined1 *puStack_bc;
  undefined4 uStack_b8;
  undefined2 uStack_b4;
  undefined2 uStack_b2;
  undefined1 auStack_b0 [8];
  undefined8 uStack_a8;
  wchar_t *apwStack_a0 [2];
  undefined1 uStack_98;
  undefined1 uStack_97;
  undefined2 uStack_96;
  wchar_t *pwStack_94;
  undefined1 *puStack_90;
  undefined2 uStack_8c;
  undefined2 uStack_8a;
  undefined1 *puStack_88;
  undefined **ppuStack_84;
  int *piStack_80;
  undefined4 uStack_7c;
  undefined *puStack_78;
  undefined2 uStack_74;
  undefined2 uStack_72;
  undefined2 uStack_70;
  undefined2 uStack_6e;
  wchar_t *pwStack_6c;
  undefined2 uStack_68;
  undefined2 uStack_66;
  undefined2 uStack_64;
  undefined2 uStack_62;
  undefined4 uStack_60;
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined2 uStack_50;
  undefined2 uStack_4e;
  undefined4 uStack_4c;
  undefined4 uStack_48;
  undefined2 uStack_44;
  undefined2 uStack_42;
  undefined4 uStack_40;
  int *piStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined **ppuStack_30;
  undefined4 uStack_2c;
  int iStack_28;
  undefined2 uStack_24;
  undefined2 uStack_22;
  undefined1 *puStack_20;
  undefined *puVar27;
  undefined4 uVar28;
  undefined2 uStack_14;
  char cStack_f;
  char cStack_e;
  undefined4 uStack_c;
  int iStack_8;
  
  piVar16 = (int *)PTR_DAT_026cdad8;
  puStack_20 = &stack0xfffffffc;
  iVar14 = 0x8b;
  do {
    iVar14 = iVar14 + -1;
  } while (iVar14 != 0);
  LOCK();
  UNLOCK();
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  *(undefined1 *)(param_1 + 0xb34) = 0;
  uStack_c = 0;
  uStack_22 = 0x1c4;
  uStack_24 = 0x7104;
  bVar17 = 0;
  ppuStack_30 = (undefined **)0x1c456b8;
  iStack_8 = param_1;
  TStringList_Create(&PTR_FUN_00447384,1);
  ppuStack_30 = (undefined **)0x1c456c8;
  Genel__(&UNK_01c47188,&ppuStack_84);
  ppuStack_30 = ppuStack_84;
  uStack_34 = (undefined4 *)0x1c456df;
  TAsGenelCmp_FFormFiltreBasla(*piVar16,iStack_8,*(undefined4 *)(iStack_8 + 0x398));
  piVar15 = *(int **)(*(int *)PTR_DAT_026cc820 + 0x3b4);
  uStack_34 = (undefined4 *)0x1c456f7;
  TDataSet_First(*(undefined4 *)((int)piVar15 + 0x8a4));
  while (*(char *)(*(int *)((int)piVar15 + 0x8a4) + 0xa5) == '\0') {
    uStack_34 = (undefined4 *)0x1c4570e;
    iVar14 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x7b8) + 100))();
    if ((iVar14 == 1) && (param_2 == '\0')) {
      uStack_38._0_2_ = 0x5720;
      uStack_38._2_2_ = 0x1c4;
      uStack_34 = (undefined4 *)&stack0xfffffffc;
      K_MRPEmirleriU_PartileriOrtakDagit(ppuStack_30);
    }
    else {
      uStack_34 = (undefined4 *)0x1c45730;
      System__UStrLAsg(&uStack_c,0);
      fVar21 = in_ST5;
      fVar19 = in_ST6;
      if (param_2 == '\x01') {
        uStack_34 = &uStack_c;
        uStack_38._0_2_ = 0x5749;
        uStack_38._2_2_ = 0x1c4;
        (**(code **)(**(int **)((int)piVar15 + 0x904) + 0x54))();
        dVar2 = (double)in_ST0;
        piStack_3c = SUB84(dVar2,0);
        uStack_38._0_2_ = (undefined2)((ulonglong)dVar2 >> 0x20);
        uStack_38._2_2_ = (undefined2)((ulonglong)dVar2 >> 0x30);
        uStack_40 = (wchar_t *)0x1c4575f;
        fVar21 = in_ST7;
        TAsGenelCmp_SQLTarihCevirQ(*piVar16,0,&uStack_b8);
        uStack_b4 = (undefined2)uStack_b8;
        uStack_b2 = (undefined2)((uint)uStack_b8 >> 0x10);
        auStack_b0[0] = 0x11;
        uStack_40 = (wchar_t *)0x1c4577d;
        in_ST0 = in_ST6;
        (**(code **)(**(int **)((int)piVar15 + 0x908) + 0x54))();
        dVar2 = (double)in_ST1;
        uStack_44 = SUB82(dVar2,0);
        uStack_42 = (undefined2)((ulonglong)dVar2 >> 0x10);
        uStack_40 = (wchar_t *)((ulonglong)dVar2 >> 0x20);
        uStack_48._0_2_ = 0x5793;
        uStack_48._2_2_ = 0x1c4;
        fVar19 = fVar21;
        TAsGenelCmp_SQLTarihCevirQ(*piVar16,0,&puStack_bc);
        auStack_b0._4_4_ = puStack_bc;
        uStack_a8._0_4_ = CONCAT31(uStack_a8._1_3_,0x11);
        uStack_48._0_2_ = 0x57b1;
        uStack_48._2_2_ = 0x1c4;
        in_ST1 = in_ST7;
        (**(code **)(**(int **)((int)piVar15 + 0x8d8) + 0x5c))();
        uStack_50 = SUB102(in_ST2,0);
        uStack_4e = (undefined2)((unkuint10)in_ST2 >> 0x10);
        uStack_4c._0_2_ = (undefined2)((unkuint10)in_ST2 >> 0x20);
        uStack_4c._2_2_ = (undefined2)((unkuint10)in_ST2 >> 0x30);
        uStack_48._0_2_ = (undefined2)((unkuint10)in_ST2 >> 0x40);
        uStack_54._0_2_ = 0x57c5;
        uStack_54._2_2_ = 0x1c4;
        fVar20 = fVar19;
        TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_c0);
        uStack_a8._4_4_ = CONCAT22(uStack_be,uStack_c0);
        apwStack_a0[0] = (wchar_t *)CONCAT31(apwStack_a0[0]._1_3_,0x11);
        uStack_54._0_2_ = 0x57e3;
        uStack_54._2_2_ = 0x1c4;
        in_ST2 = fVar21;
        (**(code **)(**(int **)((int)piVar15 + 0x900) + 0x5c))();
        uStack_5c._0_2_ = SUB102(in_ST3,0);
        uStack_5c._2_2_ = (undefined2)((unkuint10)in_ST3 >> 0x10);
        uStack_58._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x20);
        uStack_58._2_2_ = (undefined2)((unkuint10)in_ST3 >> 0x30);
        uStack_54._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
        uStack_60._0_2_ = 0x57f7;
        uStack_60._2_2_ = 0x1c4;
        fVar21 = fVar20;
        TAsGenelCmp_SQLSayiCevir(*piVar16,&puStack_c4);
        apwStack_a0[1] = (wchar_t *)puStack_c4;
        uStack_98 = 0x11;
        uStack_60._0_2_ = 0x5815;
        uStack_60._2_2_ = 0x1c4;
        in_ST3 = fVar19;
        (**(code **)(**(int **)((int)piVar15 + 0x8d4) + 0x5c))();
        uStack_68 = SUB102(in_ST4,0);
        uStack_66 = (undefined2)((unkuint10)in_ST4 >> 0x10);
        uStack_64 = (undefined2)((unkuint10)in_ST4 >> 0x20);
        uStack_62 = (undefined2)((unkuint10)in_ST4 >> 0x30);
        uStack_60._0_2_ = (undefined2)((unkuint10)in_ST4 >> 0x40);
        pwStack_6c = (wchar_t *)0x1c45829;
        fVar19 = fVar21;
        TAsGenelCmp_SQLSayiCevir(*piVar16,&pwStack_c8);
        pwStack_94 = pwStack_c8;
        puStack_90 = (undefined1 *)CONCAT31(puStack_90._1_3_,0x11);
        pwStack_6c = (wchar_t *)0x1c45847;
        in_ST4 = fVar20;
        (**(code **)(**(int **)((int)piVar15 + 0x8bc) + 0x5c))();
        uStack_34 = SUB104(in_ST5,0);
        ppuStack_30 = (undefined **)((unkuint10)in_ST5 >> 0x20);
        uStack_2c._0_2_ = (undefined2)((unkuint10)in_ST5 >> 0x40);
        uStack_38._0_2_ = 0x585b;
        uStack_38._2_2_ = 0x1c4;
        in_ST7 = fVar19;
        TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_cc);
        uStack_8c = uStack_cc;
        uStack_8a = uStack_ca;
        puStack_88 = (undefined1 *)CONCAT31(puStack_88._1_3_,0x11);
        uStack_38._0_2_ = 0x5883;
        uStack_38._2_2_ = 0x1c4;
        SysUtils_Format(L",BASLAMA_ZAMANI=%s,BITIS_ZAMANI=%s,NET_CALISMA=%s,MOLA_SURESI=%s,KAYIP_ZAMAN=%s,CALISMA_SURESI=%s"
                     ,&uStack_b4,5);
      }
      uStack_34 = &uStack_d0;
      uStack_38._0_2_ = 0x5895;
      uStack_38._2_2_ = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x8c8) + 0x5c))();
      uStack_40 = SUB104(in_ST0,0);
      piStack_3c = (int *)((unkuint10)in_ST0 >> 0x20);
      uStack_38._0_2_ = (undefined2)((unkuint10)in_ST0 >> 0x40);
      uStack_44 = 0x58a9;
      uStack_42 = 0x1c4;
      fVar20 = in_ST7;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&puStack_11c);
      puStack_118 = puStack_11c;
      uStack_114 = 0x11;
      uStack_44 = 0x58c7;
      uStack_42 = 0x1c4;
      in_ST0 = in_ST7;
      (**(code **)(**(int **)((int)piVar15 + 0x8dc) + 0x5c))();
      uStack_4c._0_2_ = SUB102(in_ST1,0);
      uStack_4c._2_2_ = (undefined2)((unkuint10)in_ST1 >> 0x10);
      uStack_48._0_2_ = (undefined2)((unkuint10)in_ST1 >> 0x20);
      uStack_48._2_2_ = (undefined2)((unkuint10)in_ST1 >> 0x30);
      uStack_44 = (undefined2)((unkuint10)in_ST1 >> 0x40);
      uStack_50 = 0x58db;
      uStack_4e = 0x1c4;
      fVar22 = fVar20;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_120);
      pwStack_110 = (wchar_t *)CONCAT22(uStack_11e,uStack_120);
      pwStack_10c = (wchar_t *)CONCAT31(pwStack_10c._1_3_,0x11);
      uStack_50 = 0x58f9;
      uStack_4e = 0x1c4;
      in_ST1 = fVar20;
      (**(code **)(**(int **)((int)piVar15 + 0x8e0) + 0x5c))();
      uStack_58._0_2_ = SUB102(in_ST2,0);
      uStack_58._2_2_ = (undefined2)((unkuint10)in_ST2 >> 0x10);
      uStack_54._0_2_ = (undefined2)((unkuint10)in_ST2 >> 0x20);
      uStack_54._2_2_ = (undefined2)((unkuint10)in_ST2 >> 0x30);
      uStack_50 = (undefined2)((unkuint10)in_ST2 >> 0x40);
      uStack_5c._0_2_ = 0x590d;
      uStack_5c._2_2_ = 0x1c4;
      fVar20 = fVar22;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_124);
      uStack_108 = (undefined2)uStack_124;
      uStack_106 = (undefined2)((uint)uStack_124 >> 0x10);
      pwStack_104 = (wchar_t *)CONCAT31(pwStack_104._1_3_,0x11);
      uStack_5c._0_2_ = 0x592b;
      uStack_5c._2_2_ = 0x1c4;
      in_ST2 = fVar22;
      (**(code **)(**(int **)((int)piVar15 + 0x8d0) + 0x5c))();
      uStack_64 = SUB102(in_ST3,0);
      uStack_62 = (undefined2)((unkuint10)in_ST3 >> 0x10);
      uStack_60._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x20);
      uStack_60._2_2_ = (undefined2)((unkuint10)in_ST3 >> 0x30);
      uStack_5c._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
      uStack_68 = 0x593f;
      uStack_66 = 0x1c4;
      fVar22 = fVar20;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_128);
      pwStack_100 = (wchar_t *)uStack_128;
      uStack_fc = 0x11;
      uStack_68 = 0x595d;
      uStack_66 = 0x1c4;
      in_ST3 = fVar20;
      (**(code **)(**(int **)((int)piVar15 + 0x8cc) + 0x5c))();
      uStack_70 = SUB102(in_ST4,0);
      uStack_6e = (undefined2)((unkuint10)in_ST4 >> 0x10);
      pwStack_6c = (wchar_t *)((unkuint10)in_ST4 >> 0x20);
      uStack_68 = (undefined2)((unkuint10)in_ST4 >> 0x40);
      uStack_74 = 0x5971;
      uStack_72 = 0x1c4;
      in_ST5 = fVar22;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_12c);
      pwStack_f8 = (wchar_t *)CONCAT22(uStack_12a,uStack_12c);
      pwStack_f4 = (wchar_t *)CONCAT31(pwStack_f4._1_3_,0x11);
      uStack_74 = 0x598f;
      uStack_72 = 0x1c4;
      uVar11 = (**(code **)(**(int **)((int)piVar15 + 0xb78) + 0x68))();
      uStack_f0 = &uStack_134;
      pwStack_ec = (wchar_t *)CONCAT31(pwStack_ec._1_3_,0x10);
      uStack_74 = 0x59bf;
      uStack_72 = 0x1c4;
      uStack_134._0_4_ = uVar11;
      (**(code **)(**(int **)((int)piVar15 + 0xb7c) + 0x74))
                (*(int **)((int)piVar15 + 0xb7c),&uStack_13c);
      uStack_74 = 0x59d0;
      uStack_72 = 0x1c4;
      SysUtils_QuotedStr(uStack_13c,&uStack_138);
      pwStack_e8 = (wchar_t *)CONCAT22(uStack_136,uStack_138);
      uStack_e4 = 0x11;
      pwStack_e0 = (wchar_t *)uStack_c;
      pwStack_dc = (wchar_t *)CONCAT31(pwStack_dc._1_3_,0x11);
      uStack_74 = 0x59fe;
      uStack_72 = 0x1c4;
      uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x8a8) + 100))();
      uStack_d8 = (undefined2)uVar11;
      uStack_d6 = (undefined2)((uint)uVar11 >> 0x10);
      puStack_d4 = (undefined *)((uint)puStack_d4 & 0xffffff00);
      uStack_74 = 0x5a20;
      uStack_72 = 0x1c4;
      SysUtils_Format(L"UPDATE MRP_EMIRLERI_IS_EMRI_DETAY SET URETILEN_MIKTAR=%s,KK_ONAY_MIKTARI=%s,KK_IPTAL_MIKTARI=%s,BIRIM_SURE_YENI=%s,BIRIM_SURE_ORT=%s,SONUCLANDI=1,BLPERSKODU=%d,PERSONEL=%s %s WHERE BLKODU=%d"
                   ,&puStack_118,8);
      uStack_70 = 0x5a2e;
      uStack_6e = 0x1c4;
      (**(code **)(*ppuStack_30 + 0x38))(ppuStack_30,uStack_d0);
      uStack_70 = 0x5a39;
      uStack_6e = 0x1c4;
      TDataSet_Edit(*(undefined4 *)((int)piVar15 + 0x8a4));
      uStack_70 = 0x5a44;
      uStack_6e = 0x1c4;
      in_ST4 = fVar22;
      (**(code **)(**(int **)((int)piVar15 + 0x8e0) + 0x5c))();
      uStack_134 = (double)fVar21;
      uStack_70 = 0x5a56;
      uStack_6e = 0x1c4;
      in_ST6 = in_ST5;
      (**(code **)(**(int **)((int)piVar15 + 0x8f4) + 0x5c))();
      uStack_70 = 0x5a71;
      uStack_6e = 0x1c4;
      in_ST7 = in_ST6;
      (**(code **)(**(int **)((int)piVar15 + 0x8e4) + 0xb8))
                (*(int **)((int)piVar15 + 0x8e4),fVar19 != (float10)uStack_134);
      uStack_70 = 0x5a7f;
      uStack_6e = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x8a4) + 0x2a4))();
    }
    uStack_34 = (undefined4 *)0x1c45a8a;
    TDataSet_Next(*(undefined4 *)((int)piVar15 + 0x8a4));
    uStack_34 = (undefined4 *)0x1c45a96;
    TApplication_ProcessMessages(*(undefined4 *)PTR_DAT_026cf3f4);
  }
  fVar21 = in_ST1;
  fVar19 = in_ST3;
  if (param_2 == '\x01') {
    uStack_34 = (undefined4 *)0x1c45abe;
    fVar19 = in_ST5;
    in_ST5 = in_ST7;
    (**(code **)(**(int **)((int)piVar15 + 0x714) + 0x54))();
    uStack_134 = (double)in_ST0;
    uStack_34 = (undefined4 *)0x1c45ad0;
    in_ST0 = in_ST2;
    in_ST2 = in_ST4;
    in_ST4 = in_ST6;
    in_ST6 = in_ST5;
    (**(code **)(**(int **)((int)piVar15 + 0x904) + 0x54))();
    fVar21 = in_ST3;
    in_ST7 = in_ST6;
    if (in_ST1 == (float10)uStack_134) {
      uStack_34 = (undefined4 *)0x1c45ae7;
      fVar21 = fVar19;
      fVar19 = in_ST5;
      in_ST5 = in_ST6;
      (**(code **)(**(int **)((int)piVar15 + 0x718) + 0x54))();
      uStack_144 = (double)in_ST0;
      uStack_34 = (undefined4 *)0x1c45af9;
      in_ST0 = in_ST2;
      in_ST2 = in_ST4;
      in_ST4 = in_ST6;
      in_ST6 = in_ST5;
      (**(code **)(**(int **)((int)piVar15 + 0x908) + 0x54))();
      in_ST7 = in_ST6;
      if (in_ST3 == (float10)uStack_144) {
        uStack_34 = (undefined4 *)0x1c45b10;
        fVar21 = fVar19;
        fVar19 = in_ST5;
        in_ST5 = in_ST6;
        (**(code **)(**(int **)((int)piVar15 + 0x73c) + 0x5c))();
        uStack_14c = (double)in_ST0;
        uStack_34 = (undefined4 *)0x1c45b22;
        in_ST0 = in_ST2;
        in_ST2 = in_ST4;
        in_ST4 = in_ST6;
        in_ST6 = in_ST5;
        (**(code **)(**(int **)((int)piVar15 + 0x8dc) + 0x5c))();
        in_ST7 = in_ST6;
      }
    }
  }
  if ((param_2 == '\0') || (param_2 == '\x02')) {
    uStack_34 = &uStack_150;
    uStack_38._0_2_ = 0x5b5b;
    uStack_38._2_2_ = 0x1c4;
    uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x38c) + 100))();
    uStack_134._4_4_ = uStack_134._4_4_ & 0xffffff00;
    uStack_38._0_2_ = 0x5b7a;
    uStack_38._2_2_ = 0x1c4;
    uStack_134._0_4_ = uVar11;
    SysUtils_Format(L"UPDATE MRP_EMIRLERI_IS_EMRI_DETAY SET SONUCLANDI=1 WHERE BLURKODU=%d AND TEDARIKCI=1"
                 ,&uStack_134,0);
    uStack_34 = (undefined4 *)0x1c45b88;
    (**(code **)(*ppuStack_30 + 0x38))(ppuStack_30,uStack_150);
  }
  if (param_2 != '\x01') {
    uStack_34 = (undefined4 *)0x1c45b99;
    TDataSet_Edit(*(undefined4 *)((int)piVar15 + 0x6d0));
    uStack_34 = (undefined4 *)0x1c45bac;
    (**(code **)(**(int **)((int)piVar15 + 0x6e8) + 0xd4))(*(int **)((int)piVar15 + 0x6e8),1);
    uStack_34 = (undefined4 *)0x1c45bba;
    (**(code **)(**(int **)((int)piVar15 + 0x6d0) + 0x2a4))();
  }
  uStack_34 = (undefined4 *)0x0;
  uStack_38._0_2_ = 1;
  uStack_38._2_2_ = 0;
  piStack_3c = (int *)&UNK_01c474ec;
  uStack_40 = (wchar_t *)0x1;
  ppuStack_154 = ppuStack_30;
  uStack_44 = 0x5be5;
  uStack_42 = 0x1c4;
  TAsGenelCmp_SQLCalistirScr(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),&ppuStack_154);
  if (param_2 == '\x01') {
    uStack_44 = 0x5bfa;
    uStack_42 = 0x1c4;
    uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x6d4) + 100))();
    uStack_38._0_2_ = (undefined2)uVar11;
    uStack_38._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
    uStack_44 = 0x5c08;
    uStack_42 = 0x1c4;
    piStack_3c = (int *)(**(code **)(**(int **)((int)piVar15 + 0x700) + 100))();
    uStack_2c._0_2_ = 0x5c1b;
    uStack_2c._2_2_ = 0x1c4;
    Variants__VarFromInt(aiStack_180 + 3,CONCAT22(uStack_38._2_2_,(undefined2)uStack_38),0xfc);
    uStack_2c._0_2_ = SUB42(piVar15,0);
    uStack_2c._2_2_ = (undefined2)((uint)piVar15 >> 0x10);
    ppuStack_30 = (undefined **)piVar16;
    iStack_164 = aiStack_180[3];
    *(int *)(auStack_160 + (uint)bVar17 * -8) = aiStack_180[(uint)bVar17 * -2 + 4];
    uVar6 = uStack_2c._2_2_;
    uVar5 = (undefined2)uStack_2c;
    ppuVar9 = ppuStack_30;
    (&iStack_15c)[(uint)bVar17 * -2 + (uint)bVar17 * -2] =
         aiStack_180[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 5];
    (&iStack_15c + (uint)bVar17 * -2 + (uint)bVar17 * -2)[(uint)bVar17 * -2 + 1] =
         (aiStack_180 + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 5)[(uint)bVar17 * -2 + 1];
    iVar14 = CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c);
    uStack_2c = aiStack_180 + 7;
    ppuStack_30 = (undefined **)0x0;
    uStack_34 = (undefined4 *)0x1;
    uStack_38._0_2_ = 0x5c4c;
    uStack_38._2_2_ = 0x1c4;
    TAsGenelCmp_DsLocate(*ppuVar9,*(undefined4 *)(iVar14 + 0x6d0),&UNK_01c474fc);
    uStack_38._0_2_ = 0x5c5c;
    uStack_38._2_2_ = 0x1c4;
    Variants__VarFromInt(&uStack_184,piStack_3c,0xfc);
    uStack_38._0_2_ = uVar5;
    uStack_38._2_2_ = uVar6;
    piStack_3c = (int *)ppuVar9;
    iStack_164 = uStack_184;
    *(int *)(auStack_160 + (uint)bVar17 * -8) = aiStack_180[(uint)bVar17 * -2];
    piVar16 = piStack_3c;
    (&iStack_15c)[(uint)bVar17 * -2 + (uint)bVar17 * -2] =
         aiStack_180[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 1];
    (&iStack_15c + (uint)bVar17 * -2 + (uint)bVar17 * -2)[(uint)bVar17 * -2 + 1] =
         (aiStack_180 + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 1)[(uint)bVar17 * -2 + 1];
    piVar15 = (int *)CONCAT22(uStack_38._2_2_,(undefined2)uStack_38);
    uStack_38 = aiStack_180 + 7;
    piStack_3c = (int *)0x0;
    uStack_40 = (wchar_t *)0x1;
    uStack_44 = 0x5c8d;
    uStack_42 = 0x1c4;
    TAsGenelCmp_DsLocate(*piVar16,*(undefined4 *)((int)piVar15 + 0x6fc),&UNK_01c474fc);
  }
  else {
    uStack_44 = 0x5c9a;
    uStack_42 = 0x1c4;
    TDataSet_Close(*(undefined4 *)((int)piVar15 + 0x6fc));
    uStack_44 = 0x5ca5;
    uStack_42 = 0x1c4;
    TDataSet_Open(*(undefined4 *)((int)piVar15 + 0x6fc));
  }
  uStack_44 = 0x5cb0;
  uStack_42 = 0x1c4;
  TDataSet_Close(*(undefined4 *)((int)piVar15 + 0x5b0));
  uStack_44 = 0x5cbb;
  uStack_42 = 0x1c4;
  TDataSet_Open(*(undefined4 *)((int)piVar15 + 0x5b0));
  cStack_f = '\0';
  uStack_44 = 0x5ccf;
  uStack_42 = 0x1c4;
  Genel__(&UNK_01c47518,auStack_188);
  uStack_44 = auStack_188._0_2_;
  uStack_42 = auStack_188._2_2_;
  uStack_48._0_2_ = 0x5ced;
  uStack_48._2_2_ = 0x1c4;
  TAsGenelCmp_FFormFiltreBasla(*piVar16,iStack_8,*(undefined4 *)(*(int *)PTR_DAT_026cc820 + 0x388));
  uStack_48._0_2_ = 0x5cf5;
  uStack_48._2_2_ = 0x1c4;
  (**(code **)(*ppuStack_30 + 0x44))();
  uStack_48._0_2_ = 0x5d00;
  uStack_48._2_2_ = 0x1c4;
  TDataSet_DisableControls(*(undefined4 *)((int)piVar15 + 0x6fc));
  if (param_2 == '\0') {
    uStack_48._0_2_ = 0x5d15;
    uStack_48._2_2_ = 0x1c4;
    TDataSet_First(*(undefined4 *)((int)piVar15 + 0x6fc));
  }
  while (*(char *)(*(int *)((int)piVar15 + 0x6fc) + 0xa5) == '\0') {
    uStack_48._0_2_ = 0x5d2b;
    uStack_48._2_2_ = 0x1c4;
    (**(code **)(**(int **)((int)piVar15 + 0x700) + 0x74))
              (*(int **)((int)piVar15 + 0x700),auStack_19c + 3);
    uStack_48._0_2_ = 0x5d41;
    uStack_48._2_2_ = 0x1c4;
    System__UStrCat3(auStack_19c + 4,L"DELETE FROM MRP_EMIRLERI_GANTT_DETAY WHERE BLISEMRIKODU=",
                 auStack_19c[3]);
    uStack_48._0_2_ = 0x5d4f;
    uStack_48._2_2_ = 0x1c4;
    (**(code **)(*ppuStack_30 + 0x38))(ppuStack_30,uStack_18c);
    uStack_48._0_2_ = 0x5d5a;
    uStack_48._2_2_ = 0x1c4;
    uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x768) + 0x68))();
    uStack_48._0_2_ = (undefined2)extraout_EDX;
    uStack_48._2_2_ = (undefined2)((uint)extraout_EDX >> 0x10);
    uStack_4c._0_2_ = (undefined2)uVar11;
    uStack_4c._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
    uStack_50 = 0x5d67;
    uStack_4e = 0x1c4;
    Variants__VarFromInt64(auStack_1a0);
    uStack_48._0_2_ = SUB42(piVar15,0);
    uStack_48._2_2_ = (undefined2)((uint)piVar15 >> 0x10);
    uStack_4c._0_2_ = SUB42(piVar16,0);
    uStack_4c._2_2_ = (undefined2)((uint)piVar16 >> 0x10);
    uStack_b4 = auStack_1a0._0_2_;
    uStack_b2 = auStack_1a0._2_2_;
    *(undefined4 *)(auStack_b0 + (uint)bVar17 * -8) = auStack_19c[(uint)bVar17 * -2];
    uVar8 = uStack_48._2_2_;
    uVar7 = (undefined2)uStack_48;
    uVar6 = uStack_4c._2_2_;
    uVar5 = (undefined2)uStack_4c;
    *(undefined4 *)(auStack_b0 + (uint)bVar17 * -8 + (uint)bVar17 * -8 + 4) =
         auStack_19c[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 1];
    *(undefined4 *)
     ((int)(auStack_b0 + (uint)bVar17 * -8 + (uint)bVar17 * -8 + 4) + ((uint)bVar17 * -2 + 1) * 4) =
         (auStack_19c + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 1)[(uint)bVar17 * -2 + 1];
    iVar14 = CONCAT22(uStack_48._2_2_,(undefined2)uStack_48);
    uStack_48._0_2_ = 0x5d86;
    uStack_48._2_2_ = 0x1c4;
    uVar11 = (**(code **)(**(int **)(iVar14 + 0x75c) + 0x68))();
    uStack_48._0_2_ = (undefined2)extraout_EDX_00;
    uStack_48._2_2_ = (undefined2)((uint)extraout_EDX_00 >> 0x10);
    uStack_4c._0_2_ = (undefined2)uVar11;
    uStack_4c._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
    uStack_50 = 0x5d93;
    uStack_4e = 0x1c4;
    Variants__VarFromInt64(auStack_1bc + 3);
    uStack_48._0_2_ = uVar7;
    uStack_48._2_2_ = uVar8;
    uStack_4c._0_2_ = uVar5;
    uStack_4c._2_2_ = uVar6;
    uStack_a8._4_4_ = auStack_1bc[3];
    apwStack_a0[(uint)bVar17 * -2] = (wchar_t *)auStack_1bc[(uint)bVar17 * -2 + 4];
    apwStack_a0[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 1] =
         (wchar_t *)auStack_1bc[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 5];
    (apwStack_a0 + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 1)[(uint)bVar17 * -2 + 1] =
         (wchar_t *)(auStack_1bc + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 5)[(uint)bVar17 * -2 + 1]
    ;
    piVar16 = (int *)CONCAT22(uStack_4c._2_2_,(undefined2)uStack_4c);
    iVar14 = CONCAT22(uStack_48._2_2_,(undefined2)uStack_48);
    uStack_48._0_2_ = 0x5db2;
    uStack_48._2_2_ = 0x1c4;
    uVar11 = (**(code **)(**(int **)(iVar14 + 0x764) + 100))();
    piStack_3c = (int *)0x1c45dc1;
    Variants__VarFromInt(&pwStack_1c0,uVar11,0xfc);
    piStack_3c = (int *)iVar14;
    uStack_40 = (wchar_t *)piVar16;
    pwStack_94 = pwStack_1c0;
    (&puStack_90)[(uint)bVar17 * -2] = (undefined1 *)auStack_1bc[(uint)bVar17 * -2];
    piVar15 = piStack_3c;
    piVar16 = (int *)uStack_40;
    *(undefined4 *)(&uStack_8c + (uint)bVar17 * -4 + (uint)bVar17 * -4) =
         auStack_1bc[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 1];
    *(undefined4 *)
     ((int)(&uStack_8c + (uint)bVar17 * -4 + (uint)bVar17 * -4) + ((uint)bVar17 * -2 + 1) * 4) =
         (auStack_1bc + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 1)[(uint)bVar17 * -2 + 1];
    uStack_40 = (wchar_t *)0x2;
    uStack_44 = 0;
    uStack_42 = 0;
    puVar1 = (undefined4 *)((int)piStack_3c + 0x5b0);
    uStack_48._0_2_ = 0x5df2;
    uStack_48._2_2_ = 0x1c4;
    piStack_3c = (int *)&uStack_b4;
    cVar10 = TAsGenelCmp_DsLocate(*piVar16,*puVar1,L"BLOPRKODU;BLMAKINEKODU;PARTI_NO");
    if (cVar10 != '\0') {
      if ((param_2 == '\x01') && (uStack_34._3_1_ == '\0')) {
        uStack_48 = &uStack_1c4;
        uStack_4c._0_2_ = 0x5e18;
        uStack_4c._2_2_ = 0x1c4;
        uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x5b4) + 100))();
        uStack_134._4_4_ = uStack_134._4_4_ & 0xffffff00;
        uStack_4c._0_2_ = 0x5e37;
        uStack_4c._2_2_ = 0x1c4;
        uStack_134._0_4_ = uVar11;
        SysUtils_Format(L"DELETE FROM MRP_EMIRLERI_GANTT_DETAY WHERE BLMASKODU=%d AND BLISEMRIKODU IS NULL"
                     ,&uStack_134,0);
        uStack_48._0_2_ = 0x5e45;
        uStack_48._2_2_ = 0x1c4;
        (**(code **)(*ppuStack_30 + 0x38))(ppuStack_30,uStack_1c4);
      }
      uStack_48 = &uStack_1c8;
      uStack_4c._0_2_ = 0x5e57;
      uStack_4c._2_2_ = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x738) + 0x5c))();
      uStack_54._0_2_ = SUB102(in_ST0,0);
      uStack_54._2_2_ = (undefined2)((unkuint10)in_ST0 >> 0x10);
      uStack_50 = (undefined2)((unkuint10)in_ST0 >> 0x20);
      uStack_4e = (undefined2)((unkuint10)in_ST0 >> 0x30);
      uStack_4c._0_2_ = (undefined2)((unkuint10)in_ST0 >> 0x40);
      uStack_58._0_2_ = 0x5e6b;
      uStack_58._2_2_ = 0x1c4;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_1e4);
      uStack_1e0 = uStack_1e4;
      uStack_1dc = 0x11;
      uStack_58._0_2_ = 0x5e89;
      uStack_58._2_2_ = 0x1c4;
      uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x5c4) + 0x68))();
      fVar20 = (float10)CONCAT44(extraout_EDX_01,uVar11);
      uStack_60._0_2_ = SUB102(fVar20,0);
      uStack_60._2_2_ = (undefined2)((unkuint10)fVar20 >> 0x10);
      uStack_5c._0_2_ = (undefined2)((unkuint10)fVar20 >> 0x20);
      uStack_5c._2_2_ = (undefined2)((unkuint10)fVar20 >> 0x30);
      uStack_58._0_2_ = (undefined2)((unkuint10)fVar20 >> 0x40);
      uStack_64 = 0x5eaf;
      uStack_62 = 0x1c4;
      uStack_134._0_4_ = uVar11;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_1e8);
      uStack_1d8 = uStack_1e8;
      uStack_1d4 = 0x11;
      uStack_64 = 0x5ecd;
      uStack_62 = 0x1c4;
      uStack_134._0_4_ = (**(code **)(**(int **)((int)piVar15 + 0x5cc) + 0x68))();
      fVar20 = (float10)CONCAT44(extraout_EDX_02,(undefined4)uStack_134);
      pwStack_6c = SUB104(fVar20,0);
      uStack_68 = (undefined2)((unkuint10)fVar20 >> 0x20);
      uStack_66 = (undefined2)((unkuint10)fVar20 >> 0x30);
      uStack_64 = (undefined2)((unkuint10)fVar20 >> 0x40);
      uStack_70 = 0x5ef3;
      uStack_6e = 0x1c4;
      fVar20 = in_ST7;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_1ec);
      uStack_1d0 = uStack_1ec;
      uStack_1cc = 0x11;
      uStack_70 = 0x5f1b;
      uStack_6e = 0x1c4;
      SysUtils_Format(L"UPDATE MRP_EMIRLERI_MAKINE SET BIRIM_SURE_SONUC=%s WHERE BLMAKINEKODU=%s AND BLMASKODU=%s"
                   ,&uStack_1e0,2);
      pwStack_6c = (wchar_t *)0x1c45f29;
      (**(code **)(*ppuStack_30 + 0x38))(ppuStack_30,uStack_1c8);
      pwStack_6c = (wchar_t *)&uStack_1f0;
      uStack_70 = 0x5f3b;
      uStack_6e = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x738) + 0x5c))();
      puStack_78 = SUB104(fVar21,0);
      uStack_74 = (undefined2)((unkuint10)fVar21 >> 0x20);
      uStack_72 = (undefined2)((unkuint10)fVar21 >> 0x30);
      uStack_70 = (undefined2)((unkuint10)fVar21 >> 0x40);
      uStack_7c._0_2_ = 0x5f4f;
      uStack_7c._2_2_ = 0x1c4;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_1f4);
      iStack_164 = uStack_1f4;
      auStack_160[0] = 0x11;
      uStack_7c._0_2_ = 0x5f6d;
      uStack_7c._2_2_ = 0x1c4;
      uStack_134._0_4_ = (**(code **)(**(int **)((int)piVar15 + 0x5b4) + 0x68))();
      fVar21 = (float10)CONCAT44(extraout_EDX_03,(undefined4)uStack_134);
      ppuStack_84 = SUB104(fVar21,0);
      piStack_80 = (int *)((unkuint10)fVar21 >> 0x20);
      uStack_7c._0_2_ = (undefined2)((unkuint10)fVar21 >> 0x40);
      puStack_88 = (undefined1 *)0x1c45f93;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&iStack_1f8);
      iStack_15c = iStack_1f8;
      uStack_158 = CONCAT31(uStack_158._1_3_,0x11);
      puStack_88 = (undefined1 *)0x1c45fbb;
      SysUtils_Format(L"UPDATE MRP_EMIRLERI_GANTT SET BIRIM_SURE=%s WHERE BLKODU=%s",aiStack_180 + 7,1)
      ;
      ppuStack_84 = (undefined **)0x1c45fc9;
      (**(code **)(*ppuStack_30 + 0x38))(ppuStack_30,uStack_1f0);
      puStack_118 = &UNK_01c474fc;
      uStack_114 = 0x20;
      uStack_113 = 0x78;
      uStack_112 = 0x1c4;
      pwStack_110 = L"BLURKODU";
      pwStack_10c = L"BASLAMA_ZAMANI";
      uStack_108 = 0x788c;
      uStack_106 = 0x1c4;
      pwStack_104 = L"NET_CALISMA";
      pwStack_100 = L"MOLA_SURESI";
      uStack_fc = 0xfc;
      uStack_fb = 0x78;
      uStack_fa = 0x1c4;
      pwStack_f8 = L"CALISMA_SURESI";
      pwStack_f4 = L"BIRIM_SURE";
      uStack_f0._0_2_ = 0x7970;
      uStack_f0._2_2_ = 0x1c4;
      pwStack_ec = L"URETILEN_MIKTAR";
      pwStack_e8 = L"BLISEMRIKODU";
      uStack_e4 = 0xf0;
      uStack_e3 = 0x79;
      uStack_e2 = 0x1c4;
      pwStack_e0 = L"BLMAKINEKODU";
      pwStack_dc = L"ONAYLANAN_MIKTAR";
      uStack_d8 = 0x7a6c;
      uStack_d6 = 0x1c4;
      puStack_d4 = &UNK_01c47a94;
      ppuStack_84 = &puStack_118;
      puStack_88 = (undefined1 *)0x11;
      pwStack_240 = L"GEN_ID(MRP_EMIRLERI_GANTT_DETAY_GEN,1)";
      uStack_8c = 0x60ae;
      uStack_8a = 0x1c4;
      uStack_134._0_4_ = (**(code **)(**(int **)((int)piVar15 + 0x5b4) + 0x68))();
      fVar21 = (float10)CONCAT44(extraout_EDX_04,(undefined4)uStack_134);
      pwStack_94 = SUB104(fVar21,0);
      puStack_90 = (undefined1 *)((unkuint10)fVar21 >> 0x20);
      uStack_8c = (undefined2)((unkuint10)fVar21 >> 0x40);
      uStack_98 = 0xd4;
      uStack_97 = 0x60;
      uStack_96 = 0x1c4;
      fVar21 = fVar20;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_244);
      uStack_23c = uStack_244;
      uStack_98 = 0xeb;
      uStack_97 = 0x60;
      uStack_96 = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x5b8) + 0x5c))();
      apwStack_a0[0] = SUB104(in_ST2,0);
      apwStack_a0[1] = (wchar_t *)((unkuint10)in_ST2 >> 0x20);
      uStack_98 = (undefined1)((unkuint10)in_ST2 >> 0x40);
      uStack_97 = (undefined1)((unkuint10)in_ST2 >> 0x48);
      uStack_a8._4_4_ = 0x1c460ff;
      fVar22 = fVar21;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_248);
      uStack_238 = uStack_248;
      uStack_a8._4_4_ = 0x1c46116;
      (**(code **)(**(int **)((int)piVar15 + 0x714) + 0x54))();
      uStack_a8 = (double)fVar19;
      auStack_b0._4_4_ = 0x1c4612c;
      fVar23 = fVar22;
      TAsGenelCmp_SQLTarihCevirQ(*piVar16,0,&uStack_24c);
      uStack_234 = uStack_24c;
      auStack_b0._4_4_ = 0x1c46143;
      (**(code **)(**(int **)((int)piVar15 + 0x718) + 0x54))();
      auStack_b0 = (undefined1  [8])(double)in_ST4;
      uStack_b4 = 0x6159;
      uStack_b2 = 0x1c4;
      fVar24 = fVar23;
      TAsGenelCmp_SQLTarihCevirQ(*piVar16,0,&uStack_250);
      uStack_230 = uStack_250;
      uStack_b4 = 0x6170;
      uStack_b2 = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x730) + 0x5c))();
      puStack_bc = SUB104(in_ST5,0);
      uStack_b8 = (undefined4)((unkuint10)in_ST5 >> 0x20);
      uStack_b4 = (undefined2)((unkuint10)in_ST5 >> 0x40);
      uStack_c0 = 0x6184;
      uStack_be = 0x1c4;
      fVar25 = fVar24;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_254);
      uStack_22c = uStack_254;
      uStack_c0 = 0x619b;
      uStack_be = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x77c) + 0x5c))();
      pwStack_c8 = SUB104(in_ST6,0);
      puStack_c4 = (undefined *)((unkuint10)in_ST6 >> 0x20);
      uStack_c0 = (undefined2)((unkuint10)in_ST6 >> 0x40);
      uStack_cc = 0x61af;
      uStack_ca = 0x1c4;
      in_ST0 = fVar25;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_258);
      uStack_228 = uStack_258;
      uStack_cc = 0x61c6;
      uStack_ca = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x72c) + 0x5c))();
      puStack_d4 = SUB104(in_ST7,0);
      uStack_d0 = (undefined4)((unkuint10)in_ST7 >> 0x20);
      uStack_cc = (undefined2)((unkuint10)in_ST7 >> 0x40);
      uStack_d8 = 0x61da;
      uStack_d6 = 0x1c4;
      fVar26 = in_ST0;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_25c);
      uStack_224 = uStack_25c;
      uStack_d8 = 0x61f1;
      uStack_d6 = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x71c) + 0x5c))();
      pwStack_e0 = SUB104(fVar20,0);
      pwStack_dc = (wchar_t *)((unkuint10)fVar20 >> 0x20);
      uStack_d8 = (undefined2)((unkuint10)fVar20 >> 0x40);
      uStack_e4 = 5;
      uStack_e3 = 0x62;
      uStack_e2 = 0x1c4;
      in_ST2 = fVar26;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_260);
      uStack_220 = uStack_260;
      uStack_e4 = 0x1c;
      uStack_e3 = 0x62;
      uStack_e2 = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x734) + 0x5c))();
      pwStack_ec = SUB104(fVar21,0);
      pwStack_e8 = (wchar_t *)((unkuint10)fVar21 >> 0x20);
      uStack_e4 = (undefined1)((unkuint10)fVar21 >> 0x40);
      uStack_e3 = (undefined1)((unkuint10)fVar21 >> 0x48);
      uStack_f0._0_2_ = 0x6230;
      uStack_f0._2_2_ = 0x1c4;
      fVar19 = in_ST2;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_264);
      uStack_21c = uStack_264;
      uStack_f0._0_2_ = 0x6247;
      uStack_f0._2_2_ = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x720) + 0x5c))();
      pwStack_f8 = SUB104(fVar22,0);
      pwStack_f4 = (wchar_t *)((unkuint10)fVar22 >> 0x20);
      uStack_f0._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
      uStack_fc = 0x5b;
      uStack_fb = 0x62;
      uStack_fa = 0x1c4;
      in_ST4 = fVar19;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_268);
      uStack_218 = uStack_268;
      uStack_fc = 0x72;
      uStack_fb = 0x62;
      uStack_fa = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x728) + 0x5c))();
      pwStack_104 = SUB104(fVar23,0);
      pwStack_100 = (wchar_t *)((unkuint10)fVar23 >> 0x20);
      uStack_fc = (undefined1)((unkuint10)fVar23 >> 0x40);
      uStack_fb = (undefined1)((unkuint10)fVar23 >> 0x48);
      uStack_108 = 0x6286;
      uStack_106 = 0x1c4;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_26c);
      uStack_214 = uStack_26c;
      uStack_108 = 0x629d;
      uStack_106 = 0x1c4;
      uStack_134._0_4_ = (**(code **)(**(int **)((int)piVar15 + 0x700) + 0x68))();
      fVar21 = (float10)CONCAT44(extraout_EDX_05,(undefined4)uStack_134);
      pwStack_110 = SUB104(fVar21,0);
      pwStack_10c = (wchar_t *)((unkuint10)fVar21 >> 0x20);
      uStack_108 = (undefined2)((unkuint10)fVar21 >> 0x40);
      uStack_114 = 0xc3;
      uStack_113 = 0x62;
      uStack_112 = 0x1c4;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_270);
      uStack_210 = uStack_270;
      uStack_114 = 0xda;
      uStack_113 = 0x62;
      uStack_112 = 0x1c4;
      uStack_134._0_4_ = (**(code **)(**(int **)((int)piVar15 + 0x760) + 0x68))();
      fVar21 = (float10)CONCAT44(extraout_EDX_06,(undefined4)uStack_134);
      puStack_11c = SUB104(fVar21,0);
      puStack_118 = (undefined *)((unkuint10)fVar21 >> 0x20);
      uStack_114 = (undefined1)((unkuint10)fVar21 >> 0x40);
      uStack_113 = (undefined1)((unkuint10)fVar21 >> 0x48);
      uStack_120 = 0x6300;
      uStack_11e = 0x1c4;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_274);
      uStack_20c = uStack_274;
      uStack_120 = 0x6317;
      uStack_11e = 0x1c4;
      uStack_134._0_4_ = (**(code **)(**(int **)((int)piVar15 + 0x75c) + 0x68))();
      fVar21 = (float10)CONCAT44(extraout_EDX_07,(undefined4)uStack_134);
      uStack_128 = SUB104(fVar21,0);
      uStack_124 = (undefined4)((unkuint10)fVar21 >> 0x20);
      uStack_120 = (undefined2)((unkuint10)fVar21 >> 0x40);
      uStack_12c = 0x633d;
      uStack_12a = 0x1c4;
      fVar20 = in_ST4;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_278);
      uStack_208 = uStack_278;
      uStack_12c = 0x6354;
      uStack_12a = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x73c) + 0x5c))();
      uStack_134._0_4_ = SUB104(fVar24,0);
      uStack_134._4_4_ = (uint)((unkuint10)fVar24 >> 0x20);
      uStack_12c = (undefined2)((unkuint10)fVar24 >> 0x40);
      uStack_138 = 0x6368;
      uStack_136 = 0x1c4;
      in_ST6 = fVar20;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_27c);
      uStack_204 = uStack_27c;
      uStack_138 = 0x637f;
      uStack_136 = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x740) + 0x5c))();
      uStack_144._4_4_ = SUB104(fVar25,0);
      uStack_13c = (undefined4)((unkuint10)fVar25 >> 0x20);
      uStack_138 = (undefined2)((unkuint10)fVar25 >> 0x40);
      uStack_144._0_4_ = (wchar_t **)0x1c46393;
      in_ST7 = in_ST6;
      TAsGenelCmp_SQLSayiCevir(*piVar16,&uStack_280);
      uStack_200 = uStack_280;
      puStack_1fc = &UNK_01c47b0c;
      uStack_144._0_4_ = &pwStack_240;
      uStack_14c._4_4_ = 0x11;
      uStack_14c._0_4_ = 0x1c463c2;
      TAsGenelCmp_SQLInsertEkle(*piVar16,ppuStack_30,L"MRP_EMIRLERI_GANTT_DETAY");
      fVar21 = fVar26;
      if (param_2 == '\0') {
        uStack_14c._0_4_ = 0x1c463da;
        iVar14 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x7b8) + 100))();
        fVar21 = fVar26;
        if (iVar14 != 1) goto LAB_01c46443;
        uStack_14c = (double)((ulonglong)uStack_14c._4_4_ << 0x20);
        uStack_150 = 0x1c463f0;
        ppuStack_154 = (undefined **)(**(code **)(**(int **)((int)piVar15 + 0x700) + 0x68))();
        uStack_158 = 0x1c463fd;
        Variants__VarFromInt64(auStack_290);
        uStack_150 = 0x1c46416;
        (**(code **)(**(int **)((int)piVar15 + 0x92c) + 0x298))
                  (*(int **)((int)piVar15 + 0x92c),&UNK_01c474fc,auStack_290);
        uStack_150 = 0x1c46421;
        fVar21 = fVar19;
        fVar19 = fVar20;
        fVar20 = in_ST7;
        (**(code **)(**(int **)((int)piVar15 + 0x93c) + 0x5c))();
        uStack_134 = (double)in_ST0;
        uStack_150 = 0x1c46433;
        in_ST0 = in_ST2;
        in_ST2 = in_ST4;
        in_ST4 = in_ST6;
        in_ST6 = fVar20;
        (**(code **)(**(int **)((int)piVar15 + 0x960) + 0x5c))();
        cStack_e = fVar26 != (float10)uStack_134;
        in_ST7 = in_ST6;
      }
      else {
LAB_01c46443:
        uStack_14c = (double)((ulonglong)uStack_14c._4_4_ << 0x20);
        uStack_150 = 0x1c46456;
        ppuStack_154 = (undefined **)(**(code **)(**(int **)((int)piVar15 + 0x700) + 0x68))();
        uStack_158 = 0x1c46463;
        Variants__VarFromInt64(auStack_2a0);
        uStack_150 = 0x1c4647c;
        (**(code **)(**(int **)((int)piVar15 + 0x8a4) + 0x298))
                  (*(int **)((int)piVar15 + 0x8a4),&UNK_01c474fc,auStack_2a0);
        uStack_150 = 0x1c46487;
        cStack_e = (**(code **)(**(int **)((int)piVar15 + 0x8e4) + 0x48))();
      }
      if (cStack_f == '\0') {
        cStack_f = cStack_e;
      }
      in_ST5 = fVar20;
      if (cStack_e != '\0') {
        uStack_48._0_2_ = 0x64ac;
        uStack_48._2_2_ = 0x1c4;
        uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x760) + 0x68))();
        uStack_48._0_2_ = (undefined2)extraout_EDX_08;
        uStack_48._2_2_ = (undefined2)((uint)extraout_EDX_08 >> 0x10);
        uStack_4c._0_2_ = (undefined2)uVar11;
        uStack_4c._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
        uStack_50 = 0x64b9;
        uStack_4e = 0x1c4;
        Variants__VarFromInt64(aiStack_2bc + 3);
        uStack_48._0_2_ = SUB42(piVar15,0);
        uStack_48._2_2_ = (undefined2)((uint)piVar15 >> 0x10);
        uStack_4c._0_2_ = SUB42(piVar16,0);
        uStack_4c._2_2_ = (undefined2)((uint)piVar16 >> 0x10);
        iStack_164 = aiStack_2bc[3];
        *(int *)(auStack_160 + (uint)bVar17 * -8) = aiStack_2bc[(uint)bVar17 * -2 + 4];
        uVar8 = uStack_48._2_2_;
        uVar7 = (undefined2)uStack_48;
        uVar6 = uStack_4c._2_2_;
        uVar5 = (undefined2)uStack_4c;
        (&iStack_15c)[(uint)bVar17 * -2 + (uint)bVar17 * -2] =
             aiStack_2bc[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 5];
        (&iStack_15c + (uint)bVar17 * -2 + (uint)bVar17 * -2)[(uint)bVar17 * -2 + 1] =
             (aiStack_2bc + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 5)[(uint)bVar17 * -2 + 1];
        puVar1 = (undefined4 *)CONCAT22(uStack_4c._2_2_,(undefined2)uStack_4c);
        iVar14 = CONCAT22(uStack_48._2_2_,(undefined2)uStack_48);
        uStack_48 = aiStack_180 + 7;
        uStack_4c._0_2_ = 0;
        uStack_4c._2_2_ = 0;
        uStack_50 = 0;
        uStack_4e = 0;
        uStack_54._0_2_ = 0x64ea;
        uStack_54._2_2_ = 0x1c4;
        TAsGenelCmp_DsLocate(*puVar1,*(undefined4 *)(iVar14 + 0x424),&UNK_01c474fc);
        uStack_54._0_2_ = 0x64f5;
        uStack_54._2_2_ = 0x1c4;
        uVar11 = (**(code **)(**(int **)(iVar14 + 0x768) + 0x68))();
        uStack_54._0_2_ = (undefined2)extraout_EDX_09;
        uStack_54._2_2_ = (undefined2)((uint)extraout_EDX_09 >> 0x10);
        uStack_58._0_2_ = (undefined2)uVar11;
        uStack_58._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
        uStack_5c._0_2_ = 0x6502;
        uStack_5c._2_2_ = 0x1c4;
        Variants__VarFromInt64(&uStack_2c0);
        uStack_54._0_2_ = uVar7;
        uStack_54._2_2_ = uVar8;
        uStack_58._0_2_ = uVar5;
        uStack_58._2_2_ = uVar6;
        iStack_164 = uStack_2c0;
        *(int *)(auStack_160 + (uint)bVar17 * -8) = aiStack_2bc[(uint)bVar17 * -2];
        (&iStack_15c)[(uint)bVar17 * -2 + (uint)bVar17 * -2] =
             aiStack_2bc[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 1];
        (&iStack_15c + (uint)bVar17 * -2 + (uint)bVar17 * -2)[(uint)bVar17 * -2 + 1] =
             (aiStack_2bc + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 1)[(uint)bVar17 * -2 + 1];
        piVar16 = (int *)CONCAT22(uStack_58._2_2_,(undefined2)uStack_58);
        piVar15 = (int *)CONCAT22(uStack_54._2_2_,(undefined2)uStack_54);
        uStack_54 = aiStack_180 + 7;
        uStack_58._0_2_ = 0;
        uStack_58._2_2_ = 0;
        uStack_5c._0_2_ = 0;
        uStack_5c._2_2_ = 0;
        uStack_60._0_2_ = 0x6533;
        uStack_60._2_2_ = 0x1c4;
        TAsGenelCmp_DsLocate(*piVar16,*(undefined4 *)((int)piVar15 + 0x4cc),&UNK_01c474fc);
        uStack_60._0_2_ = 0x6542;
        uStack_60._2_2_ = 0x1c4;
        Variants__VarFromInt(auStack_2e0,0,1);
        uStack_60 = auStack_2e0;
        uStack_64 = 0;
        uStack_62 = 0;
        uStack_68 = 0;
        uStack_66 = 0;
        pwStack_6c = (wchar_t *)auStack_2d0;
        uStack_70 = 0x7b60;
        uStack_6e = 0x1c4;
        uStack_74 = 0x656c;
        uStack_72 = 0x1c4;
        SysUtils_IntToStr((int)*(short *)PTR_DAT_026cdad4,auStack_2e8);
        uStack_74 = auStack_2e8._0_2_;
        uStack_72 = auStack_2e8._2_2_;
        puStack_78 = &UNK_01c47bc0;
        uStack_7c._0_2_ = 0x7bd8;
        uStack_7c._2_2_ = 0x1c4;
        piStack_80 = (int *)0x1c4658d;
        (**(code **)(**(int **)((int)piVar15 + 0x768) + 0x74))
                  (*(int **)((int)piVar15 + 0x768),&uStack_2ec);
        piStack_80 = (int *)uStack_2ec;
        ppuStack_84 = (undefined **)0x1c465a3;
        System__UStrCatN(&uStack_2e4,5);
        ppuStack_84 = (undefined **)0x1c465ba;
        TAsGenelCmp_SQLCalistir1(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),uStack_2e4);
        ppuStack_84 = (undefined **)0x1c465c5;
        Variants__VarToReal(auStack_2d0);
        uStack_14 = (undefined2)((unkuint10)in_ST0 >> 0x40);
        ppuStack_84 = (undefined **)0x1c465d8;
        fVar22 = in_ST7;
        Variants__VarFromInt(apuStack_30c,0,1);
        ppuStack_84 = apuStack_30c;
        puStack_88 = (undefined1 *)0x0;
        uStack_8c = 0;
        uStack_8a = 0;
        puStack_90 = auStack_2fc;
        pwStack_94 = L"SELECT SUM(SAYIYUVARLA(KK_ONAY_MIKTARI,";
        uStack_98 = 2;
        uStack_97 = 0x66;
        uStack_96 = 0x1c4;
        SysUtils_IntToStr((int)*(short *)PTR_DAT_026cdad4,auStack_314);
        uStack_98 = auStack_314[0];
        uStack_97 = auStack_314[1];
        uStack_96 = auStack_314._2_2_;
        apwStack_a0[1] = L",0))";
        apwStack_a0[0] = L" FROM MRP_EMIRLERI_IS_EMRI_DETAY WHERE BLOPRKODU=";
        uStack_a8._4_4_ = 0x1c46623;
        (**(code **)(**(int **)((int)piVar15 + 0x768) + 0x74))
                  (*(int **)((int)piVar15 + 0x768),aiStack_324 + 3);
        uStack_a8._4_4_ = aiStack_324[3];
        uStack_a8._0_4_ = 0x1c46639;
        System__UStrCatN(&uStack_310,5);
        uStack_a8._0_4_ = 0x1c46650;
        TAsGenelCmp_SQLCalistir1(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),uStack_310);
        uStack_a8._0_4_ = 0x1c4665b;
        Variants__VarToReal(auStack_2fc);
        uStack_2c._0_2_ = SUB102(fVar21,0);
        uStack_2c._2_2_ = (undefined2)((unkuint10)fVar21 >> 0x10);
        iStack_28 = (int)((unkuint10)fVar21 >> 0x20);
        uStack_24 = (undefined2)((unkuint10)fVar21 >> 0x40);
        uStack_a8._0_4_ = 0x1c4666a;
        fVar21 = in_ST7;
        (**(code **)(**(int **)((int)piVar15 + 0x4f8) + 0x5c))();
        in_ST2 = in_ST2 - (float10)CONCAT28(uStack_24,
                                            CONCAT44(iStack_28,
                                                     CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c)
                                                    ));
        uStack_4c._0_2_ = SUB102(in_ST2,0);
        uStack_4c._2_2_ = (undefined2)((unkuint10)in_ST2 >> 0x10);
        uStack_48._0_2_ = (undefined2)((unkuint10)in_ST2 >> 0x20);
        uStack_48._2_2_ = (undefined2)((unkuint10)in_ST2 >> 0x30);
        uStack_44 = (undefined2)((unkuint10)in_ST2 >> 0x40);
        if (in_ST2 <= (float10)0.0) {
          uStack_5c._0_2_ = 0;
          uStack_5c._2_2_ = 0;
          uStack_58._0_2_ = 0;
          uStack_58._2_2_ = 0;
          uStack_54._0_2_ = 0;
        }
        else {
          uStack_54._0_2_ = uStack_44;
          uStack_5c._0_2_ = (undefined2)uStack_4c;
          uStack_5c._2_2_ = uStack_4c._2_2_;
          uStack_58._0_2_ = (undefined2)uStack_48;
          uStack_58._2_2_ = uStack_48._2_2_;
        }
        uStack_2c._0_2_ = (undefined2)uStack_5c;
        uStack_2c._2_2_ = uStack_5c._2_2_;
        iStack_28 = CONCAT22(uStack_58._2_2_,(undefined2)uStack_58);
        uStack_24 = (undefined2)uStack_54;
        if ((float10)CONCAT28((undefined2)uStack_54,
                              CONCAT44(iStack_28,CONCAT22(uStack_5c._2_2_,(undefined2)uStack_5c)))
            <= (float10)0.0) {
          uVar11 = 0;
          puVar27 = (undefined *)0x0;
          uStack_14 = 0;
        }
        else {
          if ((float10)CONCAT28((undefined2)uStack_54,
                                CONCAT44(iStack_28,CONCAT22(uStack_5c._2_2_,(undefined2)uStack_5c)))
              <= in_ST0) {
            pwStack_6c = (wchar_t *)CONCAT22(uStack_5c._2_2_,(undefined2)uStack_5c);
            uStack_68 = (undefined2)uStack_58;
            uStack_66 = uStack_58._2_2_;
            uStack_64 = (undefined2)uStack_54;
          }
          else {
            uStack_68 = (undefined2)((unkuint10)in_ST0 >> 0x20);
            uStack_66 = (undefined2)((unkuint10)in_ST0 >> 0x30);
            uStack_64 = uStack_14;
            pwStack_6c = (wchar_t *)SUB104(in_ST0,0);
          }
          if ((float10)CONCAT28(uStack_64,CONCAT26(uStack_66,CONCAT24(uStack_68,pwStack_6c))) <=
              (float10)0.0) {
            uStack_7c._0_2_ = 0;
            uStack_7c._2_2_ = 0;
            puStack_78 = (undefined *)0x0;
            uStack_74 = 0;
          }
          else {
            uStack_7c._0_2_ = SUB42(pwStack_6c,0);
            uStack_7c._2_2_ = (undefined2)((uint)pwStack_6c >> 0x10);
            puStack_78 = (undefined *)CONCAT22(uStack_66,uStack_68);
            uStack_74 = uStack_64;
          }
          uVar11 = CONCAT22(uStack_7c._2_2_,(undefined2)uStack_7c);
          uStack_14 = uStack_74;
          puVar27 = puStack_78;
        }
        uStack_a8._0_4_ = 0x1c4675d;
        fVar23 = fVar22;
        TDataSet_Edit(*(undefined4 *)((int)piVar15 + 0x4cc));
        unique0x0000aa00 = (double)(float10)CONCAT28(uStack_14,CONCAT44(puVar27,uVar11));
        auStack_b0._0_4_ = 0x1c46775;
        fVar24 = fVar23;
        (**(code **)(**(int **)((int)piVar15 + 0x4f4) + 0xcc))();
        auStack_b0._0_4_ = 0x1c46780;
        (**(code **)(**(int **)((int)piVar15 + 0x4f4) + 0x5c))();
        uStack_134 = (double)fVar19;
        auStack_b0._0_4_ = 0x1c46792;
        fVar19 = fVar23;
        in_ST5 = fVar24;
        (**(code **)(**(int **)((int)piVar15 + 0x4f0) + 0x5c))();
        in_ST4 = in_ST4 + (float10)uStack_134;
        uVar11 = SUB104(in_ST4,0);
        uVar28 = (undefined4)((unkuint10)in_ST4 >> 0x20);
        uStack_14 = (undefined2)((unkuint10)in_ST4 >> 0x40);
        auStack_b0._0_4_ = 0x1c467aa;
        fVar23 = in_ST5;
        (**(code **)(**(int **)((int)piVar15 + 0x4cc) + 0x2a4))();
        in_ST0 = in_ST6;
        in_ST2 = fVar22;
        in_ST4 = fVar24;
        in_ST6 = fVar23;
        while( true ) {
          auStack_b0._0_4_ = 0x1c4680f;
          uVar12 = (**(code **)(**(int **)((int)piVar15 + 0x4d0) + 100))();
          auStack_b0._0_4_ = 0x1c4681d;
          uVar12 = TD_MRP_GetUstOperasyonKodu(*(undefined4 *)PTR_DAT_026cdde8,uVar12);
          auStack_b0._0_4_ = 0x1c4682c;
          Variants__VarFromInt(&uStack_328,uVar12,0xfc);
          auStack_b0._0_4_ = piVar15;
          uStack_b4 = SUB42(piVar16,0);
          uStack_b2 = (undefined2)((uint)piVar16 >> 0x10);
          iStack_164 = uStack_328;
          *(int *)(auStack_160 + (uint)bVar17 * -8) = aiStack_324[(uint)bVar17 * -2];
          piVar15 = (int *)auStack_b0._0_4_;
          (&iStack_15c)[(uint)bVar17 * -2 + (uint)bVar17 * -2] =
               aiStack_324[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 1];
          (&iStack_15c + (uint)bVar17 * -2 + (uint)bVar17 * -2)[(uint)bVar17 * -2 + 1] =
               (aiStack_324 + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 1)[(uint)bVar17 * -2 + 1];
          piVar16 = (int *)CONCAT22(uStack_b2,uStack_b4);
          uStack_b4 = 0;
          uStack_b2 = 0;
          uStack_b8 = 0;
          puVar1 = (undefined4 *)(auStack_b0._0_4_ + 0x4cc);
          puStack_bc = (undefined1 *)0x1c4685d;
          auStack_b0._0_4_ = aiStack_180 + 7;
          cVar10 = TAsGenelCmp_DsLocate(*piVar16,*puVar1,&UNK_01c474fc);
          if (cVar10 == '\0') break;
          puStack_bc = (undefined1 *)0x1c467b7;
          TDataSet_Edit(*(undefined4 *)((int)piVar15 + 0x4cc));
          dVar2 = (double)(float10)CONCAT28(uStack_14,CONCAT44(uVar28,uVar11));
          uStack_c0 = SUB82(dVar2,0);
          uStack_be = (undefined2)((ulonglong)dVar2 >> 0x10);
          puStack_bc = (undefined1 *)((ulonglong)dVar2 >> 0x20);
          puStack_c4 = (undefined *)0x1c467cf;
          fVar22 = in_ST5;
          (**(code **)(**(int **)((int)piVar15 + 0x4f0) + 0xcc))();
          puStack_c4 = (undefined *)0x1c467dd;
          (**(code **)(**(int **)((int)piVar15 + 0x4cc) + 0x2a4))();
          puStack_c4 = (undefined *)0x1c467e8;
          (**(code **)(**(int **)((int)piVar15 + 0x4f4) + 0x5c))();
          uStack_134 = (double)fVar20;
          auStack_b0._0_4_ = 0x1c467fa;
          fVar20 = fVar21;
          fVar21 = fVar19;
          fVar19 = in_ST5;
          in_ST5 = fVar22;
          (**(code **)(**(int **)((int)piVar15 + 0x4f0) + 0x5c))();
          in_ST0 = in_ST0 + (float10)uStack_134;
          uVar11 = SUB104(in_ST0,0);
          uVar28 = (undefined4)((unkuint10)in_ST0 >> 0x20);
          uStack_14 = (undefined2)((unkuint10)in_ST0 >> 0x40);
          in_ST0 = in_ST2;
          in_ST2 = in_ST4;
          in_ST4 = fVar22;
          in_ST6 = in_ST5;
        }
        puStack_bc = (undefined1 *)0x1c46870;
        TDataSet_Edit(*(undefined4 *)((int)piVar15 + 0x424));
        puStack_bc = (undefined1 *)0x1c4687f;
        Variants__VarFromInt(auStack_348,0,1);
        puStack_bc = auStack_348;
        uStack_c0 = 0;
        uStack_be = 0;
        puStack_c4 = (undefined *)0x0;
        pwStack_c8 = awStack_338;
        uStack_cc = 0x7b60;
        uStack_ca = 0x1c4;
        uStack_d0 = 0x1c468a9;
        SysUtils_IntToStr((int)*(short *)PTR_DAT_026cdad4,&uStack_350);
        uStack_d0 = uStack_350;
        puStack_d4 = &UNK_01c47bc0;
        uStack_d8 = 0x7ca4;
        uStack_d6 = 0x1c4;
        pwStack_dc = L"뗿ﲰ\xffff薍ﲸ\xffffֺ";
        (**(code **)(**(int **)((int)piVar15 + 0x760) + 0x74))
                  (*(int **)((int)piVar15 + 0x760),&uStack_354);
        pwStack_dc = (wchar_t *)uStack_354;
        pwStack_e0 = (wchar_t *)0x1c468e0;
        System__UStrCatN(&uStack_34c,5);
        pwStack_e0 = L"薍ﳌ\xffff勨缐菾\xf8c4᳝鬤蚋ќ";
        TAsGenelCmp_SQLCalistir1(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),uStack_34c);
        pwStack_e0 = (wchar_t *)0x1c46902;
        Variants__VarToReal(awStack_338);
        dVar2 = (double)fVar20;
        uStack_e4 = SUB81(dVar2,0);
        uStack_e3 = (undefined1)((ulonglong)dVar2 >> 8);
        uStack_e2 = (undefined2)((ulonglong)dVar2 >> 0x10);
        pwStack_e0 = (wchar_t *)((ulonglong)dVar2 >> 0x20);
        pwStack_e8 = L"蚋Ф";
        in_ST7 = in_ST6;
        (**(code **)(**(int **)((int)piVar15 + 0x45c) + 0xcc))();
        pwStack_e8 = L"綀ǷṴ蚋ۼ";
        (**(code **)(**(int **)((int)piVar15 + 0x424) + 0x2a4))();
      }
    }
    if (param_2 == '\x01') break;
    uStack_48._0_2_ = 0x6936;
    uStack_48._2_2_ = 0x1c4;
    TDataSet_Next(*(undefined4 *)((int)piVar15 + 0x6fc));
  }
  uStack_48._0_2_ = 0x6954;
  uStack_48._2_2_ = 0x1c4;
  TDataSet_EnableControls(*(undefined4 *)((int)piVar15 + 0x6fc));
  uStack_48._0_2_ = 0x6963;
  uStack_48._2_2_ = 0x1c4;
  cVar10 = TAsGenelCmp_DsKontrol(*piVar16,*(undefined4 *)((int)piVar15 + 0x388),0);
  if (cVar10 != '\0') {
    uStack_48._0_2_ = 0x6975;
    uStack_48._2_2_ = 0x1c4;
    (**(code **)(**(int **)((int)piVar15 + 0x388) + 0x2a4))();
  }
  uStack_48._0_2_ = 0x7d18;
  uStack_48._2_2_ = 0x1c4;
  uStack_4c._0_2_ = 0x698d;
  uStack_4c._2_2_ = 0x1c4;
  SysUtils_IntToStr((int)*(short *)PTR_DAT_026cdad4,auStack_35c);
  uStack_4c._0_2_ = auStack_35c._0_2_;
  uStack_4c._2_2_ = auStack_35c._2_2_;
  uStack_50 = 0x7dd4;
  uStack_4e = 0x1c4;
  uStack_54._0_2_ = 0x7e80;
  uStack_54._2_2_ = 0x1c4;
  uStack_58._0_2_ = 0x69b0;
  uStack_58._2_2_ = 0x1c4;
  SysUtils_IntToStr((int)*(short *)PTR_DAT_026cdad4,auStack_360);
  uStack_58._0_2_ = auStack_360._0_2_;
  uStack_58._2_2_ = auStack_360._2_2_;
  uStack_5c._0_2_ = 0x7dd4;
  uStack_5c._2_2_ = 0x1c4;
  uStack_60._0_2_ = 0x7f04;
  uStack_60._2_2_ = 0x1c4;
  uStack_64 = 0x69d3;
  uStack_62 = 0x1c4;
  SysUtils_IntToStr((int)*(short *)PTR_DAT_026cdad4,auStack_364);
  uStack_64 = auStack_364._0_2_;
  uStack_62 = auStack_364._2_2_;
  uStack_68 = 0x7f78;
  uStack_66 = 0x1c4;
  pwStack_6c = L" WHERE BLURKODU=";
  uStack_70 = 0x69f4;
  uStack_6e = 0x1c4;
  (**(code **)(**(int **)((int)piVar15 + 0x38c) + 0x74))
            (*(int **)((int)piVar15 + 0x38c),auStack_368);
  uStack_70 = auStack_368._0_2_;
  uStack_6e = auStack_368._2_2_;
  uStack_74 = 0x8054;
  uStack_72 = 0x1c4;
  puStack_78 = (undefined *)0x1c46a0f;
  System__UStrCatN(&uStack_358,0xc);
  puStack_78 = (undefined *)0x1c46a1d;
  (**(code **)(*ppuStack_30 + 0x38))(ppuStack_30,uStack_358);
  puStack_78 = (undefined *)0x0;
  uStack_7c._0_2_ = 1;
  uStack_7c._2_2_ = 0;
  piStack_80 = (int *)&UNK_01c474ec;
  ppuStack_84 = (undefined **)0x1;
  ppuStack_154 = ppuStack_30;
  puStack_88 = (undefined1 *)0x1c46a48;
  TAsGenelCmp_SQLCalistirScr(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),&ppuStack_154);
  if (cStack_f != '\0') {
    puStack_88 = (undefined1 *)0x1c46a59;
    uVar11 = (**(code **)(**(int **)((int)piVar15 + 0x6d4) + 100))();
    puStack_88 = (undefined1 *)0x1c46a62;
    TK_MRPEmirDsF_EmirUretilebilirMikHesapla(piVar15);
    uStack_7c._0_2_ = 0x6a71;
    uStack_7c._2_2_ = 0x1c4;
    cVar10 = TAsGenelCmp_DsKontrol(*piVar16,*(undefined4 *)((int)piVar15 + 0x388),0);
    if (cVar10 != '\0') {
      uStack_7c._0_2_ = 0x6a83;
      uStack_7c._2_2_ = 0x1c4;
      (**(code **)(**(int **)((int)piVar15 + 0x388) + 0x2a4))();
    }
    uStack_7c._0_2_ = 0x6a92;
    uStack_7c._2_2_ = 0x1c4;
    Variants__VarFromInt(&uStack_378,uVar11,0xfc);
    uStack_7c._0_2_ = SUB42(piVar15,0);
    uStack_7c._2_2_ = (undefined2)((uint)piVar15 >> 0x10);
    piStack_80 = piVar16;
    iStack_164 = uStack_378;
    *(int *)(auStack_160 + (uint)bVar17 * -8) = aiStack_374[(uint)bVar17 * -2];
    piVar16 = piStack_80;
    (&iStack_15c)[(uint)bVar17 * -2 + (uint)bVar17 * -2] =
         aiStack_374[(uint)bVar17 * -2 + (uint)bVar17 * -2 + 1];
    (&iStack_15c + (uint)bVar17 * -2 + (uint)bVar17 * -2)[(uint)bVar17 * -2 + 1] =
         (aiStack_374 + (uint)bVar17 * -2 + (uint)bVar17 * -2 + 1)[(uint)bVar17 * -2 + 1];
    iVar14 = CONCAT22(uStack_7c._2_2_,(undefined2)uStack_7c);
    uStack_7c = aiStack_180 + 7;
    piStack_80 = (int *)0x0;
    ppuStack_84 = (undefined **)0x0;
    puStack_88 = (undefined1 *)0x1c46ac3;
    TAsGenelCmp_DsLocate(*piVar16,*(undefined4 *)(iVar14 + 0x6d0),&UNK_01c474fc);
  }
  if ((param_2 == '\0') || ((param_2 == '\x01' && (uStack_34._3_1_ != '\0')))) {
    puStack_88 = (undefined1 *)0x1c46af1;
    iVar14 = (**(code **)(**(int **)(*(int *)(iStack_8 + 0xb20) + 0x3bc) + 100))();
    puStack_88 = (undefined1 *)0x1c46b00;
    Variants__VarFromBool(auStack_388,iVar14 == 1);
    puStack_88 = auStack_388;
    uStack_8c = 0x6b24;
    uStack_8a = 0x1c4;
    TAsStorage_GetStoredValue(*(undefined4 *)(*(int *)PTR_DAT_026d0c60 + 0x404),L"MRP_IEGANTTOLUSTUR",auStack_398
                );
    puVar4 = puStack_88;
    puStack_88 = (undefined1 *)0x1c46b30;
    Variants__VarAnd(puVar4,auStack_398);
    puStack_88 = auStack_388;
    uStack_8c = 0x6b4b;
    uStack_8a = 0x1c4;
    iVar14 = (**(code **)(**(int **)(*(int *)(iStack_8 + 0xb20) + 0x3bc) + 100))();
    uStack_8c = 0x6b5a;
    uStack_8a = 0x1c4;
    Variants__VarFromBool(auStack_3a8,iVar14 != 1);
    puVar4 = puStack_88;
    puStack_88 = (undefined1 *)0x1c46b66;
    Variants__VarOr(puVar4,auStack_3a8);
    puStack_88 = (undefined1 *)0x1c46b71;
    cVar10 = Variants__VarToBool(auStack_388);
    uStack_40 = (wchar_t *)CONCAT13(cVar10,(undefined3)uStack_40);
    if (cVar10 != '\0') {
      puStack_88 = (undefined1 *)0x1c46b82;
      TK_MRPEmirleriF_GanttSonucOlustur2(iStack_8);
    }
    iVar14 = *(int *)(iStack_8 + 0xb20);
    iVar3 = *(int *)(iVar14 + 0x6d0);
    puStack_88 = (undefined1 *)0x1c46b98;
    TDataSet_First(iVar3);
    while (*(char *)(iVar3 + 0xa5) == '\0') {
      puStack_88 = (undefined1 *)0x1c46ba5;
      iVar13 = (**(code **)(**(int **)(iVar14 + 0x6e8) + 100))();
      if (iVar13 != 1) {
        puStack_88 = (undefined1 *)0x1c46baf;
        TDataSet_Prior(iVar3);
        break;
      }
      puStack_88 = (undefined1 *)0x1c46bb8;
      TDataSet_Next(iVar3);
    }
    *(undefined1 *)(iStack_8 + 0xb34) = 1;
    if (uStack_40._3_1_ != '\0') {
      puStack_88 = (undefined1 *)0x1c46bd9;
      TK_MRPEmirleriF_IsEmirleriOlustur(iStack_8);
    }
    if (param_2 == '\x01') {
      puStack_88 = (undefined1 *)0x0;
      uStack_8c = 0x6bf7;
      uStack_8a = 0x1c4;
      Variants__VarFromInt(auStack_3b8,uStack_38,0xfc);
      piVar15 = *(int **)(*(int *)(iStack_8 + 0xb20) + 0x6d0);
      uStack_8c = 0x6c19;
      uStack_8a = 0x1c4;
      (**(code **)(*piVar15 + 0x298))(piVar15,&UNK_01c474fc,auStack_3b8);
      uStack_8c = 0;
      uStack_8a = 0;
      puStack_90 = (undefined1 *)0x1c46c31;
      Variants__VarFromInt(auStack_3c8,piStack_3c,0xfc);
      piVar15 = *(int **)(*(int *)(iStack_8 + 0xb20) + 0x6fc);
      puStack_90 = (undefined1 *)0x1c46c53;
      (**(code **)(*piVar15 + 0x298))(piVar15,&UNK_01c474fc,auStack_3c8);
    }
    puStack_88 = (undefined1 *)0x1c46c66;
    TAsGenelCmp_FFormFiltreBitir(*piVar16,iStack_8,*(undefined4 *)(iStack_8 + 0x398));
  }
  else {
    puStack_88 = (undefined1 *)0x1c46c70;
    TK_MRPEmirleriF_CreateGantt(iStack_8);
    puStack_88 = (undefined1 *)0x1c46c83;
    TAsGenelCmp_FFormFiltreBitir(*piVar16,iStack_8,*(undefined4 *)(iStack_8 + 0x398));
  }
  iVar14 = *(int *)(iStack_8 + 0xb20);
  cVar18 = '\0';
  cVar10 = '\0';
  puStack_88 = (undefined1 *)0x1c46c9b;
  Variants__VarFromInt(auStack_3e8,0,1);
  puStack_88 = auStack_3e8;
  uStack_8c = 0;
  uStack_8a = 0;
  puStack_90 = (undefined1 *)0x0;
  pwStack_94 = (wchar_t *)auStack_3d8;
  uStack_98 = SUB41(&uStack_3ec,0);
  uStack_97 = (undefined1)((uint)&uStack_3ec >> 8);
  uStack_96 = (undefined2)((uint)&uStack_3ec >> 0x10);
  apwStack_a0[1] = (wchar_t *)0x1c46cbf;
  iStack_164 = (**(code **)(**(int **)(iVar14 + 0x38c) + 100))();
  auStack_160[0] = 0;
  iStack_15c = (int)*(short *)PTR_DAT_026cdad4;
  uStack_158 = uStack_158 & 0xffffff00;
  uStack_34 = (undefined4 *)0x1c46cf6;
  SysUtils_Format(L"SELECT COUNT(*) FROM MRP_EMIRLERI_OPERASYON O, MRP_EMIRLERI_MAKINE T WHERE O.BLURKODU=%d AND O.BLKODU=T.BLMASKODU AND CASE WHEN COALESCE(O.TEDARIKCI,0) IN (0,2) AND COALESCE((SELECT SUM(SAYIYUVARLA(URETILEN_MIKTAR,%d,0)) FROM MRP_EMIRLERI_GANTT WHERE DURUMU=2 AND BLMAKINEKODU=T.BLMAKINEKODU AND BLOPRKODU=T.BLMASKODU),0)<T.MIKTARI_URETIM THEN 1 ELSE 0 END=1"
               ,aiStack_180 + 7,1);
  ppuStack_30 = (undefined **)0x1c46d0d;
  TAsGenelCmp_SQLCalistir1(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),uStack_3ec);
  ppuStack_30 = (undefined **)auStack_3d8;
  uStack_34 = (undefined4 *)0x1c46d26;
  Variants__VarFromInt(auStack_3fc,1,1);
  ppuVar9 = ppuStack_30;
  ppuStack_30 = (undefined **)0x1c46d32;
  Variants__VarCmpLT(ppuVar9,auStack_3fc);
  if (cVar18 != cVar10) {
    ppuStack_30 = (undefined **)0x1c46d47;
    Variants__VarFromInt(auStack_41c,0,1);
    ppuStack_30 = (undefined **)auStack_41c;
    uStack_34 = (undefined4 *)0x0;
    uStack_38._0_2_ = 0;
    uStack_38._2_2_ = 0;
    piStack_3c = (int *)auStack_40c;
    uStack_40 = L"SELECT MAX(BITIS_ZAMANI) FROM MRP_EMIRLERI_GANTT_DETAY WHERE BLURKODU=";
    uStack_44 = 0x6d6f;
    uStack_42 = 0x1c4;
    (**(code **)(**(int **)(iVar14 + 0x38c) + 0x74))(*(int **)(iVar14 + 0x38c),auStack_424);
    uStack_44 = auStack_424._0_2_;
    uStack_42 = auStack_424._2_2_;
    uStack_48._0_2_ = 0x8054;
    uStack_48._2_2_ = 0x1c4;
    uStack_4c._0_2_ = 0x6d8a;
    uStack_4c._2_2_ = 0x1c4;
    System__UStrCatN(&uStack_420,3);
    uStack_4c._0_2_ = 0x6da1;
    uStack_4c._2_2_ = 0x1c4;
    TAsGenelCmp_SQLCalistir1(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),uStack_420);
    uStack_4c._0_2_ = 0x6dac;
    uStack_4c._2_2_ = 0x1c4;
    Variants__VarToReal(auStack_40c);
    uStack_4c._0_2_ = 0x6dbf;
    uStack_4c._2_2_ = 0x1c4;
    Variants__VarFromInt(auStack_444,0,1);
    uStack_4c = auStack_444;
    uStack_50 = 0;
    uStack_4e = 0;
    uStack_54._0_2_ = 0;
    uStack_54._2_2_ = 0;
    uStack_58 = auStack_434;
    uStack_5c = aiStack_1b54 + 0x5c3;
    dVar2 = (double)in_ST0;
    uStack_64 = SUB82(dVar2,0);
    uStack_62 = (undefined2)((ulonglong)dVar2 >> 0x10);
    uStack_60._0_2_ = (undefined2)((ulonglong)dVar2 >> 0x20);
    uStack_60._2_2_ = (undefined2)((ulonglong)dVar2 >> 0x30);
    uStack_68 = 0x6df1;
    uStack_66 = 0x1c4;
    TAsGenelCmp_SQLTarihCevirQ(*piVar16,0,aiStack_1b54 + 0x5c2);
    iStack_164 = iStack_44c;
    auStack_160[0] = 0x11;
    uStack_68 = 0x6e0f;
    uStack_66 = 0x1c4;
    iStack_15c = (**(code **)(**(int **)(iVar14 + 0x38c) + 100))();
    uStack_158 = uStack_158 & 0xffffff00;
    ppuStack_30 = (undefined **)0x1c46e31;
    SysUtils_Format(L"UPDATE MRP_EMIRLERI SET DURUMU=3,BITIS_TARIHI=%s WHERE BLKODU=%d",aiStack_180 + 7
                 ,1);
    uStack_2c._0_2_ = 0x6e48;
    uStack_2c._2_2_ = 0x1c4;
    TAsGenelCmp_SQLCalistir1(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),iStack_448);
    uStack_2c._0_2_ = 0x6e4d;
    uStack_2c._2_2_ = 0x1c4;
    cVar10 = DmGenelU_MRPBlokeKullan();
    if (cVar10 != '\0') {
      uStack_2c._0_2_ = 0x6e5d;
      uStack_2c._2_2_ = 0x1c4;
      (**(code **)(*ppuStack_30 + 0x44))();
      uStack_2c._0_2_ = 0x6e6e;
      uStack_2c._2_2_ = 0x1c4;
      (**(code **)(**(int **)(iVar14 + 0x38c) + 0x74))
                (*(int **)(iVar14 + 0x38c),aiStack_1b54 + 0x5c0);
      System__UStrCat3(aiStack_1b54 + 0x5c1,&UNK_01c484b8,iStack_454);
      TStokBloke_SQLEntegrasyonSil(&DAT_01e54f20,iStack_450,ppuStack_30);
      cVar10 = TAsWolvoxGenelCmp_LisansKontrolGet(*piVar16,0x10);
      if (cVar10 != '\0') {
        TSeriLot_GetEntBagKodu(&LAB_0180aa28,7,aiStack_1b54 + 0x5bf);
        puStack_20 = (undefined1 *)0x1c46ed1;
        (**(code **)(**(int **)(iVar14 + 0x38c) + 0x74))
                  (*(int **)(iVar14 + 0x38c),aiStack_1b54 + 0x5be);
        System__UStrCat(aiStack_1b54 + 0x5bf,iStack_45c);
        TStokBloke_SQLEntegrasyonSilSeriLot(&DAT_01e54f20,iStack_458,ppuStack_30);
      }
      puStack_20 = (undefined1 *)0x1;
      uStack_24 = 0x74ec;
      uStack_22 = 0x1c4;
      iStack_28 = 1;
      ppuStack_154 = ppuStack_30;
      uStack_2c._0_2_ = 0x6f1b;
      uStack_2c._2_2_ = 0x1c4;
      TAsGenelCmp_SQLCalistirScr(*piVar16,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),&ppuStack_154);
    }
    uStack_2c._0_2_ = 0x6f26;
    uStack_2c._2_2_ = 0x1c4;
    DmGenelU_DataSetYenileInt(*(undefined4 *)(iVar14 + 0x388));
    uStack_2c._0_2_ = (undefined2)*(undefined4 *)(iStack_8 + 0x4a0);
    uStack_2c._2_2_ = (undefined2)((uint)*(undefined4 *)(iStack_8 + 0x4a0) >> 0x10);
    ppuStack_30 = (undefined **)0x1c46f40;
    Genel__(&UNK_01c484d0,aiStack_1b54 + 0x5bd);
    ppuStack_30 = (undefined **)0x1c46f53;
    TAsGenelCmp_MesajBilgi(*piVar16,iStack_460,*(undefined2 *)(*piVar16 + 0x6a));
  }
  ppuVar9 = ppuStack_30;
  ppuStack_30 = (undefined **)0x1c46f5b;
  TObject_Free(ppuVar9);
  uVar11 = CONCAT22(uStack_22,uStack_24);
  *in_FS_OFFSET = (int)uStack_2c;
  uStack_24 = 0x710e;
  uStack_22 = 0x1c4;
  iStack_28 = 0x1c46f78;
  System__LStrArrayClr(aiStack_1b54 + 0x5bd,7,uVar11);
  iStack_28 = 0x1c46f8e;
  System__FinalizeArray(auStack_444,&DAT_00401304,2);
  iStack_28 = 0x1c46f9e;
  System__LStrArrayClr(auStack_424,2);
  iStack_28 = 0x1c46fb4;
  System__FinalizeArray(auStack_41c,&DAT_00401304,3);
  iStack_28 = 0x1c46fbf;
  System__LStrClr(&uStack_3ec);
  iStack_28 = 0x1c46fd5;
  System__FinalizeArray(auStack_3e8,&DAT_00401304,8);
  iStack_28 = 0x1c46fe5;
  System__LStrArrayClr(auStack_368,8);
  iStack_28 = 0x1c46ffb;
  System__FinalizeArray(auStack_348,&DAT_00401304,3);
  iStack_28 = 0x1c4700b;
  System__LStrArrayClr(aiStack_324 + 3,3);
  iStack_28 = 0x1c47021;
  System__FinalizeArray(apuStack_30c,&DAT_00401304,2);
  iStack_28 = 0x1c47031;
  System__LStrArrayClr(&uStack_2ec,3);
  iStack_28 = 0x1c47047;
  System__FinalizeArray(auStack_2e0,&DAT_00401304,6);
  iStack_28 = 0x1c47057;
  System__LStrArrayClr(&uStack_280,0x10);
  iStack_28 = 0x1c47067;
  System__LStrArrayClr(&iStack_1f8,6);
  iStack_28 = 0x1c47077;
  System__LStrArrayClr(&uStack_1c8,2);
  iStack_28 = 0x1c4708d;
  System__FinalizeArray(&pwStack_1c0,&DAT_00401304,3);
  iStack_28 = 0x1c4709d;
  System__LStrArrayClr(auStack_19c + 3,3);
  iStack_28 = 0x1c470b3;
  System__FinalizeArray(&uStack_184,&DAT_00401304,2);
  iStack_28 = 0x1c470be;
  System__LStrClr(&uStack_150);
  iStack_28 = 0x1c470ce;
  System__LStrArrayClr(&uStack_13c,2);
  iStack_28 = 0x1c470de;
  System__LStrArrayClr(&uStack_12c,5);
  iStack_28 = 0x1c470ee;
  System__LStrArrayClr(&uStack_d0,7);
  iStack_28 = 0x1c470fb;
  System__LStrArrayClr(&ppuStack_84,2);
  iStack_28 = 0x1c47103;
  System__LStrClr(&uStack_c);
  return;
}

