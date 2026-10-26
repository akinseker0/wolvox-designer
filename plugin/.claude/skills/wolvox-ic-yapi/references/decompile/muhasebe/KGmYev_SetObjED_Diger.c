// KGmYev_SetObjED_Diger  entry=01980acc  body=90 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xc55cc8  JvDBCombobox.TJvCustomDBComboBox.GetField
//   0x409a08  System.@UStrEqual
//   0x407e34  System.@LStrClr



void KGmYev_SetObjED_Diger(int param_1)

{
  undefined1 *puVar1;
  int *piVar2;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar3;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  uVar3 = 1;
  puStack_14 = &UNK_01980b26;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  piVar2 = (int *)TJvCustomDBComboBox_GetField(*(undefined4 *)(param_1 + 0x398));
  (**(code **)(*piVar2 + 0x74))(piVar2,&uStack_8);
  System__UStrEqual(uStack_8,L"other");
  (**(code **)(**(int **)(param_1 + 0x39c) + 0x74))(*(int **)(param_1 + 0x39c),uVar3);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &UNK_01980b2d;
  puStack_14 = (undefined *)0x1980b25;
  System__LStrClr(&uStack_8,uStack_18,puVar1);
  return;
}

