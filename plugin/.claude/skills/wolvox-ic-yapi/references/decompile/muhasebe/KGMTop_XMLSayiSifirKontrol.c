// KGMTop_XMLSayiSifirKontrol  entry=024267f8  body=87 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x409280  System.@UStrAsg
//   0x409a08  System.@UStrEqual
//   0x407e34  System.@LStrClr



void KGMTop_XMLSayiSifirKontrol(undefined4 param_1,undefined4 *param_2)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar2;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = (undefined1 *)0x242680a;
  uStack_8 = param_1;
  System__LStrAddRef(param_1);
  uVar2 = 1;
  puStack_14 = &UNK_0242684f;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puStack_10 = &stack0xfffffffc;
  System__UStrAsg(param_2,uStack_8);
  System__UStrEqual(*param_2,&UNK_02426868);
  if ((bool)uVar2) {
    System__UStrAsg(param_2,0);
  }
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &UNK_02426856;
  puStack_14 = (undefined *)0x242684e;
  System__LStrClr(&uStack_8,uStack_18,puVar1);
  return;
}

