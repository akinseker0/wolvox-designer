// KTaks_Cari_QCalcFields  entry=01bf5b70  body=106 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25f4628  DmGenelU.AlanBirlestir
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1bf5bf4  "ADI"
//   0x1bf5c08  "SOYADI"



void KTaks_Cari_QCalcFields(int param_1)

{
  undefined *puVar1;
  int *in_FS_OFFSET;
  int iStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined *puStack_10;
  undefined *puStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_1c = &UNK_01bf5bda;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  puStack_10 = &UNK_01bf5bf4;
  puStack_c = &UNK_01bf5c08;
  DmGenelU_AlanBirlestir(*(undefined4 *)(param_1 + 0x40c),&puStack_10,1);
  (**(code **)(**(int **)(param_1 + 0x440) + 0xe4))(*(int **)(param_1 + 0x440),uStack_8);
  puVar1 = puStack_1c;
  *in_FS_OFFSET = (int)&uStack_8;
  puStack_1c = &UNK_01bf5be1;
  iStack_20 = 0x1bf5bd9;
  System__LStrClr(&uStack_8,&uStack_8,puVar1);
  return;
}

