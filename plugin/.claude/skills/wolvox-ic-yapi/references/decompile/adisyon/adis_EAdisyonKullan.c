// TEAdisyonSender_EAdisyonKullan  entry=01878144  body=178 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1878144  EAdisyonSenderU.TEAdisyonSender.EAdisyonKullan
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x6163b0  DB.TDataSet.FieldByName
//   0x43a294  Variants.@VarFromInt
//   0x43f270  Variants.@VarCmpEQ
//   0x40a20c  System.@FinalizeArray



void TEAdisyonSender_EAdisyonKullan(int param_1)

{
  char cVar1;
  int *piVar2;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar3;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 local_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 local_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_2c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  local_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  local_24 = 0;
  puStack_30 = &DAT_018781f6;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  cVar1 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)(param_1 + 0x4c),0x39);
  uVar3 = cVar1 == '\0';
  if (!(bool)uVar3) {
    piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 100),L"EADISYON_KULLAN");
    (**(code **)(*piVar2 + 0x84))(piVar2,&local_14);
    Variants__VarFromInt(&local_24,1,1);
    Variants__VarCmpEQ(&local_14,&local_24);
    if ((bool)uVar3) {
      piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 100),L"EFATURA_UBL_KULLAN");
      (**(code **)(*piVar2 + 100))();
    }
  }
  *in_FS_OFFSET = uStack_34;
  puStack_2c = &LAB_018781fd;
  puStack_30 = (undefined *)0x18781f5;
  System__FinalizeArray(&local_24,&DAT_00401304,2);
  return;
}

