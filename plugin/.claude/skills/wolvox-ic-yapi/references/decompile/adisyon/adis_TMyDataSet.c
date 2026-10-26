// adis_TMyDataSet  entry=0186c230  body=39 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




/* WARNING: Control flow encountered bad instruction data */
/* WARNING: Restarted to delay deadcode elimination for space: stack */

void adis_TMyDataSet(undefined4 param_1,undefined4 param_2,byte *param_3)

{
  byte bVar1;
  undefined6 uVar2;
  byte bVar3;
  char *pcVar4;
  char *pcVar5;
  int iVar6;
  char cVar7;
  char cVar9;
  char *pcVar8;
  undefined4 unaff_EBX;
  int unaff_EBP;
  int unaff_ESI;
  byte *unaff_EDI;
  int iStack_4616;
  undefined4 uStack_4602;
  int iStack_45fe;
  int iStack_45fa;
  undefined3 uVar10;
  
  bVar3 = (byte)param_1;
  uVar10 = (undefined3)((uint)param_2 >> 8);
  pcVar8 = (char *)CONCAT31(uVar10,bVar3);
  LOCK();
  bVar1 = *param_3;
  *param_3 = bVar3;
  pcVar4 = (char *)CONCAT31((int3)((uint)param_1 >> 8),bVar1);
  UNLOCK();
  *pcVar4 = *pcVar4 + bVar1;
  *pcVar4 = *pcVar4 + bVar1;
  *pcVar4 = *pcVar4 + bVar1;
  *pcVar4 = *pcVar4 + bVar1;
  *pcVar4 = *pcVar4 + bVar1;
  *pcVar4 = *pcVar4 + bVar1;
  uVar2 = *(undefined6 *)(unaff_ESI + 1);
  pcVar5 = (char *)uVar2;
  pcVar4 = (char *)((int)pcVar5 * 8 + 0x186);
  *pcVar4 = *pcVar4 + (char)((uint)unaff_EBX >> 8);
  *pcVar5 = *pcVar5 + (char)uVar2;
  uVar2 = *(undefined6 *)(unaff_ESI + 0x17c01);
  param_3[(int)uVar2] = param_3[(int)uVar2] + (char)unaff_EBX;
  cVar7 = (char)param_3;
  iVar6 = CONCAT31((int3)((uint6)uVar2 >> 8),(char)uVar2 + cVar7 + bVar3);
  pcVar4 = (char *)(unaff_EBP * 2 + 0x12700040);
  cVar9 = (char)((uint)param_2 >> 8);
  *pcVar4 = *pcVar4 + cVar9;
  pcVar4 = (char *)(unaff_EBP * 3 + 0x40);
  *pcVar4 = *pcVar4 + cVar7;
  unaff_EDI[iVar6] = unaff_EDI[iVar6] + (char)unaff_EBX;
  pcVar4 = (char *)(unaff_EBP * 3 + 0x40);
  *pcVar4 = *pcVar4 + bVar3;
  *(char *)(iVar6 + 0x6d) = *(char *)(iVar6 + 0x6d) + cVar7;
  param_3[unaff_EBP * 2 + 0x69c00040] =
       param_3[unaff_EBP * 2 + 0x69c00040] + (char)((uint)(iVar6 + 1) >> 8);
  *(char *)((int)param_3 * 3) = *(char *)((int)param_3 * 3) + cVar7;
  *pcVar8 = *pcVar8 + (char)((uint)&stack0x00000000 >> 8);
  bVar1 = *unaff_EDI;
  pcVar4 = (char *)CONCAT31(uVar10,bVar3 & bVar1);
  *(char *)(iStack_4616 + 10) = *(char *)(iStack_4616 + 10) + cVar9;
  *pcVar4 = *pcVar4 + (bVar3 & bVar1);
  pcVar4 = (char *)(iStack_45fa + 0x46 + iStack_45fe);
  *pcVar4 = *pcVar4 + (char)((uint)uStack_4602 >> 8);
                    /* WARNING: Bad instruction - Truncating control flow here */
  halt_baddata();
}

