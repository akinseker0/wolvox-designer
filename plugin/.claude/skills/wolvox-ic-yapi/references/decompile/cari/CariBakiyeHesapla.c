// cari_CariBakiyeHesapla  entry=01ff9834  body=490 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x6163b0  DB.TDataSet.FieldByName
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x4092d4  System.@UStrLAsg
//   0x71cad0  sToolEdit.TsCustomDateEdit.GetDate
//   0x17b99d8  AsGenelU.TAsGenelCmp.SQLTarihCevir
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x409848  System.@UStrCatN
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x1ff9480  K_CariHrkU.BakiyeEkle
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x6178cc  DB.TDataSet.First
//   0x409278  System.@UStrArrayClr
// --- Referans verilen string'ler ---
//   0x1ff9a38  "BLKODU"
//   0x1ff9a58  "NULL"
//   0x1ff9a70  " AND #001VADESI#001<="
//   0x1ff9aa8  " AND ((COALESCE(KPB_ATUT,0) > 0) OR (COALESCE(KPB_BTUT,0) > 0 AND #001VADESI#001<="



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void cari_CariBakiyeHesapla(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int *piVar3;
  int iVar4;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  undefined *puVar5;
  undefined4 uVar6;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_28 = &stack0xfffffffc;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  uStack_24 = 0;
  puStack_2c = &UNK_01ff9a1e;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  iStack_8 = param_1;
  piVar3 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x3d8),&UNK_01ff9a38);
  iVar4 = (**(code **)(*piVar3 + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 == 0) {
LAB_01ff99c7:
      uVar6 = *(undefined4 *)(iStack_8 + 0x66c);
      System_LoadResString(_DAT_026cf970,&uStack_24);
      Genel__(uStack_24,&uStack_20);
      TAsGenelCmp_MesajBilgi(*_DAT_026cdad8,uStack_20,*(undefined2 *)(*_DAT_026cdad8 + 0x6a),uVar6);
      goto LAB_01ff9a03;
    }
  }
  else if (extraout_EDX < 1) goto LAB_01ff99c7;
  System__UStrLAsg(&uStack_c,0);
  TsCustomDateEdit_GetDate(*(undefined4 *)(iStack_8 + 0x4fc));
  if ((float10)0.0 < in_ST0) {
    cVar2 = (**(code **)(**(int **)(iStack_8 + 0x500) + 0xec))();
    if (cVar2 == '\0') {
      TsCustomDateEdit_GetDate(*(undefined4 *)(iStack_8 + 0x4fc));
      TAsGenelCmp_SQLTarihCevir(*_DAT_026cdad8,&UNK_01ff9a58,0,&uStack_14,(double)in_ST1);
      SysUtils_QuotedStr(uStack_14,&uStack_10);
      System__UStrCat3(&uStack_c,&UNK_01ff9a70,uStack_10);
    }
    else {
      puVar5 = &UNK_01ff9aa8;
      TsCustomDateEdit_GetDate(*(undefined4 *)(iStack_8 + 0x4fc));
      TAsGenelCmp_SQLTarihCevir(*_DAT_026cdad8,&UNK_01ff9a58,0,&uStack_1c,(double)in_ST1,puVar5);
      SysUtils_QuotedStr(uStack_1c,&uStack_18);
      System__UStrCatN(&uStack_c,3);
    }
  }
  (**(code **)(**(int **)(iStack_8 + 0x4d0) + 0x1a8))(*(int **)(iStack_8 + 0x4d0),1);
  TJvMemoryData_EmptyTable(*(undefined4 *)(iStack_8 + 0x4d0));
  K_CariHrkU_BakiyeEkle(1);
  cVar2 = AnaFormU_DovizKullan();
  if (cVar2 != '\0') {
    K_CariHrkU_BakiyeEkle(0);
  }
  TDataSet_First(*(undefined4 *)(iStack_8 + 0x4d0));
  iVar4 = (**(code **)(**(int **)(iStack_8 + 0x4d0) + 0x17c))();
  (**(code **)(**(int **)(iStack_8 + 0x4f0) + 0x74))(*(int **)(iStack_8 + 0x4f0),0 < iVar4);
LAB_01ff9a03:
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &UNK_01ff9a25;
  puStack_2c = (undefined *)0x1ff9a1d;
  System__UStrArrayClr(&uStack_24,7,puVar1);
  return;
}

