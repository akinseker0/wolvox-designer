// irs_CariStokHrkAktar  entry=01a449cc  body=5689 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25f4728  DmGenelU.GMEntegrasyonYap
//   0x1977e84  GMGenelU.GMOnayKontrol
//   0x24ed69c  Genel._
//   0x261130c  DmGenelU.GMFirmaBagNo
//   0x41c2c0  SysUtils.Trim
//   0x17af43c  AsGenelU.TAsGenelCmp.MesajBilgiExitF
//   0x19787f8  GMGenelU.GMTempTableBosalt
//   0x1e1a8e8  K_IrsaliyeU.TK_IrsaliyeF.GetFormDurumu
//   0x6163b0  DB.TDataSet.FieldByName
//   0x197fd08  D_MuhasebeU.TD_Muhasebe.FirmaKayit
//   0x1a437b4  D_IrsaliyeU.GMAciklamaBul
//   0x409764  System.@UStrCat3
//   0x19788e0  GMGenelU.GMTempFisAktar
//   0x1978c44  GMGenelU.GMTempHrkAktar
//   0x4092d4  System.@UStrLAsg
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x1a43768  D_IrsaliyeU.AsortiMi
//   0x409848  System.@UStrCatN
//   0x617be8  DB.TDataSet.Next
//   0x25bd11c  AnaFormU.DepoKullan
//   0x41c4b4  SysUtils.QuotedStr
//   0x409b40  System.@UStrDelete
//   0x616e34  DB.TDataSet.EnableControls
//   0x1e63f84  D_StokU.TD_Stok.StokHesapKoduSQLCalistir
//   0x1a4428c  D_IrsaliyeU.GMHrkEkleTransfer
//   0x1a43e04  D_IrsaliyeU.GMHrkEkle
//   0x4163ac  Math.IfThen
//   0x1a4446c  D_IrsaliyeU.GMKDVAktar
//   0x1a44734  D_IrsaliyeU.GMYuvarlamaAktar
//   0x197c450  GMGenelU.GMYevmiyeFisSil
//   0x1979e44  GMGenelU.GMTempToSList
//   0x25ed2b4  AnaFormU.ManuelYaslandirma
//   0x41ff84  SysUtils.Format
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x1a46a48  D_IrsaliyeU.TD_Irsaliye.CariHrkAktar
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x1a46d90  D_IrsaliyeU.TD_Irsaliye.CariHrkAktarPaz
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x43a3dc  Variants.@VarFromInt64
//   0x617e34  DB.TDataSet.Append
//   0x617ce8  DB.TDataSet.Edit
//   0x61503c  DB.TDataSet.Close
//   0x1a478d8  D_IrsaliyeU.TD_Irsaliye.SeriNoHrkAktar
//   0x1814b70  WolvoxGenel.TSeriLot.SQLBlSHKoduUpdate
//   0x17be5b8  AsGenelU.TSQLHelper.Clear
//   0x43a5cc  Variants.@VarFromUStr
//   0x17be310  AsGenelU.TSQLHelper.Add
//   0x43a4d8  Variants.@VarFromReal
//   0x17be668  AsGenelU.TSQLHelper.GetInsertSQL
//   0x454f28  Classes.TStringList.Create
//   0x406a0c  System.TObject.Free
//   0x409270  System.@UStrClr
//   0x40a20c  System.@FinalizeArray
//   0x434f1c  Variants.@VarClr
//   0x409278  System.@UStrArrayClr
// --- Referans verilen string'ler ---
//   0x1a46028  "Seçilen cariye ait vergi numarası belirtilmemiş."
//   0x1a46098  "ADI"
//   0x1a460ac  "SOYADI"
//   0x1a460c8  "VERGI_NO"
//   0x1a460e8  "TC_KIMLIK_NO"
//   0x1a46110  "E_MAIL"
//   0x1a4612c  "ULKESI_1"
//   0x1a4615c  "IRS_"
//   0x1a46174  "MUHKODU_ALIS"
//   0x1a4619c  "Aktif cari alıcılar hesabına ait"
//   0x1a461ec  "MUHKODU_SATIS"
//   0x1a46214  "Aktif cari satıcılar hesabına ait"
//   0x1a46274  "BLSTKODU"
//   0x1a46298  "DEPO_ADI"
//   0x1a462b8  "-1"
//   0x1a462cc  "DELETE FROM CARI_MANUEL_YASLANDIRMA WHERE BLBRCKODU IN (SELECT BLKODU FROM CARIHR WHERE EN"
//   0x1a463a8  "DELETE FROM CARI_MANUEL_YASLANDIRMA WHERE BLALCKODU IN (SELECT BLKODU FROM CARIHR WHERE EN"
//   0x1a46484  "DELETE FROM CARIHR WHERE ENTEGRASYON="
//   0x1a464dc  "DELETE FROM STOKHR WHERE ENTEGRASYON="
//   0x1a46534  "DELETE FROM SERI_NO WHERE BAG_NO="
//   0x1a46584  "DELETE FROM IRSALIYE_KDV WHERE BLIRKODU="
//   0x1a465e8  "BLCRKODU"
//   0x1a46608  "IRS"
//   0x1a4661c  "UPDATE STOK_SIPARIS_LISTESI SET DURUMU=2 WHERE BAGKODU IN (SELECT 'IRS_' || CAST(CAST(BLKO"
//   0x1a46760  "GEN_ID(IRSALIYE_KDV_GEN,1)"
//   0x1a467a4  "BLKODU"
//   0x1a467c0  "BLIRKODU"
//   0x1a467e0  "KDV_ORANI"
//   0x1a46800  "KDV_MATRAHI"
//   0x1a46824  "KDV_TUTARI"
//   0x1a46848  "SON_KDV"
//   0x1a46864  "TEVKIFAT_TUTARI"
//   0x1a46890  "TEVKIFAT_ORANI_1"
//   0x1a468c0  "TEVKIFAT_ORANI_2"
//   0x1a468f0  "IRSALIYE_KDV"
//   0x1a46918  "DELETE FROM IRSALIYE_KUR WHERE BLIRKODU="
//   0x1a46978  "DOVIZ_BIRIMI"
//   0x1a469a0  "GEN_ID(IRSALIYE_KUR_GEN,1)"
//   0x1a469e4  "DOVIZ_ALIS"
//   0x1a46a08  "DOVIZ_SATIS"
//   0x1a46a2c  "IRSALIYE_KUR"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void irs_CariStokHrkAktar(int param_1,int param_2)

