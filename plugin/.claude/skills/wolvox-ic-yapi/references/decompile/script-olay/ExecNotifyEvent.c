// ExecNotifyEvent  entry=01714438  body=105 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void ExecNotifyEvent(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  code *pcStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = (undefined1 *)0x1714450;
  uStack_8 = param_3;
  thunk_FUN_0040867c(param_3);
  puStack_24 = &DAT_017144a1;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  puStack_20 = &stack0xfffffffc;
  iVar2 = FUN_004418a0(param_2,uStack_8,0);
  if (iVar2 != 0) {
    FUN_00440974(param_2,uStack_8,&pcStack_10);
    (*pcStack_10)(uStack_c,param_1);
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_017144a8;
  puStack_24 = (undefined *)0x17144a0;
  thunk_FUN_00407e34(&uStack_8,uStack_28,puVar1);
  return;
}

