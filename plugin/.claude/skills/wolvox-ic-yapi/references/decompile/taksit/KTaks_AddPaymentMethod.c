// K_TaksitOdeU_AddPaymentMethod  entry=01beaa40  body=121 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1beaa40  K_TaksitOdeU.AddPaymentMethod
//   0x40867c  System.@LStrAddRef
//   0x407e58  System.@LStrArrayClr



void K_TaksitOdeU_AddPaymentMethod(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  int *piVar1;
  undefined1 *puVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_10 = (undefined1 *)0x1beaa54;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_10 = (undefined1 *)0x1beaa5c;
  System__LStrAddRef(local_c);
  puStack_14 = &DAT_01beaab9;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  piVar1 = *(int **)(*(int *)(*(int *)(param_4 + -4) + 0x648) + 0x2ac);
  puStack_10 = &stack0xfffffffc;
  (**(code **)(*piVar1 + 0x38))(piVar1,local_8);
  piVar1 = *(int **)(*(int *)(*(int *)(param_4 + -4) + 0x648) + 0x340);
  (**(code **)(*piVar1 + 0x38))(piVar1,local_c);
  puVar2 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_01beaac0;
  puStack_14 = (undefined *)0x1beaab8;
  System__LStrArrayClr(&local_c,2,puVar2);
  return;
}

