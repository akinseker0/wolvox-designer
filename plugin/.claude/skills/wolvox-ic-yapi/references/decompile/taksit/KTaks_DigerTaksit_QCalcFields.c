// KTaks_DigerTaksit_QCalcFields  entry=01be533c  body=225 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25f76d8  DmGenelU.KPBSimge
//   0x42233c  SysUtils.FormatFloat
//   0x407e58  System.@LStrArrayClr



void KTaks_DigerTaksit_QCalcFields(int param_1)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  unkbyte10 in_ST0;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined2 uVar4;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  puStack_20 = &UNK_01be541d;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  iVar1 = (**(code **)(**(int **)(param_1 + 0x434) + 100))();
  if (iVar1 == 1) {
    DmGenelU_KPBSimge(&uStack_8);
    (**(code **)(**(int **)(param_1 + 0x4b8) + 0xe4))(*(int **)(param_1 + 0x4b8),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x49c) + 0x5c))();
    uVar2 = (undefined4)in_ST0;
    uVar3 = (undefined4)((unkuint10)in_ST0 >> 0x20);
    uVar4 = (undefined2)((unkuint10)in_ST0 >> 0x40);
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026ce6c0,&uStack_c);
    iVar1 = **(int **)(param_1 + 0x4bc);
    (**(code **)(iVar1 + 0xe4))(*(int **)(param_1 + 0x4bc),uStack_c,iVar1,uVar2,uVar3);
  }
  else {
    (**(code **)(**(int **)(param_1 + 0x498) + 0x74))(*(int **)(param_1 + 0x498),&uStack_10);
    (**(code **)(**(int **)(param_1 + 0x4b8) + 0xe4))(*(int **)(param_1 + 0x4b8),uStack_10);
    (**(code **)(**(int **)(param_1 + 0x49c) + 0x5c))();
    uVar2 = (undefined4)in_ST0;
    uVar3 = (undefined4)((unkuint10)in_ST0 >> 0x20);
    uVar4 = (undefined2)((unkuint10)in_ST0 >> 0x40);
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cce64,&uStack_14);
    iVar1 = **(int **)(param_1 + 0x4bc);
    (**(code **)(iVar1 + 0xe4))(*(int **)(param_1 + 0x4bc),uStack_14,iVar1,uVar2,uVar3);
  }
  *in_FS_OFFSET = uVar2;
  System__LStrArrayClr(&uStack_14,4,CONCAT22(0x1be,uVar4),0x5424);
  return;
}

