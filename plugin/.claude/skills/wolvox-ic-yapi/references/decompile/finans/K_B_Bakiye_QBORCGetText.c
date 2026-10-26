// K_B_Bakiye_QBORCGetText  entry=01b96ab0  body=178 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409a08  System.@UStrEqual
//   0x42233c  SysUtils.FormatFloat
//   0x409280  System.@UStrAsg
//   0x407e58  System.@LStrArrayClr



void K_B_Bakiye_QBORCGetText(int param_1,int *param_2,undefined4 param_3)

{
  undefined4 *in_FS_OFFSET;
  undefined1 uVar1;
  unkbyte10 in_ST0;
  undefined4 uStackY_38;
  undefined2 uVar2;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uVar1 = 1;
  puStack_28 = &UNK_01b96b62;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  (**(code **)(**(int **)(param_1 + 0x49c) + 0x74))(*(int **)(param_1 + 0x49c),&uStack_8);
  uVar2 = (undefined2)uStack_8;
  DmGenelU_KPBSimge(&uStack_c);
  System__UStrEqual(uVar2,uStack_c);
  if ((bool)uVar1) {
    (**(code **)(*param_2 + 0x5c))();
    uStackY_38 = (undefined4)in_ST0;
    uVar2 = (undefined2)((unkuint10)in_ST0 >> 0x40);
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026ce6c0,&uStack_10);
    System__UStrAsg(param_3,uStack_10);
  }
  else {
    (**(code **)(*param_2 + 0x5c))();
    uStackY_38 = (undefined4)in_ST0;
    uVar2 = (undefined2)((unkuint10)in_ST0 >> 0x40);
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cce64,&uStack_14);
    System__UStrAsg(param_3,uStack_14);
  }
  *in_FS_OFFSET = uStackY_38;
  System__LStrArrayClr(&uStack_14,4,CONCAT22(0x1b9,uVar2),0x6b69);
  return;
}

