// TK_BasitUretimF_UretimYapExecute  entry=01b1282c  body=9144 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b1282c  K_BasitUretimU.TK_BasitUretimF.UretimYapExecute
//   0x4076e4  System.@TryFinallyExit
//   0x1b06f14  K_BasitUretimU.TK_BasitUretimF.GetFormDurumu
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x40d030  System.LoadResString
//   0x4096a4  System.@UStrCat
//   0x17af33c  AsGenelU.TAsGenelCmp.MesajBilgiExitB
//   0x71cad0  sToolEdit.TsCustomDateEdit.GetDate
//   0x1b11c54  K_BasitUretimU.TK_BasitUretimF.UretimFiyatKontrol
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x25f2f24  DmGenelU.OnayTarihiKontrol
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409a08  System.@UStrEqual
//   0x260da28  DmGenelU.HareketKurAktarCus
//   0x1b0fdf4  K_BasitUretimU.TK_BasitUretimF.HrkDepoKontrol
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
//   0x434f1c  Variants.@VarClr
//   0x617ce8  DB.TDataSet.Edit
//   0x1b09934  K_BasitUretimU.TK_BasitUretimF.ReceteNoUret
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x1b124ac  K_BasitUretimU.SeriLotKontrol
//   0x25f4728  DmGenelU.GMEntegrasyonYap
//   0x19787f8  GMGenelU.GMTempTableBosalt
//   0x1b0f254  K_BasitUretimU.TK_BasitUretimF.DBList
//   0x25bd11c  AnaFormU.DepoKullan
//   0x4092d4  System.@UStrLAsg
//   0x1e63f84  D_StokU.TD_Stok.StokHesapKoduSQLCalistir
//   0x19788e0  GMGenelU.GMTempFisAktar
//   0x1e64940  D_StokU.TD_Stok.StokHesapKoduQueryKonumlan
//   0x182fd0c  WolvoxGenel.TBasitUretimNrm.GetMamulGMFieldName
//   0x6163b0  DB.TDataSet.FieldByName
//   0x1978c44  GMGenelU.GMTempHrkAktar
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls
//   0x197cce0  GMGenelU.GMYuvarlamaFarkiEkle
//   0x426e4c  SysUtils.Abort
//   0x1b0bcc0  K_BasitUretimU.TK_BasitUretimF.MaliyetHesapla
//   0x409764  System.@UStrCat3
//   0x41c4b4  SysUtils.QuotedStr
//   0x1e609dc  D_StokU.TD_Stok.LimitKontrol
//   0x197c450  GMGenelU.GMYevmiyeFisSil
//   0xb46480  JvDBControls.TJvDBCalcEdit.GetField
//   0x437954  Variants.@VarToReal
//   0x1b11ee8  K_BasitUretimU.StokHrEkle
//   0x1b12234  K_BasitUretimU.HrkSeriNoAktar
//   0x1b12784  K_BasitUretimU.GMAciklamaBul
//   0x43a4d8  Variants.@VarFromReal
//   0x43f204  Variants.@VarMul
//   0x1b11e34  K_BasitUretimU.GetKPBFiyat
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x4163ac  Math.IfThen
//   0x25fd6f0  DmGenelU.BirimleCarpBol
//   0x1e63d84  D_StokU.TD_Stok.GetAnaStokKodu
// --- Referans verilen string'ler ---
//   0x1b14c7c  "Öncelikle üretim reçetesi kaydediniz."
//   0x1b14cd4  "Üretim Miktarı"
//   0x1b14d00  "Fire miktarı üretim miktarından büyük olamaz."
//   0x1b14d68  "Üretim Tarihi"
//   0x1b14d90  "Üretim kaydı oluşturulacaktır."
//   0x1b14ddc  "\n"
//   0x1b14e60  "Diğer Maliyetler"
//   0x1b15020  "BUR"
//   0x1b151cc  "SATIŞ FİYATI -1"
//   0x1b151f8  "Yuvarlama hesabına ait"
//   0x1b15268  "ALIŞ FİYATI -1"
//   0x1b1531c  "Üretim işlemi tamamlandı."



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void TK_BasitUretimF_UretimYapExecute(int param_1)

