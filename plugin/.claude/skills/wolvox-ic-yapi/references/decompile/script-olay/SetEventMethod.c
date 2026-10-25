// FUN_01714b2c  entry=01714b2c  body=254 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_01714b2c(int param_1,int param_2,undefined4 param_3,undefined4 param_4)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  undefined4 local_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 local_1c;
  int local_18;
  int local_14;
  int local_10;
  int local_c;
  undefined4 local_8;
  
  local_1c = 0;
  local_14 = 0;
  local_18 = 0;
  puStack_2c = (undefined1 *)0x1714b4f;
  local_8 = param_3;
  thunk_FUN_0040867c(param_3);
  puStack_2c = (undefined1 *)0x1714b57;
  thunk_FUN_0040867c(param_4);
  puStack_30 = &DAT_01714c34;
  local_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_34;
  puStack_3c = &DAT_01714bf7;
  uStack_40 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_40;
  puStack_38 = &stack0xfffffffc;
  puStack_2c = &stack0xfffffffc;
  if (param_2 != 0) {
    puStack_38 = &stack0xfffffffc;
    puStack_2c = &stack0xfffffffc;
    FUN_0041c2c0(local_8,&local_14);
    if (local_14 != 0) {
      FUN_0041c2c0(param_4,&local_18);
      if (local_18 != 0) {
        FUN_004094d4(&local_1c,param_4,0);
        FUN_00bb470c(*(undefined4 *)(param_1 + 0x48),local_1c,&local_10);
        iVar2 = FUN_004418a0(param_2,local_8,0);
        if (((iVar2 != 0) && (local_10 != 0)) && (local_c != 0)) {
          FUN_00442e00(param_2,iVar2,&local_10);
        }
        *in_FS_OFFSET = uStack_40;
        goto LAB_01714c01;
      }
    }
  }
  *in_FS_OFFSET = uStack_40;
LAB_01714c01:
  puVar1 = puStack_2c;
  *in_FS_OFFSET = local_34;
  puStack_2c = &LAB_01714c3b;
  puStack_30 = (undefined *)0x1714c16;
  FUN_00407e34(&local_1c,local_34,puVar1);
  puStack_30 = (undefined *)0x1714c23;
  thunk_FUN_00407e58(&local_18,2);
  puStack_30 = (undefined *)0x1714c2b;
  thunk_FUN_00407e34(&local_8);
  puStack_30 = (undefined *)0x1714c33;
  thunk_FUN_00407e34(&param_4);
  return;
}

