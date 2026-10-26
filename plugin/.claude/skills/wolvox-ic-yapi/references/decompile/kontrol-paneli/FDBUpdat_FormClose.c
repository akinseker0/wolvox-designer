// FDBUpdat_FormClose  entry=01b0b888  body=72 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void FDBUpdat_FormClose(int param_1)

{
  int iVar1;
  
  iVar1 = *(int *)(*(int *)(param_1 + 0x3e4) + 8) + -1;
  if (-1 < iVar1) {
    do {
      FUN_01b0c158(*(undefined4 *)(param_1 + 0x3e4),iVar1);
      FUN_00406a1c();
      iVar1 = iVar1 + -1;
    } while (iVar1 != -1);
  }
  FUN_00406a1c(*(undefined4 *)(param_1 + 0x3e4));
  FUN_00406a1c(*(undefined4 *)(param_1 + 1000));
  return;
}