{
  double dVar1;
  undefined1 *puVar2;
  undefined *puVar3;
  undefined2 *puVar4;
  undefined2 **ppuVar5;
  wchar_t *pwVar6;
  char cVar7;
  int *piVar8;
  undefined2 extraout_var;
  int iVar9;
  undefined2 extraout_var_00;
  undefined2 extraout_var_01;
  undefined2 extraout_var_02;
  undefined2 extraout_var_03;
  undefined2 extraout_var_04;
  undefined2 extraout_var_05;
  undefined2 extraout_var_06;
  undefined2 extraout_var_07;
  undefined2 extraout_var_08;
  undefined2 extraout_var_09;
  int extraout_EDX;
  undefined4 uVar10;
  undefined4 extraout_EDX_00;
  undefined4 extraout_EDX_01;
  undefined4 extraout_EDX_02;
  int extraout_EDX_03;
  int extraout_EDX_04;
  undefined4 extraout_EDX_05;
  undefined4 extraout_EDX_06;
  undefined4 extraout_EDX_07;
  undefined4 extraout_EDX_08;
  undefined4 extraout_EDX_09;
  undefined4 extraout_EDX_10;
  undefined4 extraout_EDX_11;
  undefined4 extraout_EDX_12;
  undefined2 extraout_var_10;
  undefined4 extraout_EDX_13;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar11;
  bool bVar12;
  float10 in_ST0;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  float10 fVar19;
  float10 fVar20;
  float10 in_ST1;
  float10 fVar21;
  float10 fVar22;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  undefined4 local_30c;
  undefined4 local_308;
  undefined4 local_304;
  undefined4 local_300;
  undefined4 local_2fc;
  undefined4 local_2f8;
  undefined1 local_2f4 [4];
  undefined8 *local_2f0;
  undefined1 local_2ec;
  undefined4 local_2e8;
  undefined1 local_2e4;
  undefined4 local_2e0;
  undefined1 local_2dc;
  undefined4 local_2d8;
  undefined1 local_2d4;
  undefined4 local_2d0;
  undefined1 local_2cc;
  undefined4 local_2c8;
  undefined1 local_2c4 [16];
  undefined1 local_2b4 [16];
  undefined1 local_2a4 [16];
  undefined1 local_294 [16];
  undefined1 local_284 [16];
  undefined4 local_274;
  undefined1 local_270 [4];
  undefined4 local_26c;
  undefined1 local_268 [4];
  undefined4 local_264;
  undefined1 local_260 [4];
  undefined4 local_25c;
  undefined1 local_258 [4];
  undefined4 local_254;
  undefined4 local_250;
  undefined4 local_24c;
  undefined4 local_248;
  undefined4 local_244;
  undefined1 local_240;
  undefined4 local_23c;
  undefined1 local_238;
  undefined4 local_234;
  undefined1 local_230 [4];
  undefined4 local_22c;
  undefined4 local_228;
  int local_224;
  undefined1 local_220 [4];
  undefined1 local_21c [4];
  undefined4 local_218;
  undefined4 local_214;
  int local_210;
  undefined1 local_20c [4];
  undefined1 local_208 [4];
  undefined4 local_204;
  undefined4 local_200;
  undefined4 local_1fc;
  undefined4 local_1f8;
  undefined4 local_1f4;
  int local_1f0;
  undefined8 local_1ec;
  undefined4 local_1e4;
  undefined4 local_1e0;
  undefined4 local_1dc;
  undefined1 local_1d8 [16];
  undefined1 local_1c8 [16];
  undefined4 local_1b8;
  int local_1b4;
  undefined4 local_1b0;
  undefined1 local_1ac [4];
  undefined4 local_1a8;
  undefined1 local_1a4 [4];
  undefined1 local_1a0 [4];
  undefined1 local_19c [4];
  undefined4 local_198;
  undefined4 local_194;
  undefined1 local_190 [4];
  wchar_t *local_18c;
  wchar_t *local_188;
  undefined1 local_184 [16];
  undefined4 local_174;
  undefined4 local_170;
  undefined4 local_16c;
  undefined4 local_168;
  undefined4 local_164;
  undefined4 local_160;
  undefined4 local_15c;
  undefined4 local_158;
  undefined4 local_154;
  undefined4 local_150;
  undefined4 local_14c;
  undefined4 local_148;
  undefined2 **local_144;
  undefined4 local_140;
  undefined4 local_13c;
  undefined4 local_138;
  undefined4 local_134;
  undefined4 local_130;
  undefined4 local_12c;
  undefined4 local_128;
  undefined4 local_124;
  undefined2 local_120;
  undefined2 uStack_11e;
  undefined4 local_11c;
  int local_118;
  undefined2 local_114;
  undefined2 uStack_112;
  undefined4 local_110;
  undefined4 local_10c;
  undefined2 local_108;
  undefined2 uStack_106;
  undefined4 local_104;
  int local_100;
  undefined2 local_fc;
  undefined2 uStack_fa;
  undefined4 local_f8;
  undefined4 local_f4;
  undefined2 local_f0;
  undefined2 uStack_ee;
  undefined *local_ec;
  undefined2 local_e8;
  undefined2 uStack_e6;
  undefined2 local_e4;
  undefined2 uStack_e2;
  undefined2 local_e0;
  undefined2 uStack_de;
  undefined4 local_dc;
  undefined2 local_d8;
  undefined2 uStack_d6;
  undefined2 local_d4;
  undefined2 uStack_d2;
  undefined2 local_d0;
  undefined2 uStack_ce;
  undefined2 local_cc;
  undefined2 uStack_ca;
  undefined2 local_c8;
  undefined2 uStack_c6;
  undefined2 local_c4;
  undefined2 uStack_c2;
  undefined2 local_c0;
  undefined2 uStack_be;
  undefined2 uStack_bc;
  undefined2 uStack_ba;
  undefined2 uStack_b8;
  undefined2 uStack_b6;
  undefined2 local_b4;
  undefined2 uStack_b2;
  undefined4 local_b0;
  undefined4 local_ac;
  undefined2 local_a8;
  undefined2 uStack_a6;
  undefined2 local_a4;
  undefined2 uStack_a2;
  char local_a0;
  char local_9f;
  char local_9e;
  char local_9d;
  undefined2 local_9c;
  undefined2 uStack_9a;
  undefined2 uStack_98;
  undefined2 uStack_96;
  undefined4 uStack_94;
  undefined4 uStack_90;
  undefined4 local_8c;
  undefined4 uStack_88;
  undefined4 uStack_84;
  wchar_t *pwStack_80;
  wchar_t *local_7c;
  undefined *puStack_78;
  undefined2 uStack_74;
  undefined2 uStack_72;
  undefined4 uStack_70;
  undefined2 local_6c;
  undefined2 uStack_6a;
  undefined4 uStack_68;
  undefined2 uStack_64;
  undefined2 uStack_62;
  undefined2 uStack_60;
  undefined2 uStack_5e;
  undefined4 local_5c;
  undefined4 uStack_58;
  undefined2 uStack_54;
  undefined2 uStack_52;
  undefined2 *puStack_50;
  undefined4 local_4c;
  undefined *puStack_48;
  undefined4 uStack_44;
  undefined8 local_40;
  undefined2 **local_38;
  wchar_t *local_34;
  undefined8 local_30;
  undefined1 *local_28;
  undefined2 *local_24;
  undefined2 uStack_20;
  undefined2 uStack_1e;
  undefined4 uStack_1c;
  
  puVar3 = PTR_DAT_026cffa8;
  uStack_1c = &stack0xfffffffc;
  local_28 = &stack0xfffffffc;
  iVar9 = 0x61;
  do {
    iVar9 = iVar9 + -1;
  } while (iVar9 != 0);
  uStack_20 = 0x4c4c;
  uStack_1e = 0x1b1;
  local_24 = (undefined2 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_30 = (double)CONCAT44(&DAT_01b14b58,*in_FS_OFFSET);
  *in_FS_OFFSET = &local_30;
  if (*(char *)(*(int *)(param_1 + 0x488) + 0x59) == '\0') {
    local_34 = L"\xe3e9\"謀ﱅ肋ڰ";
    local_28 = &stack0xfffffffc;
    uStack_1c = &stack0xfffffffc;
    System__TryFinallyExit();
    puVar2 = uStack_1c;
    goto LAB_01b14b5f;
  }
  if (*(int *)(*(int *)(param_1 + 0x6b0) + 0xc) != 0) {
    local_34 = L"쫩\"윀ీ\x01";
    local_28 = &stack0xfffffffc;
    uStack_1c = &stack0xfffffffc;
    System__TryFinallyExit();
    puVar2 = uStack_1c;
    goto LAB_01b14b5f;
  }
  *(undefined4 *)(*(int *)(param_1 + 0x6b0) + 0xc) = 1;
  local_34 = L"Ȭ蔏ϒ";
  cVar7 = TK_BasitUretimF_GetFormDurumu(param_1);
  fVar13 = in_ST5;
  if (cVar7 == '\x02') {
    local_34 = (wchar_t *)0x1b128c3;
    cVar7 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x610),0);
    fVar13 = in_ST0;
    fVar18 = in_ST1;
    fVar16 = in_ST2;
    if (cVar7 != '\0') {
      local_34 = (wchar_t *)0x1b128d8;
      fVar16 = in_ST3;
      in_ST3 = in_ST4;
      in_ST4 = in_ST5;
      in_ST5 = in_ST6;
      (**(code **)(**(int **)(param_1 + 0x490) + 0x14c))();
      fVar13 = in_ST1;
      fVar18 = in_ST2;
      in_ST6 = in_ST5;
      in_ST7 = in_ST5;
      if (_DAT_01b14c60 < in_ST0) {
        local_34 = (wchar_t *)0x1b128f7;
        fVar18 = fVar16;
        fVar16 = in_ST3;
        in_ST3 = in_ST4;
        in_ST4 = in_ST5;
        (**(code **)(**(int **)(param_1 + 0x498) + 0x14c))();
        fVar13 = in_ST2;
        in_ST7 = in_ST6;
        if (in_ST1 == (float10)0.0) {
          local_34 = (wchar_t *)0x1b12914;
          fVar13 = fVar18;
          fVar18 = fVar16;
          fVar16 = in_ST3;
          in_ST3 = in_ST4;
          in_ST4 = in_ST5;
          in_ST5 = in_ST6;
          (**(code **)(**(int **)(param_1 + 0x4f8) + 0x14c))();
          in_ST7 = in_ST6;
          if (in_ST2 == (float10)0.0) {
            local_34 = (wchar_t *)0x3ff00000;
            local_38 = (undefined2 **)0x0;
            local_40 = (double)CONCAT44(0x1b12938,(undefined4)local_40);
            (**(code **)(**(int **)(param_1 + 0x6ec) + 0xcc))();
          }
        }
      }
    }
    in_ST1 = in_ST7;
    in_ST0 = in_ST6;
    local_34 = (wchar_t *)(uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
    local_38 = *(undefined2 ***)(param_1 + 0x95c);
    local_40 = (double)CONCAT44(0x1b1295e,(undefined4)local_40);
    Genel__(&DAT_01b14c7c,&local_a4);
    local_40._4_4_ = (wchar_t *)CONCAT22(uStack_a2,local_a4);
    local_40._0_4_ = 0x1b12973;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x614) + 0x68))();
    uVar10 = local_40._4_4_;
    bVar12 = extraout_EDX < 0;
    if (extraout_EDX == 0) {
      bVar12 = iVar9 == 0;
    }
    local_40 = (double)CONCAT44(0x1b12990,(undefined4)local_40);
    TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,bVar12,uVar10);
    local_40 = (double)(ulonglong)
                       CONCAT24(*(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a),
                                *(undefined4 *)(param_1 + 0x490));
    uStack_44._0_2_ = 0x29b6;
    uStack_44._2_2_ = 0x1b1;
    System_LoadResString(PTR_PTR_026d0b10,&local_ac);
    uStack_44._0_2_ = 0x29c7;
    uStack_44._2_2_ = 0x1b1;
    Genel__(CONCAT22(local_ac._2_2_,(undefined2)local_ac),&local_a8);
    uStack_44 = &local_a8;
    puStack_48 = (undefined *)0x1b129de;
    Genel__(&DAT_01b14cd4,&local_b0);
    puVar4 = uStack_44;
    uStack_44._0_2_ = 0x29ea;
    uStack_44._2_2_ = 0x1b1;
    System__UStrCat(puVar4,CONCAT22(local_b0._2_2_,(undefined2)local_b0));
    uStack_44._0_2_ = local_a8;
    uStack_44._2_2_ = uStack_a6;
    puStack_48 = (undefined *)0x1b12a02;
    (**(code **)(**(int **)(param_1 + 0x490) + 0x14c))();
    uVar10 = CONCAT22(uStack_44._2_2_,(undefined2)uStack_44);
    uStack_44._0_2_ = 0x2a1c;
    uStack_44._2_2_ = 0x1b1;
    in_ST2 = in_ST1;
    TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,fVar13 <= (float10)0.0,uVar10);
    uStack_44._0_2_ = *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
    uStack_44._2_2_ = 0;
    puStack_48 = *(undefined **)(param_1 + 0x498);
    local_4c = 0x1b12a42;
    Genel__(&DAT_01b14d00,&local_b4);
    local_4c = CONCAT22(uStack_b2,local_b4);
    puStack_50 = (undefined2 *)0x1b12a5a;
    (**(code **)(**(int **)(param_1 + 0x490) + 0x14c))();
    local_c0 = SUB102(fVar18,0);
    uStack_be = (undefined2)((unkuint10)fVar18 >> 0x10);
    uStack_bc = (undefined2)((unkuint10)fVar18 >> 0x20);
    uStack_ba = (undefined2)((unkuint10)fVar18 >> 0x30);
    uStack_b8 = (undefined2)((unkuint10)fVar18 >> 0x40);
    puStack_50 = (undefined2 *)0x1b12a72;
    (**(code **)(**(int **)(param_1 + 0x498) + 0x14c))();
    uVar10 = local_4c;
    local_4c = 0x1b12a8e;
    fVar13 = in_ST2;
    fVar15 = in_ST2;
    TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,
                 (float10)CONCAT28(uStack_b8,
                                   CONCAT26(uStack_ba,
                                            CONCAT24(uStack_bc,CONCAT22(uStack_be,local_c0)))) <
                 fVar16,uVar10);
    local_4c = *(undefined4 *)(param_1 + 0x4f8);
    puStack_50 = (undefined2 *)0x1b12aa8;
    System_LoadResString(PTR_PTR_026d0b10,&local_c8);
    puStack_50 = (undefined2 *)0x1b12ab9;
    Genel__(CONCAT22(uStack_c6,local_c8),&local_c4);
    puStack_50 = &local_c4;
    uStack_54 = 0x2ad0;
    uStack_52 = 0x1b1;
    Genel__(&DAT_01b14cd4,&local_cc);
    puVar4 = puStack_50;
    puStack_50 = (undefined2 *)0x1b12adc;
    System__UStrCat(puVar4,CONCAT22(uStack_ca,local_cc));
    puStack_50 = (undefined2 *)CONCAT22(uStack_c2,local_c4);
    uStack_54 = 0x2af4;
    uStack_52 = 0x1b1;
    (**(code **)(**(int **)(param_1 + 0x498) + 0x14c))();
    fVar18 = in_ST4;
    if ((float10)0.0 < in_ST3) {
LAB_01b12b1d:
      uVar10 = 0;
      in_ST3 = fVar13;
      in_ST4 = fVar15;
      puVar2 = uStack_1c;
    }
    else {
      uStack_20 = 0x2b11;
      uStack_1e = 0x1b1;
      fVar18 = in_ST5;
      in_ST5 = in_ST0;
      in_ST0 = in_ST1;
      in_ST1 = in_ST2;
      in_ST2 = fVar13;
      fVar13 = fVar15;
      (**(code **)(**(int **)(param_1 + 0x4f8) + 0x14c))();
      if ((float10)0.0 < in_ST4) goto LAB_01b12b1d;
      uVar10 = 1;
      in_ST3 = fVar13;
      in_ST4 = fVar15;
      puVar2 = uStack_1c;
    }
    uStack_1c._0_2_ = 0x2b30;
    uStack_1c._2_2_ = 0x1b1;
    fVar13 = in_ST4;
    TAsGenelCmp_MesajBilgiExitB(*(undefined4 *)PTR_DAT_026cdad8,uVar10,puVar2);
    uStack_1c._0_2_ = *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
    uStack_1c._2_2_ = 0;
    uStack_20 = (undefined2)*(undefined4 *)(param_1 + 0x4e0);
    uStack_1e = (undefined2)((uint)*(undefined4 *)(param_1 + 0x4e0) >> 0x10);
    local_24 = (undefined2 *)0x1b12b56;
    System_LoadResString(PTR_PTR_026d0b10,&local_d4);
    local_24 = (undefined2 *)0x1b12b67;
    Genel__(CONCAT22(uStack_d2,local_d4),&local_d0);
    local_24 = &local_d0;
    local_28 = (undefined1 *)0x1b12b7e;
    Genel__(&DAT_01b14d68,&local_d8);
    puVar4 = local_24;
    local_24 = (undefined2 *)0x1b12b8a;
    System__UStrCat(puVar4,CONCAT22(uStack_d6,local_d8));
    local_24 = (undefined2 *)CONCAT22(uStack_ce,local_d0);
    local_28 = (undefined1 *)0x1b12b9f;
    TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x4e0));
    puVar4 = local_24;
    local_24 = (undefined2 *)0x1b12bb9;
    in_ST6 = fVar13;
    TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,fVar18 <= (float10)0.0,puVar4);
    local_24 = (undefined2 *)0x1b12bc1;
    TK_BasitUretimF_UretimFiyatKontrol(param_1);
    if (*(char *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x6e8) + 0x68) == '\0') {
      local_24 = (undefined2 *)0x20;
      local_28 = (undefined1 *)0x1b12be6;
      Genel__(&DAT_01b14d90,&local_e0);
      local_28 = (undefined1 *)CONCAT22(uStack_de,local_e0);
      local_30._4_4_ = &DAT_01b14ddc;
      local_30._0_4_ = L"薋＜\xffff閍＠\xffff諨鶪＀₵\xffff跿⢅\xffff뫿\x03";
      System_LoadResString(PTR_PTR_026cdc68,&local_e8);
      local_30._0_4_ = L"뗿＠\xffff薍Ｈ\xffffκ";
      Genel__(CONCAT22(uStack_e6,local_e8),&local_e4);
      local_30 = (double)CONCAT44(local_30._4_4_,CONCAT22(uStack_e2,local_e4));
      local_34 = (wchar_t *)0x1b12c28;
      System__UStrCatN(&local_dc,3);
      local_34 = L"\xf883甇\xe80a䪞ﺏᓩ\x1f謀ﱅ肋۴";
      iVar9 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,local_dc,0);
      if (iVar9 == 7) {
        local_34 = L"ᓩ\x1f謀ﱅ肋۴";
        System__TryFinallyExit();
        puVar2 = (undefined1 *)CONCAT22(uStack_1c._2_2_,(undefined2)uStack_1c);
        goto LAB_01b14b5f;
      }
    }
    local_34 = (wchar_t *)0x1b12c59;
    (**(code **)(**(int **)(param_1 + 0x6f4) + 0x54))();
    local_30 = (double)in_ST5;
    local_34 = L"삄ੵ毨轊\xe9feỡ";
    in_ST7 = in_ST6;
    cVar7 = DmGenelU_OnayTarihiKontrol(*(undefined4 *)(param_1 + 0x4e0),1);
    if (cVar7 == '\0') {
      local_34 = L"\xe1e9\x1e贀\xf045赐\xe045赐ᢕ\xffff诿ﱅ肋ج";
      System__TryFinallyExit();
      puVar2 = (undefined1 *)CONCAT22(uStack_1c._2_2_,(undefined2)uStack_1c);
      goto LAB_01b14b5f;
    }
  }
  uVar11 = 0;
  local_34 = (wchar_t *)&stack0xffffffec;
  local_38 = &local_24;
  local_40 = (double)CONCAT44(0x1b12c9a,(undefined4)local_40);
  (**(code **)(**(int **)(param_1 + 0x62c) + 0x74))(*(int **)(param_1 + 0x62c),&local_ec);
  local_40 = (double)CONCAT44(local_ec,0x1b12cb5);
  (**(code **)(**(int **)(param_1 + 0x62c) + 0x74))(*(int **)(param_1 + 0x62c),&local_f0);
  local_38 = (undefined2 **)CONCAT22(uStack_ee,local_f0);
  local_40 = (double)CONCAT44(0x1b12cc7,(undefined4)local_40);
  DmGenelU_KPBSimge(&local_f4);
  ppuVar5 = local_38;
  local_38 = (undefined2 **)0x1b12cd3;
  System__UStrEqual(ppuVar5,local_f4);
  pwVar6 = local_34;
  local_34 = L"䖋\xe8fc턇\xffff삄ੵ\xeee8轉\xe9feṤ";
  DmGenelU_HareketKurAktarCus(!(bool)uVar11,*(undefined4 *)(param_1 + 0x4e0),pwVar6);
  local_34 = L"삄ੵ\xeee8轉\xe9feṤ";
  cVar7 = TK_BasitUretimF_HrkDepoKontrol(param_1);
  if (cVar7 == '\0') {
    local_34 = L"擩\x1e謀ﱅ肋ؐ";
    System__TryFinallyExit();
    puVar2 = uStack_1c;
LAB_01b14b5f:
    *in_FS_OFFSET = local_24;
    uStack_1c._0_2_ = 0x4c56;
    uStack_1c._2_2_ = 0x1b1;
    uStack_20 = 0x4b7c;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_30c,7,puVar2);
    uStack_20 = 0x4b87;
    uStack_1e = 0x1b1;
    System__LStrClr(&local_2c8);
    uStack_20 = 0x4b9d;
    uStack_1e = 0x1b1;
    System__FinalizeArray(local_2c4,&DAT_00401304,5);
    uStack_20 = 0x4bad;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_274,0xc);
    uStack_20 = 0x4bbd;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_234,0x12);
    uStack_20 = 0x4bcd;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_1e4,3);
    uStack_20 = 0x4be3;
    uStack_1e = 0x1b1;
    System__FinalizeArray(local_1d8,&DAT_00401304,2);
    uStack_20 = 0x4bf3;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_1b8,0xd);
    uStack_20 = 0x4bfe;
    uStack_1e = 0x1b1;
    Variants__VarClr(local_184);
    uStack_20 = 0x4c0e;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_174,0x1b);
    uStack_20 = 0x4c1e;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_104,0xb);
    uStack_20 = 0x4c2e;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_d8,6);
    uStack_20 = 0x4c3e;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_b4,5);
    uStack_20 = 0x4c4b;
    uStack_1e = 0x1b1;
    System__LStrArrayClr(&local_40,7);
    return;
  }
  local_34 = (wchar_t *)0x1b12d09;
  TDataSet_Edit(*(undefined4 *)(param_1 + 0x610));
  local_34 = (wchar_t *)0x1b12d11;
  TK_BasitUretimF_ReceteNoUret(param_1);
  local_34 = L"삄㙴譕ﱅ邋ܜ";
  cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
  if (cVar7 != '\0') {
    local_38 = (undefined2 **)0x1b12d40;
    local_34 = (wchar_t *)&stack0xfffffffc;
    K_BasitUretimU_SeriLotKontrol(*(undefined4 *)(param_1 + 0x654),*(undefined4 *)(param_1 + 0x71c),0);
    local_38 = (undefined2 **)0x1b12d5b;
    local_34 = (wchar_t *)&stack0xfffffffc;
    K_BasitUretimU_SeriLotKontrol(*(undefined4 *)(param_1 + 0x610),*(undefined4 *)(param_1 + 0x758),1);
  }
  local_34 = L"삄萏ӱ";
  cVar7 = DmGenelU_GMEntegrasyonYap();
  if (cVar7 != '\0') {
    local_34 = (wchar_t *)0x1b12d77;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x644) + 100))();
    if (iVar9 == 1) {
      local_34 = (wchar_t *)0x1b12d90;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
      local_34 = L"ﲡ泣謂謀䡀肋Π";
      GMGenelU_GMTempTableBosalt();
      local_34 = 
      L"䶍뫜䷰Ʊ䖋\xe8fc쒗\xffff䶍뫘丐Ʊ䖋\xe8fc쒇\xffff䫨ꪣ萀瓀贍푅喋\xe8d8擳ﺏ૫䖍㏔\xe8d2擧ﺏ䖋僔j΋邋Ġ"
      ;
      (**(code **)(**(int **)(*(int *)(*(int *)PTR_DAT_026ce3fc + 0x48) + 0x3a0) + 0x108))();
      local_34 = 
      L"䶍뫘丐Ʊ䖋\xe8fc쒇\xffff䫨ꪣ萀瓀贍푅喋\xe8d8擳ﺏ૫䖍㏔\xe8d2擧ﺏ䖋僔j΋邋Ġ"
      ;
      TK_BasitUretimF_DBList(param_1,L"BLSTKODU",&local_28);
      local_34 = L"䫨ꪣ萀瓀贍푅喋\xe8d8擳ﺏ૫䖍㏔\xe8d2擧ﺏ䖋僔j΋邋Ġ";
      TK_BasitUretimF_DBList(param_1,L"DEPO_ADI",(int)&local_30 + 4);
      local_34 = (wchar_t *)0x1b12dd2;
      cVar7 = AnaFormU_DepoKullan();
      if (cVar7 == '\0') {
        local_34 = L"䖋僔j΋邋Ġ";
        System__UStrLAsg(&local_30,0);
      }
      else {
        local_34 = L"૫䖍㏔\xe8d2擧ﺏ䖋僔j΋邋Ġ";
        System__UStrLAsg(&local_30,local_30._4_4_);
      }
      local_34 = (wchar_t *)local_30;
      local_38 = (undefined2 **)0x0;
      local_40 = (double)CONCAT44(0x1b12e05,(undefined4)local_40);
      TD_Stok_StokHesapKoduSQLCalistir(*(undefined4 *)puVar3,*(undefined4 *)(*(int *)puVar3 + 0x120),local_28);
      local_40 = (double)CONCAT44(0x1b12e13,(undefined4)local_40);
      TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x4e0));
      local_40 = (double)in_ST0;
      uStack_44._0_2_ = 0;
      uStack_44._2_2_ = 0;
      puStack_48 = &DAT_01b14e30;
      local_4c = 0;
      puStack_50 = (undefined2 *)0x0;
      uStack_54 = 0;
      uStack_52 = 0;
      uStack_58 = 0;
      local_5c = 0;
      uStack_60 = 0x2e3f;
      uStack_5e = 0x1b1;
      fVar18 = in_ST7;
      (**(code **)(**(int **)(param_1 + 0x620) + 0x74))(*(int **)(param_1 + 0x620),&local_f8);
      uStack_60 = (undefined2)local_f8;
      uStack_5e = (undefined2)((uint)local_f8 >> 0x10);
      uStack_64 = 0x2e5a;
      uStack_62 = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x638) + 0x74))(*(int **)(param_1 + 0x638),&local_fc);
      uVar10 = CONCAT22(uStack_5e,uStack_60);
      uStack_60 = 0x2e6b;
      uStack_5e = 0x1b1;
      GMGenelU_GMTempFisAktar(3,CONCAT22(uStack_fa,local_fc),uVar10);
      uStack_60 = 0x2e79;
      uStack_5e = 0x1b1;
      uVar10 = (**(code **)(**(int **)(param_1 + 0x618) + 100))();
      uStack_60 = 0x2e8f;
      uStack_5e = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x63c) + 0x74))(*(int **)(param_1 + 0x63c),&local_100);
      local_9d = local_100 != 0;
      uStack_60 = 0x2eb1;
      uStack_5e = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x63c) + 0x74))(*(int **)(param_1 + 0x63c),&local_104);
      if (local_9d == '\0') {
        uStack_60 = 12000;
        uStack_5e = 0x1b1;
        System__UStrLAsg(&local_34,0);
      }
      else {
        local_108 = (undefined2)local_104;
        uStack_106 = (undefined2)((uint)local_104 >> 0x10);
        uStack_60 = 0x2ed4;
        uStack_5e = 0x1b1;
        System__UStrLAsg(&local_34,local_104);
      }
      uStack_60 = SUB42(local_34,0);
      uStack_5e = (undefined2)((uint)local_34 >> 0x10);
      uStack_64 = 0x2ef5;
      uStack_62 = 0x1b1;
      TD_Stok_StokHesapKoduQueryKonumlan(*(undefined4 *)puVar3,*(undefined4 *)(*(int *)puVar3 + 0x120),uVar10);
      uStack_64 = 0;
      uStack_62 = 0;
      uStack_68 = 0;
      local_6c = 0;
      uStack_6a = 0;
      uStack_70 = 0;
      uStack_74 = 0;
      uStack_72 = 0;
      puStack_78 = (undefined *)0x0;
      local_7c = (wchar_t *)0x0;
      pwStack_80 = (wchar_t *)0x0;
      uStack_84._0_2_ = 0;
      uStack_84._2_2_ = 0;
      uStack_88 = 0;
      local_8c._0_2_ = 0;
      local_8c._2_2_ = 0;
      uStack_90._0_2_ = 0;
      uStack_90._2_2_ = 0;
      uStack_94._0_2_ = 0;
      uStack_94._2_2_ = 0;
      uStack_98 = 0;
      uStack_96 = 0;
      local_9c = 0;
      uStack_9a = 0;
      local_a0 = 1;
      local_9f = '\0';
      local_9e = '\0';
      local_9d = 0;
      local_a4 = 0;
      uStack_a2 = 0;
      local_a8 = 0;
      uStack_a6 = 0;
      local_ac._0_2_ = 0;
      local_ac._2_2_ = 0;
      local_b0._0_2_ = 0;
      local_b0._2_2_ = 0;
      local_b4 = 1;
      uStack_b2 = 0;
      uStack_b8 = 0;
      uStack_b6 = 0;
      uStack_bc = 0x2f3b;
      uStack_ba = 0x1b1;
      TBasitUretimNrm_GetMamulGMFieldName(&DAT_0180ead0,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x68),&local_110);
      uStack_bc = 0x2f4e;
      uStack_ba = 0x1b1;
      piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)puVar3 + 0x120),local_110);
      uStack_bc = 0x2f59;
      uStack_ba = 0x1b1;
      (**(code **)(*piVar8 + 0x74))(piVar8,&local_10c);
      uStack_bc = (undefined2)local_10c;
      uStack_ba = (undefined2)((uint)local_10c >> 0x10);
      local_c0 = 0x2f74;
      uStack_be = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x3b0) + 0x74))(*(int **)(param_1 + 0x3b0),&local_114);
      uVar10 = CONCAT22(uStack_ba,uStack_bc);
      uStack_bc = 0x2f84;
      uStack_ba = 0x1b1;
      GMGenelU_GMTempHrkAktar(uVar10,CONCAT22(uStack_112,local_114),CONCAT22(extraout_var_00,1));
      uStack_bc = 0x2f92;
      uStack_ba = 0x1b1;
      TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x654));
      uStack_bc = 0x2fa0;
      uStack_ba = 0x1b1;
      TDataSet_First(*(undefined4 *)(param_1 + 0x654));
      fVar16 = in_ST1;
      in_ST0 = in_ST2;
      in_ST1 = in_ST3;
      in_ST2 = in_ST4;
      in_ST3 = fVar13;
      in_ST4 = in_ST6;
      fVar13 = in_ST7;
      in_ST6 = fVar18;
      while (*(char *)(*(int *)(param_1 + 0x654) + 0xa5) == '\0') {
        uStack_bc = 0x2fb3;
        uStack_ba = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x660) + 0x5c))();
        fVar18 = in_ST6;
        if (fVar16 <= (float10)0.0) {
          uStack_bc = 0;
          uStack_ba = 0;
          local_c0 = 0;
          uStack_be = 0;
          local_c4 = 0;
          uStack_c2 = 0;
          local_c8 = 0;
          uStack_c6 = 0;
          local_cc = 0;
          uStack_ca = 0;
          local_d0 = 0;
          uStack_ce = 0;
          local_d4 = 0;
          uStack_d2 = 0;
          local_d8 = 0;
          uStack_d6 = 0;
          local_dc = 0;
          local_e0 = 0;
          uStack_de = 0;
          local_e4 = 0;
          uStack_e2 = 0;
          local_e8 = 0;
          uStack_e6 = 0;
          local_ec = (undefined *)0x0;
          local_f0 = 0;
          uStack_ee = 0;
          local_f4 = 0;
          local_f8 = 1;
          local_fc = 0;
          uStack_fa = 0;
          local_100 = 0;
          local_104 = 0;
          local_108 = 0;
          uStack_106 = 0;
          local_10c = 1;
          local_110 = 0;
          local_114 = 0x3103;
          uStack_112 = 0x1b1;
          (**(code **)(**(int **)(param_1 + 0x668) + 0x74))(*(int **)(param_1 + 0x668),&local_128);
          local_114 = (undefined2)local_128;
          uStack_112 = (undefined2)((uint)local_128 >> 0x10);
          local_118 = 0x1b1311e;
          (**(code **)(**(int **)(param_1 + 0x684) + 0x74))(*(int **)(param_1 + 0x684),&local_12c);
          uVar10 = CONCAT22(uStack_ba,uStack_bc);
          uStack_bc = 0x312e;
          uStack_ba = 0x1b1;
          GMGenelU_GMTempHrkAktar(local_12c,uVar10,CONCAT22(extraout_var_02,2));
        }
        else {
          uStack_bc = 0x2fd1;
          uStack_ba = 0x1b1;
          uVar10 = (**(code **)(**(int **)(param_1 + 0x660) + 100))();
          uStack_bc = 0x2fe7;
          uStack_ba = 0x1b1;
          (**(code **)(**(int **)(param_1 + 0x67c) + 0x74))(*(int **)(param_1 + 0x67c),&local_118);
          local_9e = local_118 != 0;
          uStack_bc = 0x3009;
          uStack_ba = 0x1b1;
          (**(code **)(**(int **)(param_1 + 0x67c) + 0x74))(*(int **)(param_1 + 0x67c),&local_11c);
          if (local_9e == '\0') {
            uStack_bc = 0x3038;
            uStack_ba = 0x1b1;
            System__UStrLAsg(&local_38,0);
          }
          else {
            local_108 = (undefined2)local_11c;
            uStack_106 = (undefined2)((uint)local_11c >> 0x10);
            uStack_bc = 0x302c;
            uStack_ba = 0x1b1;
            System__UStrLAsg(&local_38,local_11c);
          }
          uStack_bc = SUB42(local_38,0);
          uStack_ba = (undefined2)((uint)local_38 >> 0x10);
          local_c0 = 0x304d;
          uStack_be = 0x1b1;
          TD_Stok_StokHesapKoduQueryKonumlan(*(undefined4 *)puVar3,*(undefined4 *)(*(int *)puVar3 + 0x120),uVar10);
          local_c0 = 0;
          uStack_be = 0;
          local_c4 = 0;
          uStack_c2 = 0;
          local_c8 = 0;
          uStack_c6 = 0;
          local_cc = 0;
          uStack_ca = 0;
          local_d0 = 0;
          uStack_ce = 0;
          local_d4 = 0;
          uStack_d2 = 0;
          local_d8 = 0;
          uStack_d6 = 0;
          local_dc = 0;
          local_e0 = 0;
          uStack_de = 0;
          local_e4 = 0;
          uStack_e2 = 0;
          local_e8 = 0;
          uStack_e6 = 0;
          local_ec = (undefined *)0x0;
          local_f0 = 0;
          uStack_ee = 0;
          local_f4 = 0;
          local_f8 = 0;
          local_fc = 1;
          uStack_fa = 0;
          local_100 = 0;
          local_104 = 0;
          local_108 = 0;
          uStack_106 = 0;
          local_10c = 0;
          local_110 = 1;
          local_114 = 0;
          uStack_112 = 0;
          local_118 = 0x1b1308d;
          (**(code **)(**(int **)(param_1 + 0x668) + 0x74))(*(int **)(param_1 + 0x668),&local_120);
          local_118 = CONCAT22(uStack_11e,local_120);
          local_11c = 0x1b130a6;
          piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)puVar3 + 0x120),L"MUH_ALIS");
          local_11c = 0x1b130b1;
          (**(code **)(*piVar8 + 0x74))(piVar8,&local_124);
          uVar10 = CONCAT22(uStack_ba,uStack_bc);
          uStack_bc = 0x30c1;
          uStack_ba = 0x1b1;
          GMGenelU_GMTempHrkAktar(local_124,uVar10,CONCAT22(extraout_var_01,2));
        }
        uStack_bc = 0x313c;
        uStack_ba = 0x1b1;
        TDataSet_Next(*(undefined4 *)(param_1 + 0x654));
        fVar16 = in_ST0;
        in_ST0 = in_ST1;
        in_ST1 = in_ST2;
        in_ST2 = in_ST3;
        in_ST3 = in_ST4;
        in_ST4 = fVar13;
        fVar13 = in_ST6;
        in_ST6 = fVar18;
      }
      uStack_bc = 0x3160;
      uStack_ba = 0x1b1;
      TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x654));
      uStack_bc = 0x316e;
      uStack_ba = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x640) + 0x5c))();
      in_ST7 = in_ST6;
      if ((float10)0.0 < fVar16) {
        uStack_bc = 0;
        uStack_ba = 0;
        local_c0 = 0;
        uStack_be = 0;
        local_c4 = 0;
        uStack_c2 = 0;
        local_c8 = 0;
        uStack_c6 = 0;
        local_cc = 0;
        uStack_ca = 0;
        local_d0 = 0;
        uStack_ce = 0;
        local_d4 = 0;
        uStack_d2 = 0;
        local_d8 = 0;
        uStack_d6 = 0;
        local_dc = 0;
        local_e0 = 0;
        uStack_de = 0;
        local_e4 = 0;
        uStack_e2 = 0;
        local_e8 = 0;
        uStack_e6 = 0;
        local_ec = (undefined *)0x0;
        local_f0 = 0;
        uStack_ee = 0;
        local_f4 = 0;
        local_f8 = 1;
        local_fc = 0;
        uStack_fa = 0;
        local_100 = 0;
        local_104 = 0;
        local_108 = 0;
        uStack_106 = 0;
        local_10c = 1;
        local_110 = 0;
        local_114 = 0x31ba;
        uStack_112 = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x648) + 0x74))(*(int **)(param_1 + 0x648),&local_130);
        uStack_bc = (undefined2)local_130;
        uStack_ba = (undefined2)((uint)local_130 >> 0x10);
        local_c0 = 0x31d1;
        uStack_be = 0x1b1;
        Genel__(&DAT_01b14e60,&local_134);
        uVar10 = CONCAT22(uStack_ba,uStack_bc);
        uStack_bc = 0x31e1;
        uStack_ba = 0x1b1;
        GMGenelU_GMTempHrkAktar(uVar10,local_134,CONCAT22(extraout_var_03,2));
      }
      uStack_bc = 0x31f9;
      uStack_ba = 0x1b1;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b8) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b8),&local_138);
      uStack_bc = (undefined2)local_138;
      uStack_ba = (undefined2)((uint)local_138 >> 0x10);
      local_c0 = 0x3218;
      uStack_be = 0x1b1;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b4) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b4),&local_13c);
      uVar10 = CONCAT22(uStack_ba,uStack_bc);
      uStack_bc = 0x3224;
      uStack_ba = 0x1b1;
      GMGenelU_GMYuvarlamaFarkiEkle(local_13c,uVar10);
      uStack_bc = 0x323f;
      uStack_ba = 0x1b1;
      iVar9 = (**(code **)(**(int **)(*(int *)(*(int *)(*(int *)PTR_DAT_026ce3fc + 0x48) + 0x3a0) +
                                     0x2a0) + 0x14))();
      if (0 < iVar9) {
        local_34 = L"\xf2e8鄻课ﱅ廨ﾊꇿౠɭ\x8b肋ۨ";
        (**(code **)(**(int **)(*(int *)PTR_DAT_026ce3fc + 0x48) + 0x110))();
        local_34 = L"䖋\xe8fc詞\xffff悡洌謂謀\xe880\x06耀桸ༀꒅ";
        SysUtils_Abort();
      }
    }
  }
  local_34 = L"悡洌謂謀\xe880\x06耀桸ༀꒅ";
  TK_BasitUretimF_MaliyetHesapla(param_1);
  fVar18 = in_ST0;
  if (*(char *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x6e8) + 0x68) == '\0') {
    local_34 = L" AND ((ENTEGRASYON<>";
    local_38 = (undefined2 **)0x1b13292;
    (**(code **)(**(int **)(param_1 + 0x614) + 0x74))(*(int **)(param_1 + 0x614),&local_14c);
    local_38 = (undefined2 **)0x1b132a8;
    System__UStrCat3(&local_148,L"BUR_",local_14c);
    local_38 = (undefined2 **)0x1b132b9;
    SysUtils_QuotedStr(local_148,&local_144);
    local_38 = local_144;
    local_40._4_4_ = L") OR (ENTEGRASYON IS NULL))";
    local_40._0_4_ = 0x1b132d4;
    System__UStrCatN(&local_140,3);
    local_40 = (double)CONCAT44(local_40._4_4_,local_140);
    uStack_44._0_2_ = 0;
    uStack_44._2_2_ = 0;
    puStack_48 = (undefined *)0x0;
    local_4c = 0;
    puStack_50 = (undefined2 *)0x0;
    uStack_54 = 0x3fff;
    uStack_52 = 0;
    uStack_58 = 0x80000000;
    local_5c = 0;
    uStack_60 = 0x32fd;
    uStack_5e = 0x1b1;
    fVar18 = in_ST1;
    in_ST1 = in_ST2;
    in_ST2 = in_ST3;
    in_ST3 = in_ST4;
    in_ST4 = fVar13;
    fVar13 = in_ST6;
    in_ST6 = in_ST7;
    (**(code **)(**(int **)(param_1 + 0x628) + 0x5c))();
    local_28 = SUB104(in_ST0,0);
    local_24 = (undefined2 *)((unkuint10)in_ST0 >> 0x20);
    uStack_20 = (undefined2)((unkuint10)in_ST0 >> 0x40);
    local_30 = 1.61539934913442e-300;
    local_34 = L"䖋诼좀\t謀０䑒\xf8e8긓萀瓀ꄒ\xf018ɬ\x8b肋ɴ";
    in_ST7 = in_ST6;
    TD_Stok_LimitKontrol(*(undefined4 *)puVar3,*(undefined4 *)(param_1 + 0x654),0);
  }
  local_34 = L"\xf8e8긓萀瓀ꄒ\xf018ɬ\x8b肋ɴ";
  (**(code **)(**(int **)(param_1 + 0x9c8) + 0x44))();
  local_34 = L"삄ቴᢡ泰謂謀璀\x02謀０䑒䖋诼ႀ\x06耀ꆸ";
  cVar7 = DmGenelU_GMEntegrasyonYap();
  if (cVar7 != '\0') {
    local_34 = L"䖋诼ႀ\x06耀ꆸ";
    (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
  }
  if (*(char *)(*(int *)(param_1 + 0x610) + 0xa1) == '\x02') {
    local_34 = 
    L"삄㝴閍ﺰ\xffff䖋诼ᒀ\x06謀（瑑趋ﺰ\xffff薍ﺴ\xffff좺녎\xe801揕ﺏ開ﺴ\xffffư듨\xe690跿ꂕ\xfffe诿ﱅ肋ؔ"
    ;
    cVar7 = DmGenelU_GMEntegrasyonYap();
    if (cVar7 != '\0') {
      local_34 = 
      L"趋ﺰ\xffff薍ﺴ\xffff좺녎\xe801揕ﺏ開ﺴ\xffffư듨\xe690跿ꂕ\xfffe诿ﱅ肋ؔ";
      (**(code **)(**(int **)(param_1 + 0x614) + 0x74))(*(int **)(param_1 + 0x614),&local_154);
      local_34 = L"開ﺴ\xffffư듨\xe690跿ꂕ\xfffe诿ﱅ肋ؔ";
      System__UStrCat3(&local_150,L"BUR_",local_154);
      local_34 = (wchar_t *)0x1b1339c;
      GMGenelU_GMYevmiyeFisSil(1,local_150);
    }
    local_34 = (wchar_t *)0x1b133b0;
    (**(code **)(**(int **)(param_1 + 0x614) + 0x74))(*(int **)(param_1 + 0x614),&local_164);
    local_34 = (wchar_t *)0x1b133c6;
    System__UStrCat3(&local_160,L"BUR_",local_164);
    local_34 = (wchar_t *)0x1b133d7;
    SysUtils_QuotedStr(local_160,&local_15c);
    local_34 = (wchar_t *)0x1b133ed;
    System__UStrCat3(&local_158,L"DELETE FROM STOKHR WHERE ENTEGRASYON=",local_15c);
    local_34 = (wchar_t *)0x1b13401;
    (**(code **)(**(int **)(param_1 + 0x9c8) + 0x38))(*(int **)(param_1 + 0x9c8),local_158);
    local_34 = 
    L"삄整閍ﺐ\xffff䖋诼ᒀ\x06謀（瑑趋ﺐ\xffff薍ﺔ\xffff좺녎\xe801挤ﺏ薋ﺔ\xffff閍ﺘ\xffff揨邐课颍\xfffe跿鲅\xfffe뫿侨Ʊ﷨轢课鲕\xfffe诿ﱅ肋ৈ"
    ;
    cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
    if (cVar7 != '\0') {
      local_34 = 
      L"趋ﺐ\xffff薍ﺔ\xffff좺녎\xe801挤ﺏ薋ﺔ\xffff閍ﺘ\xffff揨邐课颍\xfffe跿鲅\xfffe뫿侨Ʊ﷨轢课鲕\xfffe诿ﱅ肋ৈ"
      ;
      (**(code **)(**(int **)(param_1 + 0x614) + 0x74))(*(int **)(param_1 + 0x614),&local_174);
      local_34 = 
      L"薋ﺔ\xffff閍ﺘ\xffff揨邐课颍\xfffe跿鲅\xfffe뫿侨Ʊ﷨轢课鲕\xfffe诿ﱅ肋ৈ"
      ;
      System__UStrCat3(&local_170,L"BUR_",local_174);
      local_34 = 
      L"趋ﺘ\xffff薍ﺜ\xffffꢺ녏\xe801拽ﺏ開ﺜ\xffff䖋诼좀\t謀（㡑툳桕䫛Ʊ､搲⊉譕ﱅ肋Ψ"
      ;
      SysUtils_QuotedStr(local_170,&local_16c);
      local_34 = L"開ﺜ\xffff䖋诼좀\t謀（㡑툳桕䫛Ʊ､搲⊉譕ﱅ肋Ψ";
      System__UStrCat3(&local_168,L"DELETE FROM SERI_NO WHERE BAG_NO=",local_16c);
      local_34 = L"툳桕䫛Ʊ､搲⊉譕ﱅ肋Ψ";
      (**(code **)(**(int **)(param_1 + 0x9c8) + 0x38))(*(int **)(param_1 + 0x9c8),local_168);
    }
  }
  local_38 = (undefined2 **)&DAT_01b14adb;
  uVar10 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_40 + 4;
  local_40 = (double)CONCAT44(uVar10,&stack0xfffffffc);
  uStack_44._0_2_ = 0x3498;
  uStack_44._2_2_ = 0x1b1;
  local_34 = (wchar_t *)&stack0xfffffffc;
  puStack_48 = (undefined *)(**(code **)(**(int **)(param_1 + 0x3a8) + 0x68))();
  uStack_44._0_2_ = (undefined2)extraout_EDX_00;
  uStack_44._2_2_ = (undefined2)((uint)extraout_EDX_00 >> 0x10);
  local_4c = 0x1b134a8;
  puStack_50 = (undefined2 *)(**(code **)(**(int **)(param_1 + 0x614) + 0x68))();
  uStack_54 = 0x34bb;
  uStack_52 = 0x1b1;
  local_4c = extraout_EDX_01;
  (**(code **)(**(int **)(param_1 + 0x4f8) + 0x14c))();
  local_5c = SUB104(fVar18,0);
  uStack_58 = (undefined4)((unkuint10)fVar18 >> 0x20);
  uStack_54 = (undefined2)((unkuint10)fVar18 >> 0x40);
  uStack_60 = 0x34d3;
  uStack_5e = 0x1b1;
  fVar16 = in_ST7;
  (**(code **)(**(int **)(param_1 + 0x4f8) + 0x14c))();
  uStack_68 = SUB104(in_ST1,0);
  uStack_64 = (undefined2)((unkuint10)in_ST1 >> 0x20);
  uStack_62 = (undefined2)((unkuint10)in_ST1 >> 0x30);
  uStack_60 = (undefined2)((unkuint10)in_ST1 >> 0x40);
  local_6c = 0x34e8;
  uStack_6a = 0x1b1;
  fVar18 = fVar16;
  piVar8 = (int *)TJvDBCalcEdit_GetField(*(undefined4 *)(param_1 + 0x4cc));
  local_6c = 0x34f6;
  uStack_6a = 0x1b1;
  (**(code **)(*piVar8 + 0x84))(piVar8,local_184);
  local_6c = 0x3501;
  uStack_6a = 0x1b1;
  Variants__VarToReal(local_184);
  uStack_74 = SUB102(in_ST2,0);
  uStack_72 = (undefined2)((unkuint10)in_ST2 >> 0x10);
  uStack_70 = (undefined4)((unkuint10)in_ST2 >> 0x20);
  local_6c = (undefined2)((unkuint10)in_ST2 >> 0x40);
  puStack_78 = &DAT_01b14ff8;
  local_7c = L"薋ﹼ\xffff赐碕\xfffe诿ﱅ肋ۼ";
  fVar15 = fVar18;
  (**(code **)(**(int **)(param_1 + 0x3c0) + 0x74))(*(int **)(param_1 + 0x3c0),&local_188);
  local_7c = local_188;
  pwStack_80 = L"薋ﹸ\xffff赐璕\xfffe诿ﱅ肋ج";
  (**(code **)(**(int **)(param_1 + 0x6fc) + 0x74))(*(int **)(param_1 + 0x6fc),&local_18c);
  pwStack_80 = local_18c;
  uStack_84._0_2_ = 0x3557;
  uStack_84._2_2_ = 0x1b1;
  (**(code **)(**(int **)(param_1 + 0x62c) + 0x74))(*(int **)(param_1 + 0x62c),local_190);
  uStack_84._0_2_ = local_190._0_2_;
  uStack_84._2_2_ = local_190._2_2_;
  uStack_88 = 0x1b13572;
  (**(code **)(**(int **)(param_1 + 0x63c) + 0x74))(*(int **)(param_1 + 0x63c),&local_194);
  uStack_88 = local_194;
  local_8c._0_2_ = 0x358d;
  local_8c._2_2_ = 0x1b1;
  (**(code **)(**(int **)(param_1 + 0x638) + 0x74))(*(int **)(param_1 + 0x638),&local_198);
  uVar10 = uStack_88;
  uStack_88 = 0x1b1359e;
  K_BasitUretimU_StokHrEkle(1,local_198,uVar10);
  uVar10 = CONCAT22(uStack_84._2_2_,(short)uStack_84);
  uStack_84._0_2_ = 0x35b0;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10,uVar10);
  if (cVar7 != '\0') {
    uStack_88 = 0x1b135c3;
    uStack_84 = (undefined4 *)&stack0xfffffffc;
    uVar10 = (**(code **)(**(int **)(param_1 + 0x3a8) + 0x68))();
    local_8c._0_2_ = (undefined2)uVar10;
    local_8c._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
    uStack_90._0_2_ = 0x35d3;
    uStack_90._2_2_ = 0x1b1;
    uVar10 = (**(code **)(**(int **)(param_1 + 0x614) + 0x68))();
    uStack_90._0_2_ = (undefined2)extraout_EDX_02;
    uStack_90._2_2_ = (undefined2)((uint)extraout_EDX_02 >> 0x10);
    uStack_94._0_2_ = (undefined2)uVar10;
    uStack_94._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
    uStack_98 = 0x35e9;
    uStack_96 = 0x1b1;
    (**(code **)(**(int **)(param_1 + 0x63c) + 0x74))(*(int **)(param_1 + 0x63c),local_19c);
    uStack_98 = local_19c._0_2_;
    uStack_96 = local_19c._2_2_;
    local_9c = 0x35fe;
    uStack_9a = 0x1b1;
    uVar10 = (**(code **)(**(int **)(param_1 + 0x540) + 100))();
    uStack_88 = 0x1b13613;
    K_BasitUretimU_HrkSeriNoAktar(*(undefined4 *)(param_1 + 0x758),1,uVar10);
  }
  uStack_84._0_2_ = 0x3619;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = DmGenelU_GMEntegrasyonYap();
  fVar19 = in_ST7;
  if (cVar7 != '\0') {
    uStack_84._0_2_ = 0x362f;
    uStack_84._2_2_ = 0x1b1;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x644) + 100))();
    fVar19 = in_ST7;
    if (iVar9 == 1) {
      uStack_84._0_2_ = 0x363b;
      uStack_84._2_2_ = 0x1b1;
      GMGenelU_GMTempTableBosalt();
      uStack_84._0_2_ = 0x3649;
      uStack_84._2_2_ = 0x1b1;
      TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x4e0));
      dVar1 = (double)in_ST3;
      uStack_88 = SUB84(dVar1,0);
      uStack_84._0_2_ = (short)((ulonglong)dVar1 >> 0x20);
      uStack_84._2_2_ = (short)((ulonglong)dVar1 >> 0x30);
      uStack_90._0_2_ = 0x365c;
      uStack_90._2_2_ = 0x1b1;
      fVar21 = fVar15;
      local_8c = &stack0xfffffffc;
      K_BasitUretimU_GMAciklamaBul(local_1a0);
      local_8c._0_2_ = local_1a0._0_2_;
      local_8c._2_2_ = local_1a0._2_2_;
      uStack_90._0_2_ = 0x4e30;
      uStack_90._2_2_ = 0x1b1;
      uStack_94._0_2_ = 0x367d;
      uStack_94._2_2_ = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x614) + 0x74))(*(int **)(param_1 + 0x614),&local_1a8);
      uStack_94._0_2_ = 0x3693;
      uStack_94._2_2_ = 0x1b1;
      System__UStrCat3(local_1a4,L"BUR_",local_1a8);
      uStack_94._0_2_ = local_1a4._0_2_;
      uStack_94._2_2_ = local_1a4._2_2_;
      uStack_98 = 0;
      uStack_96 = 0;
      local_9c = 0;
      uStack_9a = 0;
      local_a0 = 0;
      local_9f = 0;
      local_9e = '\0';
      local_9d = 0;
      local_a4 = 0;
      uStack_a2 = 0;
      local_a8 = 0x36b6;
      uStack_a6 = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x620) + 0x74))(*(int **)(param_1 + 0x620),local_1ac);
      local_a8 = local_1ac._0_2_;
      uStack_a6 = local_1ac._2_2_;
      local_ac._0_2_ = 0x36d1;
      local_ac._2_2_ = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x638) + 0x74))(*(int **)(param_1 + 0x638),&local_1b0);
      uVar10 = CONCAT22(uStack_a6,local_a8);
      local_a8 = 0x36e2;
      uStack_a6 = 0x1b1;
      GMGenelU_GMTempFisAktar(3,local_1b0,uVar10);
      local_a8 = 0x36f0;
      uStack_a6 = 0x1b1;
      uVar10 = (**(code **)(**(int **)(param_1 + 0x618) + 100))();
      local_a8 = 0x3706;
      uStack_a6 = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x63c) + 0x74))(*(int **)(param_1 + 0x63c),&local_1b4);
      local_9f = local_1b4 != 0;
      local_a8 = 0x3728;
      uStack_a6 = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x63c) + 0x74))(*(int **)(param_1 + 0x63c),&local_1b8);
      if (local_9f == '\0') {
        local_a8 = 0x3757;
        uStack_a6 = 0x1b1;
        System__UStrLAsg((int)&local_40 + 4,0);
        in_ST3 = fVar16;
      }
      else {
        local_108 = (undefined2)local_1b8;
        uStack_106 = (undefined2)((uint)local_1b8 >> 0x10);
        local_a8 = 0x374b;
        uStack_a6 = 0x1b1;
        System__UStrLAsg((int)&local_40 + 4,local_1b8);
        in_ST3 = fVar16;
      }
      local_a8 = (undefined2)((ulonglong)local_40 >> 0x20);
      uStack_a6 = (undefined2)((ulonglong)local_40 >> 0x30);
      local_ac._0_2_ = 0x376c;
      local_ac._2_2_ = 0x1b1;
      TD_Stok_StokHesapKoduQueryKonumlan(*(undefined4 *)puVar3,*(undefined4 *)(*(int *)puVar3 + 0x120),uVar10);
      local_b0._0_2_ = 0x377b;
      local_b0._2_2_ = 0x1b1;
      local_ac = &stack0xfffffffc;
      piVar8 = (int *)TJvDBCalcEdit_GetField(*(undefined4 *)(param_1 + 0x4cc));
      local_b0._0_2_ = 0x3789;
      local_b0._2_2_ = 0x1b1;
      (**(code **)(*piVar8 + 0x84))(piVar8,local_1c8);
      local_b0 = local_1c8;
      local_b4 = 0x37a1;
      uStack_b2 = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x4f8) + 0x14c))();
      local_b4 = 0x37ac;
      uStack_b2 = 0x1b1;
      Variants__VarFromReal(local_1d8);
      puVar2 = local_b0;
      local_b0._0_2_ = 0x37b8;
      local_b0._2_2_ = 0x1b1;
      Variants__VarMul(puVar2,local_1d8);
      local_b0._0_2_ = 0x37c3;
      local_b0._2_2_ = 0x1b1;
      Variants__VarToReal(local_1c8);
      uStack_b8 = SUB102(in_ST4,0);
      uStack_b6 = (undefined2)((unkuint10)in_ST4 >> 0x10);
      local_b4 = (undefined2)((unkuint10)in_ST4 >> 0x20);
      uStack_b2 = (undefined2)((unkuint10)in_ST4 >> 0x30);
      local_b0._0_2_ = (undefined2)((unkuint10)in_ST4 >> 0x40);
      uStack_bc = 0x37cf;
      uStack_ba = 0x1b1;
      in_ST4 = fVar18;
      fVar19 = fVar21;
      K_BasitUretimU_GetKPBFiyat();
      uVar10 = CONCAT22(uStack_b6,uStack_b8);
      local_c0 = SUB102(fVar13,0);
      uStack_be = (undefined2)((unkuint10)fVar13 >> 0x10);
      uStack_bc = (undefined2)((unkuint10)fVar13 >> 0x20);
      uStack_ba = (undefined2)((unkuint10)fVar13 >> 0x30);
      uStack_b8 = (undefined2)((unkuint10)fVar13 >> 0x40);
      fVar13 = (float10)*(short *)PTR_DAT_026d0dd4;
      local_cc = SUB102(fVar13,0);
      uStack_ca = (undefined2)((unkuint10)fVar13 >> 0x10);
      local_c8 = (undefined2)((unkuint10)fVar13 >> 0x20);
      uStack_c6 = (undefined2)((unkuint10)fVar13 >> 0x30);
      local_c4 = (undefined2)((unkuint10)fVar13 >> 0x40);
      local_d0 = 0x37f3;
      uStack_ce = 0x1b1;
      fVar13 = fVar15;
      fVar16 = fVar19;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0,uVar10);
      local_d8 = SUB102(in_ST6,0);
      uStack_d6 = (undefined2)((unkuint10)in_ST6 >> 0x10);
      local_d4 = (undefined2)((unkuint10)in_ST6 >> 0x20);
      uStack_d2 = (undefined2)((unkuint10)in_ST6 >> 0x30);
      local_d0 = (undefined2)((unkuint10)in_ST6 >> 0x40);
      local_dc = 0;
      local_e0 = 0;
      uStack_de = 0;
      local_e4 = 0;
      uStack_e2 = 0;
      local_e8 = 0x3811;
      uStack_e6 = 0x1b1;
      in_ST6 = fVar21;
      fVar18 = fVar16;
      (**(code **)(**(int **)(param_1 + 0x4f8) + 0x14c))();
      local_f0 = SUB102(in_ST7,0);
      uStack_ee = (undefined2)((unkuint10)in_ST7 >> 0x10);
      local_ec = (undefined *)((unkuint10)in_ST7 >> 0x20);
      local_e8 = (undefined2)((unkuint10)in_ST7 >> 0x40);
      local_f4 = 0;
      local_f8 = 0;
      local_fc = 0;
      uStack_fa = 0;
      local_100 = 0;
      local_104 = 0;
      local_108 = 0;
      uStack_106 = 0;
      local_10c = 1;
      local_110 = 0;
      local_114 = 0;
      uStack_112 = 0;
      local_118 = 0;
      local_11c = 0;
      local_120 = 1;
      uStack_11e = 0;
      local_124 = 0;
      local_128 = 0x1b1384c;
      fVar15 = fVar18;
      TBasitUretimNrm_GetMamulGMFieldName(&DAT_0180ead0,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x68),&local_1e0);
      local_128 = 0x1b1385f;
      piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)puVar3 + 0x120),local_1e0);
      local_128 = 0x1b1386a;
      (**(code **)(*piVar8 + 0x74))(piVar8,&local_1dc);
      local_128 = local_1dc;
      local_12c = 0x1b13885;
      (**(code **)(**(int **)(param_1 + 0x3b0) + 0x74))(*(int **)(param_1 + 0x3b0),&local_1e4);
      uVar10 = CONCAT22(uStack_84._2_2_,(short)uStack_84);
      uStack_84._0_2_ = 0x3895;
      uStack_84._2_2_ = 0x1b1;
      GMGenelU_GMTempHrkAktar(uVar10,local_1e4,CONCAT22(extraout_var_04,1));
    }
  }
  uStack_84._0_2_ = 0x38a3;
  uStack_84._2_2_ = 0x1b1;
  TDataSet_First(*(undefined4 *)(param_1 + 0x654));
  uStack_84._0_2_ = 0x38b1;
  uStack_84._2_2_ = 0x1b1;
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x654));
  while (*(char *)(*(int *)(param_1 + 0x654) + 0xa5) == '\0') {
    uStack_84._0_2_ = 0x38c4;
    uStack_84._2_2_ = 0x1b1;
    (**(code **)(**(int **)(param_1 + 0x628) + 0x5c))();
    local_9c = SUB102(in_ST3,0);
    uStack_9a = (undefined2)((unkuint10)in_ST3 >> 0x10);
    uStack_98 = (undefined2)((unkuint10)in_ST3 >> 0x20);
    uStack_96 = (undefined2)((unkuint10)in_ST3 >> 0x30);
    uStack_94._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
    if (in_ST3 == (float10)0.0) {
      local_9c = 0;
      uStack_9a = 0;
      uStack_98 = 0;
      uStack_96 = 0x8000;
      uStack_94._0_2_ = 0x3fff;
    }
    uStack_84._0_2_ = 0x3909;
    uStack_84._2_2_ = 0x1b1;
    (**(code **)(**(int **)(param_1 + 0x490) + 0x14c))();
    uStack_84._0_2_ = 0;
    uStack_84._2_2_ = 0x3ff0;
    uStack_88 = 0;
    dVar1 = (double)(float10)(unkuint10)
                             SUB104(in_ST4 / (float10)CONCAT28((undefined2)uStack_94,
                                                               CONCAT26(uStack_96,
                                                                        CONCAT24(uStack_98,
                                                                                 CONCAT22(uStack_9a,
                                                                                          local_9c))
                                                                       )),0);
    uStack_90._0_2_ = SUB82(dVar1,0);
    uStack_90._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x10);
    local_8c._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
    local_8c._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
    uStack_94._0_2_ = 0x393a;
    uStack_94._2_2_ = 0x1b1;
    fVar21 = fVar15;
    fVar17 = fVar15;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x8a4) + 100))();
    uStack_94._0_2_ = 0x3943;
    uStack_94._2_2_ = 0x1b1;
    Math_IfThen(CONCAT31((int3)((uint)(iVar9 + -1) >> 8),iVar9 + -1 == 0));
    local_1ec = (double)fVar13;
    uStack_84._0_2_ = 0x3958;
    uStack_84._2_2_ = 0x1b1;
    in_ST3 = fVar17;
    (**(code **)(**(int **)(param_1 + 0x66c) + 0x5c))();
    in_ST6 = in_ST6 * (float10)local_1ec;
    local_8c._0_2_ = SUB102(in_ST6,0);
    local_8c._2_2_ = (undefined2)((unkuint10)in_ST6 >> 0x10);
    uStack_88 = (undefined4)((unkuint10)in_ST6 >> 0x20);
    uStack_84._0_2_ = (short)((unkuint10)in_ST6 >> 0x40);
    uStack_90._0_2_ = 0x3973;
    uStack_90._2_2_ = 0x1b1;
    in_ST4 = in_ST3;
    (**(code **)(**(int **)(param_1 + 0x690) + 0x5c))();
    uStack_98 = SUB102(fVar19,0);
    uStack_96 = (undefined2)((unkuint10)fVar19 >> 0x10);
    uStack_94._0_2_ = (undefined2)((unkuint10)fVar19 >> 0x20);
    uStack_94._2_2_ = (undefined2)((unkuint10)fVar19 >> 0x30);
    uStack_90._0_2_ = (undefined2)((unkuint10)fVar19 >> 0x40);
    local_9c = 0x3981;
    uStack_9a = 0x1b1;
    fVar14 = in_ST4;
    DmGenelU_BirimleCarpBol(0);
    local_5c = SUB104(fVar16,0);
    uStack_58 = (undefined4)((unkuint10)fVar16 >> 0x20);
    uStack_54 = (undefined2)((unkuint10)fVar16 >> 0x40);
    uStack_84._0_2_ = 0;
    uStack_84._2_2_ = 0x3ff0;
    uStack_88 = 0;
    dVar1 = (double)(float10)(unkuint10)CONCAT22(local_8c._2_2_,(undefined2)local_8c);
    uStack_90._0_2_ = SUB82(dVar1,0);
    uStack_90._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x10);
    local_8c._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
    local_8c._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
    uStack_94._0_2_ = 0x39a7;
    uStack_94._2_2_ = 0x1b1;
    in_ST6 = fVar14;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x94c) + 100))();
    uStack_94._0_2_ = 0x39b0;
    uStack_94._2_2_ = 0x1b1;
    Math_IfThen(CONCAT31((int3)((uint)(iVar9 + -1) >> 8),iVar9 + -1 == 0));
    local_1ec = (double)fVar18;
    uStack_84._0_2_ = 0x39c5;
    uStack_84._2_2_ = 0x1b1;
    fVar19 = in_ST6;
    (**(code **)(**(int **)(param_1 + 0x670) + 0x5c))();
    fVar15 = fVar15 * (float10)local_1ec;
    local_8c._0_2_ = SUB102(fVar15,0);
    local_8c._2_2_ = (undefined2)((unkuint10)fVar15 >> 0x10);
    uStack_88 = (undefined4)((unkuint10)fVar15 >> 0x20);
    uStack_84._0_2_ = (short)((unkuint10)fVar15 >> 0x40);
    uStack_90._0_2_ = 0x39e0;
    uStack_90._2_2_ = 0x1b1;
    fVar16 = fVar19;
    (**(code **)(**(int **)(param_1 + 0x690) + 0x5c))();
    uStack_98 = SUB102(fVar21,0);
    uStack_96 = (undefined2)((unkuint10)fVar21 >> 0x10);
    uStack_94._0_2_ = (undefined2)((unkuint10)fVar21 >> 0x20);
    uStack_94._2_2_ = (undefined2)((unkuint10)fVar21 >> 0x30);
    uStack_90._0_2_ = (undefined2)((unkuint10)fVar21 >> 0x40);
    local_9c = 0x39ee;
    uStack_9a = 0x1b1;
    DmGenelU_BirimleCarpBol(0);
    local_6c = SUB102(fVar17,0);
    uStack_6a = (undefined2)((unkuint10)fVar17 >> 0x10);
    uStack_68 = (undefined4)((unkuint10)fVar17 >> 0x20);
    uStack_64 = (undefined2)((unkuint10)fVar17 >> 0x40);
    fVar17 = fVar17 + (float10)CONCAT28(uStack_54,CONCAT44(uStack_58,local_5c));
    local_7c = SUB104(fVar17,0);
    puStack_78 = (undefined *)((unkuint10)fVar17 >> 0x20);
    uStack_74 = (undefined2)((unkuint10)fVar17 >> 0x40);
    uStack_84._0_2_ = 0x3a03;
    uStack_84._2_2_ = 0x1b1;
    fVar18 = fVar16;
    fVar15 = fVar16;
    cVar7 = DmGenelU_GMEntegrasyonYap();
    fVar13 = fVar14;
    if (cVar7 != '\0') {
      uStack_84._0_2_ = 0x3a19;
      uStack_84._2_2_ = 0x1b1;
      iVar9 = (**(code **)(**(int **)(param_1 + 0x644) + 100))();
      fVar13 = fVar14;
      if (iVar9 == 1) {
        uStack_84._0_2_ = 0x3a2e;
        uStack_84._2_2_ = 0x1b1;
        iVar9 = (**(code **)(**(int **)(param_1 + 0x660) + 0x68))();
        if (extraout_EDX_03 == 0) {
          if (iVar9 == 0) {
LAB_01b13ba6:
            uStack_84._0_2_ = 0;
            uStack_84._2_2_ = 0;
            uStack_88 = 0;
            local_8c._0_2_ = 0;
            local_8c._2_2_ = 0;
            uStack_90._0_2_ = 0x3bba;
            uStack_90._2_2_ = 0x1b1;
            fVar13 = fVar16;
            (**(code **)(**(int **)(param_1 + 0x7ec) + 0x5c))();
            in_ST3 = (float10)CONCAT28(uStack_74,CONCAT44(puStack_78,local_7c)) * in_ST3;
            uStack_98 = SUB102(in_ST3,0);
            uStack_96 = (undefined2)((unkuint10)in_ST3 >> 0x10);
            uStack_94._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x20);
            uStack_94._2_2_ = (undefined2)((unkuint10)in_ST3 >> 0x30);
            uStack_90._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
            fVar16 = (float10)*(short *)PTR_DAT_026d0dd4;
            local_a4 = SUB102(fVar16,0);
            uStack_a2 = (undefined2)((unkuint10)fVar16 >> 0x10);
            local_a0 = (char)((unkuint10)fVar16 >> 0x20);
            local_9f = (char)((unkuint10)fVar16 >> 0x28);
            local_9e = (char)((unkuint10)fVar16 >> 0x30);
            local_9d = (char)((unkuint10)fVar16 >> 0x38);
            local_9c = (undefined2)((unkuint10)fVar16 >> 0x40);
            local_a8 = 0x3be2;
            uStack_a6 = 0x1b1;
            in_ST3 = in_ST6;
            in_ST6 = fVar18;
            fVar16 = fVar18;
            TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
            local_b0._0_2_ = SUB102(in_ST4,0);
            local_b0._2_2_ = (undefined2)((unkuint10)in_ST4 >> 0x10);
            local_ac._0_2_ = (undefined2)((unkuint10)in_ST4 >> 0x20);
            local_ac._2_2_ = (undefined2)((unkuint10)in_ST4 >> 0x30);
            local_a8 = (undefined2)((unkuint10)in_ST4 >> 0x40);
            local_b4 = uStack_74;
            uStack_b2 = 0;
            uStack_b8 = SUB42(puStack_78,0);
            uStack_b6 = (undefined2)((uint)puStack_78 >> 0x10);
            uStack_bc = SUB42(local_7c,0);
            uStack_ba = (undefined2)((uint)local_7c >> 0x10);
            fVar15 = (float10)*(short *)PTR_DAT_026cdad4;
            local_c8 = SUB102(fVar15,0);
            uStack_c6 = (undefined2)((unkuint10)fVar15 >> 0x10);
            local_c4 = (undefined2)((unkuint10)fVar15 >> 0x20);
            uStack_c2 = (undefined2)((unkuint10)fVar15 >> 0x30);
            local_c0 = (undefined2)((unkuint10)fVar15 >> 0x40);
            local_cc = 0x3c10;
            uStack_ca = 0x1b1;
            in_ST4 = fVar19;
            fVar19 = fVar18;
            fVar18 = fVar16;
            TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
            local_d4 = SUB102(fVar14,0);
            uStack_d2 = (undefined2)((unkuint10)fVar14 >> 0x10);
            local_d0 = (undefined2)((unkuint10)fVar14 >> 0x20);
            uStack_ce = (undefined2)((unkuint10)fVar14 >> 0x30);
            local_cc = (undefined2)((unkuint10)fVar14 >> 0x40);
            local_d8 = 0;
            uStack_d6 = 0;
            local_dc = 0;
            local_e0 = 0;
            uStack_de = 0;
            local_e4 = 0;
            uStack_e2 = 0;
            local_e8 = 0;
            uStack_e6 = 0;
            local_ec = (undefined *)0x0;
            local_f0 = 1;
            uStack_ee = 0;
            local_f4 = 0;
            local_f8 = 0;
            local_fc = 0;
            uStack_fa = 0;
            local_100 = 0;
            local_104 = 1;
            local_108 = 0;
            uStack_106 = 0;
            local_10c = 0x1b13c45;
            fVar15 = fVar18;
            (**(code **)(**(int **)(param_1 + 0x668) + 0x74))(*(int **)(param_1 + 0x668),&local_200)
            ;
            local_10c = local_200;
            local_110 = 0x1b13c60;
            (**(code **)(**(int **)(param_1 + 0x684) + 0x74))(*(int **)(param_1 + 0x684),&local_204)
            ;
            uVar10 = CONCAT22(uStack_84._2_2_,(short)uStack_84);
            uStack_84._0_2_ = 0x3c70;
            uStack_84._2_2_ = 0x1b1;
            GMGenelU_GMTempHrkAktar(local_204,uVar10,CONCAT22(extraout_var_06,2));
            goto LAB_01b13c70;
          }
        }
        else if (extraout_EDX_03 < 1) goto LAB_01b13ba6;
        uStack_84._0_2_ = 0x3a52;
        uStack_84._2_2_ = 0x1b1;
        uVar10 = (**(code **)(**(int **)(param_1 + 0x660) + 100))();
        uStack_84._0_2_ = 0x3a68;
        uStack_84._2_2_ = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x67c) + 0x74))(*(int **)(param_1 + 0x67c),&local_1f0);
        local_a0 = local_1f0 != 0;
        uStack_84._0_2_ = 0x3a8a;
        uStack_84._2_2_ = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x67c) + 0x74))(*(int **)(param_1 + 0x67c),&local_1f4);
        if (local_a0 == '\0') {
          uStack_84._0_2_ = 0x3ab9;
          uStack_84._2_2_ = 0x1b1;
          System__UStrLAsg(&local_40,0);
          fVar13 = fVar16;
        }
        else {
          local_108 = (undefined2)local_1f4;
          uStack_106 = (undefined2)((uint)local_1f4 >> 0x10);
          uStack_84._0_2_ = 0x3aad;
          uStack_84._2_2_ = 0x1b1;
          System__UStrLAsg(&local_40,local_1f4);
          fVar13 = fVar16;
        }
        uStack_84._0_2_ = SUB82(local_40,0);
        uStack_84._2_2_ = (short)((ulonglong)local_40 >> 0x10);
        uStack_88 = 0x1b13ace;
        TD_Stok_StokHesapKoduQueryKonumlan(*(undefined4 *)puVar3,*(undefined4 *)(*(int *)puVar3 + 0x120),uVar10);
        uStack_88 = 0;
        local_8c._0_2_ = 0;
        local_8c._2_2_ = 0;
        uStack_90._0_2_ = 0;
        uStack_90._2_2_ = 0;
        uStack_94._0_2_ = 0x3ae2;
        uStack_94._2_2_ = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x7ec) + 0x5c))();
        in_ST3 = (float10)CONCAT28(uStack_74,CONCAT44(puStack_78,local_7c)) * in_ST3;
        local_9c = SUB102(in_ST3,0);
        uStack_9a = (undefined2)((unkuint10)in_ST3 >> 0x10);
        uStack_98 = (undefined2)((unkuint10)in_ST3 >> 0x20);
        uStack_96 = (undefined2)((unkuint10)in_ST3 >> 0x30);
        uStack_94._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
        fVar16 = (float10)*(short *)PTR_DAT_026d0dd4;
        local_a8 = SUB102(fVar16,0);
        uStack_a6 = (undefined2)((unkuint10)fVar16 >> 0x10);
        local_a4 = (undefined2)((unkuint10)fVar16 >> 0x20);
        uStack_a2 = (undefined2)((unkuint10)fVar16 >> 0x30);
        local_a0 = (char)((unkuint10)fVar16 >> 0x40);
        local_9f = (char)((unkuint10)fVar16 >> 0x48);
        local_ac._0_2_ = 0x3b0a;
        local_ac._2_2_ = 0x1b1;
        in_ST3 = in_ST6;
        in_ST6 = fVar18;
        fVar16 = fVar18;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        local_b4 = SUB102(in_ST4,0);
        uStack_b2 = (undefined2)((unkuint10)in_ST4 >> 0x10);
        local_b0._0_2_ = (undefined2)((unkuint10)in_ST4 >> 0x20);
        local_b0._2_2_ = (undefined2)((unkuint10)in_ST4 >> 0x30);
        local_ac._0_2_ = (undefined2)((unkuint10)in_ST4 >> 0x40);
        uStack_b8 = uStack_74;
        uStack_b6 = 0;
        uStack_bc = SUB42(puStack_78,0);
        uStack_ba = (undefined2)((uint)puStack_78 >> 0x10);
        local_c0 = SUB42(local_7c,0);
        uStack_be = (undefined2)((uint)local_7c >> 0x10);
        fVar15 = (float10)*(short *)PTR_DAT_026cdad4;
        local_cc = SUB102(fVar15,0);
        uStack_ca = (undefined2)((unkuint10)fVar15 >> 0x10);
        local_c8 = (undefined2)((unkuint10)fVar15 >> 0x20);
        uStack_c6 = (undefined2)((unkuint10)fVar15 >> 0x30);
        local_c4 = (undefined2)((unkuint10)fVar15 >> 0x40);
        local_d0 = 0x3b38;
        uStack_ce = 0x1b1;
        in_ST4 = fVar19;
        fVar19 = fVar18;
        fVar18 = fVar16;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        local_d8 = SUB102(fVar14,0);
        uStack_d6 = (undefined2)((unkuint10)fVar14 >> 0x10);
        local_d4 = (undefined2)((unkuint10)fVar14 >> 0x20);
        uStack_d2 = (undefined2)((unkuint10)fVar14 >> 0x30);
        local_d0 = (undefined2)((unkuint10)fVar14 >> 0x40);
        local_dc = 0;
        local_e0 = 0;
        uStack_de = 0;
        local_e4 = 0;
        uStack_e2 = 0;
        local_e8 = 0;
        uStack_e6 = 0;
        local_ec = (undefined *)0x0;
        local_f0 = 0;
        uStack_ee = 0;
        local_f4 = 1;
        local_f8 = 0;
        local_fc = 0;
        uStack_fa = 0;
        local_100 = 0;
        local_104 = 0;
        local_108 = 1;
        uStack_106 = 0;
        local_10c = 0;
        local_110 = 0x1b13b6d;
        fVar15 = fVar18;
        (**(code **)(**(int **)(param_1 + 0x668) + 0x74))(*(int **)(param_1 + 0x668),&local_1f8);
        local_110 = local_1f8;
        local_114 = 0x3b86;
        uStack_112 = 0x1b1;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)puVar3 + 0x120),L"MUH_ALIS");
        local_114 = 0x3b91;
        uStack_112 = 0x1b1;
        (**(code **)(*piVar8 + 0x74))(piVar8,&local_1fc);
        uVar10 = CONCAT22(uStack_84._2_2_,(short)uStack_84);
        uStack_84._0_2_ = 0x3ba1;
        uStack_84._2_2_ = 0x1b1;
        GMGenelU_GMTempHrkAktar(local_1fc,uVar10,CONCAT22(extraout_var_05,2));
      }
    }
