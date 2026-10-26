// IthG_GiderDagitimBLFH  entry=021a6d50  body=67 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed69c  Genel._
//   0x409280  System.@UStrAsg
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x21a6dac  "Tıklayınız..."



void IthG_GiderDagitimBLFH(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_021a6d93;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  Genel__(&UNK_021a6dac,&uStack_8);
  System__UStrAsg(param_3,uStack_8);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &UNK_021a6d9a;
  puStack_14 = (undefined *)0x21a6d92;
  System__LStrClr(&uStack_8,uStack_18,puVar1);
  return;
}

