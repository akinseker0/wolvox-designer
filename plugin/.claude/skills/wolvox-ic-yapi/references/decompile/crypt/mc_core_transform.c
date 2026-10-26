// madCrypt_Encode  entry=007de58c  body=81 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7de58c  madCrypt.Encode
//   0x40867c  System.@LStrAddRef
//   0x408060  System.@EnsureAnsiString
//   0x40823c  System.@LStrLen
//   0x7de454  madCrypt.Encode
//   0x407e34  System.@LStrClr



void madCrypt_Encode(undefined4 param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = (undefined1 *)0x7de59e;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_14 = &DAT_007de5dd;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puStack_10 = &stack0xfffffffc;
  System__EnsureAnsiString(&local_8,0);
  uVar2 = System__LStrLen();
  madCrypt_Encode(local_8,uVar2,param_2);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_007de5e4;
  puStack_14 = (undefined *)0x7de5dc;
  System__LStrClr(&local_8,uStack_18,puVar1);
  return;
}