LAB_01b13c70:
    uStack_84._0_2_ = 0x3c7e;
    uStack_84._2_2_ = 0x1b1;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x660) + 0x68))();
    if (extraout_EDX_04 == 0) {
      if (iVar9 != 0) {
LAB_01b13c94:
        local_4c = local_5c;
        puStack_48 = (undefined *)uStack_58;
        uStack_44._0_2_ = uStack_54;
        uStack_84._0_2_ = 0x3cb9;
        uStack_84._2_2_ = 0x1b1;
        cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
        if (cVar7 != '\0') {
          uStack_84._0_2_ = 0x3ccb;
          uStack_84._2_2_ = 0x1b1;
          iVar9 = (**(code **)(**(int **)(param_1 + 0x740) + 100))();
          if (iVar9 - 1U < 2) {
            fVar13 = (float10)CONCAT28(uStack_64,CONCAT44(uStack_68,CONCAT22(uStack_6a,local_6c))) +
                     (float10)CONCAT28((undefined2)uStack_44,CONCAT44(puStack_48,local_4c));
            local_4c = SUB104(fVar13,0);
            puStack_48 = (undefined *)((unkuint10)fVar13 >> 0x20);
            uStack_44._0_2_ = (undefined2)((unkuint10)fVar13 >> 0x40);
            fVar18 = fVar16;
            fVar15 = fVar16;
          }
        }
        uStack_84._0_2_ = (undefined2)uStack_44;
        uStack_84._2_2_ = 0;
        uStack_88 = puStack_48;
        local_8c._0_2_ = (undefined2)local_4c;
        local_8c._2_2_ = (undefined2)((uint)local_4c >> 0x10);
        uStack_90._0_2_ = 0x3cf6;
        uStack_90._2_2_ = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x690) + 0x5c))();
        uStack_98 = SUB102(in_ST3,0);
        uStack_96 = (undefined2)((unkuint10)in_ST3 >> 0x10);
        uStack_94._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x20);
        uStack_94._2_2_ = (undefined2)((unkuint10)in_ST3 >> 0x30);
        uStack_90._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
        local_9c = 0x3d04;
        uStack_9a = 0x1b1;
        fVar21 = fVar15;
        DmGenelU_BirimleCarpBol(1);
        local_4c = SUB104(in_ST4,0);
        puStack_48 = (undefined *)((unkuint10)in_ST4 >> 0x20);
        uStack_44._0_2_ = (undefined2)((unkuint10)in_ST4 >> 0x40);
        uStack_84._0_2_ = 0x3d16;
        uStack_84._2_2_ = 0x1b1;
        in_ST3 = fVar21;
        (**(code **)(**(int **)(param_1 + 0x7f4) + 0x5c))();
        uStack_84._0_2_ = 0x3d28;
        uStack_84._2_2_ = 0x1b1;
        in_ST4 = in_ST3;
        (**(code **)(**(int **)(param_1 + 0x7f4) + 0x5c))();
        local_24 = SUB104(in_ST6,0);
        uStack_20 = (undefined2)((unkuint10)in_ST6 >> 0x20);
        uStack_1e = (undefined2)((unkuint10)in_ST6 >> 0x30);
        uStack_1c._0_2_ = (undefined2)((unkuint10)in_ST6 >> 0x40);
        uStack_88 = 0x1b13d3b;
        uStack_84 = (undefined4 *)&stack0xfffffffc;
        uVar10 = (**(code **)(**(int **)(param_1 + 0x660) + 0x68))();
        local_8c._0_2_ = (undefined2)uVar10;
        local_8c._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
        uStack_90._0_2_ = 0x3d4b;
        uStack_90._2_2_ = 0x1b1;
        uStack_88 = extraout_EDX_05;
        uVar10 = (**(code **)(**(int **)(param_1 + 0x658) + 0x68))();
        uStack_90._0_2_ = (undefined2)extraout_EDX_06;
        uStack_90._2_2_ = (undefined2)((uint)extraout_EDX_06 >> 0x10);
        uStack_94._0_2_ = (undefined2)uVar10;
        uStack_94._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
        uStack_98 = (undefined2)uStack_44;
        uStack_96 = 0;
        local_9c = SUB42(puStack_48,0);
        uStack_9a = (undefined2)((uint)puStack_48 >> 0x10);
        local_a0 = (char)local_4c;
        local_9f = (char)((uint)local_4c >> 8);
        local_9e = (char)((uint)local_4c >> 0x10);
        local_9d = (char)((uint)local_4c >> 0x18);
        fVar13 = (float10)*(short *)PTR_DAT_026cdad4;
        local_ac._0_2_ = SUB102(fVar13,0);
        local_ac._2_2_ = (undefined2)((unkuint10)fVar13 >> 0x10);
        local_a8 = (undefined2)((unkuint10)fVar13 >> 0x20);
        uStack_a6 = (undefined2)((unkuint10)fVar13 >> 0x30);
        local_a4 = (undefined2)((unkuint10)fVar13 >> 0x40);
        local_b0._0_2_ = 0x3d74;
        local_b0._2_2_ = 0x1b1;
        fVar13 = in_ST4;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        uStack_b8 = SUB102(fVar19,0);
        uStack_b6 = (undefined2)((unkuint10)fVar19 >> 0x10);
        local_b4 = (undefined2)((unkuint10)fVar19 >> 0x20);
        uStack_b2 = (undefined2)((unkuint10)fVar19 >> 0x30);
        local_b0._0_2_ = (undefined2)((unkuint10)fVar19 >> 0x40);
        uStack_bc = 0x3d89;
        uStack_ba = 0x1b1;
        in_ST6 = fVar13;
        (**(code **)(**(int **)(param_1 + 0x690) + 0x5c))();
        local_c4 = SUB102(fVar16,0);
        uStack_c2 = (undefined2)((unkuint10)fVar16 >> 0x10);
        local_c0 = (undefined2)((unkuint10)fVar16 >> 0x20);
        uStack_be = (undefined2)((unkuint10)fVar16 >> 0x30);
        uStack_bc = (undefined2)((unkuint10)fVar16 >> 0x40);
        local_c8 = 0x3d97;
        uStack_c6 = 0x1b1;
        fVar19 = in_ST6;
        DmGenelU_BirimleCarpBol(0);
        uStack_b8 = SUB102(fVar18,0);
        uStack_b6 = (undefined2)((unkuint10)fVar18 >> 0x10);
        local_b4 = (undefined2)((unkuint10)fVar18 >> 0x20);
        uStack_b2 = (undefined2)((unkuint10)fVar18 >> 0x30);
        local_b0._0_2_ = (undefined2)((unkuint10)fVar18 >> 0x40);
        uStack_bc = (undefined2)uStack_44;
        uStack_ba = 0;
        local_c0 = SUB42(puStack_48,0);
        uStack_be = (undefined2)((uint)puStack_48 >> 0x10);
        local_c4 = (undefined2)local_4c;
        uStack_c2 = (undefined2)((uint)local_4c >> 0x10);
        fVar18 = (float10)*(short *)PTR_DAT_026cdad4;
        local_d0 = SUB102(fVar18,0);
        uStack_ce = (undefined2)((unkuint10)fVar18 >> 0x10);
        local_cc = (undefined2)((unkuint10)fVar18 >> 0x20);
        uStack_ca = (undefined2)((unkuint10)fVar18 >> 0x30);
        local_c8 = (undefined2)((unkuint10)fVar18 >> 0x40);
        local_d4 = 0x3dc5;
        uStack_d2 = 0x1b1;
        fVar16 = fVar19;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        local_dc = SUB104(fVar15,0);
        local_d8 = (undefined2)((unkuint10)fVar15 >> 0x20);
        uStack_d6 = (undefined2)((unkuint10)fVar15 >> 0x30);
        local_d4 = (undefined2)((unkuint10)fVar15 >> 0x40);
        local_e0 = 0x3dda;
        uStack_de = 0x1b1;
        fVar18 = fVar16;
        (**(code **)(**(int **)(param_1 + 0x680) + 0x5c))();
        local_e8 = SUB102(fVar21,0);
        uStack_e6 = (undefined2)((unkuint10)fVar21 >> 0x10);
        local_e4 = (undefined2)((unkuint10)fVar21 >> 0x20);
        uStack_e2 = (undefined2)((unkuint10)fVar21 >> 0x30);
        local_e0 = (undefined2)((unkuint10)fVar21 >> 0x40);
        local_ec = &DAT_01b14e30;
        local_f0 = 0x3dfa;
        uStack_ee = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x68c) + 0x74))(*(int **)(param_1 + 0x68c),local_208);
        local_f0 = local_208._0_2_;
        uStack_ee = local_208._2_2_;
        local_f4 = 0x1b13e0f;
        local_f8 = (**(code **)(**(int **)(param_1 + 0x660) + 0x68))();
        local_fc = 0x3e1e;
        uStack_fa = 0x1b1;
        local_f4 = extraout_EDX_07;
        TD_Stok_GetAnaStokKodu(*(undefined4 *)puVar3,local_20c);
        local_fc = local_20c._0_2_;
        uStack_fa = local_20c._2_2_;
        local_100 = 0x1b13e39;
        (**(code **)(**(int **)(param_1 + 0x7e8) + 0x74))(*(int **)(param_1 + 0x7e8),&local_210);
        local_100 = local_210;
        local_104 = 0x1b13e54;
        (**(code **)(**(int **)(param_1 + 0x67c) + 0x74))(*(int **)(param_1 + 0x67c),&local_214);
        local_104 = local_214;
        local_108 = 0x3e6f;
        uStack_106 = 0x1b1;
        (**(code **)(**(int **)(param_1 + 0x638) + 0x74))(*(int **)(param_1 + 0x638),&local_218);
        uVar10 = uStack_88;
        uStack_88 = 0x1b13e7d;
        K_BasitUretimU_StokHrEkle(0,local_218,uVar10);
        puVar2 = (undefined1 *)uStack_84;
        fVar15 = fVar18;
        if ((float10)0.0 <
            (float10)CONCAT28(uStack_64,CONCAT44(uStack_68,CONCAT22(uStack_6a,local_6c)))) {
          uStack_84._0_2_ = 0x3ea2;
          uStack_84._2_2_ = 0x1b1;
          cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10,puVar2);
          fVar21 = fVar19;
          if (cVar7 != '\0') {
            uStack_84._0_2_ = 0x3eb4;
            uStack_84._2_2_ = 0x1b1;
            iVar9 = (**(code **)(**(int **)(param_1 + 0x740) + 100))();
            fVar21 = fVar19;
            if (iVar9 - 1U < 2) goto LAB_01b1400c;
          }
          uStack_88 = 0x1b13ecd;
          uStack_84 = (undefined4 *)&stack0xfffffffc;
          uVar10 = (**(code **)(**(int **)(param_1 + 0x660) + 0x68))();
          local_8c._0_2_ = (undefined2)uVar10;
          local_8c._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
          uStack_90._0_2_ = 0x3edd;
          uStack_90._2_2_ = 0x1b1;
          uVar10 = (**(code **)(**(int **)(param_1 + 0x658) + 0x68))();
          uStack_90._0_2_ = (undefined2)extraout_EDX_08;
          uStack_90._2_2_ = (undefined2)((uint)extraout_EDX_08 >> 0x10);
          uStack_94._0_2_ = (undefined2)uVar10;
          uStack_94._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
          uStack_98 = uStack_64;
          uStack_96 = 0;
          local_9c = (undefined2)uStack_68;
          uStack_9a = (undefined2)((uint)uStack_68 >> 0x10);
          local_a0 = (char)local_6c;
          local_9f = (char)((ushort)local_6c >> 8);
          local_9e = (char)uStack_6a;
          local_9d = (char)((ushort)uStack_6a >> 8);
          fVar15 = (float10)*(short *)PTR_DAT_026cdad4;
          local_ac._0_2_ = SUB102(fVar15,0);
          local_ac._2_2_ = (undefined2)((unkuint10)fVar15 >> 0x10);
          local_a8 = (undefined2)((unkuint10)fVar15 >> 0x20);
          uStack_a6 = (undefined2)((unkuint10)fVar15 >> 0x30);
          local_a4 = (undefined2)((unkuint10)fVar15 >> 0x40);
          local_b0._0_2_ = 0x3f06;
          local_b0._2_2_ = 0x1b1;
          fVar15 = fVar18;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          uStack_b8 = SUB102(in_ST3,0);
          uStack_b6 = (undefined2)((unkuint10)in_ST3 >> 0x10);
          local_b4 = (undefined2)((unkuint10)in_ST3 >> 0x20);
          uStack_b2 = (undefined2)((unkuint10)in_ST3 >> 0x30);
          local_b0._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
          uStack_bc = 0x3f1b;
          uStack_ba = 0x1b1;
          in_ST3 = fVar16;
          fVar17 = fVar15;
          (**(code **)(**(int **)(param_1 + 0x690) + 0x5c))();
          local_c4 = SUB102(in_ST4,0);
          uStack_c2 = (undefined2)((unkuint10)in_ST4 >> 0x10);
          local_c0 = (undefined2)((unkuint10)in_ST4 >> 0x20);
          uStack_be = (undefined2)((unkuint10)in_ST4 >> 0x30);
          uStack_bc = (undefined2)((unkuint10)in_ST4 >> 0x40);
          local_c8 = 0x3f29;
          uStack_c6 = 0x1b1;
          in_ST4 = fVar18;
          fVar19 = fVar17;
          DmGenelU_BirimleCarpBol(0);
          uStack_b8 = SUB102(fVar13,0);
          uStack_b6 = (undefined2)((unkuint10)fVar13 >> 0x10);
          local_b4 = (undefined2)((unkuint10)fVar13 >> 0x20);
          uStack_b2 = (undefined2)((unkuint10)fVar13 >> 0x30);
          local_b0._0_2_ = (undefined2)((unkuint10)fVar13 >> 0x40);
          uStack_bc = uStack_64;
          uStack_ba = 0;
          local_c0 = (undefined2)uStack_68;
          uStack_be = (undefined2)((uint)uStack_68 >> 0x10);
          local_c4 = local_6c;
          uStack_c2 = uStack_6a;
          fVar13 = (float10)*(short *)PTR_DAT_026cdad4;
          local_d0 = SUB102(fVar13,0);
          uStack_ce = (undefined2)((unkuint10)fVar13 >> 0x10);
          local_cc = (undefined2)((unkuint10)fVar13 >> 0x20);
          uStack_ca = (undefined2)((unkuint10)fVar13 >> 0x30);
          local_c8 = (undefined2)((unkuint10)fVar13 >> 0x40);
          local_d4 = 0x3f57;
          uStack_d2 = 0x1b1;
          fVar13 = fVar15;
          fVar16 = fVar19;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          local_dc = SUB104(in_ST6,0);
          local_d8 = (undefined2)((unkuint10)in_ST6 >> 0x20);
          uStack_d6 = (undefined2)((unkuint10)in_ST6 >> 0x30);
          local_d4 = (undefined2)((unkuint10)in_ST6 >> 0x40);
          local_e0 = 0x3f6c;
          uStack_de = 0x1b1;
          in_ST6 = fVar17;
          fVar18 = fVar16;
          (**(code **)(**(int **)(param_1 + 0x680) + 0x5c))();
          local_e8 = SUB102(fVar21,0);
          uStack_e6 = (undefined2)((unkuint10)fVar21 >> 0x10);
          local_e4 = (undefined2)((unkuint10)fVar21 >> 0x20);
          uStack_e2 = (undefined2)((unkuint10)fVar21 >> 0x30);
          local_e0 = (undefined2)((unkuint10)fVar21 >> 0x40);
          local_ec = &DAT_01b14e30;
          local_f0 = 0x3f8c;
          uStack_ee = 0x1b1;
          fVar15 = fVar18;
          (**(code **)(**(int **)(param_1 + 0x68c) + 0x74))(*(int **)(param_1 + 0x68c),local_21c);
          local_f0 = local_21c._0_2_;
          uStack_ee = local_21c._2_2_;
          local_f4 = 0x1b13fa1;
          local_f8 = (**(code **)(**(int **)(param_1 + 0x660) + 0x68))();
          local_fc = 0x3fb0;
          uStack_fa = 0x1b1;
          local_f4 = extraout_EDX_09;
          TD_Stok_GetAnaStokKodu(*(undefined4 *)puVar3,local_220);
          local_fc = local_220._0_2_;
          uStack_fa = local_220._2_2_;
          local_100 = 0x1b13fcb;
          (**(code **)(**(int **)(param_1 + 0x7e8) + 0x74))(*(int **)(param_1 + 0x7e8),&local_224);
          local_100 = local_224;
          local_104 = 0x1b13fe6;
          (**(code **)(**(int **)(param_1 + 0x67c) + 0x74))(*(int **)(param_1 + 0x67c),&local_228);
          uStack_88 = local_228;
          local_8c._0_2_ = 0x3ffd;
          local_8c._2_2_ = 0x1b1;
          Genel__(L"Fire",&local_22c);
          uVar10 = uStack_88;
          uStack_88 = 0x1b1400b;
          K_BasitUretimU_StokHrEkle(0,local_22c,uVar10);
        }