{
  double dVar1;
  bool bVar2;
  undefined4 *puVar3;
  undefined1 *puVar4;
  undefined *puVar5;
  char cVar6;
  int iVar7;
  int *piVar8;
  undefined2 extraout_var;
  undefined4 uVar9;
  undefined2 extraout_var_00;
  undefined2 extraout_var_01;
  undefined2 extraout_var_02;
  undefined2 extraout_var_03;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 *extraout_EDX_01;
  undefined4 extraout_EDX_02;
  undefined4 extraout_EDX_03;
  undefined4 *extraout_EDX_04;
  undefined *extraout_EDX_05;
  int unaff_EBX;
  undefined1 *unaff_ESI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 in_ST1;
  float10 in_ST2;
  float10 fVar13;
  float10 in_ST3;
  float10 in_ST4;
  float10 fVar14;
  float10 in_ST5;
  float10 fVar15;
  float10 in_ST6;
  float10 fVar16;
  float10 fVar17;
  float10 in_ST7;
  float10 fVar18;
  undefined4 uStack_268;
  undefined4 auStack_264 [4];
  undefined1 auStack_254 [16];
  undefined4 uStack_244;
  undefined1 auStack_240 [16];
  undefined1 auStack_230 [16];
  undefined1 auStack_220 [16];
  undefined4 uStack_210;
  undefined1 auStack_20c [16];
  undefined4 uStack_1fc;
  undefined4 uStack_1f8;
  undefined4 uStack_1f4;
  undefined4 uStack_1f0;
  undefined4 uStack_1ec;
  undefined4 uStack_1e8;
  undefined1 auStack_1e4 [16];
  undefined1 auStack_1d4 [16];
  undefined1 auStack_1c4 [16];
  undefined1 auStack_1b4 [16];
  undefined1 auStack_1a4 [16];
  undefined1 auStack_194 [16];
  undefined4 auStack_184 [4];
  undefined1 auStack_174 [16];
  undefined1 auStack_164 [16];
  undefined4 auStack_154 [2];
  undefined4 uStack_14c;
  float10 fStack_148;
  undefined1 auStack_13c [16];
  undefined4 uStack_12c;
  undefined4 uStack_128;
  undefined4 uStack_124;
  undefined4 uStack_120;
  undefined4 uStack_11c;
  undefined4 uStack_118;
  undefined4 uStack_114;
  undefined4 uStack_110;
  undefined4 uStack_10c;
  undefined4 uStack_108;
  undefined4 uStack_104;
  undefined4 uStack_100;
  undefined2 uStack_fc;
  undefined2 uStack_fa;
  undefined4 uStack_f8;
  undefined4 uStack_f4;
  undefined2 uStack_f0;
  undefined2 uStack_ee;
  undefined4 uStack_ec;
  undefined4 uStack_e8;
  undefined2 uStack_e4;
  undefined2 uStack_e2;
  undefined8 uStack_e0;
  undefined8 uStack_d8;
  undefined1 *puStack_d0;
  undefined4 *puStack_cc;
  undefined1 *puStack_c8;
  int iStack_c4;
  undefined4 uStack_c0;
  undefined1 *puStack_bc;
  undefined4 uStack_b8;
  undefined1 *puStack_b4;
  undefined4 uStack_b0;
  undefined4 *puStack_ac;
  undefined4 *puStack_a8;
  undefined4 *puStack_a4;
  undefined4 uStack_a0;
  undefined4 uStack_9c;
  undefined4 uStack_98;
  undefined1 *puStack_94;
  undefined4 uStack_90;
  undefined1 *puStack_8c;
  undefined4 uStack_88;
  undefined1 *puStack_84;
  undefined4 *puStack_80;
  undefined1 *puStack_7c;
  undefined1 *puStack_78;
  undefined4 *puStack_74;
  undefined1 *puStack_70;
  undefined4 uStack_6c;
  undefined1 *puStack_68;
  undefined4 *puStack_64;
  undefined1 *puStack_60;
  undefined4 *puStack_5c;
  undefined1 *puStack_58;
  undefined1 *puStack_54;
  undefined1 *puStack_50;
  undefined4 uStack_4c;
  undefined4 *puStack_48;
  undefined1 *puStack_44;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined4 *puStack_38;
  undefined4 uStack_34;
  undefined8 uStack_30;
  undefined *puStack_28;
  undefined *puStack_24;
  int *piStack_20;
  undefined4 *puStack_10;
  int iStack_c;
  int iStack_8;
  
  puVar3 = _DAT_026d0268;
  piStack_20 = (int *)&stack0xfffffffc;
  puStack_10 = (undefined4 *)0x4c;
  do {
    puStack_10 = (undefined4 *)((int)puStack_10 + -1);
  } while (puStack_10 != (undefined4 *)0x0);
  puStack_24 = &UNK_01a46005;
  puStack_28 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_28;
  uStack_30 = (double)CONCAT44(0x1a44a1b,(undefined4)uStack_30);
  iStack_c = param_1;
  iStack_8 = param_2;
  (**(code **)(**(int **)(*(int *)(*(int *)(*_DAT_026ce3fc + 0x48) + 0x3a0) + 0x2a0) + 0x44))();
  uStack_30 = (double)CONCAT44(0x1a44a20,(undefined4)uStack_30);
  cVar6 = DmGenelU_GMEntegrasyonYap();
  fVar10 = in_ST0;
  if (cVar6 != '\0') {
    uStack_30 = (double)CONCAT44(0x1a44a35,(undefined4)uStack_30);
    fVar10 = in_ST1;
    in_ST1 = in_ST2;
    in_ST2 = in_ST3;
    in_ST3 = in_ST4;
    in_ST4 = in_ST5;
    in_ST5 = in_ST6;
    in_ST6 = in_ST7;
    (**(code **)(**(int **)(iStack_8 + 0x9f4) + 0x54))();
    uStack_30 = (double)in_ST0;
    uStack_34._0_2_ = 0x4a4d;
    uStack_34._2_2_ = 0x1a4;
    in_ST7 = in_ST6;
    cVar6 = GMGenelU_GMOnayKontrol(1,*(undefined4 *)(iStack_8 + 0x798));
    if (cVar6 == '\0') goto LAB_01a45f36;
    uStack_34._0_2_ = *(undefined2 *)(*_DAT_026cdad8 + 0x6a);
    uStack_34._2_2_ = 0;
    puStack_38 = *(undefined4 **)(iStack_8 + 0x50c);
    puStack_3c = (undefined *)0x1a44a7c;
    Genel__(&UNK_01a46028,&puStack_44);
    puStack_3c = puStack_44;
    uStack_40._0_2_ = 0x4a90;
    uStack_40._2_2_ = 0x1a4;
    DmGenelU_GMFirmaBagNo(*(undefined4 *)(iStack_8 + 0x9b0),&uStack_4c);
    uStack_40._0_2_ = 0x4a9b;
    uStack_40._2_2_ = 0x1a4;
    SysUtils_Trim(CONCAT22(uStack_4c._2_2_,(undefined2)uStack_4c),&puStack_48);
    puVar5 = puStack_3c;
    puStack_3c = (undefined *)0x1a44aaf;
    cVar6 = TAsGenelCmp_MesajBilgiExitF(*_DAT_026cdad8,puStack_48 == (undefined4 *)0x0,puVar5);
    if (cVar6 == '\0') goto LAB_01a45f36;
    uStack_34._0_2_ = 0x4ac1;
    uStack_34._2_2_ = 0x1a4;
    GMGenelU_GMTempTableBosalt();
    uStack_34._0_2_ = 0x4ace;
    uStack_34._2_2_ = 0x1a4;
    iVar7 = (**(code **)(**(int **)(iStack_8 + 0xb50) + 100))();
    if (iVar7 == 1) {
      uStack_34._0_2_ = 0x4ae2;
      uStack_34._2_2_ = 0x1a4;
      iVar7 = (**(code **)(**(int **)(iStack_8 + 0xb10) + 100))();
      if (iVar7 != 1) {
        uStack_34._0_2_ = 0x4af0;
        uStack_34._2_2_ = 0x1a4;
        cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
        if (cVar6 == '\x03') {
          uStack_34._0_2_ = 0x4b06;
          uStack_34._2_2_ = 0x1a4;
          iVar7 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0xa2c) + 100))();
          fVar11 = in_ST1;
          fVar13 = in_ST3;
          fVar12 = in_ST5;
          if (iVar7 != 1) goto LAB_01a44b09;
        }
        else {
LAB_01a44b09:
          uStack_34._0_2_ = 0x4b10;
          uStack_34._2_2_ = 0x1a4;
          cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
          fVar11 = in_ST1;
          fVar13 = in_ST3;
          fVar12 = in_ST5;
          if (cVar6 == '\x03') goto LAB_01a45242;
        }
        in_ST5 = in_ST7;
        in_ST3 = fVar12;
        in_ST1 = fVar13;
        uStack_34._0_2_ = 0x4b2a;
        uStack_34._2_2_ = 0x1a4;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a46098);
        uStack_34._0_2_ = 0x4b32;
        uStack_34._2_2_ = 0x1a4;
        (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_50);
        uStack_34._0_2_ = (ushort)puStack_50;
        uStack_34._2_2_ = (undefined2)((uint)puStack_50 >> 0x10);
        puStack_38 = (undefined4 *)0x1a44b48;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a460ac);
        puStack_38 = (undefined4 *)0x1a44b50;
        (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_54);
        puStack_38 = (undefined4 *)puStack_54;
        puStack_3c = (undefined *)0x1a44b66;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a460c8);
        puStack_3c = (undefined *)0x1a44b6e;
        (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_58);
        puStack_3c = puStack_58;
        uStack_40._0_2_ = 0x4b84;
        uStack_40._2_2_ = 0x1a4;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a460e8);
        uStack_40._0_2_ = 0x4b8c;
        uStack_40._2_2_ = 0x1a4;
        (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_5c);
        uStack_40._0_2_ = SUB42(puStack_5c,0);
        uStack_40._2_2_ = (undefined2)((uint)puStack_5c >> 0x10);
        puStack_44 = (undefined1 *)0x1a44ba2;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a46110);
        puStack_44 = (undefined1 *)0x1a44baa;
        (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_60);
        puStack_44 = puStack_60;
        puStack_48 = (undefined4 *)0x1a44bc0;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a4612c);
        puStack_48 = (undefined4 *)0x1a44bc8;
        (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_64);
        puStack_48 = puStack_64;
        uStack_4c._0_2_ = 0x4bdc;
        uStack_4c._2_2_ = 0x1a4;
        (**(code **)(**(int **)(iStack_8 + 0x9c4) + 0x74))(*(int **)(iStack_8 + 0x9c4),&puStack_68);
        uStack_4c._0_2_ = SUB42(puStack_68,0);
        uStack_4c._2_2_ = (undefined2)((uint)puStack_68 >> 0x10);
        puStack_50 = (undefined1 *)0x1a44bf0;
        DmGenelU_GMFirmaBagNo(*(undefined4 *)(iStack_8 + 0x9b0),&uStack_6c);
        uVar9 = CONCAT22(uStack_4c._2_2_,(undefined2)uStack_4c);
        uStack_4c._0_2_ = 0x4c00;
        uStack_4c._2_2_ = 0x1a4;
        TD_Muhasebe_FirmaKayit(*_DAT_026cf018,uStack_6c,uVar9);
        uStack_4c._0_2_ = 0x4c0d;
        uStack_4c._2_2_ = 0x1a4;
        (**(code **)(**(int **)(iStack_8 + 0x9f4) + 0x54))();
        dVar1 = (double)fVar10;
        puStack_50 = SUB84(dVar1,0);
        uStack_4c._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
        uStack_4c._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
        puStack_58 = (undefined1 *)0x1a44c1d;
        fVar13 = in_ST5;
        puStack_54 = &stack0xfffffffc;
        D_IrsaliyeU_GMAciklamaBul(&puStack_70);
        puStack_54 = puStack_70;
        puStack_58 = &UNK_01a4614c;
        puStack_5c = (undefined4 *)0x1a44c37;
        (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&puStack_78);
        puStack_5c = (undefined4 *)0x1a44c47;
        System__UStrCat3(&puStack_74,&UNK_01a4615c,puStack_78);
        puStack_5c = puStack_74;
        puStack_60 = (undefined1 *)0x1a44c58;
        puStack_60 = (undefined1 *)(**(code **)(**(int **)(iStack_8 + 0x9b8) + 100))();
        puStack_64 = (undefined4 *)0x0;
        puStack_68 = (undefined1 *)0x0;
        uStack_6c = 0;
        puStack_70 = (undefined1 *)0x1a44c6f;
        (**(code **)(**(int **)(iStack_8 + 0x9f0) + 0x74))(*(int **)(iStack_8 + 0x9f0),&puStack_7c);
        puStack_70 = puStack_7c;
        puStack_74 = (undefined4 *)0x1a44c83;
        (**(code **)(**(int **)(iStack_8 + 0x9e8) + 0x74))(*(int **)(iStack_8 + 0x9e8),&puStack_80);
        puVar4 = puStack_70;
        puStack_70 = (undefined1 *)0x1a44c91;
        GMGenelU_GMTempFisAktar(3,puStack_80,puVar4);
        puStack_70 = (undefined1 *)0x1a44c9e;
        fVar10 = in_ST2;
        in_ST2 = in_ST4;
        in_ST4 = in_ST6;
        in_ST6 = fVar13;
        (**(code **)(**(int **)(iStack_8 + 0xac4) + 0x5c))();
        puStack_3c = SUB104(fVar11,0);
        puStack_38 = (undefined4 *)((unkuint10)fVar11 >> 0x20);
        uStack_34._0_2_ = (ushort)((unkuint10)fVar11 >> 0x40);
        puStack_70 = (undefined1 *)0x1a44ca9;
        in_ST7 = in_ST6;
        cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
        if (cVar6 == '\x01') {
          puStack_70 = (undefined1 *)(uint)(ushort)uStack_34;
          puStack_74 = puStack_38;
          puStack_78 = puStack_3c;
          puStack_7c = (undefined1 *)0x0;
          puStack_80 = (undefined4 *)0x0;
          puStack_84 = (undefined *)0x0;
          uStack_88 = 0;
          puStack_8c = (undefined1 *)0x0;
          uStack_90 = 0;
          puStack_94 = (undefined1 *)0x0;
          uStack_98 = 0;
          uStack_9c = 0;
          uStack_a0 = 0;
          puStack_a4 = (undefined4 *)0x0;
          puStack_a8 = (undefined4 *)0x0;
          puStack_ac = (undefined4 *)0x1;
          uStack_b0 = 0;
          puStack_b4 = (undefined1 *)0x0;
          uStack_b8 = 0;
          puStack_bc = (undefined *)0x0;
          uStack_c0 = 1;
          iStack_c4 = 0;
          puStack_c8 = (undefined1 *)0x1a44cf0;
          piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a46174);
          puStack_c8 = (undefined1 *)0x1a44cf8;
          (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_84);
          puStack_c8 = puStack_84;
          puStack_cc = (undefined4 *)0x1a44d0c;
          Genel__(&UNK_01a4619c,&uStack_88);
          puVar4 = puStack_c8;
          puStack_c8 = (undefined1 *)0x1a44d1c;
          GMGenelU_GMTempHrkAktar(puVar4,uStack_88,CONCAT22(extraout_var_00,1));
        }
        else {
          puStack_70 = (undefined1 *)0x1a44d28;
          cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
          if (cVar6 == '\x05') {
            puStack_70 = (undefined1 *)0x0;
            puStack_74 = (undefined4 *)0x0;
            puStack_78 = (undefined *)0x0;
            puStack_7c = (undefined1 *)(uint)(ushort)uStack_34;
            puStack_80 = puStack_38;
            puStack_84 = puStack_3c;
            uStack_88 = 0;
            puStack_8c = (undefined1 *)0x0;
            uStack_90 = 0;
            puStack_94 = (undefined1 *)0x0;
            uStack_98 = 0;
            uStack_9c = 0;
            uStack_a0 = 0;
            puStack_a4 = (undefined4 *)0x0;
            puStack_a8 = (undefined4 *)0x0;
            puStack_ac = (undefined4 *)0x1;
            uStack_b0 = 0;
            puStack_b4 = (undefined1 *)0x0;
            uStack_b8 = 0;
            puStack_bc = (undefined *)0x0;
            uStack_c0 = 1;
            iStack_c4 = 0;
            puStack_c8 = (undefined1 *)0x1a44d6f;
            piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a46174);
            puStack_c8 = (undefined1 *)0x1a44d7a;
            (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_8c);
            puStack_c8 = puStack_8c;
            puStack_cc = (undefined4 *)0x1a44d91;
            Genel__(&UNK_01a4619c,&uStack_90);
            puVar4 = puStack_c8;
            puStack_c8 = (undefined1 *)0x1a44da1;
            GMGenelU_GMTempHrkAktar(puVar4,uStack_90,CONCAT22(extraout_var_01,2));
          }
          else {
            puStack_70 = (undefined1 *)0x1a44dad;
            cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
            if (cVar6 == '\x02') {
              puStack_70 = (undefined1 *)0x0;
              puStack_74 = (undefined4 *)0x0;
              puStack_78 = (undefined *)0x0;
              puStack_7c = (undefined1 *)(uint)(ushort)uStack_34;
              puStack_80 = puStack_38;
              puStack_84 = puStack_3c;
              uStack_88 = 0;
              puStack_8c = (undefined1 *)0x0;
              uStack_90 = 0;
              puStack_94 = (undefined1 *)0x0;
              uStack_98 = 0;
              uStack_9c = 0;
              uStack_a0 = 0;
              puStack_a4 = (undefined4 *)0x0;
              puStack_a8 = (undefined4 *)0x0;
              puStack_ac = (undefined4 *)0x1;
              uStack_b0 = 0;
              puStack_b4 = (undefined1 *)0x0;
              uStack_b8 = 0;
              puStack_bc = (undefined *)0x0;
              uStack_c0 = 1;
              iStack_c4 = 0;
              puStack_c8 = (undefined1 *)0x1a44df4;
              piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a461ec);
              puStack_c8 = (undefined1 *)0x1a44dff;
              (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_94);
              puStack_c8 = puStack_94;
              puStack_cc = (undefined4 *)0x1a44e16;
              Genel__(&UNK_01a46214,&uStack_98);
              puVar4 = puStack_c8;
              puStack_c8 = (undefined1 *)0x1a44e26;
              GMGenelU_GMTempHrkAktar(puVar4,uStack_98,CONCAT22(extraout_var_02,2));
            }
            else {
              puStack_70 = (undefined1 *)0x1a44e32;
              cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
              if (cVar6 == '\x04') {
                puStack_c8 = (undefined1 *)(uint)(ushort)uStack_34;
                puStack_cc = puStack_38;
                puStack_d0 = puStack_3c;
                uStack_d8 = 0.0;
                uStack_e0 = 0.0;
                uStack_e4 = 0;
                uStack_e2 = 0;
                uStack_e8 = 0;
                uStack_ec = 0;
                uStack_f0 = 0;
                uStack_ee = 0;
                uStack_f4 = 0;
                uStack_f8 = 0;
                uStack_fc = 0;
                uStack_fa = 0;
                uStack_100 = 0;
                uStack_104 = 1;
                uStack_108 = 0;
                uStack_10c = 0;
                uStack_110 = 0;
                uStack_114 = 0;
                uStack_118 = 1;
                uStack_11c = 0;
                uStack_120 = 0x1a44e79;
                piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(iStack_8 + 0xd44),&UNK_01a461ec);
                uStack_120 = 0x1a44e84;
                (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_9c);
                uStack_120 = uStack_9c;
                uStack_124 = 0x1a44e9b;
                Genel__(&UNK_01a46214,&uStack_a0);
                uVar9 = uStack_120;
                uStack_120 = 0x1a44eab;
                GMGenelU_GMTempHrkAktar(uVar9,uStack_a0,CONCAT22(extraout_var_03,1));
              }
            }
          }
        }
        puStack_c8 = (undefined1 *)0x1a44eb5;
        System__UStrLAsg(&puStack_10,0);
        iVar7 = *(int *)(iStack_8 + 0xb88);
        puStack_c8 = (undefined1 *)0x1a44ec4;
        TDataSet_DisableControls(iVar7);
        puStack_c8 = (undefined1 *)0x1a44ecb;
        TDataSet_First(iVar7);
        puStack_c8 = (undefined1 *)0x1a44ed5;
        System__UStrLAsg(&stack0xffffffec,0);
        puStack_c8 = (undefined1 *)0x1a44edf;
        System__UStrLAsg(&stack0xffffffe8,0);
        while (*(char *)(iVar7 + 0xa5) == '\0') {
          puStack_cc = (undefined4 *)0x1a44eea;
          puStack_c8 = &stack0xfffffffc;
          cVar6 = D_IrsaliyeU_AsortiMi();
          puVar4 = puStack_c8;
          if (cVar6 == '\0') {
            puStack_c8 = (undefined1 *)0x1a44f58;
            piVar8 = (int *)TDataSet_FieldByName(iVar7,&UNK_01a46274,puVar4);
            puStack_c8 = (undefined1 *)0x1a44f5d;
            (**(code **)(*piVar8 + 0x5c))();
            bVar2 = (float10)0.0 < fVar10;
            fVar10 = in_ST1;
            fVar11 = in_ST2;
            fVar13 = in_ST3;
            fVar12 = in_ST4;
            fVar14 = in_ST5;
            fVar15 = in_ST6;
            fVar16 = in_ST7;
            if (bVar2) {
              puStack_cc = (undefined4 *)0x1a44f78;
              fVar17 = in_ST7;
              piVar8 = (int *)TDataSet_FieldByName(iVar7,&UNK_01a46274);
              puStack_cc = (undefined4 *)0x1a44f83;
              (**(code **)(*piVar8 + 0x74))(piVar8,&puStack_a8);
              puStack_cc = puStack_a8;
              puStack_d0 = &UNK_01a46264;
              uStack_d8 = (double)CONCAT44(0x1a44f9b,(undefined4)uStack_d8);
              System__UStrCatN(&stack0xffffffec,3);
              fVar10 = in_ST1;
              fVar11 = in_ST2;
              fVar13 = in_ST3;
              fVar12 = in_ST4;
              fVar14 = in_ST5;
              fVar15 = in_ST6;
              fVar16 = in_ST7;
              in_ST7 = fVar17;
            }
          }
          else {
            puStack_c8 = (undefined1 *)0x1a44efc;
            TDataSet_First(*(undefined4 *)(iStack_8 + 0xd4c));
            while (fVar11 = in_ST1, fVar13 = in_ST2, fVar12 = in_ST3, fVar14 = in_ST4,
                  fVar15 = in_ST5, fVar16 = in_ST6,
                  *(char *)(*(int *)(iStack_8 + 0xd4c) + 0xa5) == '\0') {
              puStack_cc = (undefined4 *)0x1a44f14;
              (**(code **)(**(int **)(iStack_8 + 0xde8) + 0x74))
                        (*(int **)(iStack_8 + 0xde8),&puStack_a4);
              puStack_cc = puStack_a4;
              puStack_d0 = &UNK_01a46264;
              uStack_d8 = (double)CONCAT44(0x1a44f2c,(undefined4)uStack_d8);
              System__UStrCatN(&stack0xffffffec,3);
              uStack_d8 = (double)CONCAT44(0x1a44f39,(undefined4)uStack_d8);
              TDataSet_Next(*(undefined4 *)(iStack_8 + 0xd4c));
            }
          }
          puStack_c8 = (undefined1 *)0x1a44fa0;
          cVar6 = AnaFormU_DepoKullan();
          in_ST1 = fVar11;
          in_ST2 = fVar13;
          in_ST3 = fVar12;
          in_ST4 = fVar14;
          in_ST5 = fVar15;
          in_ST6 = fVar16;
          if (cVar6 != '\0') {
            puStack_cc = (undefined4 *)0x1a44fb3;
            piVar8 = (int *)TDataSet_FieldByName(iVar7,&UNK_01a46298);
            puStack_cc = (undefined4 *)0x1a44fbe;
            (**(code **)(*piVar8 + 0x74))(piVar8,&uStack_b0);
            puStack_cc = (undefined4 *)0x1a44fcf;
            SysUtils_QuotedStr(uStack_b0,&puStack_ac);
            puStack_cc = puStack_ac;
            puStack_d0 = &UNK_01a46264;
            uStack_d8 = (double)CONCAT44(0x1a44fe7,(undefined4)uStack_d8);
            System__UStrCatN(&stack0xffffffe8,3);
            in_ST1 = fVar11;
            in_ST2 = fVar13;
            in_ST3 = fVar12;
            in_ST4 = fVar14;
            in_ST5 = fVar15;
            in_ST6 = fVar16;
          }
          puStack_c8 = (undefined1 *)0x1a44fee;
          TDataSet_Next(iVar7);
        }
        puStack_c8 = (undefined1 *)0x1a45000;
        cVar6 = AnaFormU_DepoKullan();
        if (cVar6 != '\0') {
          puStack_c8 = (undefined1 *)0x1a4500f;
          cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
          if (cVar6 == '\x03') {
            puStack_c8 = (undefined1 *)0x1a45026;
            (**(code **)(**(int **)(iStack_8 + 0xb34) + 0x74))
                      (*(int **)(iStack_8 + 0xb34),&uStack_b8);
            puStack_c8 = (undefined1 *)0x1a45037;
            SysUtils_QuotedStr(uStack_b8,&puStack_b4);
            puStack_c8 = puStack_b4;
            puStack_cc = (undefined4 *)&UNK_01a46264;
            puStack_d0 = (undefined1 *)0x1a45055;
            (**(code **)(**(int **)(iStack_8 + 0xb40) + 0x74))
                      (*(int **)(iStack_8 + 0xb40),&uStack_c0);
            puStack_d0 = (undefined1 *)0x1a45066;
            SysUtils_QuotedStr(uStack_c0,&puStack_bc);
            puStack_d0 = puStack_bc;
            uStack_d8._4_4_ = &UNK_01a46264;
            uStack_d8._0_4_ = 0x1a4507e;
            System__UStrCatN(&stack0xffffffe8,4);
            uStack_d8 = (double)CONCAT44(uStack_d8._4_4_,0x1a4508b);
            System__UStrLAsg(&puStack_10,&UNK_01a462b8);
          }
        }
        uVar9 = 0;
        if (unaff_EBX != 0) {
          uVar9 = *(undefined4 *)(unaff_EBX + -4);
        }
        puStack_c8 = (undefined1 *)0x1a450a5;
        System__UStrDelete(&stack0xffffffec,uVar9,1);
        uVar9 = 0;
        if (unaff_ESI != (undefined1 *)0x0) {
          uVar9 = *(undefined4 *)(unaff_ESI + -4);
        }
        puStack_c8 = (undefined1 *)0x1a450bf;
        System__UStrDelete(&stack0xffffffe8,uVar9,1);
        puStack_c8 = (undefined1 *)0x1a450c6;
        TDataSet_EnableControls(iVar7);
        puStack_c8 = (undefined1 *)0x1a450d4;
        SysUtils_Trim(puStack_10,&iStack_c4);
        if (iStack_c4 == 0) {
          puStack_c8 = (undefined1 *)0x1a450ed;
          (**(code **)(**(int **)(iStack_8 + 0xb24) + 0x74))
                    (*(int **)(iStack_8 + 0xb24),&puStack_10);
        }
        puStack_cc = puStack_10;
        puStack_d0 = (undefined1 *)0x1a4510d;
        puStack_c8 = unaff_ESI;
        TD_Stok_StokHesapKoduSQLCalistir(*_DAT_026cffa8,*(undefined4 *)(iStack_c + 0xc0),unaff_EBX);
        puStack_d0 = (undefined1 *)0x1a4511a;
        TDataSet_DisableControls(*(undefined4 *)(iStack_8 + 0xb88));
        puStack_d0 = (undefined1 *)0x1a45127;
        TDataSet_First(*(undefined4 *)(iStack_8 + 0xb88));
        while (*(char *)(*(int *)(iStack_8 + 0xb88) + 0xa5) == '\0') {
          puStack_d0 = (undefined1 *)0x1a45130;
          cVar6 = TK_IrsaliyeF_GetFormDurumu(iStack_8);
          if (cVar6 == '\x03') {
            uStack_d8 = (double)CONCAT44(0x1a45143,(undefined4)uStack_d8);
            puStack_d0 = &stack0xfffffffc;
            D_IrsaliyeU_GMHrkEkleTransfer();
          }
          else {
            uStack_d8 = (double)CONCAT44(0x1a4513a,(undefined4)uStack_d8);
            puStack_d0 = &stack0xfffffffc;
            D_IrsaliyeU_GMHrkEkle();
          }
          puStack_d0 = (undefined1 *)0x1a45151;
          TDataSet_Next(*(undefined4 *)(iStack_8 + 0xb88));
        }
        puStack_d0 = (undefined1 *)0x1a4516f;
        TDataSet_EnableControls(*(undefined4 *)(iStack_8 + 0xb88));
        puStack_d0 = (undefined1 *)0x1a4517c;
        TDataSet_First(*(undefined4 *)(iStack_8 + 0xd98));
        while (*(char *)(*(int *)(iStack_8 + 0xd98) + 0xa5) == '\0') {
          puStack_d0 = (undefined1 *)0x1a4518e;
          (**(code **)(**(int **)(iStack_8 + 0xd9c) + 0x5c))();
          bVar2 = (float10)0.0 < fVar10;
          fVar10 = in_ST1;
          fVar11 = in_ST2;
          fVar13 = in_ST3;
          fVar12 = in_ST4;
          fVar14 = in_ST5;
          fVar15 = in_ST6;
          fVar16 = in_ST7;
          if (bVar2) {
            uStack_d8 = (double)CONCAT44(0x1a451a8,(undefined4)uStack_d8);
            fVar10 = in_ST7;
            puStack_d0 = &stack0xfffffffc;
            (**(code **)(**(int **)(iStack_8 + 0x11e0) + 0x5c))();
            uStack_d8 = (double)in_ST1;
            uStack_e0 = (double)CONCAT44(0x1a451bc,(undefined4)uStack_e0);
            fVar13 = in_ST7;
            (**(code **)(**(int **)(iStack_8 + 0xda4) + 0x5c))();
            uStack_e0 = (double)in_ST2;
            uStack_e4 = 0x51d0;
            uStack_e2 = 0x1a4;
            fVar12 = fVar13;
            (**(code **)(**(int **)(iStack_8 + 0x11e0) + 0x5c))();
            fVar11 = (float10)0.0;
            uStack_e4 = 0x51e2;
            uStack_e2 = 0x1a4;
            fVar14 = fVar12;
            Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var,
                                                     (ushort)(in_ST3 < fVar11) << 8 |
                                                     (ushort)(NAN(in_ST3) || NAN(fVar11)) << 10 |
                                                     (ushort)(in_ST3 == fVar11) << 0xe) >> 8),
                                     in_ST3 < fVar11 == 0 && (in_ST3 == fVar11) == 0));
            uStack_ec = SUB104(in_ST4,0);
            uStack_e8 = (undefined4)((unkuint10)in_ST4 >> 0x20);
            uStack_e4 = (undefined2)((unkuint10)in_ST4 >> 0x40);
            uStack_f0 = 0x51f6;
            uStack_ee = 0x1a4;
            fVar15 = fVar14;
            (**(code **)(**(int **)(iStack_8 + 0x11fc) + 0x5c))();
            uStack_f8 = SUB104(in_ST5,0);
            uStack_f4 = (undefined4)((unkuint10)in_ST5 >> 0x20);
            uStack_f0 = (undefined2)((unkuint10)in_ST5 >> 0x40);
            uStack_fc = 0x520a;
            uStack_fa = 0x1a4;
            fVar16 = fVar15;
            (**(code **)(**(int **)(iStack_8 + 0x1200) + 0x5c))();
            uStack_104 = SUB104(in_ST6,0);
            uStack_100 = (undefined4)((unkuint10)in_ST6 >> 0x20);
            uStack_fc = (undefined2)((unkuint10)in_ST6 >> 0x40);
            uStack_108 = 0x1a45218;
            fVar17 = fVar16;
            D_IrsaliyeU_GMKDVAktar(0);
            fVar11 = in_ST7;
            in_ST7 = fVar17;
          }
          in_ST6 = fVar16;
          in_ST5 = fVar15;
          in_ST4 = fVar14;
          in_ST3 = fVar12;
          in_ST2 = fVar13;
          in_ST1 = fVar11;
          puStack_d0 = (undefined1 *)0x1a45226;
          TDataSet_Next(*(undefined4 *)(iStack_8 + 0xd98));
        }
        uStack_d8 = (double)CONCAT44(0x1a45241,(undefined4)uStack_d8);
        puStack_d0 = &stack0xfffffffc;
        D_IrsaliyeU_GMYuvarlamaAktar();
      }
    }
