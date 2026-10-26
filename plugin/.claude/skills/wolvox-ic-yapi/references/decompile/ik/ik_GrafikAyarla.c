// TF_GrafikF_GrafikAyarla  entry=01a31fc0  body=407 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a31fc0  F_GrafikU.TF_GrafikF.GrafikAyarla
//   0x40867c  System.@LStrAddRef
//   0x40a370  System.@AddRefArray
//   0x409280  System.@UStrAsg
//   0x1a32170  F_GrafikU.TF_GrafikF.CreateGraph
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray



void TF_GrafikF_GrafikAyarla(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,int param_5,
                 undefined4 param_6,int param_7,undefined4 param_8,int param_9)

{
  int *piVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 *puStack0000001c;
  undefined4 local_28;
  undefined *local_24;
  undefined1 *local_20;
  undefined4 *local_10;
  int local_c;
  undefined4 local_8;
  
  for (iVar3 = param_5; -1 < iVar3; iVar3 = iVar3 + -1) {
  }
  param_6 = (undefined4 *)&stack0xffffffe4;
  for (iVar3 = param_7; -1 < iVar3; iVar3 = iVar3 + -1) {
  }
  param_8 = (undefined4 *)&stack0xffffffe4;
  for (iVar3 = param_9; -1 < iVar3; iVar3 = iVar3 + -1) {
  }
  puStack0000001c = (undefined4 *)&stack0xffffffe4;
  local_20 = (undefined1 *)0x1a32014;
  local_8 = param_3;
  System__LStrAddRef(param_3);
  local_20 = (undefined1 *)0x1a32026;
  System__AddRefArray(puStack0000001c,&DAT_004012cc,param_9 + 1);
  local_20 = (undefined1 *)0x1a32038;
  System__AddRefArray(param_8,&DAT_004012cc,param_7 + 1);
  local_20 = (undefined1 *)0x1a3204a;
  System__AddRefArray(param_6,&DAT_004012cc,param_5 + 1);
  local_20 = (undefined1 *)0x1a32052;
  System__LStrAddRef(param_4);
  local_24 = &DAT_01a32157;
  local_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  piVar1 = *(int **)(*(int *)(*(int *)(param_1 + 0x3b4) + 0x42c) + 0x54);
  local_20 = &stack0xfffffffc;
  (**(code **)(*piVar1 + 0x2c))(piVar1,param_4);
  *(undefined4 *)(param_1 + 0x3e0) = param_2;
  System__UStrAsg(param_1 + 0x3e4,local_8);
  (**(code **)(**(int **)(param_1 + 1000) + 0x44))();
  (**(code **)(**(int **)(param_1 + 0x3ec) + 0x44))();
  (**(code **)(**(int **)(param_1 + 0x3f0) + 0x44))();
  if (-1 < param_9) {
    local_c = param_9 + 1;
    local_10 = param_6;
    puVar4 = puStack0000001c;
    puVar5 = param_8;
    do {
      (**(code **)(**(int **)(param_1 + 1000) + 0x38))(*(int **)(param_1 + 1000),*puVar4);
      (**(code **)(**(int **)(param_1 + 0x3ec) + 0x38))(*(int **)(param_1 + 0x3ec),*puVar5);
      (**(code **)(**(int **)(param_1 + 0x3f0) + 0x38))(*(int **)(param_1 + 0x3f0),*local_10);
      local_10 = local_10 + 1;
      puVar5 = puVar5 + 1;
      puVar4 = puVar4 + 1;
      local_c = local_c + -1;
    } while (local_c != 0);
  }
  TF_GrafikF_CreateGraph(param_1);
  puVar2 = local_20;
  *in_FS_OFFSET = local_28;
  local_20 = &LAB_01a3215e;
  local_24 = (undefined *)0x1a32118;
  System__LStrClr(&local_8,local_28,puVar2);
  local_24 = (undefined *)0x1a32120;
  System__LStrClr(&param_4);
  local_24 = (undefined *)0x1a32132;
  System__FinalizeArray(param_6,&DAT_004012cc,param_5 + 1);
  local_24 = (undefined *)0x1a32144;
  System__FinalizeArray(param_8,&DAT_004012cc,param_7 + 1);
  local_24 = (undefined *)0x1a32156;
  System__FinalizeArray(puStack0000001c,&DAT_004012cc,param_9 + 1);
  return;
}