LAB_01b1400c:
        uStack_84._0_2_ = 0x401d;
        uStack_84._2_2_ = 0x1b1;
        cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
        if (cVar7 != '\0') {
          uStack_88 = 0x1b14030;
          uStack_84 = (undefined4 *)&stack0xfffffffc;
          uVar10 = (**(code **)(**(int **)(param_1 + 0x660) + 0x68))();
          local_8c._0_2_ = (undefined2)uVar10;
          local_8c._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
          uStack_90._0_2_ = 0x4040;
          uStack_90._2_2_ = 0x1b1;
          uVar10 = (**(code **)(**(int **)(param_1 + 0x658) + 0x68))();
          uStack_90._0_2_ = (undefined2)extraout_EDX_10;
          uStack_90._2_2_ = (undefined2)((uint)extraout_EDX_10 >> 0x10);
          uStack_94._0_2_ = (undefined2)uVar10;
          uStack_94._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
          uStack_98 = 0x4056;
          uStack_96 = 0x1b1;
          (**(code **)(**(int **)(param_1 + 0x67c) + 0x74))(*(int **)(param_1 + 0x67c),local_230);
          uStack_98 = local_230._0_2_;
          uStack_96 = local_230._2_2_;
          local_9c = 0x406b;
          uStack_9a = 0x1b1;
          uVar10 = (**(code **)(**(int **)(param_1 + 0x740) + 100))();
          uStack_88 = 0x1b1407d;
          K_BasitUretimU_HrkSeriNoAktar(*(undefined4 *)(param_1 + 0x71c),0,uVar10);
        }
      }
    }
    else if (0 < extraout_EDX_04) goto LAB_01b13c94;
    uStack_84._0_2_ = 0x408c;
    uStack_84._2_2_ = 0x1b1;
    TDataSet_Next(*(undefined4 *)(param_1 + 0x654));
  }
  uStack_84._0_2_ = 0x40b3;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
  if (cVar7 != '\0') {
    uStack_84._0_2_ = 0x5020;
    uStack_84._2_2_ = 0x1b1;
    uStack_88 = 0x1b140ca;
    uVar10 = (**(code **)(**(int **)(param_1 + 0x614) + 0x68))();
    local_8c._0_2_ = (undefined2)uVar10;
    local_8c._2_2_ = (undefined2)((uint)uVar10 >> 0x10);
    uStack_90._0_2_ = 0x5034;
    uStack_90._2_2_ = 0x1b1;
    uStack_94._0_2_ = 0x5064;
    uStack_94._2_2_ = 0x1b1;
    uStack_98 = 0x40ee;
    uStack_96 = 0x1b1;
    uStack_88 = extraout_EDX_11;
    TSeriLot_SQLBlSHKoduUpdate(&LAB_0180aa28,*(undefined4 *)(param_1 + 0x9c8),&DAT_01b15020);
    uStack_98 = 0x5020;
    uStack_96 = 0x1b1;
    local_9c = 0x4101;
    uStack_9a = 0x1b1;
    puStack_78 = (undefined *)(**(code **)(**(int **)(param_1 + 0x614) + 0x68))();
    uStack_74 = (undefined2)extraout_EDX_12;
    uStack_72 = (undefined2)((uint)extraout_EDX_12 >> 0x10);
    local_7c = L" AND TUTAR_TURU=0";
    pwStack_80 = L" AND ISLEM_TURU=0";
    uStack_84._0_2_ = 0x4125;
    uStack_84._2_2_ = 0x1b1;
    TSeriLot_SQLBlSHKoduUpdate(&LAB_0180aa28,*(undefined4 *)(param_1 + 0x9c8),&DAT_01b15020);
  }
  uStack_84._0_2_ = 0x4133;
  uStack_84._2_2_ = 0x1b1;
  TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x654));
  uStack_84._0_2_ = 0x413b;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = TK_BasitUretimF_OrduEvi(param_1);
  fVar21 = in_ST6;
  if (cVar7 != '\0') {
    uStack_84._0_2_ = 0x4154;
    uStack_84._2_2_ = 0x1b1;
    cVar7 = (**(code **)(**(int **)(param_1 + 0x92c) + 0xec))();
    fVar21 = in_ST6;
    if (cVar7 != '\0') {
      uStack_84._0_2_ = 0x4164;
      uStack_84._2_2_ = 0x1b1;
      TK_BasitUretimF_MuaddelTabloHazirla(param_1);
      uStack_84 = &local_234;
      uStack_88 = 0x1b14179;
      local_244 = (**(code **)(**(int **)(param_1 + 0x618) + 100))();
      local_240 = 0;
      uStack_88 = 0x1b14191;
      DmGenelU_KPBSimge(&local_24c);
      uStack_88 = 0x1b141a2;
      SysUtils_QuotedStr(local_24c,&local_248);
      local_23c = local_248;
      local_238 = 0x11;
      uStack_88 = 0x1b141ca;
      SysUtils_Format(L"SELECT * FROM STOK_FIYAT WHERE BLSTKODU=%d AND HESAP=%s AND ALIS_SATIS=2 AND KPB_MI=1 AND FIYAT_NO=1"
                   ,&local_244,1);
      uStack_84._0_2_ = 0x41e4;
      uStack_84._2_2_ = 0x1b1;
      TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)puVar3 + 0xd0),local_234)
      ;
      uStack_84._0_2_ = 0x41f1;
      uStack_84._2_2_ = 0x1b1;
      TDataSet_Edit(*(undefined4 *)(*(int *)puVar3 + 0xd0));
      uStack_84._0_2_ = 0x41ff;
      uStack_84._2_2_ = 0x1b1;
      uStack_88 = (**(code **)(**(int **)(param_1 + 0x618) + 100))();
      uStack_84._0_2_ = (short)((int)uStack_88 >> 0x1f);
      local_8c._0_2_ = 0x4212;
      local_8c._2_2_ = 0x1b1;
      uStack_84._2_2_ = (short)uStack_84;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xd8) + 0xd8))();
      local_8c._0_2_ = 0x4222;
      local_8c._2_2_ = 0x1b1;
      Genel__(&DAT_01b151cc,&local_250);
      local_8c._0_2_ = 0x4238;
      local_8c._2_2_ = 0x1b1;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xdc) + 0xe4))
                (*(int **)(*(int *)puVar3 + 0xdc),local_250);
      local_8c._0_2_ = 0x4243;
      local_8c._2_2_ = 0x1b1;
      DmGenelU_KPBSimge(&local_254);
      local_8c._0_2_ = 0x4259;
      local_8c._2_2_ = 0x1b1;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xe4) + 0xe4))
                (*(int **)(*(int *)puVar3 + 0xe4),local_254);
      local_8c._0_2_ = 16999;
      local_8c._2_2_ = 0x1b1;
      fVar21 = fVar15;
      (**(code **)(**(int **)(param_1 + 0x5a8) + 0x5c))();
      uStack_94._0_2_ = SUB102(in_ST3,0);
      uStack_94._2_2_ = (undefined2)((unkuint10)in_ST3 >> 0x10);
      uStack_90._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x20);
      uStack_90._2_2_ = (undefined2)((unkuint10)in_ST3 >> 0x30);
      local_8c._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
      uStack_98 = 0x427c;
      uStack_96 = 0x1b1;
      in_ST3 = fVar19;
      fVar19 = fVar21;
      TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x930));
      local_a0 = SUB101(in_ST4,0);
      local_9f = (char)((unkuint10)in_ST4 >> 8);
      local_9e = (char)((unkuint10)in_ST4 >> 0x10);
      local_9d = (char)((unkuint10)in_ST4 >> 0x18);
      local_9c = (undefined2)((unkuint10)in_ST4 >> 0x20);
      uStack_9a = (undefined2)((unkuint10)in_ST4 >> 0x30);
      uStack_98 = (undefined2)((unkuint10)in_ST4 >> 0x40);
      local_a4 = 0x4290;
      uStack_a2 = 0x1b1;
      in_ST4 = fVar16;
      fVar16 = fVar19;
      Genel_FiyatYuvarla(CONCAT22(extraout_var,2),CONCAT22(extraout_var_10,1));
      uStack_94._0_2_ = SUB102(fVar13,0);
      uStack_94._2_2_ = (undefined2)((unkuint10)fVar13 >> 0x10);
      uStack_90._0_2_ = (undefined2)((unkuint10)fVar13 >> 0x20);
      uStack_90._2_2_ = (undefined2)((unkuint10)fVar13 >> 0x30);
      local_8c._0_2_ = (undefined2)((unkuint10)fVar13 >> 0x40);
      fVar13 = (float10)*(short *)PTR_DAT_026cd114;
      local_a0 = SUB101(fVar13,0);
      local_9f = (char)((unkuint10)fVar13 >> 8);
      local_9e = (char)((unkuint10)fVar13 >> 0x10);
      local_9d = (char)((unkuint10)fVar13 >> 0x18);
      local_9c = (undefined2)((unkuint10)fVar13 >> 0x20);
      uStack_9a = (undefined2)((unkuint10)fVar13 >> 0x30);
      uStack_98 = (undefined2)((unkuint10)fVar13 >> 0x40);
      local_a4 = 0x42b3;
      uStack_a2 = 0x1b1;
      fVar13 = fVar18;
      fVar18 = fVar16;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
      dVar1 = (double)in_ST6;
      local_a8 = SUB82(dVar1,0);
      uStack_a6 = (undefined2)((ulonglong)dVar1 >> 0x10);
      local_a4 = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStack_a2 = (undefined2)((ulonglong)dVar1 >> 0x30);
      local_ac._0_2_ = 0x42ca;
      local_ac._2_2_ = 0x1b1;
      fVar15 = fVar18;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xec) + 0xcc))();
      local_ac._0_2_ = 0x42df;
      local_ac._2_2_ = 0x1b1;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xf0) + 0xd4))(*(int **)(*(int *)puVar3 + 0xf0),2);
      local_ac._0_2_ = 0x42f4;
      local_ac._2_2_ = 0x1b1;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xf4) + 0xd4))(*(int **)(*(int *)puVar3 + 0xf4),1);
      local_ac._0_2_ = 0x4309;
      local_ac._2_2_ = 0x1b1;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xf8) + 0xd4))(*(int **)(*(int *)puVar3 + 0xf8),1);
      local_ac._0_2_ = 0x4319;
      local_ac._2_2_ = 0x1b1;
      (**(code **)(**(int **)(*(int *)puVar3 + 0xd0) + 0x2a4))();
    }
  }
  uStack_84._0_2_ = 0x431e;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = DmGenelU_GMEntegrasyonYap();
  if (cVar7 != '\0') {
    uStack_84._0_2_ = 0x4334;
    uStack_84._2_2_ = 0x1b1;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x644) + 100))();
    if (iVar9 == 1) {
      uStack_84._0_2_ = 0x4349;
      uStack_84._2_2_ = 0x1b1;
      (**(code **)(**(int **)(param_1 + 0x640) + 0x5c))();
      fVar17 = fVar16;
      fVar14 = fVar15;
      if ((float10)0.0 < in_ST3) {
        uStack_84._0_2_ = 0;
        uStack_84._2_2_ = 0;
        uStack_88 = 0;
        local_8c._0_2_ = 0;
        local_8c._2_2_ = 0;
        uStack_94._0_2_ = 0x436e;
        uStack_94._2_2_ = 0x1b1;
        fVar17 = fVar15;
        uStack_90 = &stack0xfffffffc;
        (**(code **)(**(int **)(param_1 + 0x640) + 0x5c))();
        local_1ec = (double)in_ST4;
        uStack_94._0_2_ = 0x4383;
        uStack_94._2_2_ = 0x1b1;
        in_ST4 = fVar18;
        fVar14 = fVar17;
        (**(code **)(**(int **)(param_1 + 0x628) + 0x5c))();
        fVar13 = (float10)local_1ec / fVar13;
        local_c0 = SUB102(fVar13,0);
        uStack_be = (undefined2)((unkuint10)fVar13 >> 0x10);
        uStack_bc = (undefined2)((unkuint10)fVar13 >> 0x20);
        uStack_ba = (undefined2)((unkuint10)fVar13 >> 0x30);
        uStack_b8 = (undefined2)((unkuint10)fVar13 >> 0x40);
        uStack_94._0_2_ = 0x43a1;
        uStack_94._2_2_ = 0x1b1;
        fVar13 = fVar15;
        (**(code **)(**(int **)(param_1 + 0x490) + 0x14c))();
        fVar21 = (float10)CONCAT28(uStack_b8,
                                   CONCAT26(uStack_ba,
                                            CONCAT24(uStack_bc,CONCAT22(uStack_be,local_c0)))) *
                 fVar21;
        local_9c = SUB102(fVar21,0);
        uStack_9a = (undefined2)((unkuint10)fVar21 >> 0x10);
        uStack_98 = (undefined2)((unkuint10)fVar21 >> 0x20);
        uStack_96 = (undefined2)((unkuint10)fVar21 >> 0x30);
        uStack_94._0_2_ = (undefined2)((unkuint10)fVar21 >> 0x40);
        local_a0 = 0xb5;
        local_9f = 0x43;
        local_9e = 0xb1;
        local_9d = 1;
        fVar21 = fVar17;
        fVar17 = fVar14;
        fVar18 = fVar14;
        K_BasitUretimU_GetKPBFiyat();
        uVar10 = CONCAT22(uStack_9a,local_9c);
        local_a4 = SUB102(fVar19,0);
        uStack_a2 = (undefined2)((unkuint10)fVar19 >> 0x10);
        local_a0 = (char)((unkuint10)fVar19 >> 0x20);
        local_9f = (char)((unkuint10)fVar19 >> 0x28);
        local_9e = (char)((unkuint10)fVar19 >> 0x30);
        local_9d = (char)((unkuint10)fVar19 >> 0x38);
        local_9c = (undefined2)((unkuint10)fVar19 >> 0x40);
        fVar15 = (float10)*(short *)PTR_DAT_026d0dd4;
        local_b0._0_2_ = SUB102(fVar15,0);
        local_b0._2_2_ = (undefined2)((unkuint10)fVar15 >> 0x10);
        local_ac._0_2_ = (undefined2)((unkuint10)fVar15 >> 0x20);
        local_ac._2_2_ = (undefined2)((unkuint10)fVar15 >> 0x30);
        local_a8 = (undefined2)((unkuint10)fVar15 >> 0x40);
        local_b4 = 0x43d9;
        uStack_b2 = 0x1b1;
        fVar19 = fVar14;
        fVar15 = fVar18;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0,uVar10);
        uStack_bc = SUB102(fVar16,0);
        uStack_ba = (undefined2)((unkuint10)fVar16 >> 0x10);
        uStack_b8 = (undefined2)((unkuint10)fVar16 >> 0x20);
        uStack_b6 = (undefined2)((unkuint10)fVar16 >> 0x30);
        local_b4 = (undefined2)((unkuint10)fVar16 >> 0x40);
        local_c0 = 0;
        uStack_be = 0;
        local_c4 = 0;
        uStack_c2 = 0;
        local_c8 = 0;
        uStack_c6 = 0;
        local_cc = 0;
        uStack_ca = 0;
        local_d0 = 0;
        uStack_ce = 0;
        local_d4 = 0;
        uStack_d2 = 0;
        local_d8 = 0;
        uStack_d6 = 0;
        local_dc = 0;
        local_e0 = 0;
        uStack_de = 0;
        local_e4 = 1;
        uStack_e2 = 0;
        local_e8 = 0;
        uStack_e6 = 0;
        local_ec = (undefined *)0x0;
        local_f0 = 0;
        uStack_ee = 0;
        local_f4 = 0;
        local_f8 = 1;
        local_fc = 0;
        uStack_fa = 0;
        local_100 = 0x1b14414;
        fVar14 = fVar15;
        (**(code **)(**(int **)(param_1 + 0x648) + 0x74))(*(int **)(param_1 + 0x648),local_258);
        uStack_84._0_2_ = local_258._0_2_;
        uStack_84._2_2_ = local_258._2_2_;
        uStack_88 = 0x1b1442b;
        Genel__(&DAT_01b14e60,&local_25c);
        uVar10 = CONCAT22(uStack_84._2_2_,(short)uStack_84);
        uStack_84._0_2_ = 0x443b;
        uStack_84._2_2_ = 0x1b1;
        GMGenelU_GMTempHrkAktar(uVar10,local_25c,CONCAT22(extraout_var_07,2));
      }
      uStack_84._0_2_ = 0x4440;
      uStack_84._2_2_ = 0x1b1;
      GMGenelU_GMTempTopla();
      uStack_84._0_2_ = 0x4452;
      uStack_84._2_2_ = 0x1b1;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc0) + 0x5c))();
      local_8c._0_2_ = SUB102(in_ST4,0);
      local_8c._2_2_ = (undefined2)((unkuint10)in_ST4 >> 0x10);
      uStack_88 = (undefined4)((unkuint10)in_ST4 >> 0x20);
      uStack_84._0_2_ = (short)((unkuint10)in_ST4 >> 0x40);
      fVar16 = (float10)*(short *)PTR_DAT_026d0dd4;
      uStack_98 = SUB102(fVar16,0);
      uStack_96 = (undefined2)((unkuint10)fVar16 >> 0x10);
      uStack_94._0_2_ = (undefined2)((unkuint10)fVar16 >> 0x20);
      uStack_94._2_2_ = (undefined2)((unkuint10)fVar16 >> 0x30);
      uStack_90._0_2_ = (undefined2)((unkuint10)fVar16 >> 0x40);
      local_9c = 0x4475;
      uStack_9a = 0x1b1;
      fVar16 = fVar14;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,2);
      local_c0 = SUB102(fVar13,0);
      uStack_be = (undefined2)((unkuint10)fVar13 >> 0x10);
      uStack_bc = (undefined2)((unkuint10)fVar13 >> 0x20);
      uStack_ba = (undefined2)((unkuint10)fVar13 >> 0x30);
      uStack_b8 = (undefined2)((unkuint10)fVar13 >> 0x40);
      local_9c = 0x448e;
      uStack_9a = 0x1b1;
      fVar13 = fVar16;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc4) + 0x5c))();
      local_a4 = SUB102(fVar21,0);
      uStack_a2 = (undefined2)((unkuint10)fVar21 >> 0x10);
      local_a0 = (char)((unkuint10)fVar21 >> 0x20);
      local_9f = (char)((unkuint10)fVar21 >> 0x28);
      local_9e = (char)((unkuint10)fVar21 >> 0x30);
      local_9d = (char)((unkuint10)fVar21 >> 0x38);
      local_9c = (undefined2)((unkuint10)fVar21 >> 0x40);
      fVar21 = (float10)*(short *)PTR_DAT_026d0dd4;
      local_b0._0_2_ = SUB102(fVar21,0);
      local_b0._2_2_ = (undefined2)((unkuint10)fVar21 >> 0x10);
      local_ac._0_2_ = (undefined2)((unkuint10)fVar21 >> 0x20);
      local_ac._2_2_ = (undefined2)((unkuint10)fVar21 >> 0x30);
      local_a8 = (undefined2)((unkuint10)fVar21 >> 0x40);
      local_b4 = 0x44b1;
      uStack_b2 = 0x1b1;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,2);
      if ((float10)CONCAT28(uStack_b8,
                            CONCAT26(uStack_ba,CONCAT24(uStack_bc,CONCAT22(uStack_be,local_c0)))) !=
          fVar19) {
        local_b4 = 0x44d5;
        uStack_b2 = 0x1b1;
        fVar19 = fVar13;
        fVar21 = fVar13;
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc0) + 0x5c))();
        uStack_bc = SUB102(fVar17,0);
        uStack_ba = (undefined2)((unkuint10)fVar17 >> 0x10);
        uStack_b8 = (undefined2)((unkuint10)fVar17 >> 0x20);
        uStack_b6 = (undefined2)((unkuint10)fVar17 >> 0x30);
        local_b4 = (undefined2)((unkuint10)fVar17 >> 0x40);
        fVar17 = (float10)*(short *)PTR_DAT_026d0dd4;
        local_c8 = SUB102(fVar17,0);
        uStack_c6 = (undefined2)((unkuint10)fVar17 >> 0x10);
        local_c4 = (undefined2)((unkuint10)fVar17 >> 0x20);
        uStack_c2 = (undefined2)((unkuint10)fVar17 >> 0x30);
        local_c0 = (undefined2)((unkuint10)fVar17 >> 0x40);
        local_cc = 0x44f8;
        uStack_ca = 0x1b1;
        fVar17 = fVar21;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,2);
        local_c0 = SUB102(fVar18,0);
        uStack_be = (undefined2)((unkuint10)fVar18 >> 0x10);
        uStack_bc = (undefined2)((unkuint10)fVar18 >> 0x20);
        uStack_ba = (undefined2)((unkuint10)fVar18 >> 0x30);
        uStack_b8 = (undefined2)((unkuint10)fVar18 >> 0x40);
        local_cc = 0x4511;
        uStack_ca = 0x1b1;
        fVar20 = fVar17;
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc4) + 0x5c))();
        local_d4 = SUB102(fVar15,0);
        uStack_d2 = (undefined2)((unkuint10)fVar15 >> 0x10);
        local_d0 = (undefined2)((unkuint10)fVar15 >> 0x20);
        uStack_ce = (undefined2)((unkuint10)fVar15 >> 0x30);
        local_cc = (undefined2)((unkuint10)fVar15 >> 0x40);
        fVar18 = (float10)*(short *)PTR_DAT_026d0dd4;
        local_e0 = SUB102(fVar18,0);
        uStack_de = (undefined2)((unkuint10)fVar18 >> 0x10);
        local_dc = (undefined4)((unkuint10)fVar18 >> 0x20);
        local_d8 = (undefined2)((unkuint10)fVar18 >> 0x40);
        local_e4 = 0x4534;
        uStack_e2 = 0x1b1;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,2);
        fVar18 = fVar21;
        fVar15 = fVar20;
        fVar22 = fVar20;
        if (fVar14 < (float10)CONCAT28(uStack_b8,
                                       CONCAT26(uStack_ba,
                                                CONCAT24(uStack_bc,CONCAT22(uStack_be,local_c0)))))
        {
          local_e4 = 0;
          uStack_e2 = 0;
          local_e8 = 0;
          uStack_e6 = 0;
          local_ec = (undefined *)0x0;
          local_f0 = 0x455e;
          uStack_ee = 0x1b1;
          fVar18 = fVar20;
          (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc0) + 0x5c))();
          local_f8 = SUB104(fVar16,0);
          local_f4 = (undefined4)((unkuint10)fVar16 >> 0x20);
          local_f0 = (undefined2)((unkuint10)fVar16 >> 0x40);
          fVar16 = (float10)*(short *)PTR_DAT_026d0dd4;
          local_104 = SUB104(fVar16,0);
          local_100 = (int)((unkuint10)fVar16 >> 0x20);
          local_fc = (undefined2)((unkuint10)fVar16 >> 0x40);
          local_108 = 0x4581;
          uStack_106 = 0x1b1;
          fVar16 = fVar17;
          fVar17 = fVar18;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          local_c0 = SUB102(fVar13,0);
          uStack_be = (undefined2)((unkuint10)fVar13 >> 0x10);
          uStack_bc = (undefined2)((unkuint10)fVar13 >> 0x20);
          uStack_ba = (undefined2)((unkuint10)fVar13 >> 0x30);
          uStack_b8 = (undefined2)((unkuint10)fVar13 >> 0x40);
          local_108 = 0x459a;
          uStack_106 = 0x1b1;
          fVar13 = fVar20;
          fVar20 = fVar17;
          (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc4) + 0x5c))();
          local_110 = SUB104(fVar19,0);
          local_10c = (undefined4)((unkuint10)fVar19 >> 0x20);
          local_108 = (undefined2)((unkuint10)fVar19 >> 0x40);
          fVar19 = (float10)*(short *)PTR_DAT_026d0dd4;
          local_11c = SUB104(fVar19,0);
          local_118 = (int)((unkuint10)fVar19 >> 0x20);
          local_114 = (undefined2)((unkuint10)fVar19 >> 0x40);
          local_120 = 0x45bd;
          uStack_11e = 0x1b1;
          fVar19 = fVar15;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          fVar21 = (float10)CONCAT28(uStack_b8,
                                     CONCAT26(uStack_ba,
                                              CONCAT24(uStack_bc,CONCAT22(uStack_be,local_c0)))) -
                   fVar21;
          local_128 = SUB104(fVar21,0);
          local_124 = (undefined4)((unkuint10)fVar21 >> 0x20);
          local_120 = (undefined2)((unkuint10)fVar21 >> 0x40);
          local_12c = 0;
          local_130 = 0;
          local_134 = 0;
          local_138 = 0;
          local_13c = 0;
          local_140 = 0;
          local_144 = (undefined2 **)0x0;
          local_148 = 0;
          local_14c = 0;
          local_150 = 1;
          local_154 = 0;
          local_158 = 0;
          local_15c = 0;
          local_160 = 0;
          local_164 = 1;
          local_168 = 0;
          local_16c = 0x1b14604;
          fVar15 = fVar20;
          fVar22 = fVar20;
          (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b4) + 0x74))
                    (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b4),local_260);
          local_e4 = local_260._0_2_;
          uStack_e2 = local_260._2_2_;
          local_e8 = 0x461b;
          uStack_e6 = 0x1b1;
          Genel__(&DAT_01b151f8,&local_264);
          uVar10 = CONCAT22(uStack_e2,local_e4);
          local_e4 = 0x462b;
          uStack_e2 = 0x1b1;
          GMGenelU_GMTempHrkAktar(uVar10,local_264,CONCAT22(extraout_var_08,2));
        }
        local_e4 = 0x463d;
        uStack_e2 = 0x1b1;
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc0) + 0x5c))();
        local_ec = SUB104(fVar16,0);
        local_e8 = (undefined2)((unkuint10)fVar16 >> 0x20);
        uStack_e6 = (undefined2)((unkuint10)fVar16 >> 0x30);
        local_e4 = (undefined2)((unkuint10)fVar16 >> 0x40);
        fVar16 = (float10)*(short *)PTR_DAT_026d0dd4;
        local_f8 = SUB104(fVar16,0);
        local_f4 = (undefined4)((unkuint10)fVar16 >> 0x20);
        local_f0 = (undefined2)((unkuint10)fVar16 >> 0x40);
        local_fc = 0x4660;
        uStack_fa = 0x1b1;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,2);
        local_c0 = SUB102(fVar13,0);
        uStack_be = (undefined2)((unkuint10)fVar13 >> 0x10);
        uStack_bc = (undefined2)((unkuint10)fVar13 >> 0x20);
        uStack_ba = (undefined2)((unkuint10)fVar13 >> 0x30);
        uStack_b8 = (undefined2)((unkuint10)fVar13 >> 0x40);
        local_fc = 0x4679;
        uStack_fa = 0x1b1;
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc4) + 0x5c))();
        local_a4 = SUB102(fVar19,0);
        uStack_a2 = (undefined2)((unkuint10)fVar19 >> 0x10);
        local_a0 = (char)((unkuint10)fVar19 >> 0x20);
        local_9f = (char)((unkuint10)fVar19 >> 0x28);
        local_9e = (char)((unkuint10)fVar19 >> 0x30);
        local_9d = (char)((unkuint10)fVar19 >> 0x38);
        local_9c = (undefined2)((unkuint10)fVar19 >> 0x40);
        fVar13 = (float10)*(short *)PTR_DAT_026d0dd4;
        local_b0._0_2_ = SUB102(fVar13,0);
        local_b0._2_2_ = (undefined2)((unkuint10)fVar13 >> 0x10);
        local_ac._0_2_ = (undefined2)((unkuint10)fVar13 >> 0x20);
        local_ac._2_2_ = (undefined2)((unkuint10)fVar13 >> 0x30);
        local_a8 = (undefined2)((unkuint10)fVar13 >> 0x40);
        local_b4 = 0x469c;
        uStack_b2 = 0x1b1;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,2);
        if ((float10)CONCAT28(uStack_b8,
                              CONCAT26(uStack_ba,CONCAT24(uStack_bc,CONCAT22(uStack_be,local_c0))))
            < fVar18) {
          local_b4 = 0x46c0;
          uStack_b2 = 0x1b1;
          (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc4) + 0x5c))();
          uStack_bc = SUB102(fVar17,0);
          uStack_ba = (undefined2)((unkuint10)fVar17 >> 0x10);
          uStack_b8 = (undefined2)((unkuint10)fVar17 >> 0x20);
          uStack_b6 = (undefined2)((unkuint10)fVar17 >> 0x30);
          local_b4 = (undefined2)((unkuint10)fVar17 >> 0x40);
          fVar13 = (float10)*(short *)PTR_DAT_026d0dd4;
          local_c8 = SUB102(fVar13,0);
          uStack_c6 = (undefined2)((unkuint10)fVar13 >> 0x10);
          local_c4 = (undefined2)((unkuint10)fVar13 >> 0x20);
          uStack_c2 = (undefined2)((unkuint10)fVar13 >> 0x30);
          local_c0 = (undefined2)((unkuint10)fVar13 >> 0x40);
          local_cc = 0x46e3;
          uStack_ca = 0x1b1;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          local_c0 = SUB102(fVar20,0);
          uStack_be = (undefined2)((unkuint10)fVar20 >> 0x10);
          uStack_bc = (undefined2)((unkuint10)fVar20 >> 0x20);
          uStack_ba = (undefined2)((unkuint10)fVar20 >> 0x30);
          uStack_b8 = (undefined2)((unkuint10)fVar20 >> 0x40);
          local_cc = 0x46fc;
          uStack_ca = 0x1b1;
          (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0xc0) + 0x5c))();
          local_d4 = SUB102(fVar15,0);
          uStack_d2 = (undefined2)((unkuint10)fVar15 >> 0x10);
          local_d0 = (undefined2)((unkuint10)fVar15 >> 0x20);
          uStack_ce = (undefined2)((unkuint10)fVar15 >> 0x30);
          local_cc = (undefined2)((unkuint10)fVar15 >> 0x40);
          fVar13 = (float10)*(short *)PTR_DAT_026d0dd4;
          local_e0 = SUB102(fVar13,0);
          uStack_de = (undefined2)((unkuint10)fVar13 >> 0x10);
          local_dc = (undefined4)((unkuint10)fVar13 >> 0x20);
          local_d8 = (undefined2)((unkuint10)fVar13 >> 0x40);
          local_e4 = 0x471f;
          uStack_e2 = 0x1b1;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
          fVar22 = (float10)CONCAT28(uStack_b8,
                                     CONCAT26(uStack_ba,
                                              CONCAT24(uStack_bc,CONCAT22(uStack_be,local_c0)))) -
                   fVar22;
          local_ec = SUB104(fVar22,0);
          local_e8 = (undefined2)((unkuint10)fVar22 >> 0x20);
          uStack_e6 = (undefined2)((unkuint10)fVar22 >> 0x30);
          local_e4 = (undefined2)((unkuint10)fVar22 >> 0x40);
          local_f0 = 0;
          uStack_ee = 0;
          local_f4 = 0;
          local_f8 = 0;
          local_fc = 0;
          uStack_fa = 0;
          local_100 = 0;
          local_104 = 0;
          local_108 = 0;
          uStack_106 = 0;
          local_10c = 0;
          local_110 = 0;
          local_114 = 0;
          uStack_112 = 0;
          local_118 = 0;
          local_11c = 0;
          local_120 = 1;
          uStack_11e = 0;
          local_124 = 0;
          local_128 = 0;
          local_12c = 0;
          local_130 = 0;
          local_134 = 1;
          local_138 = 0;
          local_13c = 0x1b1476c;
          (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b8) + 0x74))
                    (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b8),local_268);
          local_b4 = local_268._0_2_;
          uStack_b2 = local_268._2_2_;
          uStack_b8 = 0x4783;
          uStack_b6 = 0x1b1;
          Genel__(&DAT_01b151f8,&local_26c);
          uVar10 = CONCAT22(uStack_b2,local_b4);
          local_b4 = 0x4793;
          uStack_b2 = 0x1b1;
          GMGenelU_GMTempHrkAktar(uVar10,local_26c,CONCAT22(extraout_var_09,1));
        }
      }
      local_b4 = 0x47ab;
      uStack_b2 = 0x1b1;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b8) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b8),local_270);
      local_b4 = local_270._0_2_;
      uStack_b2 = local_270._2_2_;
      uStack_b8 = 0x47ca;
      uStack_b6 = 0x1b1;
      (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b4) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x5b4),&local_274);
      uVar10 = CONCAT22(uStack_84._2_2_,(short)uStack_84);
      uStack_84._0_2_ = 0x47d6;
      uStack_84._2_2_ = 0x1b1;
      GMGenelU_GMYuvarlamaFarkiEkle(local_274,uVar10);
      uStack_84._0_2_ = 0x47db;
      uStack_84._2_2_ = 0x1b1;
      GMGenelU_GMTempTopla();
      uStack_84._0_2_ = 0x47e0;
      uStack_84._2_2_ = 0x1b1;
      GMGenelU_GMTempToSList();
    }
  }
  uStack_84._0_2_ = 0x47f6;
  uStack_84._2_2_ = 0x1b1;
  (**(code **)(**(int **)(param_1 + 0x874) + 0xd4))(*(int **)(param_1 + 0x874),1);
  uStack_84._0_2_ = 0x480b;
  uStack_84._2_2_ = 0x1b1;
  TAsGenelCmp_DsPost(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x610));
  uStack_84._0_2_ = 0x4828;
  uStack_84._2_2_ = 0x1b1;
  TAsStorage_GetStoredValue(*(undefined4 *)(*(int *)PTR_DAT_026d0c60 + 0x404),L"BURETIMHRSFOLUSTUR",local_284);
  uStack_84 = (undefined4 *)local_284;
  uStack_88 = 0x1b14837;
  cVar7 = TK_BasitUretimF_GetFormDurumu(param_1);
  uStack_88 = 0x1b14847;
  Variants__VarFromBool(local_294,cVar7 != '\x03');
  puVar2 = (undefined1 *)uStack_84;
  uStack_84._0_2_ = 0x4853;
  uStack_84._2_2_ = 0x1b1;
  Variants__VarAnd(puVar2,local_294);
  uStack_84 = (undefined4 *)local_284;
  uStack_88 = 0x1b14877;
  Variants__VarFromBool(local_2a4,*(byte *)(*(int *)PTR_DAT_026cdad8 + 0x58c) ^ 1);
  puVar2 = (undefined1 *)uStack_84;
  uStack_84._0_2_ = 0x4883;
  uStack_84._2_2_ = 0x1b1;
  Variants__VarAnd(puVar2,local_2a4);
  uStack_84._0_2_ = 0x488e;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = Variants__VarToBool(local_284);
  if (cVar7 != '\0') {
    uStack_84._0_2_ = 0;
    uStack_84._2_2_ = 0;
    uStack_88 = 2;
    local_8c._0_2_ = 0;
    local_8c._2_2_ = 0;
    uStack_90._0_2_ = 0x48aa;
    uStack_90._2_2_ = 0x1b1;
    Genel_FormGosterModal(&PTR_FUN_019a0430,PTR_DAT_026ce250,0);
    uStack_84._0_2_ = 0x48c1;
    uStack_84._2_2_ = 0x1b1;
    TK_StokFiyatOlusturF_StokSatisFiyatiOlustur(*(undefined4 *)PTR_DAT_026ce250,*(undefined4 *)(param_1 + 0x610),0);
    uVar10 = *(undefined4 *)PTR_DAT_026ce250;
    *(undefined4 *)PTR_DAT_026ce250 = 0;
    uStack_84._0_2_ = 0x48d7;
    uStack_84._2_2_ = 0x1b1;
    TObject_Free(uVar10);
  }
  uStack_84._0_2_ = 0x48e9;
  uStack_84._2_2_ = 0x1b1;
  iVar9 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x69c) + 100))();
  if (1 < iVar9 - 1U) goto LAB_01b14a57;
  uStack_84._0_2_ = 0x4902;
  uStack_84._2_2_ = 0x1b1;
  Variants__VarFromInt(local_2c4,0,1);
  uStack_84 = (undefined4 *)local_2c4;
  uStack_88 = 0;
  local_8c._0_2_ = 0;
  local_8c._2_2_ = 0;
  uStack_90 = local_2b4;
  uStack_94 = &local_2c8;
  uStack_98 = 0x4929;
  uStack_96 = 0x1b1;
  uVar10 = (**(code **)(**(int **)(param_1 + 0x614) + 0x68))();
  local_1ec = (double)CONCAT44(extraout_EDX_13,uVar10);
  local_2f0 = &local_1ec;
  local_2ec = 0x10;
  uStack_98 = 0x494d;
  uStack_96 = 0x1b1;
  cVar7 = AnaFormU_DovizKullan();
  uVar11 = cVar7 == '\0';
  if ((bool)uVar11) {
LAB_01b14985:
    uVar10 = 0;
  }
  else {
    uStack_98 = 0x4965;
    uStack_96 = 0x1b1;
    (**(code **)(**(int **)(param_1 + 0x62c) + 0x74))(*(int **)(param_1 + 0x62c),local_2f4);
    uStack_98 = local_2f4._0_2_;
    uStack_96 = local_2f4._2_2_;
    local_9c = 0x4977;
    uStack_9a = 0x1b1;
    DmGenelU_KPBSimge(&local_2f8);
    uVar10 = CONCAT22(uStack_96,uStack_98);
    uStack_98 = 0x4983;
    uStack_96 = 0x1b1;
    System__UStrEqual(uVar10,local_2f8);
    if ((bool)uVar11) goto LAB_01b14985;
    uVar10 = 1;
  }
  uStack_98 = 0x4997;
  uStack_96 = 0x1b1;
  local_2e8 = Math_IfThen(uVar10,1,0);
  local_2e4 = 0;
  uStack_98 = 0x49b4;
  uStack_96 = 0x1b1;
  Genel__(&DAT_01b15268,&local_300);
  uStack_98 = 0x49c5;
  uStack_96 = 0x1b1;
  SysUtils_QuotedStr(local_300,&local_2fc);
  local_2e0 = local_2fc;
  local_2dc = 0x11;
  uStack_98 = 0x49e3;
  uStack_96 = 0x1b1;
  DmGenelU_KPBSimge(&local_308);
  uStack_98 = 0x49f4;
  uStack_96 = 0x1b1;
  SysUtils_QuotedStr(local_308,&local_304);
  local_2d8 = local_304;
  local_2d4 = 0x11;
  uStack_98 = 0x4a19;
  uStack_96 = 0x1b1;
  local_2d0 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x69c) + 100))();
  local_2cc = 0;
  uStack_88 = 0x1b14a3b;
  SysUtils_Format(L"EXECUTE PROCEDURE STOK_ALIS_FIYATI_DEGISTIR %d,%d,3,%s,%s,%d",&local_2f0,4);
  uStack_84._0_2_ = 0x4a57;
  uStack_84._2_2_ = 0x1b1;
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
               local_2c8);
