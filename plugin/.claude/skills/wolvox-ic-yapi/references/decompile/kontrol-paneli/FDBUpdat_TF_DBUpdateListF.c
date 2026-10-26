// FDBUpdat_TF_DBUpdateListF  entry=01b09638  body=37 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void FDBUpdat_TF_DBUpdateListF(int param_1)

{
  char *pcVar1;
  byte bVar2;
  byte *pbVar3;
  char unaff_BL;
  undefined4 unaff_ESI;
  int unaff_EDI;
  undefined3 uVar4;
  
  uVar4 = (undefined3)((uint)unaff_ESI >> 8);
  pbVar3 = (byte *)CONCAT31(uVar4,1);
  *pbVar3 = *pbVar3 + 1;
  *pbVar3 = *pbVar3 + 1;
  *pbVar3 = *pbVar3 + 1;
  *pbVar3 = *pbVar3 + 1;
  *pbVar3 = *pbVar3 + 1;
  bVar2 = *pbVar3;
  *pbVar3 = *pbVar3 + 1;
  *(char *)(unaff_EDI + -0x6857fe50) =
       *(char *)(unaff_EDI + -0x6857fe50) + unaff_BL + (0xfe < bVar2);
  pcVar1 = (char *)(CONCAT31(uVar4,1) + 1 + param_1 * 4);
  *pcVar1 = *pcVar1 + unaff_BL;
  do {
                    /* WARNING: Do nothing block with infinite loop */
  } while( true );
}

