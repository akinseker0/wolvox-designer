// TF_GunSonuRaporuF_OzelDegerAyarla  entry=023a5cd8  body=198 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x23a5cd8  F_GunSonuRaporuU.TF_GunSonuRaporuF.OzelDegerAyarla
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x617e34  DB.TDataSet.Append
//   0x4fbf90  Controls.TControl.GetText
//   0x407e58  System.@LStrArrayClr



void TF_GunSonuRaporuF_OzelDegerAyarla(int param_1)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &DAT_023a5d9e;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  (**(code **)(**(int **)(param_1 + 0x564) + 0x1a8))(*(int **)(param_1 + 0x564),1);
  TJvMemoryData_EmptyTable(*(undefined4 *)(param_1 + 0x564));
  TDataSet_Append(*(undefined4 *)(param_1 + 0x564));
  TControl_GetText(*(undefined4 *)(param_1 + 0x550),&local_8);
  (**(code **)(**(int **)(param_1 + 0x568) + 0xe4))(*(int **)(param_1 + 0x568),local_8);
  TControl_GetText(*(undefined4 *)(param_1 + 0x4cc),&local_c);
  (**(code **)(**(int **)(param_1 + 0x56c) + 0xe4))(*(int **)(param_1 + 0x56c),local_c);
  TControl_GetText(*(undefined4 *)(param_1 + 0x400),&local_10);
  (**(code **)(**(int **)(param_1 + 0x570) + 0xe4))(*(int **)(param_1 + 0x570),local_10);
  (**(code **)(**(int **)(param_1 + 0x564) + 0x2a4))();
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_023a5da5;
  puStack_1c = (undefined *)0x23a5d9d;
  System__LStrArrayClr(&local_10,3,puVar1);
  return;
}

