// AsAdm_MadSifrele  entry=01765824  body=104 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x407ee4  System.@LStrLAsg
//   0x7de304  madCrypt.Encrypt
//   0x7de58c  madCrypt.Encode
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x17658a4  "{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}"



void AsAdm_MadSifrele(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uStack_c = 0;
  puStack_14 = (undefined1 *)0x176583d;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = &UNK_0176588c;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  puStack_14 = &stack0xfffffffc;
  System__LStrLAsg(&uStack_c,uStack_8);
  madCrypt_Encrypt(&uStack_c,&UNK_017658a4);
  madCrypt_Encode(uStack_c,param_3);
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &UNK_01765893;
  puStack_18 = (undefined *)0x176588b;
  System__LStrArrayClr(&uStack_c,2,puVar1);
  return;
}

