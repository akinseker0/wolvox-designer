// KTaks_CariHr_QCalcFields  entry=01bf5128  body=265 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25f76d8  DmGenelU.KPBSimge
//   0x407e58  System.@LStrArrayClr



void KTaks_CariHr_QCalcFields(int param_1)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  double dStackY_2c;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_01bf5231;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  iVar1 = (**(code **)(**(int **)(param_1 + 0x498) + 100))();
  if (iVar1 == 1) {
    iVar1 = (**(code **)(**(int **)(param_1 + 0x4ac) + 100))();
    if (iVar1 == 1) {
      (**(code **)(**(int **)(param_1 + 0x4a8) + 0x74))(*(int **)(param_1 + 0x4a8),&uStack_8);
      (**(code **)(**(int **)(param_1 + 0x4fc) + 0xe4))(*(int **)(param_1 + 0x4fc),uStack_8);
      (**(code **)(**(int **)(param_1 + 0x4d0) + 0x5c))();
      (**(code **)(**(int **)(param_1 + 0x500) + 0xcc))();
      (**(code **)(**(int **)(param_1 + 0x4cc) + 0x5c))();
      (**(code **)(**(int **)(param_1 + 0x504) + 0xcc))();
      goto LAB_01bf5216;
    }
  }
  DmGenelU_KPBSimge(&uStack_c);
  (**(code **)(**(int **)(param_1 + 0x4fc) + 0xe4))(*(int **)(param_1 + 0x4fc),uStack_c);
  (**(code **)(**(int **)(param_1 + 0x4c8) + 0x5c))();
  (**(code **)(**(int **)(param_1 + 0x500) + 0xcc))();
  (**(code **)(**(int **)(param_1 + 0x4c4) + 0x5c))();
  (**(code **)(**(int **)(param_1 + 0x504) + 0xcc))();
LAB_01bf5216:
  dStackY_2c = (double)in_ST1;
  *in_FS_OFFSET = dStackY_2c._0_4_;
  System__LStrArrayClr(&uStack_c,2,SUB84((double)in_ST0,0),&UNK_01bf5238);
  return;
}

