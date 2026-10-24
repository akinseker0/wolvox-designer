
void FUN_01f69770(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 int param_5)

{
  undefined1 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  undefined4 uStack_24;
  undefined1 *puStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = (undefined1 *)0x1f69787;
  uStack_10 = param_3;
  uStack_c = param_2;
  uStack_8 = param_1;
  thunk_FUN_0040867c(param_1);
  puStack_14 = (undefined1 *)0x1f6978f;
  thunk_FUN_0040867c(uStack_c);
  puStack_14 = (undefined1 *)0x1f69797;
  thunk_FUN_0040867c(uStack_10);
  puStack_14 = (undefined1 *)0x1f6979f;
  thunk_FUN_0040867c(param_4);
  puStack_18 = &DAT_01f69898;
  puStack_1c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_1c;
  puStack_14 = &stack0xfffffffc;
  piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + 8),uStack_8);
  iVar3 = (**(code **)(*piVar2 + 100))();
  if (iVar3 == 1) {
    piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + -4),uStack_10);
    (**(code **)(*piVar2 + 0xd4))(piVar2,1);
  }
  else {
    piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + -4),uStack_10);
    (**(code **)(*piVar2 + 0xd4))(piVar2,0);
  }
  piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + 8),uStack_8);
  iVar3 = (**(code **)(*piVar2 + 100))();
  if (iVar3 == 1) {
    piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + 8),uStack_c);
    (**(code **)(*piVar2 + 0x5c))();
    if ((float10)0.0 < in_ST0) {
      piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + 8),uStack_c);
      (**(code **)(*piVar2 + 0x5c))();
      uStack_24 = SUB84((double)in_ST1,0);
      piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + -4),param_4);
      (**(code **)(*piVar2 + 0xcc))();
      goto LAB_01f69875;
    }
  }
  piVar2 = (int *)FUN_006163b0(*(undefined4 *)(param_5 + -4),param_4);
  (**(code **)(*piVar2 + 0x118))();
LAB_01f69875:
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &LAB_01f6989f;
  thunk_FUN_00407e58(&uStack_10,3,puVar1);
  thunk_FUN_00407e34(&param_4);
  return;
}

