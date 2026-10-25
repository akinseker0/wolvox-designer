// FUN_010b4cb8  entry=010b4cb8  body=182 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_010b4cb8(undefined4 param_1,undefined4 param_2,int param_3,undefined4 param_4,
                 undefined4 *param_5)

{
  int iVar1;
  undefined1 *puVar2;
  char cVar3;
  int *in_FS_OFFSET;
  undefined4 *puStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_24 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  puStack_28 = &DAT_010b4d6e;
  puStack_2c = (undefined4 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_2c;
  puVar2 = &stack0xfffffffc;
  if (param_3 != 0) {
    FUN_004092d4(&local_8,*(undefined4 *)(param_3 + 8));
    iVar1 = *(int *)(param_3 + 4);
    cVar3 = FUN_00406c28(iVar1,&PTR_FUN_004cfb5c);
    if (cVar3 == '\0') {
      FUN_004092d4(&local_c,*(undefined4 *)(iVar1 + 8));
    }
    else {
      FUN_004092d4(&local_c,0);
    }
    FUN_00406c28(param_3,&PTR_FUN_010e9620);
    (**(code **)*param_5)(param_5,&local_14);
    puStack_28 = (undefined *)local_14;
    puStack_2c = &local_10;
    FUN_010b5b60(param_1,local_c,local_8);
    FUN_00409280(param_4,local_10);
    puVar2 = puStack_24;
  }
  puStack_24 = puVar2;
  puVar2 = puStack_24;
  *in_FS_OFFSET = (int)puStack_2c;
  puStack_24 = &LAB_010b4d75;
  puStack_28 = (undefined *)0x10b4d60;
  thunk_FUN_00407e34(&local_14,puStack_2c,puVar2);
  puStack_28 = (undefined *)0x10b4d6d;
  thunk_FUN_00407e58(&local_10,3);
  return;
}

