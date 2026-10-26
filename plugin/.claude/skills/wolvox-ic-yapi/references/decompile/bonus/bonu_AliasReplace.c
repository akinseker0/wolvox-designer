// TF_BonusBakiyelerF_AliasReplace  entry=0240fdfc  body=115 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x240fdfc  F_BonusBakiyelerU.TF_BonusBakiyelerF.AliasReplace
//   0x40867c  System.@LStrAddRef
//   0x1793428  AsGenelU.TAsGenelCmp.AliasReplaceStr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x240fe98  "BB"



void TF_BonusBakiyelerF_AliasReplace(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  undefined4 *in_FS_OFFSET;
  undefined **ppuVar1;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  wchar_t *local_18;
  wchar_t *local_14;
  undefined *local_10;
  undefined *local_c;
  undefined4 local_8;
  
  puStack_20 = (undefined1 *)0x240fe10;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_24 = &DAT_0240fe6f;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  local_10 = &DAT_0240fe88;
  local_c = &DAT_0240fe98;
  ppuVar1 = &local_10;
  local_18 = L"CARI";
  local_14 = L"BONUS_BAKIYE";
  puStack_20 = &stack0xfffffffc;
  TAsGenelCmp_AliasReplaceStr(*(undefined4 *)PTR_DAT_026cdad8,local_8,&local_18,param_3,1,ppuVar1,1);
  *in_FS_OFFSET = param_3;
  System__LStrClr(&local_8,param_3,ppuVar1,&LAB_0240fe76);
  return;
}

