// AsEAdisyon_WolvoxU_GetCariBilgi  entry=0186ccc0  body=78 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x186ccc0  AsEAdisyon_WolvoxU.GetCariBilgi
//   0x40867c  System.@LStrAddRef
//   0x18724c0  AsEAdisyon_WolvoxU.TMyDataSet.FieldByName
//   0x18724d4  AsEAdisyon_WolvoxU.TMyField.GetAsString
//   0x407e34  System.@LStrClr



void AsEAdisyon_WolvoxU_GetCariBilgi(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = (undefined1 *)0x186ccd2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_14 = &DAT_0186cd0e;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puStack_10 = &stack0xfffffffc;
  uVar2 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(param_4 + -4) + 0x60),local_8);
  TMyField_GetAsString(uVar2,param_3);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_0186cd15;
  puStack_14 = (undefined *)0x186cd0d;
  System__LStrClr(&local_8,uStack_18,puVar1);
  return;
}

