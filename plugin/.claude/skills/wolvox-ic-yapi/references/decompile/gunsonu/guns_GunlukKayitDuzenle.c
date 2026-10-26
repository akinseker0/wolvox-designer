// F_GunSonuRaporuU_GunlukKayitDuzenle  entry=023a5f70  body=372 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x23a5f70  F_GunSonuRaporuU.GunlukKayitDuzenle
//   0x43a294  Variants.@VarFromInt
//   0x617ce8  DB.TDataSet.Edit
//   0x434f1c  Variants.@VarClr



void F_GunSonuRaporuU_GunlukKayitDuzenle(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  int *piVar1;
  undefined *puVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  undefined4 local_34;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  float10 local_24;
  float10 local_14;
  
  puStack_44 = &stack0xfffffffc;
  local_34 = 0;
  local_30 = 0;
  local_2c = 0;
  local_28 = 0;
  puStack_48 = &DAT_023a60e4;
  uStack_4c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_4c;
  Variants__VarFromInt(&local_34,param_1,0xfc);
  piVar1 = *(int **)(*(int *)(param_4 + -4) + 0x404);
  cVar3 = (**(code **)(*piVar1 + 0x298))(piVar1,L"KODU",&local_34);
  if (cVar3 != '\0') {
    TDataSet_Edit(*(undefined4 *)(*(int *)(param_4 + -4) + 0x404));
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x410) + 0x5c))();
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x414) + 0x5c))();
    local_14 = (float10)(double)in_ST0 - in_ST1;
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x414) + 0x5c))();
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x410) + 0x5c))();
    local_24 = (float10)(double)in_ST2 - in_ST3;
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x410) + 0x118))();
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x414) + 0x118))();
    if ((float10)0.0 < local_14) {
      (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x410) + 0xcc))();
    }
    if ((float10)0.0 < local_24) {
      (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x414) + 0xcc))();
    }
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x404) + 0x2a4))();
  }
  puVar2 = puStack_48;
  *in_FS_OFFSET = 0;
  puStack_48 = &LAB_023a60eb;
  uStack_4c = 0x23a60e3;
  Variants__VarClr(&local_34,0,puVar2);
  return;
}

