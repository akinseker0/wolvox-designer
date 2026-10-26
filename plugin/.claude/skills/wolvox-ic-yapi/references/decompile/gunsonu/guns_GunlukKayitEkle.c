// F_GunSonuRaporuU_GunlukKayitEkle  entry=023a5e08  body=338 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x23a5e08  F_GunSonuRaporuU.GunlukKayitEkle
//   0x40867c  System.@LStrAddRef
//   0x617e34  DB.TDataSet.Append
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void F_GunSonuRaporuU_GunlukKayitEkle(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,float10 param_6,float10 param_7,undefined1 param_8,
                 undefined4 param_9,int param_10)

{
  undefined1 *puVar1;
  int *piVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = (undefined1 *)0x23a5e20;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = (undefined1 *)0x23a5e28;
  System__LStrAddRef(local_c);
  puStack_18 = (undefined1 *)0x23a5e30;
  System__LStrAddRef(param_9);
  piVar2 = (int *)(param_10 + -4);
  puStack_1c = &DAT_023a5f5a;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_18 = &stack0xfffffffc;
  TDataSet_Append(*(undefined4 *)(*piVar2 + 0x404));
  (**(code **)(**(int **)(*piVar2 + 0x40c) + 0xe4))(*(int **)(*piVar2 + 0x40c),local_8);
  (**(code **)(**(int **)(*piVar2 + 0x418) + 0xb8))(*(int **)(*piVar2 + 0x418),param_8);
  (**(code **)(**(int **)(*piVar2 + 0x41c) + 0xd4))(*(int **)(*piVar2 + 0x41c),param_1);
  if ((float10)0.0 < param_7) {
    (**(code **)(**(int **)(*piVar2 + 0x410) + 0xcc))();
  }
  if ((float10)0.0 < param_6) {
    (**(code **)(**(int **)(*piVar2 + 0x414) + 0xcc))();
  }
  if (0.0 < (double)CONCAT44(param_5,param_4)) {
    (**(code **)(**(int **)(*piVar2 + 0x408) + 0xc4))();
  }
  (**(code **)(**(int **)(*piVar2 + 0x430) + 0xe4))(*(int **)(*piVar2 + 0x430),local_c);
  (**(code **)(**(int **)(*piVar2 + 0x42c) + 0xe4))(*(int **)(*piVar2 + 0x42c),param_9);
  (**(code **)(**(int **)(*piVar2 + 0x404) + 0x2a4))();
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_023a5f61;
  puStack_1c = (undefined *)0x23a5f51;
  System__LStrArrayClr(&local_c,2,puVar1);
  puStack_1c = (undefined *)0x23a5f59;
  System__LStrClr(&param_9);
  return;
}

