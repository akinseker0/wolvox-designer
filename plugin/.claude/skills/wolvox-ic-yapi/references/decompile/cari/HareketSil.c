// cari_HareketSil  entry=01eb5890  body=154 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x422160  SysUtils.FloatToStr
//   0x409764  System.@UStrCat3
//   0x409278  System.@UStrArrayClr
// --- Referans verilen string'ler ---
//   0x1eb5944  "UPDATE KASAHR SET SILINDI=1 WHERE BLCHKODU="
//   0x1eb59a8  "DELETE FROM KASAHR WHERE BLCHKODU="



void cari_HareketSil(char param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                    undefined4 param_5,ushort param_6,int param_7)

{
  uint uVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  puStack_1c = &UNK_01eb592a;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  if (param_1 == '\0') {
    uVar1 = (uint)param_6;
    puStack_18 = &stack0xfffffffc;
    SysUtils_FloatToStr(&uStack_c);
    System__UStrCat3(&uStack_8,&UNK_01eb5944,uStack_c,param_4,param_5);
    (**(code **)(**(int **)(param_7 + 0xc) + 0x38))(*(int **)(param_7 + 0xc),uStack_8);
  }
  else {
    uVar1 = (uint)param_6;
    SysUtils_FloatToStr(&uStack_14);
    System__UStrCat3(&uStack_10,&UNK_01eb59a8,uStack_14,param_4,param_5);
    (**(code **)(**(int **)(param_7 + 0xc) + 0x38))(*(int **)(param_7 + 0xc),uStack_10);
  }
  *in_FS_OFFSET = param_4;
  System__UStrArrayClr(&uStack_14,4,uVar1,&UNK_01eb5931);
  return;
}

