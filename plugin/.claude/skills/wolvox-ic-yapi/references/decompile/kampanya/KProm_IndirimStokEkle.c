// TK_PromosyonTanimF_IndirimStokEkle  entry=02037758  body=250 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2037758  K_PromosyonTanimU.TK_PromosyonTanimF.IndirimStokEkle
//   0x617ce8  DB.TDataSet.Edit
//   0x617e34  DB.TDataSet.Append
//   0x6163b0  DB.TDataSet.FieldByName
//   0x407e58  System.@LStrArrayClr



void TK_PromosyonTanimF_IndirimStokEkle(int param_1,undefined4 param_2,byte param_3)

{
  undefined1 *puVar1;
  int *piVar2;
  undefined4 uVar3;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined1 *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  local_c = 0;
  local_10 = 0;
  uStack_8 = (uint)param_3 << 0x18;
  puStack_20 = &DAT_02037852;
  puStack_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_24;
  if (param_3 == 0) {
    TDataSet_Edit(*(undefined4 *)(param_1 + 0x5fc));
  }
  else {
    puStack_1c = &stack0xfffffffc;
    TDataSet_Append(*(undefined4 *)(param_1 + 0x5fc));
  }
  piVar2 = (int *)TDataSet_FieldByName(param_2,L"BLKODU");
  uVar3 = (**(code **)(*piVar2 + 0x68))();
  uVar4 = extraout_EDX;
  (**(code **)(**(int **)(param_1 + 0x608) + 0xd8))();
  piVar2 = (int *)TDataSet_FieldByName(param_2,L"STOKKODU");
  (**(code **)(*piVar2 + 0x74))(piVar2,&local_c,*piVar2,uVar3,uVar4);
  (**(code **)(**(int **)(param_1 + 0x60c) + 0xe4))(*(int **)(param_1 + 0x60c),local_c);
  piVar2 = (int *)TDataSet_FieldByName(param_2,L"STOK_ADI");
  (**(code **)(*piVar2 + 0x74))(piVar2,&local_10);
  (**(code **)(**(int **)(param_1 + 0x610) + 0xe4))(*(int **)(param_1 + 0x610),local_10);
  if (uStack_8._3_1_ != '\0') {
    (**(code **)(**(int **)(param_1 + 0x614) + 0xcc))();
    (**(code **)(**(int **)(param_1 + 0x618) + 0xcc))();
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = uVar3;
  puStack_24 = &LAB_02037859;
  System__LStrArrayClr(&local_10,2,puVar1);
  return;
}

