// ik_FindFieldSeries  entry=01550a3c  body=128 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x15520c4  AsGrafikU.TList<AsGrafikU.TFieldSeries>.GetItem
//   0x41bba4  SysUtils.CompareText
//   0x407e34  System.@LStrClr



void ik_FindFieldSeries(int param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_8;
  
  puStack_1c = (undefined1 *)0x1550a52;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_20 = &UNK_01550abc;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  iVar4 = *(int *)(*(int *)(param_1 + 0x4dc) + 8);
  puStack_1c = &stack0xfffffffc;
  if (-1 < iVar4 + -1) {
    iVar3 = 0;
    puStack_1c = &stack0xfffffffc;
    do {
      iVar2 = TFieldSeries__GetItem(*(undefined4 *)(param_1 + 0x4dc),iVar3);
      iVar2 = SysUtils_CompareText(*(undefined4 *)(iVar2 + 4),uStack_8);
      if (iVar2 == 0) {
        TFieldSeries__GetItem(*(undefined4 *)(param_1 + 0x4dc),iVar3);
      }
      iVar3 = iVar3 + 1;
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
  }
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &UNK_01550ac3;
  puStack_20 = (undefined *)0x1550abb;
  System__LStrClr(&uStack_8,uStack_24,puVar1);
  return;
}

