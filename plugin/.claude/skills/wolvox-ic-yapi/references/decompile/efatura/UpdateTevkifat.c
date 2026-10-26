// TAsEFatura_Wolvox_UpdateTevkifat  entry=018cbb20  body=162 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18cbb20  AsEFatura_WolvoxU.TAsEFatura_Wolvox.UpdateTevkifat
//   0x40867c  System.@LStrAddRef
//   0x18cc7e0  AsEFatura_WolvoxU.TList<AsEFatura_WolvoxU.TEFaturaTev>.GetEnumerator
//   0x18cc850  AsEFatura_WolvoxU.TList<AsEFatura_WolvoxU.TEFaturaTev>.TEnumerator.MoveNext
//   0x18cc7f0  AsEFatura_WolvoxU.TList<AsEFatura_WolvoxU.TEFaturaTev>.TEnumerator.GetCurrent
//   0x409a08  System.@UStrEqual



void TAsEFatura_Wolvox_UpdateTevkifat(int param_1,undefined4 param_2,undefined4 param_3)

{
  char cVar1;
  int *piVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  
  puStack_24 = (undefined1 *)0x18cbb38;
  System__LStrAddRef(param_2);
  puStack_24 = (undefined1 *)0x18cbb40;
  System__LStrAddRef(param_3);
  puStack_28 = &DAT_018cbc67;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  puStack_30 = (undefined1 *)0x18cbb65;
  puStack_24 = &stack0xfffffffc;
  piVar2 = (int *)TEFaturaTev__GetEnumerator(*(undefined4 *)(param_1 + 0x8c));
  puStack_34 = &DAT_018cbbc2;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  puStack_30 = &stack0xfffffffc;
  do {
    cVar1 = TEnumerator_MoveNext(piVar2);
    uVar4 = cVar1 == '\0';
    if ((bool)uVar4) break;
    iVar3 = TEnumerator_GetCurrent(piVar2);
    System__UStrEqual(*(undefined4 *)(iVar3 + 4),param_2);
  } while (!(bool)uVar4);
  *in_FS_OFFSET = uStack_38;
  puStack_30 = &LAB_018cbbc9;
  if (piVar2 != (int *)0x0) {
    puStack_34 = (undefined *)0x18cbbc1;
    (**(code **)(*piVar2 + -4))(piVar2,1);
  }
  return;
}

