// ExecTimerEvent  entry=01714e58  body=131 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void ExecTimerEvent(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  
  puStack_18 = (undefined1 *)0x1714e6e;
  thunk_FUN_0040867c(param_3);
  puStack_1c = &DAT_01714ef8;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_24 = (undefined1 *)0x1714e8a;
  puStack_18 = &stack0xfffffffc;
  iVar1 = FUN_004be2d8(&PTR_FUN_01704cac,1,0);
  puStack_28 = &DAT_01714edb;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  puStack_24 = &stack0xfffffffc;
  FUN_00409280(iVar1 + 0x50,param_3);
  FUN_004be474(iVar1,0);
  FUN_004be484(iVar1,param_2);
  FUN_004be494(iVar1);
  FUN_004be474(iVar1,1);
  *in_FS_OFFSET = uStack_2c;
  return;
}

