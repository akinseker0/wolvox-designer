// PostMessageCalcEvent  entry=017153a4  body=219 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void PostMessageCalcEvent(int param_1,undefined4 param_2,int param_3)

{
  undefined1 *puVar1;
  int *piVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_18;
  int iStack_14;
  int iStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  uStack_18 = 0;
  iStack_14 = 0;
  puStack_28 = (undefined1 *)0x17153c4;
  uStack_8 = param_2;
  thunk_FUN_0040867c(param_2);
  puStack_2c = &DAT_01715489;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  puStack_38 = &DAT_01715459;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_3c;
  puStack_34 = &stack0xfffffffc;
  puStack_28 = &stack0xfffffffc;
  FUN_0041c2c0(uStack_8,&iStack_14);
  if (iStack_14 == 0) {
    *in_FS_OFFSET = uStack_3c;
  }
  else {
    FUN_004094d4(&uStack_18,uStack_8,0);
    FUN_00bb470c(*(undefined4 *)(param_1 + 0x48),uStack_18,&iStack_10);
    if ((iStack_10 != 0) && (iStack_c != 0)) {
      piVar2 = (int *)FUN_00404bc0(0xc);
      *piVar2 = iStack_10;
      piVar2[1] = iStack_c;
      piVar2[2] = param_3;
      FUN_01715388(param_1,*(undefined4 *)(param_1 + 0x68),0x1416,2,piVar2);
    }
    *in_FS_OFFSET = uStack_3c;
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &LAB_01715490;
  puStack_2c = (undefined *)0x1715478;
  FUN_00407e34(&uStack_18,uStack_30,puVar1);
  puStack_2c = (undefined *)0x1715480;
  thunk_FUN_00407e34(&iStack_14);
  puStack_2c = (undefined *)0x1715488;
  thunk_FUN_00407e34(&uStack_8);
  return;
}

