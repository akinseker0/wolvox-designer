// seri_IsTransfer  entry=019d1660  body=87 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x409a08  System.@UStrEqual
//   0x407e34  System.@LStrClr



void seri_IsTransfer(undefined4 param_1)

{
  undefined1 *puVar1;
  int iVar2;
  undefined **ppuVar3;
  undefined4 *in_FS_OFFSET;
  char cVar4;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_8;
  
  puStack_18 = (undefined1 *)0x19d1672;
  uStack_8 = param_1;
  System__LStrAddRef(param_1);
  cVar4 = true;
  puStack_1c = &UNK_019d16b7;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iVar2 = 5;
  ppuVar3 = &PTR_u_ANA_SERINO_026cb9d4;
  puStack_18 = &stack0xfffffffc;
  do {
    System__UStrEqual(*ppuVar3,uStack_8);
    puVar1 = puStack_18;
    if (cVar4 != '\0') break;
    ppuVar3 = ppuVar3 + 1;
    iVar2 = iVar2 + -1;
    cVar4 = iVar2 == 0;
  } while (!(bool)cVar4);
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_019d16be;
  puStack_1c = (undefined *)0x19d16b6;
  System__LStrClr(&uStack_8,uStack_20,puVar1);
  return;
}