LAB_01a45242:
    uStack_34._0_2_ = 0x525d;
    uStack_34._2_2_ = 0x1a4;
    iVar7 = (**(code **)(**(int **)(*(int *)(*(int *)(*_DAT_026ce3fc + 0x48) + 0x3a0) + 0x2a0) +
                        0x14))();
    if (0 < iVar7) {
      uStack_34._0_2_ = 0x5273;
      uStack_34._2_2_ = 0x1a4;
      (**(code **)(**(int **)(*_DAT_026ce3fc + 0x48) + 0x110))();
      goto LAB_01a45f36;
    }
    uStack_34._0_2_ = 0x528e;
    uStack_34._2_2_ = 0x1a4;
    (**(code **)(**(int **)(*_DAT_026cf018 + 0x274) + 0x44))();
    uStack_34._0_2_ = 0x52a1;
    uStack_34._2_2_ = 0x1a4;
    (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&puStack_cc);
    uStack_34._0_2_ = 0x52b7;
    uStack_34._2_2_ = 0x1a4;
    System__UStrCat3(&puStack_c8,&UNK_01a4615c,puStack_cc);
    uStack_34._0_2_ = 0x52c4;
    uStack_34._2_2_ = 0x1a4;
    GMGenelU_GMYevmiyeFisSil(1,puStack_c8);
    uStack_34._0_2_ = 0x52c9;
    uStack_34._2_2_ = 0x1a4;
    GMGenelU_GMTempToSList();
  }
  if (*(char *)(*(int *)(iStack_8 + 0x9b0) + 0xa1) == '\x02') {
    uStack_30 = (double)CONCAT44(0x1a452eb,(undefined4)uStack_30);
    iVar7 = (**(code **)(**(int **)(iStack_8 + 0xb0c) + 100))();
    if (iVar7 == 0) {
      uStack_30 = (double)CONCAT44(0x1a452f8,(undefined4)uStack_30);
      cVar6 = AnaFormU_ManuelYaslandirma();
      if (cVar6 != '\0') {
        uStack_30._4_4_ = &puStack_d0;
        uStack_30._0_4_ = 0x1a4531a;
        (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&uStack_e4);
        uStack_30._0_4_ = 0x1a45330;
        System__UStrCat3(&uStack_e0,&UNK_01a4615c,CONCAT22(uStack_e2,uStack_e4));
        uStack_30._0_4_ = 0x1a45341;
        SysUtils_QuotedStr((undefined4)uStack_e0,(int)&uStack_e0 + 4);
        uStack_d8._0_5_ = CONCAT14(0x11,uStack_e0._4_4_);
        uStack_30._0_4_ = 0x1a45366;
        SysUtils_Format(&UNK_01a462cc,&uStack_d8,0);
        uStack_30._0_4_ = 0x1a45379;
        (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),puStack_d0)
        ;
        uStack_30 = (double)CONCAT44(uStack_30._4_4_,&uStack_e8);
        uStack_34._0_2_ = 0x5393;
        uStack_34._2_2_ = 0x1a4;
        (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&uStack_f4);
        uStack_34._0_2_ = 0x53a9;
        uStack_34._2_2_ = 0x1a4;
        System__UStrCat3(&uStack_f0,&UNK_01a4615c,uStack_f4);
        uStack_34._0_2_ = 0x53ba;
        uStack_34._2_2_ = 0x1a4;
        SysUtils_QuotedStr(CONCAT22(uStack_ee,uStack_f0),&uStack_ec);
        uStack_d8._0_5_ = CONCAT14(0x11,uStack_ec);
        uStack_34._0_2_ = 0x53df;
        uStack_34._2_2_ = 0x1a4;
        SysUtils_Format(&UNK_01a463a8,&uStack_d8,0);
        uStack_34._0_2_ = 0x53f2;
        uStack_34._2_2_ = 0x1a4;
        (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_e8);
      }
      uStack_30 = (double)CONCAT44(0x1a45405,(undefined4)uStack_30);
      (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&uStack_104);
      uStack_30 = (double)CONCAT44(0x1a4541b,(undefined4)uStack_30);
      System__UStrCat3(&uStack_100,&UNK_01a4615c,uStack_104);
      uStack_30 = (double)CONCAT44(0x1a4542c,(undefined4)uStack_30);
      SysUtils_QuotedStr(uStack_100,&uStack_fc);
      uStack_30 = (double)CONCAT44(0x1a45442,(undefined4)uStack_30);
      System__UStrCat3(&uStack_f8,&UNK_01a46484,CONCAT22(uStack_fa,uStack_fc));
      uStack_30 = (double)CONCAT44(0x1a45455,(undefined4)uStack_30);
      (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_f8);
      uStack_30 = (double)CONCAT44(0x1a45468,(undefined4)uStack_30);
      (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&uStack_114);
      uStack_30 = (double)CONCAT44(0x1a4547e,(undefined4)uStack_30);
      System__UStrCat3(&uStack_110,&UNK_01a4615c,uStack_114);
      uStack_30 = (double)CONCAT44(0x1a4548f,(undefined4)uStack_30);
      SysUtils_QuotedStr(uStack_110,&uStack_10c);
      uStack_30 = (double)CONCAT44(0x1a454a5,(undefined4)uStack_30);
      System__UStrCat3(&uStack_108,&UNK_01a464dc,uStack_10c);
      uStack_30 = (double)CONCAT44(0x1a454b8,(undefined4)uStack_30);
      (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_108);
      uStack_30 = (double)CONCAT44(0x1a454c9,(undefined4)uStack_30);
      cVar6 = TAsWolvoxGenelCmp_LisansKontrolGet(*_DAT_026cdad8,0x10);
      if (cVar6 != '\0') {
        uStack_30 = (double)CONCAT44(0x1a454e0,(undefined4)uStack_30);
        (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&uStack_124);
        uStack_30 = (double)CONCAT44(0x1a454f6,(undefined4)uStack_30);
        System__UStrCat3(&uStack_120,&UNK_01a4615c,uStack_124);
        uStack_30 = (double)CONCAT44(0x1a45507,(undefined4)uStack_30);
        SysUtils_QuotedStr(uStack_120,&uStack_11c);
        uStack_30 = (double)CONCAT44(0x1a4551d,(undefined4)uStack_30);
        System__UStrCat3(&uStack_118,&UNK_01a46534,uStack_11c);
        uStack_30 = (double)CONCAT44(0x1a45530,(undefined4)uStack_30);
        (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_118)
        ;
      }
    }
    uStack_30 = (double)CONCAT44(0x1a45543,(undefined4)uStack_30);
    (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&uStack_12c);
    uStack_30 = (double)CONCAT44(0x1a45559,(undefined4)uStack_30);
    System__UStrCat3(&uStack_128,&UNK_01a46584,uStack_12c);
    uStack_30 = (double)CONCAT44(0x1a4556c,(undefined4)uStack_30);
    (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_128);
  }
  uStack_30 = (double)CONCAT44(0x1a45579,(undefined4)uStack_30);
  iVar7 = (**(code **)(**(int **)(iStack_8 + 0xa68) + 100))();
  fVar11 = in_ST3;
  if (iVar7 == 1) {
    uStack_30 = (double)CONCAT44(0x1a4558d,(undefined4)uStack_30);
    iVar7 = (**(code **)(**(int **)(iStack_8 + 0xb10) + 100))();
    fVar11 = in_ST3;
    if (iVar7 != 1) {
      uStack_30 = (double)CONCAT44(0x1a455a1,(undefined4)uStack_30);
      iVar7 = (**(code **)(**(int **)(iStack_8 + 0xb0c) + 100))();
      fVar11 = in_ST3;
      if (iVar7 == 0) {
        uStack_30 = (double)CONCAT44(0x1a455b3,(undefined4)uStack_30);
        TD_Irsaliye_CariHrkAktar(iStack_c,iStack_8);
        uStack_30 = (double)CONCAT44(0x1a455c4,(undefined4)uStack_30);
        cVar6 = TAsWolvoxGenelCmp_LisansKontrolGet(*_DAT_026cdad8,0x11);
        fVar11 = in_ST3;
        if (cVar6 != '\0') {
          uStack_30 = (double)CONCAT44(0x1a455d9,(undefined4)uStack_30);
          iVar7 = (**(code **)(**(int **)(iStack_8 + 0xa84) + 100))();
          fVar11 = in_ST3;
          if (iVar7 != 0) {
            uStack_30 = (double)CONCAT44(0x1a455ee,(undefined4)uStack_30);
            iVar7 = (**(code **)(**(int **)(iStack_8 + 0xa84) + 100))();
            fVar13 = in_ST1;
            fVar12 = in_ST2;
            fVar11 = in_ST3;
            if (iVar7 == 1) {
              uStack_30 = (double)CONCAT44(0x1a45602,(undefined4)uStack_30);
              fVar11 = in_ST4;
              in_ST4 = in_ST5;
              in_ST5 = in_ST6;
              in_ST6 = in_ST7;
              (**(code **)(**(int **)(iStack_8 + 0xa8c) + 0x5c))();
              bVar2 = (float10)0.0 < fVar10;
              fVar10 = in_ST1;
              fVar13 = in_ST2;
              fVar12 = in_ST3;
              in_ST7 = in_ST6;
              if (bVar2) {
                uStack_30 = (double)CONCAT44(0x1a4561b,(undefined4)uStack_30);
                fVar13 = in_ST6;
                uVar9 = (**(code **)(**(int **)(iStack_8 + 0xa8c) + 0x68))();
                uStack_30 = (double)CONCAT44(extraout_EDX,uVar9);
                uStack_34._0_2_ = 0x562a;
                uStack_34._2_2_ = 0x1a4;
                fVar10 = fVar11;
                fVar11 = in_ST6;
                (**(code **)(**(int **)(iStack_8 + 0xa90) + 0x5c))();
                uStack_d8 = (double)in_ST1;
                uStack_34._0_2_ = 0x563e;
                uStack_34._2_2_ = 0x1a4;
                in_ST1 = in_ST4;
                in_ST4 = fVar13;
                (**(code **)(**(int **)(iStack_8 + 0xa9c) + 0x5c))();
                in_ST2 = in_ST2 + (float10)uStack_d8;
                puStack_3c = SUB104(in_ST2,0);
                puStack_38 = (undefined4 *)((unkuint10)in_ST2 >> 0x20);
                uStack_34._0_2_ = (ushort)((unkuint10)in_ST2 >> 0x40);
                fVar12 = (float10)*_DAT_026d0dd4;
                puStack_48 = SUB104(fVar12,0);
                puStack_44 = (undefined1 *)((unkuint10)fVar12 >> 0x20);
                uStack_40._0_2_ = (undefined2)((unkuint10)fVar12 >> 0x40);
                uStack_4c._0_2_ = 0x5667;
                uStack_4c._2_2_ = 0x1a4;
                in_ST2 = in_ST5;
                in_ST5 = fVar13;
                in_ST6 = fVar13;
                TAsGenelCmp_SayiYuvarla(*_DAT_026cdad8,0);
                puStack_54 = SUB104(in_ST3,0);
                puStack_50 = (undefined1 *)((unkuint10)in_ST3 >> 0x20);
                uStack_4c._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
                puStack_58 = (undefined *)0x1a45678;
                in_ST7 = in_ST6;
                TD_Irsaliye_CariHrkAktarPaz(iStack_c,iStack_8);
                goto LAB_01a458a5;
              }
            }
            in_ST2 = fVar12;
            in_ST1 = fVar13;
            uStack_30 = (double)CONCAT44(0x1a4568a,(undefined4)uStack_30);
            iVar7 = (**(code **)(**(int **)(iStack_8 + 0xa84) + 100))();
            if (iVar7 == 2) {
              uStack_30 = (double)CONCAT44(0x1a456a5,(undefined4)uStack_30);
              (**(code **)(**(int **)(iStack_8 + 0xe58) + 0x1a8))(*(int **)(iStack_8 + 0xe58),1);
              uStack_30 = (double)CONCAT44(0x1a456b2,(undefined4)uStack_30);
              TJvMemoryData_EmptyTable(*(undefined4 *)(iStack_8 + 0xe58));
              iVar7 = *(int *)(iStack_8 + 0xb88);
              puStack_28 = *(undefined **)(iVar7 + 0x13c);
              *(undefined4 *)(iVar7 + 0x138) = 0;
              *(undefined4 *)(iVar7 + 0x13c) = 0;
              uStack_30 = (double)CONCAT44(0x1a456df,SUB84(uStack_30,0));
              TDataSet_DisableControls();
              uStack_30 = (double)CONCAT44(0x1a456ec,(undefined4)uStack_30);
              TDataSet_First(*(undefined4 *)(iStack_8 + 0xb88));
              while (*(char *)(*(int *)(iStack_8 + 0xb88) + 0xa5) == '\0') {
                uStack_30._4_4_ = (undefined1 **)0x0;
                uStack_30._0_4_ = 0x1a45706;
                uVar9 = (**(code **)(**(int **)(iStack_8 + 0xc60) + 0x68))();
                uStack_30 = (double)CONCAT44(uStack_30._4_4_,extraout_EDX_00);
                uStack_34._0_2_ = (ushort)uVar9;
                uStack_34._2_2_ = (undefined2)((uint)uVar9 >> 0x10);
                puStack_38 = (undefined4 *)0x1a45713;
                Variants__VarFromInt64(auStack_13c);
                puStack_38 = (undefined4 *)0x1a4572e;
                cVar6 = (**(code **)(**(int **)(iStack_8 + 0xe58) + 0x298))
                                  (*(int **)(iStack_8 + 0xe58),&UNK_01a465e8,auStack_13c);
                if (cVar6 == '\0') {
                  puStack_38 = (undefined4 *)0x1a4574e;
                  TDataSet_Append(*(undefined4 *)(iStack_8 + 0xe58));
                }
                else {
                  puStack_38 = (undefined4 *)0x1a4573f;
                  TDataSet_Edit(*(undefined4 *)(iStack_8 + 0xe58));
                }
                puStack_38 = (undefined4 *)0x1a4575b;
                puStack_3c = (undefined *)(**(code **)(**(int **)(iStack_8 + 0xc60) + 0x68))();
                uStack_40._0_2_ = 0x576d;
                uStack_40._2_2_ = 0x1a4;
                puStack_38 = extraout_EDX_01;
                (**(code **)(**(int **)(iStack_8 + 0xe5c) + 0xd8))();
                uStack_40._0_2_ = 0x577a;
                uStack_40._2_2_ = 0x1a4;
                (**(code **)(**(int **)(iStack_8 + 0xe60) + 0x5c))();
                uStack_d8 = (double)fVar10;
                uStack_40._0_2_ = 0x578e;
                uStack_40._2_2_ = 0x1a4;
                fVar10 = fVar11;
                fVar11 = in_ST6;
                fVar13 = in_ST7;
                (**(code **)(**(int **)(iStack_8 + 0xc64) + 0x5c))();
                fStack_148 = in_ST1 + (float10)uStack_d8;
                uStack_40._0_2_ = 0x57a8;
                uStack_40._2_2_ = 0x1a4;
                in_ST1 = in_ST4;
                in_ST4 = in_ST7;
                (**(code **)(**(int **)(iStack_8 + 0xc70) + 0x5c))();
                dVar1 = (double)(fStack_148 + in_ST2);
                puStack_44 = SUB84(dVar1,0);
                uStack_40._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
                uStack_40._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
                puStack_48 = (undefined4 *)0x1a457c7;
                in_ST6 = fVar13;
                in_ST7 = fVar13;
                (**(code **)(**(int **)(iStack_8 + 0xe60) + 0xcc))();
                puStack_48 = (undefined4 *)0x1a457d7;
                (**(code **)(**(int **)(iStack_8 + 0xe58) + 0x2a4))();
                puStack_48 = (undefined4 *)0x1a457e4;
                TDataSet_Next(*(undefined4 *)(iStack_8 + 0xb88));
                in_ST2 = in_ST5;
                in_ST5 = fVar13;
              }
              iVar7 = *(int *)(iStack_8 + 0xb88);
              *(undefined1 ***)(iVar7 + 0x138) = uStack_30._4_4_;
              *(undefined **)(iVar7 + 0x13c) = puStack_28;
              uStack_30 = (double)CONCAT44(0x1a45818,(undefined4)uStack_30);
              TDataSet_EnableControls();
              uStack_30 = (double)CONCAT44(0x1a45825,(undefined4)uStack_30);
              TDataSet_First(*(undefined4 *)(iStack_8 + 0xb88));
              uStack_30 = (double)CONCAT44(0x1a45832,(undefined4)uStack_30);
              TDataSet_First(*(undefined4 *)(iStack_8 + 0xe58));
              while (*(char *)(*(int *)(iStack_8 + 0xe58) + 0xa5) == '\0') {
                uStack_30 = (double)CONCAT44(0x1a45841,(undefined4)uStack_30);
                (**(code **)(**(int **)(iStack_8 + 0xe60) + 0x5c))();
                bVar2 = (float10)0.0 < fVar10;
                fVar10 = in_ST1;
                fVar13 = in_ST2;
                fVar12 = fVar11;
                fVar14 = in_ST4;
                fVar15 = in_ST5;
                fVar16 = in_ST6;
                fVar17 = in_ST7;
                if (bVar2) {
                  uStack_30 = (double)CONCAT44(0x1a4585a,(undefined4)uStack_30);
                  uVar9 = (**(code **)(**(int **)(iStack_8 + 0xe5c) + 0x68))();
                  uStack_30 = (double)CONCAT44(extraout_EDX_02,uVar9);
                  uStack_34._0_2_ = 0x5869;
                  uStack_34._2_2_ = 0x1a4;
                  fVar10 = in_ST2;
                  (**(code **)(**(int **)(iStack_8 + 0xe60) + 0x5c))();
                  puStack_3c = SUB104(in_ST1,0);
                  puStack_38 = (undefined4 *)((unkuint10)in_ST1 >> 0x20);
                  uStack_34._0_2_ = (ushort)((unkuint10)in_ST1 >> 0x40);
                  uStack_40._0_2_ = 0x587a;
                  uStack_40._2_2_ = 0x1a4;
                  fVar18 = fVar17;
                  TD_Irsaliye_CariHrkAktarPaz(iStack_c,iStack_8);
                  fVar13 = fVar11;
                  fVar12 = in_ST4;
                  fVar14 = in_ST5;
                  fVar15 = in_ST6;
                  fVar16 = in_ST7;
                  in_ST7 = fVar18;
                }
                in_ST6 = fVar17;
                in_ST5 = fVar16;
                in_ST4 = fVar15;
                fVar11 = fVar14;
                in_ST2 = fVar12;
                in_ST1 = fVar13;
                uStack_30 = (double)CONCAT44(0x1a45887,(undefined4)uStack_30);
                TDataSet_Next(*(undefined4 *)(iStack_8 + 0xe58));
              }
              uStack_30 = (double)CONCAT44(0x1a458a5,(undefined4)uStack_30);
              TDataSet_Close(*(undefined4 *)(iStack_8 + 0xe58));
            }
          }
        }
      }
    }
  }
