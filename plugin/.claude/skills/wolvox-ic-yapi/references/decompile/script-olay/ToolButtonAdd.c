// ToolButtonAdd  entry=017144b8  body=184 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void ToolButtonAdd(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  undefined1 *puVar1;
  char cVar2;
  int *piVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  int iStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  iStack_10 = 0;
  puStack_20 = (undefined1 *)0x17144d6;
  uStack_c = param_1;
  uStack_8 = param_3;
  thunk_FUN_0040867c(param_3);
  puStack_20 = (undefined1 *)0x17144de;
  thunk_FUN_0040867c(param_4);
  puStack_24 = &DAT_01714570;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  puStack_20 = &stack0xfffffffc;
  cVar2 = FUN_00406c28(param_2,&PTR_FUN_00530a68);
  if (cVar2 != '\0') {
    piVar3 = (int *)FUN_0055016c(&PTR_LAB_0052f854,1,param_2);
    FUN_004fbfc8(piVar3,param_4);
    (**(code **)(*piVar3 + 0x78))(piVar3,param_2);
    uVar4 = 0x1714531;
    FUN_0041c2c0(uStack_8,&iStack_10);
    if (iStack_10 != 0) {
      uStack_28 = uStack_8;
      FUN_01714b2c(uStack_c,piVar3,L"OnClick",uVar4);
    }
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_01714577;
  puStack_24 = (undefined *)0x171455f;
  thunk_FUN_00407e34(&iStack_10,uStack_28,puVar1);
  puStack_24 = (undefined *)0x1714567;
  thunk_FUN_00407e34(&uStack_8);
  puStack_24 = (undefined *)0x171456f;
  thunk_FUN_00407e34(&param_4);
  return;
}

