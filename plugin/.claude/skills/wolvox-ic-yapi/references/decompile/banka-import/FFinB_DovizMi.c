// FFinB_DovizMi  entry=020981d4  body=161 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25f76d8  DmGenelU.KPBSimge
//   0x42f55c  StrUtils.MatchText
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x2098290  "TRY"
//   0x20982a4  "TL"



void FFinB_DovizMi(int param_1)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined *puStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_24 = &stack0xfffffffc;
  iStack_8 = 0;
  uStack_c = 0;
  uStack_1c = 0;
  puStack_28 = &UNK_02098275;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  (**(code **)(**(int **)(param_1 + 0x4d4) + 0x74))(*(int **)(param_1 + 0x4d4),&iStack_8);
  if (iStack_8 != 0) {
    (**(code **)(**(int **)(param_1 + 0x4d4) + 0x74))(*(int **)(param_1 + 0x4d4),&uStack_c);
    uVar2 = uStack_c;
    puStack_18 = &UNK_02098290;
    puStack_14 = &UNK_020982a4;
    DmGenelU_KPBSimge(&uStack_1c);
    uStack_10 = uStack_1c;
    StrUtils_MatchText(uVar2,&puStack_18,2);
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &UNK_0209827c;
  puStack_28 = (undefined *)0x2098267;
  System__LStrClr(&uStack_1c,uStack_2c,puVar1);
  puStack_28 = (undefined *)0x2098274;
  System__LStrArrayClr(&uStack_c,2);
  return;
}