LAB_01a458a5:
  bVar2 = false;
  uStack_30 = (double)CONCAT44(0x1a458b4,(undefined4)uStack_30);
  iVar7 = (**(code **)(**(int **)(iStack_8 + 0xa6c) + 100))();
  if (iVar7 == 1) {
    uStack_30 = (double)CONCAT44(0x1a458c8,(undefined4)uStack_30);
    iVar7 = (**(code **)(**(int **)(iStack_8 + 0xb10) + 100))();
    if (iVar7 != 1) {
      uStack_30 = (double)CONCAT44(0x1a458dc,(undefined4)uStack_30);
      iVar7 = (**(code **)(**(int **)(iStack_8 + 0xb0c) + 100))();
      if (iVar7 == 0) {
        uStack_30 = (double)CONCAT44(0x1a458f1,(undefined4)uStack_30);
        TDataSet_DisableControls(*(undefined4 *)(iStack_8 + 0xb88));
        uStack_30 = (double)CONCAT44(0x1a458fe,(undefined4)uStack_30);
        TDataSet_First(*(undefined4 *)(iStack_8 + 0xb88));
        bVar2 = false;
        while (*(char *)(*(int *)(iStack_8 + 0xb88) + 0xa5) == '\0') {
          uStack_30 = (double)CONCAT44(0x1a4590d,(undefined4)uStack_30);
          (**(code **)(**(int **)(iStack_8 + 0xb94) + 0x5c))();
          fVar13 = in_ST7;
          if ((float10)0.0 < fVar10) {
            uStack_30 = (double)CONCAT44(0x1a45923,(undefined4)uStack_30);
            irs_StokHrkAktar(iStack_c,iStack_8);
            uStack_30 = (double)CONCAT44(0x1a45934,(undefined4)uStack_30);
            cVar6 = TAsWolvoxGenelCmp_LisansKontrolGet(*_DAT_026cdad8,0x10);
            if (cVar6 != '\0') {
              bVar2 = true;
              uStack_30 = (double)CONCAT44(0x1a45947,(undefined4)uStack_30);
              TDataSet_First(*(undefined4 *)(iStack_8 + 0xd04));
              while (*(char *)(*(int *)(iStack_8 + 0xd04) + 0xa5) == '\0') {
                uStack_30 = (double)CONCAT44(0x1a45953,(undefined4)uStack_30);
                TD_Irsaliye_SeriNoHrkAktar(iStack_c,iStack_8);
                uStack_30 = (double)CONCAT44(0x1a45960,(undefined4)uStack_30);
                TDataSet_Next(*(undefined4 *)(iStack_8 + 0xd04));
              }
            }
          }
          uStack_30 = (double)CONCAT44(0x1a4597e,(undefined4)uStack_30);
          TDataSet_Next(*(undefined4 *)(iStack_8 + 0xb88));
          fVar10 = in_ST1;
          in_ST1 = in_ST2;
          in_ST2 = fVar11;
          fVar11 = in_ST4;
          in_ST4 = in_ST5;
          in_ST5 = in_ST6;
          in_ST6 = in_ST7;
          in_ST7 = fVar13;
        }
        uStack_30 = (double)CONCAT44(0x1a459a0,(undefined4)uStack_30);
        TDataSet_EnableControls(*(undefined4 *)(iStack_8 + 0xb88));
      }
    }
  }
  if (bVar2) {
    uStack_30._4_4_ = (undefined1 **)&UNK_01a46608;
    uStack_30._0_4_ = 0x1a459b6;
    uVar9 = (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x68))();
    uStack_30 = (double)CONCAT44(uStack_30._4_4_,extraout_EDX_03);
    uStack_34._0_2_ = (ushort)uVar9;
    uStack_34._2_2_ = (undefined2)((uint)uVar9 >> 0x10);
    puStack_38 = (undefined4 *)0x0;
    puStack_3c = (undefined *)0x0;
    uStack_40._0_2_ = 0x59d3;
    uStack_40._2_2_ = 0x1a4;
    TSeriLot_SQLBlSHKoduUpdate(&UNK_0180aa28,*(undefined4 *)(iStack_8 + 0x12c4),&UNK_01a46608);
  }
  uStack_30._4_4_ = (undefined1 **)&uStack_14c;
  uStack_30._0_4_ = 0x1a459e7;
  auStack_154[0] = (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x68))();
  uStack_d8._0_5_ = CONCAT14(0x10,auStack_154);
  uStack_30._0_4_ = 0x1a45a18;
  SysUtils_Format(&UNK_01a4661c,&uStack_d8,0);
  uStack_30._0_4_ = 0x1a45a2b;
  (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_14c);
  uStack_30 = (double)CONCAT44(uStack_30._4_4_,0x1a45a38);
  TDataSet_First(*(undefined4 *)(iStack_8 + 0xd98));
  while (*(char *)(*(int *)(iStack_8 + 0xd98) + 0xa5) == '\0') {
    uStack_30._0_4_ = 0x1a45a44;
    TSQLHelper_Clear(*puVar3);
    uStack_30._0_4_ = 0x1a45a54;
    Variants__VarFromUStr(auStack_164,&UNK_01a46760);
    uStack_30 = (double)CONCAT44(uStack_30._4_4_,auStack_164);
    uStack_34._0_2_ = 0;
    uStack_34._2_2_ = 0;
    puStack_38 = (undefined4 *)0x1a45a6f;
    TSQLHelper_Add(*puVar3,&UNK_005f69b8,&UNK_01a467a4);
    puStack_38 = (undefined4 *)0x1a45a7c;
    puStack_3c = (undefined *)(**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x68))();
    uStack_40._0_2_ = 0x5a89;
    uStack_40._2_2_ = 0x1a4;
    puStack_38 = extraout_EDX_04;
    Variants__VarFromInt64(auStack_174);
    uStack_40 = auStack_174;
    puStack_44 = (undefined1 *)0x1;
    puStack_48 = (undefined4 *)0x1a45aa4;
    TSQLHelper_Add(*puVar3,&UNK_005f7d58,&UNK_01a467c0);
    puStack_48 = (undefined4 *)0x1a45ab1;
    (**(code **)(**(int **)(iStack_8 + 0xd9c) + 0x5c))();
    puStack_48 = (undefined4 *)0x1a45abc;
    Variants__VarFromReal(auStack_184);
    puStack_48 = auStack_184;
    uStack_4c._0_2_ = 1;
    uStack_4c._2_2_ = 0;
    puStack_50 = (undefined1 *)0x1a45ad7;
    TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a467e0);
    puStack_50 = (undefined1 *)0x1a45ae4;
    (**(code **)(**(int **)(iStack_8 + 0xda0) + 0x5c))();
    puStack_50 = (undefined1 *)0x1a45aef;
    Variants__VarFromReal(auStack_194);
    puStack_50 = auStack_194;
    puStack_54 = (undefined1 *)0x1;
    puStack_58 = (undefined1 *)0x1a45b0a;
    TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a46800);
    puStack_58 = (undefined1 *)0x1a45b17;
    (**(code **)(**(int **)(iStack_8 + 0xda4) + 0x5c))();
    puStack_58 = (undefined1 *)0x1a45b22;
    Variants__VarFromReal(auStack_1a4);
    puStack_58 = auStack_1a4;
    puStack_5c = (undefined4 *)0x1;
    puStack_60 = (undefined1 *)0x1a45b3d;
    TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a46824);
    puStack_60 = (undefined1 *)0x1a45b4a;
    (**(code **)(**(int **)(iStack_8 + 0x11e0) + 0x5c))();
    puStack_60 = (undefined1 *)0x1a45b55;
    Variants__VarFromReal(auStack_1b4);
    puStack_60 = auStack_1b4;
    puStack_64 = (undefined4 *)0x1;
    puStack_68 = (undefined1 *)0x1a45b70;
    TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a46848);
    puStack_68 = (undefined1 *)0x1a45b7d;
    (**(code **)(**(int **)(iStack_8 + 0x11dc) + 0x5c))();
    puStack_68 = (undefined1 *)0x1a45b88;
    Variants__VarFromReal(auStack_1c4);
    puStack_68 = auStack_1c4;
    uStack_6c = 1;
    puStack_70 = (undefined1 *)0x1a45ba3;
    TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a46864);
    puStack_70 = (undefined1 *)0x1a45bb0;
    (**(code **)(**(int **)(iStack_8 + 0x11fc) + 0x5c))();
    puStack_70 = (undefined1 *)0x1a45bbb;
    Variants__VarFromReal(auStack_1d4);
    puStack_70 = auStack_1d4;
    puStack_74 = (undefined4 *)0x1;
    puStack_78 = (undefined1 *)0x1a45bd6;
    TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a46890);
    puStack_78 = (undefined1 *)0x1a45be3;
    (**(code **)(**(int **)(iStack_8 + 0x1200) + 0x5c))();
    puStack_78 = (undefined1 *)0x1a45bee;
    Variants__VarFromReal(auStack_1e4);
    puStack_78 = auStack_1e4;
    puStack_7c = (undefined1 *)0x1;
    puStack_80 = (undefined4 *)0x1a45c09;
    TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a468c0);
    puStack_80 = &uStack_1e8;
    puStack_84 = (undefined1 *)0x1a45c1e;
    TSQLHelper_GetInsertSQL(*puVar3,&UNK_01a468f0,1);
    puStack_84 = (undefined1 *)0x1a45c31;
    (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_1e8);
    puStack_84 = (undefined *)0x1a45c3e;
    TDataSet_Next(*(undefined4 *)(iStack_8 + 0xd98));
  }
  uStack_30 = (double)CONCAT44(uStack_30._4_4_,0x1a45c63);
  iVar7 = (**(code **)(**(int **)(iStack_8 + 0xdb0) + 0x17c))();
  if (0 < iVar7) {
    if (*(char *)(*(int *)(iStack_8 + 0x9b0) + 0xa1) == '\x02') {
      uStack_34._0_2_ = 0x5c8f;
      uStack_34._2_2_ = 0x1a4;
      (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x74))(*(int **)(iStack_8 + 0x9b4),&uStack_1f0);
      uStack_34._0_2_ = 0x5ca5;
      uStack_34._2_2_ = 0x1a4;
      System__UStrCat3(&uStack_1ec,&UNK_01a46918,uStack_1f0);
      uStack_34._0_2_ = 0x5cb8;
      uStack_34._2_2_ = 0x1a4;
      (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))(*(int **)(iStack_8 + 0x12c4),uStack_1ec);
    }
    uStack_34._0_2_ = 0x5cc4;
    uStack_34._2_2_ = 0x1a4;
    piStack_20 = (int *)TStringList_Create(&UNK_00447384,1);
    uStack_34._0_2_ = 0x5cda;
    uStack_34._2_2_ = 0x1a4;
    (**(code **)(**(int **)(iStack_8 + 0xa74) + 0x74))(*(int **)(iStack_8 + 0xa74),&uStack_1f4);
    uStack_34._0_2_ = 0x5ce8;
    uStack_34._2_2_ = 0x1a4;
    (**(code **)(*piStack_20 + 0x38))(piStack_20,uStack_1f4);
    iVar7 = *(int *)(iStack_8 + 0xb88);
    *(undefined4 *)(iVar7 + 0x138) = 0;
    *(undefined4 *)(iVar7 + 0x13c) = 0;
    uStack_34._0_2_ = 0x5d03;
    uStack_34._2_2_ = 0x1a4;
    TDataSet_First();
    while (*(char *)(*(int *)(iStack_8 + 0xb88) + 0xa5) == '\0') {
      uStack_34._0_2_ = 0x5d18;
      uStack_34._2_2_ = 0x1a4;
      (**(code **)(**(int **)(iStack_8 + 0xbd8) + 0x74))(*(int **)(iStack_8 + 0xbd8),&uStack_1f8);
      uStack_34._0_2_ = 0x5d26;
      uStack_34._2_2_ = 0x1a4;
      iVar7 = (**(code **)(*piStack_20 + 0x54))(piStack_20,uStack_1f8);
      if (iVar7 == -1) {
        uStack_34._0_2_ = 0x5d3c;
        uStack_34._2_2_ = 0x1a4;
        (**(code **)(**(int **)(iStack_8 + 0xbd8) + 0x74))(*(int **)(iStack_8 + 0xbd8),&uStack_1fc);
        uStack_34._0_2_ = 0x5d4a;
        uStack_34._2_2_ = 0x1a4;
        (**(code **)(*piStack_20 + 0x38))(piStack_20,uStack_1fc);
      }
      uStack_34._0_2_ = 0x5d57;
      uStack_34._2_2_ = 0x1a4;
      TDataSet_Next(*(undefined4 *)(iStack_8 + 0xb88));
    }
    iVar7 = *(int *)(iStack_8 + 0xb88);
    *(int *)(iVar7 + 0x13c) = iStack_8;
    *(undefined **)(iVar7 + 0x138) = &UNK_01e1fc74;
    uStack_34._0_2_ = 0x5d87;
    uStack_34._2_2_ = 0x1a4;
    TDataSet_First();
    uStack_34._0_2_ = 0x5d8f;
    uStack_34._2_2_ = 0x1a4;
    iVar7 = (**(code **)(*piStack_20 + 0x14))();
    if (-1 < iVar7 + -1) {
      puStack_24 = (undefined *)0x0;
      do {
        uStack_34._0_2_ = 0;
        uStack_34._2_2_ = 0;
        puStack_38 = (undefined4 *)0x1a45dbc;
        uStack_40 = (undefined1 *)iVar7;
        (**(code **)(*piStack_20 + 0xc))(piStack_20,puStack_24,&uStack_210);
        puStack_38 = (undefined4 *)0x1a45dcd;
        Variants__VarFromUStr(auStack_20c,uStack_210);
        puStack_38 = (undefined4 *)0x1a45de8;
        cVar6 = (**(code **)(**(int **)(iStack_8 + 0xdb0) + 0x298))
                          (*(int **)(iStack_8 + 0xdb0),&UNK_01a46978,auStack_20c);
        if (cVar6 != '\0') {
          uStack_34._0_2_ = 0x5df7;
          uStack_34._2_2_ = 0x1a4;
          TSQLHelper_Clear(*puVar3);
          uStack_34._0_2_ = 0x5e07;
          uStack_34._2_2_ = 0x1a4;
          Variants__VarFromUStr(auStack_220,&UNK_01a469a0);
          uStack_34 = auStack_220;
          puStack_38 = (undefined4 *)0x0;
          puStack_3c = (undefined *)0x1a45e22;
          TSQLHelper_Add(*puVar3,&UNK_005f69b8,&UNK_01a467a4);
          puStack_3c = (undefined *)0x1a45e2f;
          uVar9 = (**(code **)(**(int **)(iStack_8 + 0x9b4) + 0x68))();
          uStack_40._0_2_ = (undefined2)uVar9;
          uStack_40._2_2_ = (undefined2)((uint)uVar9 >> 0x10);
          puStack_44 = (undefined1 *)0x1a45e3c;
          puStack_3c = extraout_EDX_05;
          Variants__VarFromInt64(auStack_230);
          puStack_44 = auStack_230;
          puStack_48 = (undefined4 *)0x1;
          uStack_4c._0_2_ = 0x5e57;
          uStack_4c._2_2_ = 0x1a4;
          TSQLHelper_Add(*puVar3,&UNK_005f7d58,&UNK_01a467c0);
          uStack_4c._0_2_ = 0x5e68;
          uStack_4c._2_2_ = 0x1a4;
          (**(code **)(*piStack_20 + 0xc))(piStack_20,puStack_24,&uStack_244);
          uStack_4c._0_2_ = 0x5e79;
          uStack_4c._2_2_ = 0x1a4;
          Variants__VarFromUStr(auStack_240,uStack_244);
          uStack_4c = auStack_240;
          puStack_50 = (undefined1 *)0x1;
          puStack_54 = (undefined1 *)0x1a45e94;
          TSQLHelper_Add(*puVar3,&UNK_005f69b8,&UNK_01a46978);
          puStack_54 = (undefined1 *)0x1a45ea1;
          (**(code **)(**(int **)(iStack_8 + 0xdb8) + 0x5c))();
          puStack_54 = (undefined1 *)0x1a45eac;
          Variants__VarFromReal(auStack_254);
          puStack_54 = auStack_254;
          puStack_58 = (undefined *)0x1;
          puStack_5c = (undefined4 *)0x1a45ec7;
          TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a469e4);
          puStack_5c = (undefined4 *)0x1a45ed4;
          (**(code **)(**(int **)(iStack_8 + 0xdbc) + 0x5c))();
          puStack_5c = (undefined4 *)0x1a45edf;
          Variants__VarFromReal(auStack_264);
          puStack_5c = auStack_264;
          puStack_60 = (undefined1 *)0x1;
          puStack_64 = (undefined4 *)0x1a45efa;
          TSQLHelper_Add(*puVar3,&UNK_005f83f4,&UNK_01a46a08);
          puStack_64 = &uStack_268;
          puStack_68 = (undefined1 *)0x1a45f0f;
          TSQLHelper_GetInsertSQL(*puVar3,&UNK_01a46a2c,1);
          puStack_68 = (undefined1 *)0x1a45f22;
          (**(code **)(**(int **)(iStack_8 + 0x12c4) + 0x38))
                    (*(int **)(iStack_8 + 0x12c4),uStack_268);
        }
        puStack_24 = puStack_24 + 1;
        iVar7 = (int)uStack_40 + -1;
        uStack_40 = (undefined1 *)0x0;
      } while (iVar7 != 0);
    }
    uStack_34._0_2_ = 0x5f36;
    uStack_34._2_2_ = 0x1a4;
    TObject_Free(piStack_20);
  }
