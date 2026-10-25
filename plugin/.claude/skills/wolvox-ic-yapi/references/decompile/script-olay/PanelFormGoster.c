// PanelFormGoster  entry=0171526c  body=83 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void PanelFormGoster(int param_1,undefined4 param_2,undefined4 param_3,undefined1 param_4,
                    byte param_5)

{
  uint uVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_8;
  
  puStack_18 = (undefined1 *)0x1715282;
  uStack_8 = param_3;
  thunk_FUN_0040867c(param_3);
  puStack_1c = &DAT_017152bf;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uVar1 = (uint)param_5;
  uVar2 = 1;
  puStack_18 = &stack0xfffffffc;
  FUN_017b02b0(*(undefined4 *)(param_1 + 0x4c),param_2,uStack_8,1,param_4);
  *in_FS_OFFSET = uVar2;
  thunk_FUN_00407e34(&uStack_8,uVar2,uVar1,&LAB_017152c6);
  return;
}

