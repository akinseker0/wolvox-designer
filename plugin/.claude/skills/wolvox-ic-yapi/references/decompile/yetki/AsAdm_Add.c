// TAsAdminUser_Add  entry=017654a4  body=147 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17654a4  AsAdminUserU.TAsAdminUser.Add
//   0x40867c  System.@LStrAddRef
//   0x1765ec8  AsAdminUserU.TAsAdminUser.FindItem
//   0x1765fd8  AsAdminUserU.TAsStoreCollection.Add
//   0x1766000  AsAdminUserU.TAsStoreCollectionItem.SetName
//   0x409280  System.@UStrAsg
//   0x17659cc  AsAdminUserU.TAsAdminUser.StoreItemLoadValue
//   0x407e58  System.@LStrArrayClr



void TAsAdminUser_Add(int param_1,undefined4 param_2,undefined4 param_3,undefined1 param_4,
                 undefined1 param_5,undefined4 param_6)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = (undefined1 *)0x17654bc;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = (undefined1 *)0x17654c4;
  System__LStrAddRef(local_c);
  puStack_1c = &DAT_01765537;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_18 = &stack0xfffffffc;
  iVar2 = TAsAdminUser_FindItem(param_1,local_8);
  if (iVar2 == 0) {
    iVar2 = TAsStoreCollection_Add(*(undefined4 *)(param_1 + 0x34));
    TAsStoreCollectionItem_SetName(iVar2,local_8);
    System__UStrAsg(iVar2 + 0x10,local_c);
    *(undefined4 *)(iVar2 + 0x1c) = param_6;
    *(undefined1 *)(iVar2 + 0x15) = param_5;
    *(undefined1 *)(iVar2 + 0x14) = param_4;
    TAsAdminUser_StoreItemLoadValue(param_1,iVar2);
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_0176553e;
  puStack_1c = (undefined *)0x1765536;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

