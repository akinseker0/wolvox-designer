
void FUN_01f52128(short param_1,int param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  int *piVar2;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar3;
  float10 in_ST1;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_28 = (undefined1 *)0x1f5213f;
  uStack_c = param_3;
  iStack_8 = param_2;
  thunk_FUN_0040867c(param_2);
  puStack_28 = (undefined1 *)0x1f52147;
  thunk_FUN_0040867c(uStack_c);
  puStack_2c = &DAT_01f52265;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  puStack_28 = &stack0xfffffffc;
  if (param_1 != 1) goto LAB_01f5224a;
  fVar3 = in_ST0;
  puStack_28 = &stack0xfffffffc;
  if (iStack_8 != 0) {
    puStack_28 = &stack0xfffffffc;
    if (iStack_8 == 0) goto LAB_01f5224a;
    puStack_28 = &stack0xfffffffc;
    piVar2 = (int *)FUN_006163b0(*(undefined4 *)(*(int *)(param_4 + -8) + 0xc94),iStack_8);
    fVar3 = in_ST1;
    (**(code **)(*piVar2 + 0x5c))();
    if ((float10)0.0 < in_ST0) goto LAB_01f5224a;
  }
  piVar2 = (int *)FUN_006163b0(*(undefined4 *)(*(int *)(param_4 + -8) + 0xc94),uStack_c);
  (**(code **)(*piVar2 + 0x5c))();
  if ((float10)0.0 < fVar3) {
    FUN_00617ce8(*(undefined4 *)(*(int *)(param_4 + -8) + 0xc94));
    piVar2 = (int *)FUN_006163b0(*(undefined4 *)(*(int *)(param_4 + -4) + 0x610),uStack_c);
    (**(code **)(*piVar2 + 0x5c))();
    piVar2 = (int *)FUN_006163b0(*(undefined4 *)(*(int *)(param_4 + -4) + 0x610),L"MIKTARI");
    (**(code **)(*piVar2 + 0x5c))();
    (**(code **)(**(int **)(*(int *)(param_4 + -8) + 0xec8) + 0x5c))();
    piVar2 = (int *)FUN_006163b0(*(undefined4 *)(*(int *)(param_4 + -8) + 0xc94),uStack_c);
    (**(code **)(*piVar2 + 0xcc))();
  }
LAB_01f5224a:
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &LAB_01f5226c;
  puStack_2c = (undefined *)0x1f52264;
  thunk_FUN_00407e58(&uStack_c,2,puVar1);
  return;
}

