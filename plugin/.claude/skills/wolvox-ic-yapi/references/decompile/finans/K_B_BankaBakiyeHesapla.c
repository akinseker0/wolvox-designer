// TK_BankaHrkF_BankaBakiyeHesapla  entry=01b96b74  body=323 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b96b74  K_BankaHrkU.TK_BankaHrkF.BankaBakiyeHesapla
//   0x61503c  DB.TDataSet.Close
//   0xcb8654  JvDBGrid.TJvDBGrid.DisableScroll
//   0x61517c  DB.TDataSet.GetActive
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409a08  System.@UStrEqual
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x17b9be0  AsGenelU.TAsGenelCmp.SQLTarihCevirQ
//   0x41ff84  SysUtils.Format
//   0x615030  DB.TDataSet.Open
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr



void TK_BankaHrkF_BankaBakiyeHesapla(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  char cVar3;
  int *piVar4;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar5;
  undefined4 uVar6;
  undefined4 *puVar7;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  undefined4 local_38;
  int local_34;
  undefined1 local_30;
  int local_2c;
  undefined1 local_28;
  undefined4 local_24;
  undefined1 local_20;
  undefined4 local_1c;
  undefined1 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  short local_6;
  
  puStack_44 = &stack0xfffffffc;
  local_14 = 0;
  local_38 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_48 = &DAT_01b96cb7;
  uStack_4c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_4c;
  uVar1 = *(undefined4 *)(param_1 + 0x4cc);
  TDataSet_Close(uVar1);
  TJvDBGrid_DisableScroll(*(undefined4 *)(param_1 + 0x4c4));
  cVar3 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x448));
  uVar5 = cVar3 == '\0';
  if (!(bool)uVar5) {
    (**(code **)(**(int **)(param_1 + 0x49c) + 0x74))(*(int **)(param_1 + 0x49c),&local_c);
    uVar6 = local_c;
    DmGenelU_KPBSimge(&local_10);
    System__UStrEqual(uVar6,local_10);
    if ((bool)uVar5) {
      local_6 = *(short *)PTR_DAT_026d0dd4;
    }
    else {
      local_6 = *(short *)PTR_DAT_026cf5ec;
    }
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x44))();
    puVar7 = &local_14;
    local_34 = (int)local_6;
    local_30 = 0;
    local_2c = (int)local_6;
    local_28 = 0;
    local_24 = (**(code **)(**(int **)(param_1 + 0x4a4) + 100))();
    local_20 = 0;
    uVar6 = *(undefined4 *)(*(int *)PTR_DAT_026cdad8 + 0x388);
    TAsGenelCmp_SQLTarihCevirQ(*(undefined4 *)PTR_DAT_026cdad8,0,&local_38,uVar6,
                 *(undefined4 *)(*(int *)PTR_DAT_026cdad8 + 0x38c),puVar7);
    local_1c = local_38;
    local_18 = 0x11;
    SysUtils_Format(L"SELECT SUM(SAYIYUVARLA(TUTAR_BORC,%d,0)) BORC, SUM(SAYIYUVARLA(TUTAR_ALACAK,%d,0)) ALACAK FROM BANKAHR WHERE BLHSKODU=%d AND SILINDI=0 AND VADESI<=%s"
                 ,&local_34,3,uVar6);
    uVar6 = local_14;
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x38))(piVar4,uVar6);
    TDataSet_Open(uVar1);
  }
  puVar2 = puStack_44;
  *in_FS_OFFSET = uStack_4c;
  puStack_44 = &LAB_01b96cbe;
  puStack_48 = (undefined *)0x1b96ca9;
  System__LStrClr(&local_38,uStack_4c,puVar2);
  puStack_48 = (undefined *)0x1b96cb6;
  System__LStrArrayClr(&local_14,3);
  return;
}

