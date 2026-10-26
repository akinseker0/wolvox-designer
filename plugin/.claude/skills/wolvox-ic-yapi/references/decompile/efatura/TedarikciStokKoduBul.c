// AsEFatura_WolvoxU_TedarikciStokKoduBul  entry=018b980c  body=372 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b980c  AsEFatura_WolvoxU.TedarikciStokKoduBul
//   0x43a5cc  Variants.@VarFromUStr
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x439a8c  Variants.@VarToUStr
//   0x41c2c0  SysUtils.Trim
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray



void AsEFatura_WolvoxU_TedarikciStokKoduBul(undefined4 *param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5,
                 int param_6,int param_7,int param_8)

{
  undefined4 *puVar1;
  undefined1 *puVar2;
  int iVar3;
  int *in_FS_OFFSET;
  undefined4 local_60;
  undefined1 local_5c [16];
  undefined1 local_4c [4];
  undefined4 uStack_48;
  undefined4 *puStack_44;
  undefined1 *puStack_40;
  int local_3c;
  undefined4 *local_38;
  undefined4 local_34;
  undefined4 *local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 **local_24;
  int iStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  
  puStack_18 = &stack0xfffffffc;
  iVar3 = 0xb;
  do {
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_1c = &DAT_018b9980;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  if (param_7 == 0) {
    puVar2 = &stack0xfffffffc;
    if (param_6 == 0) goto LAB_018b9934;
  }
  else {
    puVar2 = &stack0xfffffffc;
    if (param_7 < 1) goto LAB_018b9934;
  }
  if (param_5 == 0) {
    puVar2 = &stack0xfffffffc;
    if (param_4 == 0) goto LAB_018b9934;
  }
  else {
    puVar2 = &stack0xfffffffc;
    if (param_5 < 1) goto LAB_018b9934;
  }
  local_24 = (undefined4 **)0x18b9866;
  Variants__VarFromUStr(&local_24,0);
  local_24 = &local_24;
  local_28 = 0;
  local_34._1_3_ = (undefined3)((uint)&local_28 >> 8);
  local_34 = CONCAT31(local_34._1_3_,0x10);
  local_30 = &param_4;
  local_2c = 0x10;
  local_38 = (undefined4 *)0x18b989c;
  SysUtils_Format(L"SELECT STOKKODU FROM STOK_TEDARIKCI WHERE AKTIF=1 AND BLMASKODU=%d AND BLCRKODU=%d"
               ,&local_38,1);
  local_34 = 0x18b98b6;
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)(*(int *)(param_8 + -8) + 0x48),
               *(undefined4 *)(*(int *)(param_8 + -8) + 0x4c),local_28);
  local_34 = 0x18b98c0;
  Variants__VarToUStr(param_1,&stack0xffffffec);
  local_34 = 0x18b98ca;
  SysUtils_Trim(*param_1,&local_3c);
  puVar2 = puStack_18;
  if (local_3c == 0) {
    local_34 = 0x18b98da;
    Variants__VarFromUStr(local_5c,0);
    local_3c = 0;
    puStack_40 = local_4c;
    puStack_44 = &local_60;
    local_38 = &param_6;
    local_34._1_3_ = (undefined3)((uint)local_5c >> 8);
    local_34 = CONCAT31(local_34._1_3_,0x10);
    local_30 = &param_4;
    local_2c = CONCAT31(local_2c._1_3_,0x10);
    uStack_48 = 0x18b9910;
    SysUtils_Format(L"SELECT STOKKODU FROM STOK_TEDARIKCI WHERE BLMASKODU=%d AND BLCRKODU=%d",&local_38
                 ,1);
    puStack_44 = (undefined4 *)0x18b992a;
    TAsGenelCmp_SQLCalistir1(*(undefined4 *)(*(int *)(param_8 + -8) + 0x48),
                 *(undefined4 *)(*(int *)(param_8 + -8) + 0x4c),local_60);
    puStack_44 = (undefined4 *)0x18b9934;
    Variants__VarToUStr(param_1,local_4c);
    puVar2 = puStack_18;
  }
LAB_018b9934:
  puStack_18 = puVar2;
  puVar1 = local_38;
  *in_FS_OFFSET = (int)puStack_40;
  local_38 = (undefined4 *)&LAB_018b9987;
  local_3c = 0x18b9949;
  System__LStrClr(&local_60,puStack_40,puVar1);
  local_3c = 0x18b995c;
  System__FinalizeArray(local_5c,&DAT_00401304,2);
  local_3c = 0x18b9964;
  System__LStrClr(&local_3c);
  local_3c = 0x18b996c;
  System__LStrClr(&local_28);
  local_3c = 0x18b997f;
  System__FinalizeArray(&local_24,&DAT_00401304,2);
  return;
}