LAB_01b14a57:
  uStack_84._0_2_ = 0x4a68;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
  if ((cVar7 != '\0') && (*(char *)(*(int *)(param_1 + 0x4e4) + 0x86) != '\0')) {
    uStack_84._0_2_ = 0x4a8e;
    uStack_84._2_2_ = 0x1b1;
    TCustomAction_SetEnabled(*(undefined4 *)(param_1 + 0x4e4),1);
  }
  uStack_84._0_2_ = 0x4a96;
  uStack_84._2_2_ = 0x1b1;
  cVar7 = TK_BasitUretimF_GetFormDurumu(param_1);
  if (cVar7 == '\x02') {
    uStack_84._0_2_ = (short)*(undefined4 *)(param_1 + 0x6b0);
    uStack_84._2_2_ = (short)((uint)*(undefined4 *)(param_1 + 0x6b0) >> 0x10);
    uStack_88 = 0x1b14ab4;
    Genel__(&DAT_01b1531c,&local_30c);
    uStack_88 = 0x1b14ad1;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_30c,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  }
  *in_FS_OFFSET = pwStack_80;
  *in_FS_OFFSET = CONCAT22(uStack_72,uStack_74);
  *(undefined4 *)(*(int *)(param_1 + 0x6b0) + 0xc) = 0;
  return;
}

