// TScrDataStorage_StreamString  entry=0171eba0  body=200 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x171eba0  ScrDataStorageU.TScrDataStorage.StreamString
//   0x40867c  System.@LStrAddRef
//   0x1724688  AsScriptGenelU.ComponentToStreamProc
//   0x17210bc  AsScriptGenelU.StreamCompression
//   0x17211e0  AsScriptGenelU.StreamToString
//   0x4094d4  System.@LStrFromUStr
//   0x17212d0  AsScriptGenelU.MadSifrele
//   0x4094ac  System.@UStrFromLStr
//   0x406a0c  System.TObject.Free



void TScrDataStorage_StreamString(undefined4 param_1,int param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  local_1c = 0;
  local_20 = 0;
  puStack_2c = (undefined1 *)0x171ebc2;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_30 = &DAT_0171eca2;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  puStack_38 = (undefined1 *)0x171ebd7;
  puStack_2c = &stack0xfffffffc;
  local_c = AsScriptGenelU_ComponentToStreamProc(param_1);
  puStack_38 = (undefined1 *)0x171ebe2;
  local_10 = AsScriptGenelU_StreamCompression(local_c);
  puStack_3c = &DAT_0171ec68;
  uStack_40 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_40;
  if (local_8 == 0) {
    puStack_38 = &stack0xfffffffc;
    AsScriptGenelU_StreamToString(local_10,param_3);
  }
  else {
    puStack_38 = &stack0xfffffffc;
    AsScriptGenelU_StreamToString(local_10,&local_1c);
    System__LStrFromUStr(&local_18,local_1c,0);
    uVar2 = local_18;
    System__LStrFromUStr(&local_20,local_8,0);
    AsScriptGenelU_MadSifrele(uVar2,local_20,&local_14);
    System__UStrFromLStr(param_3,local_14);
  }
  puVar1 = puStack_38;
  *in_FS_OFFSET = uStack_40;
  puStack_38 = &LAB_0171ec6f;
  puStack_3c = (undefined *)0x171ec5f;
  TObject_Free(local_10,uStack_40,puVar1);
  puStack_3c = (undefined *)0x171ec67;
  TObject_Free(local_c);
  return;
}

