// FBank_EslestirExecute  entry=02161554  body=463 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x215f2f4  F_BankaApiImportU.TF_BankaApiImportF.Filtrele
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x41c2c0  SysUtils.Trim
//   0x43a294  Variants.@VarFromInt
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
//   0x2161984  F_BankaApiImportU.TF_BankaApiImportF.Temizle



void FBank_EslestirExecute(int param_1)

{
  undefined *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_70;
  int iStack_6c;
  undefined1 uStack_68;
  undefined4 *puStack_64;
  undefined1 uStack_60;
  undefined4 uStack_5c;
  undefined1 uStack_58;
  undefined4 uStack_54;
  undefined1 uStack_50;
  undefined4 uStack_4c;
  undefined1 auStack_48 [4];
  undefined4 uStack_44;
  undefined4 *puStack_40;
  undefined4 *puStack_3c;
  undefined4 uStack_38;
  undefined4 *puStack_34;
  undefined4 *puStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  int iStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  iStack_10 = 0xe;
  do {
    uStack_8 = 0;
    iStack_10 = iStack_10 + -1;
  } while (iStack_10 != 0);
  puStack_18 = &UNK_021617ad;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  puStack_20 = (undefined1 *)0x2161588;
  iStack_c = param_1;
  (**(code **)(**(int **)(param_1 + 0x4ec) + 0xf0))(*(int **)(param_1 + 0x4ec),1);
  puStack_20 = (undefined1 *)0x2161590;
  TF_BankaApiImportF_Filtrele(iStack_c);
  puStack_24 = &UNK_02161723;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  uStack_2c = 0;
  puStack_30 = (undefined4 *)0x21615b8;
  puStack_20 = &stack0xfffffffc;
  TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,iStack_c,*(undefined4 *)(iStack_c + 0x398));
  puStack_30 = (undefined4 *)0x21615c6;
  TDataSet_DisableControls(*(undefined4 *)(iStack_c + 0x3c4));
  puStack_30 = (undefined4 *)0x21615d4;
  TDataSet_First(*(undefined4 *)(iStack_c + 0x3c4));
  while (puVar1 = puStack_24, *(char *)(*(int *)(iStack_c + 0x3c4) + 0xa5) == '\0') {
    puStack_30 = (undefined4 *)0x21615e7;
    iVar2 = (**(code **)(**(int **)(iStack_c + 0x414) + 100))();
    if (iVar2 == 1) {
      puStack_30 = (undefined4 *)0x21615ff;
      (**(code **)(**(int **)(iStack_c + 0x3e0) + 0x74))(*(int **)(iStack_c + 0x3e0),&puStack_24);
      puStack_30 = (undefined4 *)0x216160a;
      SysUtils_Trim(puStack_24,&puStack_20);
      if (puStack_20 != (undefined1 *)0x0) {
        puStack_30 = &uStack_1c;
        puStack_34 = &uStack_8;
        uStack_38 = 0x2161629;
        (**(code **)(**(int **)(iStack_c + 0x3e0) + 0x74))(*(int **)(iStack_c + 0x3e0),&uStack_28);
        uStack_38 = 0x216163e;
        FBank_FindIBANNo(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),uStack_28,&iStack_10);
      }
      puStack_30 = (undefined4 *)0x216164a;
      Variants__VarFromInt(auStack_48,0,1);
      puStack_30 = (undefined4 *)auStack_48;
      puStack_34 = (undefined4 *)0x0;
      uStack_38 = 0;
      puStack_3c = &uStack_38;
      puStack_40 = &uStack_4c;
      iStack_6c = iStack_10;
      uStack_68 = 0;
      puStack_64 = &uStack_1c;
      uStack_60 = 0x10;
      uStack_44 = 0x2161679;
      SysUtils_QuotedStr(uStack_8,&uStack_70);
      uStack_5c = uStack_70;
      uStack_58 = 0x11;
      uStack_44 = 0x2161691;
      uStack_54 = (**(code **)(**(int **)(iStack_c + 0x3c8) + 100))();
      uStack_50 = 0;
      puStack_34 = (undefined4 *)0x21616aa;
      SysUtils_Format(L"UPDATE BANKAHR_IMPORT SET ERP_ESLESTIRME_MODUL=%d,ERP_ESLESTIRME_BLKODU=%d, ERP_ESLESTIRME_TANIM=%s WHERE BLKODU=%d"
                   ,&iStack_6c,3);
      puStack_30 = (undefined4 *)0x21616c3;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   uStack_4c);
    }
    puStack_30 = (undefined4 *)0x21616d1;
    TDataSet_Next(*(undefined4 *)(iStack_c + 0x3c4));
  }
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &UNK_0216172a;
  uStack_28 = 0x2161702;
  TDataSet_EnableControls(*(undefined4 *)(iStack_c + 0x3c4),uStack_2c,puVar1);
  uStack_28 = 0x216171a;
  TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,iStack_c,*(undefined4 *)(iStack_c + 0x398));
  uStack_28 = 0x2161722;
  TF_BankaApiImportF_Temizle(iStack_c);
  return;
}

