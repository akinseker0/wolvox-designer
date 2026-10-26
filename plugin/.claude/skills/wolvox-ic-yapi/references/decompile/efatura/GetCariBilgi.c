// AsEFatura_WolvoxU_GetCariBilgi  entry=018b9734  body=152 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b9734  AsEFatura_WolvoxU.GetCariBilgi
//   0x40867c  System.@LStrAddRef
//   0x6163b0  DB.TDataSet.FieldByName
//   0x18cbc78  AsEFatura_WolvoxU.TMyDataSet.FieldByName
//   0x18cbc8c  AsEFatura_WolvoxU.TMyField.GetAsString
//   0x407e58  System.@LStrArrayClr



void AsEFatura_WolvoxU_GetCariBilgi(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_14 = (undefined1 *)0x18b974b;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_14 = (undefined1 *)0x18b9753;
  System__LStrAddRef(local_c);
  puStack_18 = &DAT_018b97cc;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  puStack_14 = &stack0xfffffffc;
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(param_4 + -8) + 0xcc),L"FATURADAN_BILGI_AL")
  ;
  iVar3 = (**(code **)(*piVar2 + 100))();
  if (iVar3 == 1) {
    uVar4 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(param_4 + -8) + 0x58),local_c);
    TMyField_GetAsString(uVar4,param_3);
  }
  else {
    uVar4 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(param_4 + -8) + 0x60),local_8);
    TMyField_GetAsString(uVar4,param_3);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_018b97d3;
  puStack_18 = (undefined *)0x18b97cb;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

