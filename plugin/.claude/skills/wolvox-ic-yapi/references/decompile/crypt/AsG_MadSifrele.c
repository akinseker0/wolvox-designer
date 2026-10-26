// TAsGenelCmp_MadSifrele  entry=017ae738  body=112 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17ae738  AsGenelU.TAsGenelCmp.MadSifrele
//   0x40867c  System.@LStrAddRef
//   0x407ee4  System.@LStrLAsg
//   0x7de304  madCrypt.Encrypt
//   0x7de58c  madCrypt.Encode
//   0x407e58  System.@LStrArrayClr



void TAsGenelCmp_MadSifrele(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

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
  puStack_18 = (undefined1 *)0x17ae752;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = (undefined1 *)0x17ae75a;
  System__LStrAddRef(local_c);
  puStack_1c = &DAT_017ae7a8;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_18 = &stack0xfffffffc;
  System__LStrLAsg(&local_10,local_8);
  madCrypt_Encrypt(&local_10,local_c);
  madCrypt_Encode(local_10,param_4);
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_017ae7af;
  puStack_1c = (undefined *)0x17ae7a7;
  System__LStrArrayClr(&local_10,3,puVar1);
  return;
}

