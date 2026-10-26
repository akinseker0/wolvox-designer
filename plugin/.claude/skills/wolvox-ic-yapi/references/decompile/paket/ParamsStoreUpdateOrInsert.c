// AsScriptGenelU_ParamsStoreUpdateOrInsert  entry=01721bcc  body=152 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1721bcc  AsScriptGenelU.ParamsStoreUpdateOrInsert
//   0x40867c  System.@LStrAddRef
//   0x171f170  ScrDataStorageU.TParams.GetItem
//   0x171f130  ScrDataStorageU.TParams.Add
//   0x409280  System.@UStrAsg
//   0x171f274  ScrDataStorageU.TParamsItem.SetParamsType
//   0x407e58  System.@LStrArrayClr



void AsScriptGenelU_ParamsStoreUpdateOrInsert(int param_1,undefined4 param_2,undefined4 param_3,int param_4,undefined1 param_5)

{
  bool bVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = (undefined1 *)0x1721be7;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = (undefined1 *)0x1721bef;
  System__LStrAddRef(local_c);
  puStack_1c = &DAT_01721c64;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  if (param_1 < 0) {
    bVar1 = false;
  }
  else {
    bVar1 = param_1 < *(int *)(*(int *)(param_4 + 8) + 8);
  }
  if (bVar1) {
    puStack_18 = &stack0xfffffffc;
    iVar3 = TParams_GetItem(param_4,param_1);
  }
  else {
    puStack_18 = &stack0xfffffffc;
    iVar3 = TParams_Add(param_4);
  }
  System__UStrAsg(iVar3 + 0xc,local_8);
  System__UStrAsg(iVar3 + 0x10,local_c);
  TParamsItem_SetParamsType(iVar3,param_5);
  puVar2 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_01721c6b;
  puStack_1c = (undefined *)0x1721c63;
  System__LStrArrayClr(&local_c,2,puVar2);
  return;
}

