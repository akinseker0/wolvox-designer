// GetEvent  entry=01713904  body=278 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void GetEvent(int param_1,undefined4 *param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_48;
  undefined *puStack_44;
  undefined1 *puStack_40;
  undefined4 uStack_30;
  int iStack_2c;
  int iStack_28;
  undefined1 auStack_24 [24];
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  uStack_30 = 0;
  puStack_40 = (undefined1 *)0x1713921;
  uStack_8 = param_3;
  thunk_FUN_0040867c(param_3);
  puStack_40 = (undefined1 *)0x171392f;
  FUN_0040a0e4(auStack_c,&DAT_008194d0);
  puStack_40 = (undefined1 *)0x171393d;
  FUN_0040a0e4(auStack_24,&DAT_00816614);
  puStack_44 = &DAT_01713a1a;
  uStack_48 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_48;
  if (param_2 == (undefined4 *)0x0) {
    puStack_40 = &stack0xfffffffc;
    FUN_004094d4(&uStack_30,uStack_8,0);
    FUN_00bb470c(*(undefined4 *)(param_1 + 0x48),uStack_30,&iStack_2c);
  }
  else {
    puStack_40 = &stack0xfffffffc;
    piVar2 = (int *)FUN_00824820(auStack_c,*param_2);
    iVar3 = (**(code **)(*piVar2 + 0x2c))(piVar2,uStack_8);
    if (iVar3 == 0) goto LAB_017139e0;
    FUN_00827e04(iVar3,param_2,auStack_24);
    piVar2 = (int *)FUN_0081f3c4(auStack_24);
    iStack_2c = *piVar2;
    iStack_28 = piVar2[1];
  }
  if (iStack_2c != 0) {
    iVar3 = FUN_004069dc(&DAT_00b5eb10,1);
    *(int *)(iVar3 + 4) = iStack_2c;
    *(int *)(iVar3 + 8) = iStack_28;
    *(undefined1 *)(iVar3 + 0x14) = 3;
    *(undefined4 **)(iVar3 + 0x10) = param_2;
    FUN_00409280(iVar3 + 0x18,uStack_8);
  }
LAB_017139e0:
  puVar1 = puStack_40;
  *in_FS_OFFSET = uStack_48;
  puStack_40 = &LAB_01713a21;
  puStack_44 = (undefined *)0x17139f5;
  FUN_00407e34(&uStack_30,uStack_48,puVar1);
  puStack_44 = (undefined *)0x1713a03;
  FUN_0040a1bc(auStack_24,&DAT_00816614);
  puStack_44 = (undefined *)0x1713a11;
  FUN_0040a1bc(auStack_c,&DAT_008194d0);
  puStack_44 = (undefined *)0x1713a19;
  thunk_FUN_00407e34(&uStack_8);
  return;
}

