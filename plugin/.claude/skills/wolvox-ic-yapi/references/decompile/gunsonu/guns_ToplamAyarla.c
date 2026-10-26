// guns_ToplamAyarla  entry=02391e58  body=117 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409280  System.@UStrAsg
//   0x41ce04  SysUtils.IntToStr
//   0x409848  System.@UStrCatN
//   0x407e34  System.@LStrClr



void guns_ToplamAyarla(undefined4 param_1,int param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 *puVar3;
  undefined4 *in_FS_OFFSET;
  undefined *puStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  for (iVar2 = param_2; -1 < iVar2; iVar2 = iVar2 + -1) {
  }
  puVar3 = (undefined4 *)&stack0xffffffec;
  puStack_1c = &UNK_02391ecd;
  puStack_20 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_20;
  System__UStrAsg(param_3,0);
  if (-1 < param_2) {
    param_2 = param_2 + 1;
    do {
      SysUtils_IntToStr(*puVar3,&uStack_8);
      puStack_20 = &UNK_02391ef0;
      System__UStrCatN(param_3,3);
      puVar3 = puVar3 + 1;
      param_2 = param_2 + -1;
    } while (param_2 != 0);
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = puStack_20;
  puStack_18 = &UNK_02391ed4;
  puStack_1c = (undefined *)0x2391ecc;
  System__LStrClr(&uStack_8,puStack_20,puVar1);
  return;
}

