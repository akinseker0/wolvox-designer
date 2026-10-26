// TAsGrafikF_AddFieldSeries  entry=01550ad0  body=99 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1550ad0  AsGrafikU.TAsGrafikF.AddFieldSeries
//   0x40867c  System.@LStrAddRef
//   0x4069dc  System.TObject.Create
//   0x409280  System.@UStrAsg
//   0x15523bc  AsGrafikU.TList<AsGrafikU.TFieldSeries>.Add
//   0x407e34  System.@LStrClr



void TAsGrafikF_AddFieldSeries(int param_1,undefined4 param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_8;
  
  puStack_18 = (undefined1 *)0x1550ae6;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_1c = &DAT_01550b33;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_18 = &stack0xfffffffc;
  iVar2 = TObject_Create(&DAT_0154dc2c,1);
  System__UStrAsg(iVar2 + 4,local_8);
  *(undefined4 *)(iVar2 + 8) = param_3;
  TFieldSeries__Add(*(undefined4 *)(param_1 + 0x4dc),iVar2);
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_01550b3a;
  puStack_1c = (undefined *)0x1550b32;
  System__LStrClr(&local_8,uStack_20,puVar1);
  return;
}

