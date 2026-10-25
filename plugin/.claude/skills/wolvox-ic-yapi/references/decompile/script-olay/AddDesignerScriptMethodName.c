// FUN_010b5de8  entry=010b5de8  body=266 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_010b5de8(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,undefined4 param_6)

{
  undefined1 *puVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined1 *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_14;
  int local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_10 = 0;
  local_14 = 0;
  puStack_1c = (undefined1 *)0x10b5e07;
  local_c = param_3;
  local_8 = param_2;
  thunk_FUN_0040867c(param_2);
  puStack_1c = (undefined1 *)0x10b5e0f;
  thunk_FUN_0040867c(local_c);
  puStack_1c = (undefined1 *)0x10b5e17;
  thunk_FUN_0040867c(param_6);
  puStack_1c = (undefined1 *)0x10b5e1f;
  thunk_FUN_0040867c(param_5);
  puStack_20 = &DAT_010b5ef2;
  puStack_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_24;
  puVar2 = &local_14;
  puStack_1c = &stack0xfffffffc;
  FUN_010b5b60(param_1,local_8,local_c,puVar2,param_6);
  FUN_0041c2c0(local_14,&local_10);
  if (local_10 == 0) {
    FUN_00617e34(*(undefined4 *)(param_1 + 0x6c8));
    (**(code **)(**(int **)(param_1 + 0x6cc) + 0xe4))(*(int **)(param_1 + 0x6cc),param_6);
    (**(code **)(**(int **)(param_1 + 0x6d0) + 0xe4))(*(int **)(param_1 + 0x6d0),param_5);
    (**(code **)(**(int **)(param_1 + 0x6d4) + 0xe4))(*(int **)(param_1 + 0x6d4),local_c);
    (**(code **)(**(int **)(param_1 + 0x6d8) + 0xe4))(*(int **)(param_1 + 0x6d8),local_8);
    (**(code **)(**(int **)(param_1 + 0x6dc) + 0xe4))
              (*(int **)(param_1 + 0x6dc),
               *(undefined4 *)(*(int *)(*(int *)(param_1 + 0x53c) + 0x3c) + 8));
    (**(code **)(**(int **)(param_1 + 0x6c8) + 0x2a4))();
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = (int)puVar2;
  puStack_24 = &LAB_010b5ef9;
  thunk_FUN_00407e58(&local_14,4,puVar1);
  thunk_FUN_00407e58(&param_5,2);
  return;
}