LAB_01a45f36:
  puVar5 = puStack_28;
  *in_FS_OFFSET = (undefined4)uStack_30;
  puStack_28 = &UNK_01a4600f;
  uStack_30 = (double)CONCAT44(0x1a45f4e,(undefined4)uStack_30);
  System__UStrClr(&uStack_268,(undefined4)uStack_30,puVar5);
  uStack_30 = (double)CONCAT44(0x1a45f64,(undefined4)uStack_30);
  System__FinalizeArray(auStack_264,&UNK_00401304,2);
  uStack_30 = (double)CONCAT44(0x1a45f6f,(undefined4)uStack_30);
  System__UStrClr(&uStack_244);
  uStack_30 = (double)CONCAT44(0x1a45f85,(undefined4)uStack_30);
  System__FinalizeArray(auStack_240,&UNK_00401304,3);
  uStack_30 = (double)CONCAT44(0x1a45f90,(undefined4)uStack_30);
  System__UStrClr(&uStack_210);
  uStack_30 = (double)CONCAT44(0x1a45f9b,(undefined4)uStack_30);
  Variants__VarClr(auStack_20c);
  uStack_30 = (double)CONCAT44(0x1a45fab,(undefined4)uStack_30);
  System__UStrArrayClr(&uStack_1fc,6);
  uStack_30 = (double)CONCAT44(0x1a45fc1,(undefined4)uStack_30);
  System__FinalizeArray(auStack_1e4,&UNK_00401304,9);
  uStack_30 = (double)CONCAT44(0x1a45fcc,(undefined4)uStack_30);
  System__UStrClr(&uStack_14c);
  uStack_30 = (double)CONCAT44(0x1a45fd7,(undefined4)uStack_30);
  Variants__VarClr(auStack_13c);
  uStack_30 = (double)CONCAT44(0x1a45fe7,(undefined4)uStack_30);
  System__UStrArrayClr(&uStack_12c,0x15);
  uStack_30 = (double)CONCAT44(0x1a45ff7,(undefined4)uStack_30);
  System__UStrArrayClr(&puStack_d0,0x24);
  uStack_30 = (double)CONCAT44(0x1a46004,(undefined4)uStack_30);
  System__UStrArrayClr(&stack0xffffffe8,3);
  return;
}

