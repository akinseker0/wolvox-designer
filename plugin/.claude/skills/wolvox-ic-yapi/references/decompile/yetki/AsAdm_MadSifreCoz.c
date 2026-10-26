// TAsAdminUser_MadSifreCoz  entry=0176577c  body=104 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x176577c  AsAdminUserU.TAsAdminUser.MadSifreCoz
//   0x40867c  System.@LStrAddRef
//   0x7de73c  madCrypt.Decode
//   0x7de398  madCrypt.Decrypt
//   0x407e88  System.@LStrAsg
//   0x407e58  System.@LStrArrayClr



void TAsAdminUser_MadSifreCoz(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_c;
  undefined4 local_8;
  
  local_c = 0;
  puStack_14 = (undefined1 *)0x1765795;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = &DAT_017657e4;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  puStack_14 = &stack0xfffffffc;
  madCrypt_Decode(local_8,&local_c);
  madCrypt_Decrypt(&local_c,"{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}");
  System__LStrAsg(param_3,local_c);
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_017657eb;
  puStack_18 = (undefined *)0x17657e3;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

