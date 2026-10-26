// AsScriptGenelU_MadSifrele  entry=017212d0  body=113 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17212d0  AsScriptGenelU.MadSifrele
//   0x40867c  System.@LStrAddRef
//   0x407ee4  System.@LStrLAsg
//   0x7de304  madCrypt.Encrypt
//   0x7de58c  madCrypt.Encode
//   0x407e58  System.@LStrArrayClr



void AsScriptGenelU_MadSifrele(undefined4 param_1,undefined4 param_2,undefined4 param_3)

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
  puStack_18 = (undefined1 *)0x17212ec;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_18 = (undefined1 *)0x17212f4;
  System__LStrAddRef(local_c);
  puStack_1c = &DAT_01721341;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_18 = &stack0xfffffffc;
  System__LStrLAsg(&local_10,local_8);
  madCrypt_Encrypt(&local_10,local_c);
  madCrypt_Encode(local_10,param_3);
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_01721348;
  puStack_1c = (undefined *)0x1721340;
  System__LStrArrayClr(&local_10,3,puVar1);
  return;
}

