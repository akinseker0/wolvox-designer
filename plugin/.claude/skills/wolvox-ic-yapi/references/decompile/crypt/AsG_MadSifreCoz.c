// TAsGenelCmp_MadSifreCoz  entry=017ae6b8  body=112 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17ae6b8  AsGenelU.TAsGenelCmp.MadSifreCoz
//   0x40867c  System.@LStrAddRef
//   0x7de73c  madCrypt.Decode
//   0x7de398  madCrypt.Decrypt
//   0x407e88  System.@LStrAsg
//   0x407e58  System.@LStrArrayClr



void TAsGenelCmp_MadSifreCoz(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_10 = 0;
  puStack_18 = (undefined1 *)0x17ae6d2;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = (undefined1 *)0x17ae6da;
  System__LStrAddRef(local_c);
  puStack_1c = &DAT_017ae728;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_18 = &stack0xfffffffc;
  madCrypt_Decode(local_8,&local_10);
  madCrypt_Decrypt(&local_10,local_c);
  System__LStrAsg(param_4,local_10);
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_017ae72f;
  puStack_1c = (undefined *)0x17ae727;
  System__LStrArrayClr(&local_10,3,puVar1);
  return;
}

