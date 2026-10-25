// ExecEvent  entry=017141e0  body=147 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void ExecEvent(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
              int param_5)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_8;
  
  for (iVar1 = param_5 * 4 + 3; -1 < iVar1; iVar1 = iVar1 + -1) {
  }
  puStack_18 = (undefined1 *)0x1714211;
  uStack_8 = param_3;
  thunk_FUN_0040867c(param_3);
  puStack_18 = (undefined1 *)0x1714223;
  FUN_0040a370(&stack0xffffffec,&DAT_00401304,param_5 + 1);
  puStack_1c = &DAT_01714273;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iVar1 = param_5;
  puStack_18 = &stack0xfffffffc;
  FUN_01713eb4(param_1,param_2,uStack_8,param_4,0xc,param_5,&stack0xffffffec);
  *in_FS_OFFSET = param_4;
  thunk_FUN_00407e34(&uStack_8,param_4,iVar1,&LAB_0171427a);
  FUN_0040a20c(&stack0xffffffec,&DAT_00401304,param_5 + 1);
  return;
}

