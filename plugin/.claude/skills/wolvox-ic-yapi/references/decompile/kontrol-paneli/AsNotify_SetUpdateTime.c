// AsNotify_SetUpdateTime  entry=01a74a8c  body=258 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void AsNotify_SetUpdateTime
               (int param_1,char param_2,undefined4 param_3,undefined4 param_4,undefined4 param_5)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 *in_FS_OFFSET;
  float10 in_ST1;
  undefined4 uStack_48;
  undefined *puStack_44;
  undefined1 *puStack_40;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined4 uStack_20;
  double dStack_1c;
  double dStack_14;
  undefined2 uStack_c;
  undefined2 uStack_a;
  undefined2 uStack_8;
  char cStack_5;
  
  puStack_40 = &stack0xfffffffc;
  uStack_2c = 0;
  uStack_28 = 0;
  uStack_24 = 0;
  uStack_20 = 0;
  puStack_44 = &UNK_01a74b8e;
  uStack_48 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_48;
  cStack_5 = param_2;
  FUN_00423370(&uStack_8,&uStack_a,&uStack_c,param_4,param_5);
  FUN_00489200(uStack_8,uStack_a,uStack_c,0,0,0,0);
  FUN_004890f8();
  *(double *)(param_1 + 0x60) = (double)in_ST1;
  if (cStack_5 == '\0') {
    if (*(char *)(param_1 + 0x3c) == '\0') {
      uVar2 = FUN_004052c4();
      dStack_1c = (double)CONCAT44(extraout_EDX_00,uVar2);
      (**(code **)(**(int **)(param_1 + 0x34) + 0x34))
                (*(int **)(param_1 + 0x34),0,L"UPDATE_TIME",dStack_1c);
      (**(code **)(**(int **)(param_1 + 0x34) + 0x60))();
    }
    else {
      FUN_00455f9c(&uStack_2c,0,1);
      uVar2 = func_0x00f0fa4c(*(undefined4 *)(param_1 + 0x38),L"UPDATE_TIME",&uStack_2c);
      uVar3 = FUN_004052c4();
      dStack_14 = (double)CONCAT44(extraout_EDX,uVar3);
      func_0x00f108e0(uVar2);
    }
  }
  puVar1 = puStack_40;
  *in_FS_OFFSET = uStack_48;
  puStack_40 = &UNK_01a74b95;
  puStack_44 = (undefined *)0x1a74b8d;
  FUN_00450c24(&uStack_2c,uStack_48,puVar1);
  return;
}

