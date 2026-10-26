// TD_MRP_MRPMaliyetleriGuncelle  entry=01ca871c  body=530 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1ca871c  D_MRPU.TD_MRP.MRPMaliyetleriGuncelle
//   0x41ff84  SysUtils.Format
//   0x409848  System.@UStrCatN
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x454f28  Classes.TStringList.Create
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x4092d4  System.@UStrLAsg
//   0x6163b0  DB.TDataSet.FieldByName
//   0x1ca84f0  D_MRPU.GiderSatirVerisiOlustur
//   0x41c2c0  SysUtils.Trim
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls
//   0x61503c  DB.TDataSet.Close



void TD_MRP_MRPMaliyetleriGuncelle(void)

{
  undefined1 *puVar1;
  unkbyte10 Var2;
  unkbyte10 Var3;
  unkbyte10 Var4;
  unkbyte10 Var5;
  unkbyte10 Var6;
  unkbyte10 Var7;
  int *piVar8;
  int *piVar9;
  undefined4 uVar10;
  int iVar11;
  undefined4 *in_FS_OFFSET;
  unkbyte10 in_ST0;
  unkbyte10 in_ST1;
  unkbyte10 in_ST2;
  unkbyte10 in_ST3;
  unkbyte10 in_ST4;
  unkbyte10 in_ST5;
  unkbyte10 in_ST6;
  unkbyte10 in_ST7;
  unkbyte10 Var12;
  int local_5c;
  undefined1 *local_58;
  undefined1 local_54;
  undefined4 local_50;
  uint uStack_4c;
  undefined1 *puStack_48;
  undefined *puStack_44;
  undefined1 *puStack_40;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  wchar_t *pwStack_30;
  undefined4 *puStack_2c;
  wchar_t *pwStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *local_1c;
  undefined4 uVar13;
  ushort uStack_14;
  undefined4 local_c;
  undefined4 local_8;
  
  local_1c = &stack0xfffffffc;
  iVar11 = 0x17;
  do {
    local_8 = 0;
    iVar11 = iVar11 + -1;
  } while (iVar11 != 0);
  puStack_20 = &DAT_01ca8ec6;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  pwStack_28 = 
  L"SELECT DG.BLURTDTKODU,G.MRP_MALIYET_ESLESME,SUM(DG.GIDER_TUTARI)GIDER_TUTARI, SUM(DG.GIDER_TUTARI_ORJ)GIDER_TUTARI_ORJ FROM MM_DAGITIM_GIDER DG LEFT JOIN MM_GIDER_DETAY G ON (G.BLKODU=DG.BLGIDERKODU)"
  ;
  puStack_2c = &local_50;
  local_58 = &stack0x00000004;
  local_54 = 0x10;
  pwStack_30 = L"痿梴郜Ǌ䖍뫸\x03";
  SysUtils_Format(L" WHERE DG.BLKODU>0 AND DG.BLDNMKODU=%d",&local_58,0);
  puStack_2c = (undefined4 *)local_50;
  pwStack_30 = L" GROUP BY DG.BLURTDTKODU,G.MRP_MALIYET_ESLESME";
  puStack_34 = (undefined1 *)0x1ca8773;
  System__UStrCatN(&local_c,3);
  puStack_34 = (undefined1 *)0x1ca878c;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74),
               local_c);
  puStack_34 = (undefined1 *)0x1ca8798;
  piVar8 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
  puStack_38 = &DAT_01ca8e6c;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_3c;
  puStack_40 = (undefined1 *)0x1ca87b8;
  puStack_34 = &stack0xfffffffc;
  TDataSet_DisableControls(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74));
  puStack_40 = (undefined1 *)0x1ca87c7;
  TDataSet_First(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74));
  puStack_44 = &DAT_01ca8946;
  puStack_48 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_48;
  puStack_40 = &stack0xfffffffc;
  while (puVar1 = puStack_40, iVar11 = *(int *)(*(int *)PTR_DAT_026ccd80 + 0x74),
        *(char *)(iVar11 + 0xa5) == '\0') {
    uStack_4c = 0x1ca87e4;
    System__UStrLAsg(&local_8,0);
    uStack_4c = 0x1ca87f5;
    piVar9 = (int *)TDataSet_FieldByName(iVar11,L"GIDER_TUTARI");
    uStack_4c = 0x1ca87fa;
    (**(code **)(*piVar9 + 0x5c))();
    local_1c = (undefined1 *)in_ST0;
    uVar13 = (undefined4)((unkuint10)in_ST0 >> 0x20);
    uStack_14 = (ushort)((unkuint10)in_ST0 >> 0x40);
    uStack_4c = 0x1ca8812;
    Var12 = in_ST7;
    piVar9 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74),
                                 L"MRP_MALIYET_ESLESME");
    uStack_4c = 0x1ca8817;
    uVar10 = (**(code **)(*piVar9 + 100))();
    in_ST0 = in_ST1;
    Var2 = in_ST2;
    Var3 = in_ST3;
    Var4 = in_ST4;
    Var5 = in_ST5;
    Var6 = in_ST6;
    Var7 = in_ST7;
    switch(uVar10) {
    case 1:
      uStack_4c = (uint)uStack_14;
      puStack_48 = local_1c;
      local_58 = (undefined1 *)0x1ca885c;
      local_50 = uVar13;
      D_MRPU_GiderSatirVerisiOlustur(L"DIGER_MALIYETLER",L"DIGER_MALIYETLER_SNC",&local_8);
      in_ST0 = in_ST1;
      Var2 = in_ST2;
      Var3 = in_ST3;
      Var4 = in_ST4;
      Var5 = in_ST5;
      Var6 = in_ST6;
      Var7 = in_ST7;
      break;
    case 2:
      uStack_4c = (uint)uStack_14;
      puStack_48 = local_1c;
      local_58 = (undefined1 *)0x1ca887b;
      local_50 = uVar13;
      D_MRPU_GiderSatirVerisiOlustur(L"PERSONEL_MALIYETI",L"PERSONEL_MALIYETI_SNC",&local_8);
      in_ST0 = in_ST1;
      Var2 = in_ST2;
      Var3 = in_ST3;
      Var4 = in_ST4;
      Var5 = in_ST5;
      Var6 = in_ST6;
      Var7 = in_ST7;
      break;
    case 3:
      uStack_4c = (uint)uStack_14;
      puStack_48 = local_1c;
      local_58 = (undefined1 *)0x1ca889a;
      local_50 = uVar13;
      D_MRPU_GiderSatirVerisiOlustur(L"ELEKTRIK_MALIYETI",L"ELEKTRIK_MALIYETI_SNC",&local_8);
      in_ST0 = in_ST1;
      Var2 = in_ST2;
      Var3 = in_ST3;
      Var4 = in_ST4;
      Var5 = in_ST5;
      Var6 = in_ST6;
      Var7 = in_ST7;
      break;
    case 4:
      uStack_4c = (uint)uStack_14;
      puStack_48 = local_1c;
      local_58 = (undefined1 *)0x1ca88b9;
      local_50 = uVar13;
      D_MRPU_GiderSatirVerisiOlustur(L"FIRE_MALIYETI",L"FIRE_MALIYETI_SNC",&local_8);
      in_ST0 = in_ST1;
      Var2 = in_ST2;
      Var3 = in_ST3;
      Var4 = in_ST4;
      Var5 = in_ST5;
      Var6 = in_ST6;
      Var7 = in_ST7;
      break;
    case 5:
      uStack_4c = (uint)uStack_14;
      puStack_48 = local_1c;
      local_58 = (undefined1 *)0x1ca88d8;
      local_50 = uVar13;
      D_MRPU_GiderSatirVerisiOlustur(L"MALIYET_GERIDONUSUM_PLN",L"MALIYET_GERIDONUSUM_SNC",&local_8);
      in_ST0 = in_ST1;
      Var2 = in_ST2;
      Var3 = in_ST3;
      Var4 = in_ST4;
      Var5 = in_ST5;
      Var6 = in_ST6;
      Var7 = in_ST7;
    }
    in_ST7 = Var12;
    in_ST6 = Var7;
    in_ST5 = Var6;
    in_ST4 = Var5;
    in_ST3 = Var4;
    in_ST2 = Var3;
    in_ST1 = Var2;
    uStack_4c = 0x1ca88e3;
    SysUtils_Trim(local_8,&local_5c);
    if (local_5c != 0) {
      uStack_4c = 0x1ca88f4;
      (**(code **)(*piVar8 + 0x38))(piVar8,local_8);
    }
    uStack_4c = 0x1ca8903;
    TDataSet_Next(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74));
  }
  *in_FS_OFFSET = puStack_48;
  puStack_40 = &LAB_01ca894d;
  puStack_44 = (undefined *)0x1ca8936;
  TDataSet_EnableControls(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74),puStack_48,puVar1);
  puStack_44 = (undefined *)0x1ca8945;
  TDataSet_Close(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74));
  return;
}

