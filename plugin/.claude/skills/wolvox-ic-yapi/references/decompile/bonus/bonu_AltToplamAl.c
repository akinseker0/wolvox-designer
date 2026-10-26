// TF_BonusHrkRaporuF_AltToplamAl  entry=02451f64  body=255 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2451f64  F_BonusHrkRaporuU.TF_BonusHrkRaporuF.AltToplamAl
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x17b1bd4  AsGenelU.TAsGenelCmp.QueryMathAyarla
//   0x25f76d8  DmGenelU.KPBSimge
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x615030  DB.TDataSet.Open
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void TF_BonusHrkRaporuF_AltToplamAl(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  undefined4 uVar3;
  int *piVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 *puVar5;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 local_30;
  undefined1 local_2c;
  int local_28;
  undefined1 local_24;
  int local_20;
  undefined1 local_1c;
  int local_18;
  undefined1 local_14;
  int local_10;
  undefined1 local_c;
  undefined4 local_8;
  
  puStack_44 = &stack0xfffffffc;
  local_8 = 0;
  local_34 = 0;
  local_38 = 0;
  puStack_48 = &DAT_02452063;
  uStack_4c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_4c;
  uVar1 = *(undefined4 *)(param_1 + 0x5cc);
  TDataSet_Close(uVar1);
  uVar3 = TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x3c0));
  piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
  (**(code **)(*piVar4 + 8))(piVar4,uVar3);
  TAsGenelCmp_QueryMathAyarla(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x5cc));
  puVar5 = &local_8;
  DmGenelU_KPBSimge(&local_38);
  SysUtils_QuotedStr(local_38,&local_34);
  local_30 = local_34;
  local_2c = 0x11;
  local_28 = (int)*(short *)PTR_DAT_026d0dd4;
  local_24 = 0;
  local_1c = 0;
  local_14 = 0;
  local_c = 0;
  local_20 = local_28;
  local_18 = local_28;
  local_10 = local_28;
  SysUtils_Format(L"SELECT %s HESAP, SUM(SAYIYUVARLA(BORC_TUTARI, %d, 0)) TOPLANAN_BONUS, SUM(SAYIYUVARLA(ALACAK_TUTARI, %d, 0)) HARCANAN_BONUS, SUM(SAYIYUVARLA(COALESCE(BORC_TUTARI, 0), %d, 0)) - SUM(SAYIYUVARLA(COALESCE(ALACAK_TUTARI, 0), %d, 0)) BAKIYE_BONUS FROM BONUSHR BH "
               ,&local_30,4,puVar5);
  uVar3 = local_8;
  piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
  (**(code **)(*piVar4 + 0x20))(piVar4,0,uVar3);
  TDataSet_Open(uVar1);
  puVar2 = puStack_44;
  *in_FS_OFFSET = uStack_4c;
  puStack_44 = &LAB_0245206a;
  puStack_48 = (undefined *)0x245205a;
  System__LStrArrayClr(&local_38,2,puVar2);
  puStack_48 = (undefined *)0x2452062;
  System__LStrClr(&local_8);
  return;
}

