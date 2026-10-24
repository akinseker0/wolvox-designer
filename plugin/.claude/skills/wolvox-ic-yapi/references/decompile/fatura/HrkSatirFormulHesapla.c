
bool FUN_01f61ec8(void)

{
  int iVar1;
  int in_stack_00000004;
  
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0x146c) + 0x34) = 0;
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0x17ac) + 0x34) = 1;
  FUN_01f48a58(*(undefined4 *)(in_stack_00000004 + -4));
  iVar1 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -4) + 0x1aec) + 0x14))();
  if (0 < iVar1) {
    FUN_011879a0(*(undefined4 *)(*(int *)(in_stack_00000004 + -4) + 0x17ac));
  }
  iVar1 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -4) + 0x1aec) + 0x14))();
  return 0 < iVar1;
}

