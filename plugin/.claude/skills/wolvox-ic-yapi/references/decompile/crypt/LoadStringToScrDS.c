// ScrDataStorageU_LoadStringToScrDataStorage  entry=0171e8d4  body=254 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x171e8d4  ScrDataStorageU.LoadStringToScrDataStorage
//   0x40867c  System.@LStrAddRef
//   0x41c2c0  SysUtils.Trim
//   0x4094d4  System.@LStrFromUStr
//   0x1721250  AsScriptGenelU.MadSifreCoz
//   0x4094ac  System.@UStrFromLStr
//   0x17211c0  AsScriptGenelU.StringToStream
//   0x1721148  AsScriptGenelU.StreamDecompression
//   0x171eac8  ScrDataStorageU.TScrDataStorage.Create
//   0x17246e0  AsScriptGenelU.StreamToComponentProc
//   0x406a0c  System.TObject.Free



void ScrDataStorageU_LoadStringToScrDataStorage(undefined4 param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_64;
  undefined *puStack_60;
  undefined1 *puStack_5c;
  undefined4 uStack_58;
  undefined *puStack_54;
  undefined1 *puStack_50;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  undefined4 local_28;
  undefined4 local_24;
  undefined4 local_20;
  int local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_20 = 0;
  local_24 = 0;
  local_28 = 0;
  local_1c = 0;
  puStack_38 = (undefined1 *)0x171e8f9;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_38 = (undefined1 *)0x171e901;
  System__LStrAddRef(local_c);
  puStack_3c = &DAT_0171ea3a;
  uStack_40 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_40;
  local_10 = 0;
  puStack_48 = &DAT_0171ea00;
  uStack_4c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_4c;
  puStack_50 = (undefined1 *)0x171e92d;
  puStack_44 = &stack0xfffffffc;
  puStack_38 = &stack0xfffffffc;
  SysUtils_Trim(local_c,&local_1c);
  if (local_1c != 0) {
    puStack_50 = (undefined1 *)0x171e943;
    System__LStrFromUStr(&local_24,local_c,0);
    puStack_50 = (undefined1 *)local_24;
    puStack_54 = (undefined *)0x171e957;
    System__LStrFromUStr(&local_28,local_8,0);
    puVar1 = puStack_50;
    puStack_50 = (undefined1 *)0x171e963;
    AsScriptGenelU_MadSifreCoz(local_28,puVar1,&local_20);
    puStack_50 = (undefined1 *)0x171e96e;
    System__UStrFromLStr(&local_8,local_20);
  }
  puStack_50 = (undefined1 *)0x171e976;
  local_14 = AsScriptGenelU_StringToStream(local_8);
  puStack_54 = &DAT_0171e9ef;
  uStack_58 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_58;
  puStack_5c = (undefined1 *)0x171e98f;
  puStack_50 = &stack0xfffffffc;
  local_18 = AsScriptGenelU_StreamDecompression(local_14);
  puStack_60 = &DAT_0171e9d2;
  uStack_64 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_64;
  puStack_5c = &stack0xfffffffc;
  local_10 = TScrDataStorage_Create(&PTR_FUN_0171e344,1,0);
  AsScriptGenelU_StreamToComponentProc(local_18,local_10);
  puVar1 = puStack_5c;
  *in_FS_OFFSET = uStack_64;
  puStack_5c = &LAB_0171e9d9;
  puStack_60 = (undefined *)0x171e9d1;
  TObject_Free(local_18,uStack_64,puVar1);
  return;
}

