// AsNotify_Destroy  entry=01a74d04  body=189 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void AsNotify_Destroy(void)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  uint extraout_EDX;
  
  iVar3 = FUN_0040705c();
  puVar1 = PTR_DAT_01f040a4;
  FUN_0047ed10(*(undefined4 *)(iVar3 + 0x70));
  while( true ) {
    cVar2 = FUN_00745b88(*(undefined4 *)(iVar3 + 0x68));
    if (cVar2 != '\0') break;
    FUN_005141b0(*(undefined4 *)puVar1);
  }
  FUN_00406a1c(*(undefined4 *)(iVar3 + 0x68));
  while( true ) {
    cVar2 = FUN_00745b88(*(undefined4 *)(iVar3 + 0x6c));
    if (cVar2 != '\0') break;
    FUN_005141b0(*(undefined4 *)puVar1);
  }
  FUN_00406a1c(*(undefined4 *)(iVar3 + 0x6c));
  FUN_00406a1c(*(undefined4 *)(iVar3 + 0x94));
  FUN_00406a1c(*(undefined4 *)(iVar3 + 0x50));
  FUN_00406a1c(*(undefined4 *)(iVar3 + 0x98));
  if (*(int **)(iVar3 + 0x34) != (int *)0x0) {
    (**(code **)(**(int **)(iVar3 + 0x34) + 0x60))();
    FUN_00406a1c(*(undefined4 *)(iVar3 + 0x34));
  }
  if (*(int *)(iVar3 + 0x38) != 0) {
    FUN_00406a1c();
  }
  if (*(int *)(iVar3 + 0x54) != 0) {
    FUN_00406a1c();
  }
  FUN_0047ce58(iVar3,extraout_EDX & 0xfffffffc);
  if ('\0' < (char)extraout_EDX) {
    FUN_00407004(iVar3);
  }
  return;
}

