// FDBUpdat_FormCreate  entry=01b0b8d0  body=92 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void FDBUpdat_FormCreate(int param_1)

{
  undefined4 uVar1;
  
  uVar1 = FUN_01b0d168(&UNK_01b0b220,1,0);
  *(undefined4 *)(param_1 + 1000) = uVar1;
  (**(code **)(**(int **)(param_1 + 0x38c) + 0x1a8))(*(int **)(param_1 + 0x38c),1);
  FUN_004f7c40(*(undefined4 *)(param_1 + 0x3c0),*(undefined1 *)(*(int *)PTR_DAT_01f0279c + 0x34));
  uVar1 = FUN_01b0c2a0(&UNK_01b0a544,1);
  *(undefined4 *)(param_1 + 0x3e4) = uVar1;
  FUN_01b0be24(param_1);
  return;
}

