// FUN_01739124  entry=01739124  body=161 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_01739124(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  undefined1 *puVar1;
  int iVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  int local_10;
  undefined4 local_8;
  
  puStack_20 = (undefined1 *)0x173913d;
  local_8 = param_3;
  thunk_FUN_0040867c(param_3);
  puStack_20 = (undefined1 *)0x1739145;
  thunk_FUN_0040867c(param_4);
  puStack_24 = &DAT_017391c5;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  iVar3 = *(int *)(*(int *)(param_1 + 0xbc) + 8);
  puStack_20 = &stack0xfffffffc;
  if (-1 < iVar3 + -1) {
    local_10 = 0;
    puStack_20 = &stack0xfffffffc;
    do {
      iVar2 = FUN_0173cc30(*(undefined4 *)(param_1 + 0xbc),local_10);
      uVar4 = 0x1739190;
      FUN_01714b2c(*(undefined4 *)(iVar2 + 100),param_2,local_8,param_4);
      uStack_28 = param_4;
      FUN_01714b2c(*(undefined4 *)(iVar2 + 0x68),param_2,local_8,uVar4);
      local_10 = local_10 + 1;
      iVar3 = iVar3 + -1;
    } while (iVar3 != 0);
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_017391cc;
  puStack_24 = (undefined *)0x17391bc;
  thunk_FUN_00407e34(&local_8,uStack_28,puVar1);
  puStack_24 = (undefined *)0x17391c4;
  thunk_FUN_00407e34(&param_4);
  return;
}

