// KIskon_TK_IskontoTanimF  entry=021dd208  body=39 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




/* WARNING: Instruction at (ram,0x021dd2d0) overlaps instruction at (ram,0x021dd2cf)
    */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void KIskon_TK_IskontoTanimF(char *param_1,undefined4 param_2,int param_3)

{
  short sVar1;
  char unaff_0006ba00;
  undefined1 *unaff_0006be00;
  code *pcVar2;
  char cVar3;
  char cVar4;
  byte bVar12;
  int iVar5;
  undefined3 uVar13;
  char *pcVar7;
  uint uVar8;
  undefined4 uVar9;
  char *pcVar10;
  int iVar11;
  int iVar15;
  char cVar17;
  char cVar19;
  int iVar16;
  char cVar20;
  char cVar22;
  int unaff_EBX;
  int iVar21;
  undefined1 *puVar23;
  ushort *unaff_EBP;
  uint *puVar25;
  undefined4 *puVar26;
  int iVar27;
  int unaff_ESI;
  int iVar28;
  int iVar29;
  undefined1 in_CF;
  byte in_AF;
  byte in_TF;
  byte in_IF;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  byte *pbVar6;
  undefined2 uVar14;
  byte bVar18;
  undefined4 *puVar24;
  
  bVar18 = ((byte)param_3 & 0x1f) % 9;
  DAT_00000002 = (byte)(CONCAT11(in_CF,DAT_00000002) >> bVar18) | DAT_00000002 << 9 - bVar18;
  cVar3 = (char)param_1;
  *param_1 = *param_1 + cVar3;
  *param_1 = *param_1 + cVar3;
  *param_1 = *param_1 + cVar3;
  *param_1 = *param_1 + cVar3;
  *param_1 = *param_1 + cVar3;
  iVar5 = in((short)param_2);
  bVar18 = (byte)((uint)param_2 >> 8);
  cVar4 = (char)param_2;
  cVar17 = bVar18 + *(byte *)(unaff_EBX + -0xc);
  iVar5 = ((iVar5 - (uint)CARRY1(cVar3 + 0x1eU,
                                 *(byte *)(CONCAT31((int3)((uint)param_1 >> 8),cVar3 + 0x1eU) +
                                          -0x25fde22d))) + -0x1dfa7904) -
          (uint)CARRY1(bVar18,*(byte *)(unaff_EBX + -0xc));
  pcVar10 = (char *)(param_3 + 0x6ac800f1 + (int)unaff_EBP * 4);
  *pcVar10 = *pcVar10 + (char)iVar5;
  iVar5 = iVar5 + 1;
  uVar13 = (undefined3)((uint)iVar5 >> 8);
  cVar3 = (char)iVar5 + cVar4;
  pbVar6 = (byte *)CONCAT31(uVar13,cVar3);
  pcVar10 = (char *)((int)unaff_EBP * 2 + 0x12700040);
  *pcVar10 = *pcVar10 + cVar17;
  bVar18 = *pbVar6;
  bVar12 = (byte)((uint)iVar5 >> 8);
  *pbVar6 = *pbVar6 + bVar12;
  sVar1 = ((ushort)param_3 & 3) - (*unaff_EBP & 3);
  *unaff_EBP = *unaff_EBP + (ushort)(0 < sVar1) * sVar1;
  pcVar7 = (char *)CONCAT31(uVar13,(cVar3 + -0x65) - CARRY1(bVar18,bVar12));
  pcVar10 = (char *)(((int)unaff_EBP + -1) * 3 + 0x40);
  *pcVar10 = *pcVar10 + cVar4;
  *pcVar7 = *pcVar7 + cVar4;
  puVar25 = (uint *)(unaff_EBP + -1);
  pcVar10 = (char *)(param_3 + 0x69c00040 + (int)puVar25 * 2);
  *pcVar10 = *pcVar10 + bVar12;
  pcRam0000003c = pcVar7 + 1;
  pcVar7[-0x4bffb29a] = pcVar7[-0x4bffb29a] + cVar4;
  uVar13 = (undefined3)((uint)pcRam0000003c >> 8);
  uVar8 = *puVar25;
  *puVar25 = *puVar25 & CONCAT31(uVar13,(char)pcRam0000003c + cVar17);
  cVar3 = cRam24004d67;
  iVar5 = CONCAT31(uVar13,cRam24004d67);
  puVar23 = (undefined1 *)0x38;
  uRam00000038 = 0x6960004d;
  puVar26 = (undefined4 *)((int)unaff_EBP + -3);
  *(char *)(iVar5 + -0x43) = *(char *)(iVar5 + -0x43) + (char)((uint)unaff_EBX >> 8);
  pbVar6 = (byte *)(iVar5 + 0x24004612);
  bVar18 = *pbVar6;
  bVar12 = (byte)unaff_EBX;
  *pbVar6 = *pbVar6 + bVar12;
  if (CARRY1(bVar18,bVar12)) {
    uVar8 = CONCAT31(uVar13,cVar3 + bVar12) | *(uint *)(unaff_ESI + 1);
    uRam00000034 = (uint)(in_NT & 1) * 0x4000 | (uint)(in_IF & 1) * 0x200 |
                   (uint)(in_TF & 1) * 0x100 | (uint)((int)uVar8 < 0) * 0x80 |
                   (uint)(uVar8 == 0) * 0x40 | (uint)(in_AF & 1) * 0x10 |
                   (uint)((POPCOUNT(uVar8 & 0xff) & 1U) == 0) * 4 | (uint)(in_ID & 1) * 0x200000 |
                   (uint)(in_VIP & 1) * 0x100000 | (uint)(in_VIF & 1) * 0x80000 |
                   (uint)(in_AC & 1) * 0x40000;
    unaff_0006ba00 = '\x18';
    puVar23 = &DAT_00000030;
    unaff_0006be00 = &DAT_00000030;
    puVar24 = (undefined4 *)&DAT_00000030;
    cVar3 = '\x17';
    _DAT_00000030 = puVar26;
    do {
      puVar26 = puVar26 + -1;
      puVar24 = puVar24 + -1;
      *puVar24 = *puVar26;
      cVar3 = cVar3 + -1;
    } while ('\0' < cVar3);
  }
  else {
    *(char *)(iVar5 + -0x4117ffb1) = *(char *)(iVar5 + -0x4117ffb1) << 1;
    *(char *)(iVar5 + 0x72) = *(char *)(iVar5 + 0x72) + (char)(uVar8 * 0x60 >> 8);
  }
  iVar5 = (uint)(byte)(unaff_0006ba00 - 1) * -4;
  *(undefined1 **)(puVar23 + iVar5 + -4) = unaff_0006be00;
  iVar29 = *(int *)(puVar23 + iVar5 + -0x51);
  iVar28 = *(int *)(puVar23 + iVar5 + -0x4d);
  iVar27 = *(int *)(puVar23 + iVar5 + -0x49);
  iVar21 = *(int *)(puVar23 + iVar5 + -0x41);
  iVar16 = *(int *)(puVar23 + iVar5 + -0x3d);
  iVar15 = *(int *)(puVar23 + iVar5 + -0x39);
  uVar9 = *(undefined4 *)(puVar23 + iVar5 + -0x35);
  pcVar10 = (char *)(iVar15 + 0x46 + iVar16);
  cVar22 = (char)((uint)iVar21 >> 8);
  *pcVar10 = *pcVar10 + cVar22;
  cVar20 = (char)iVar21;
  cVar4 = (char)uVar9 + cVar20;
  *(int *)(puVar23 + iVar5 + -0x35) = iVar28;
  *(uint *)(puVar23 + iVar5 + -0x39) = CONCAT31((int3)((uint)uVar9 >> 8),cVar4);
  uVar14 = (undefined2)((uint)uVar9 >> 0x10);
  cVar3 = (char)((uint)uVar9 >> 8) * '\x02';
  pcVar10 = (char *)CONCAT22(uVar14,CONCAT11(cVar3,cVar4));
  iVar5 = *(int *)(puVar23 + iVar5 + -0x39);
  *(char **)(iVar5 + -4) = pcVar10;
  cVar19 = (char)((uint)iVar16 >> 8);
  *pcVar10 = *pcVar10 + cVar19;
  iVar5 = *(int *)(iVar5 + -4);
  *(char **)(iVar5 + -4) = pcVar10;
  cVar17 = (char)((uint)iVar15 >> 8);
  pcVar10[(iVar27 + -1) * 8] = pcVar10[(iVar27 + -1) * 8] + cVar17;
  cVar3 = cVar3 + cVar4;
  pcVar10 = (char *)CONCAT22(uVar14,CONCAT11(cVar3,cVar4));
  *(int *)(iVar5 + -8) = iVar28;
  *pcVar10 = *pcVar10 + cVar22;
  *(int *)(iVar5 + -0xc) = iVar29 + -1;
  cVar3 = cVar3 + cVar19;
  uVar13 = (undefined3)(CONCAT22(uVar14,CONCAT11(cVar3,cVar4)) >> 8);
  iVar11 = CONCAT31(uVar13,cVar4 + cVar3);
  *(int *)(iVar5 + -0x10) = iVar11;
  *(int *)(iVar5 + -0x14) = iVar11;
  *(char *)(iVar11 + 0x6f) = *(char *)(iVar11 + 0x6f) + cVar3;
  pcVar7 = (char *)CONCAT31(uVar13,cVar4 + cVar3 + cVar3);
  *(char **)(iVar5 + -0x19) = pcVar7;
  *pcVar7 = *pcVar7 + cVar22;
  pcVar7[iVar28 * 2 + 0x4d] = pcVar7[iVar28 * 2 + 0x4d] + cVar17;
  pcVar10 = (char *)((iVar27 + -4) * 8 + -0x3ab7ffb1);
  *pcVar10 = *pcVar10 + cVar20;
  pcVar7[-0x43] = pcVar7[-0x43] + cVar3;
  cVar4 = cVar17 + 'O';
  iVar11 = CONCAT31(uVar13,cVar4);
  *(char *)(iVar15 + -0x1b2fff62) = *(char *)(iVar15 + -0x1b2fff62) + cVar3;
  *(char *)(iVar11 * 9) = *(char *)(iVar11 * 9) + cVar17;
  *(char *)(iVar21 + -0x1b2fff15) = *(char *)(iVar21 + -0x1b2fff15) + cVar3;
  pcVar10 = (char *)((iVar27 + -7) * 4 + 0x7268004f);
  *pcVar10 = *pcVar10 + cVar19;
  *(char *)(iVar11 + 0x6c004fed) = *(char *)(iVar11 + 0x6c004fed) + cVar3;
  *(int *)(iVar5 + -0x1d) = iVar11;
  *(char *)(iVar11 + -0x5fffafb2) = *(char *)(iVar11 + -0x5fffafb2) + cVar4;
  *(int *)(iVar5 + -0x21) = iVar11;
  pcVar10 = (char *)(iVar15 * 2 + 0x7268009f);
  *pcVar10 = *pcVar10 + cVar3;
  iVar11 = CONCAT31(uVar13,cVar4 + cVar3);
  iVar5 = *(int *)(iVar5 + -0x21);
  pcVar10 = (char *)(iVar21 + 0x4d + (iVar29 + -3) * 2);
  *pcVar10 = *pcVar10 + cVar22;
  *(char *)(iVar16 * 2) = *(char *)(iVar16 * 2) + cVar20;
  *(int *)(iVar5 + -4) = iVar11;
  pcVar10 = (char *)(iVar11 + -0x53);
  *pcVar10 = *pcVar10 + cVar3;
  pcVar2 = (code *)swi(1);
  (*pcVar2)();
  return;
}

