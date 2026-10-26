// KIskon_TK_IskontoKistTanimF  entry=021f22b8  body=39 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




/* WARNING: Instruction at (ram,0x021f2380) overlaps instruction at (ram,0x021f237f)
    */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void KIskon_TK_IskontoKistTanimF(char *param_1,undefined4 param_2,int param_3)

{
  byte bVar1;
  short sVar2;
  char unaff_0006ba00;
  undefined1 *unaff_0006be00;
  code *pcVar3;
  char cVar4;
  byte bVar12;
  undefined3 uVar13;
  char *pcVar6;
  byte *pbVar7;
  int iVar8;
  uint uVar9;
  undefined4 uVar10;
  undefined2 uVar14;
  int iVar11;
  char cVar16;
  int iVar15;
  char cVar17;
  char cVar19;
  int iVar18;
  byte bVar20;
  char cVar21;
  char cVar23;
  char *unaff_EBX;
  int iVar22;
  undefined1 *puVar24;
  ushort *unaff_EBP;
  uint *puVar26;
  undefined4 *puVar27;
  int iVar28;
  int unaff_ESI;
  int iVar29;
  int iVar30;
  char in_CF;
  byte in_AF;
  byte in_TF;
  byte in_IF;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  undefined4 uStack00000004;
  char *pcVar5;
  undefined4 *puVar25;
  
  *unaff_EBX = *unaff_EBX + (char)((uint)param_1 >> 8) + in_CF;
  uVar13 = (undefined3)((uint)param_1 >> 8);
  cVar4 = (char)param_1 + *param_1;
  pcVar5 = (char *)CONCAT31(uVar13,cVar4);
  *pcVar5 = *pcVar5 + cVar4;
  *pcVar5 = *pcVar5 + cVar4;
  *pcVar5 = *pcVar5 + cVar4;
  *pcVar5 = *pcVar5 + cVar4;
  *pcVar5 = *pcVar5 + cVar4;
  cVar16 = (char)((uint)param_2 >> 8);
  pcVar5[0x30021f48] = pcVar5[0x30021f48] + cVar16;
  uVar9 = CONCAT31(uVar13,cVar4) & 0xffffff1f;
  cVar19 = (char)((uint)unaff_EBX >> 8);
  cVar17 = (char)param_2 + cVar19;
  cVar4 = (char)uVar9 + *(char *)CONCAT31((int3)((uint)param_2 >> 8),cVar17);
  pcVar6 = (char *)CONCAT31((int3)(uVar9 >> 8),cVar4);
  cVar17 = cVar17 + *pcVar6;
  bVar20 = (char)unaff_EBX + *(char *)((int)unaff_EBP + (int)pcVar6);
  pcVar5 = (char *)(param_3 + 0x6ac800f1 + (int)unaff_EBP * 4);
  *pcVar5 = *pcVar5 + cVar4;
  pcVar6 = pcVar6 + 1;
  uVar13 = (undefined3)((uint)pcVar6 >> 8);
  cVar4 = (char)pcVar6 + cVar17;
  pbVar7 = (byte *)CONCAT31(uVar13,cVar4);
  uStack00000004 = 0x40;
  pcVar5 = (char *)((int)unaff_EBP * 2 + 0x12700040);
  *pcVar5 = *pcVar5 + cVar16;
  bVar1 = *pbVar7;
  bVar12 = (byte)((uint)pcVar6 >> 8);
  *pbVar7 = *pbVar7 + bVar12;
  sVar2 = ((ushort)param_3 & 3) - (*unaff_EBP & 3);
  *unaff_EBP = *unaff_EBP + (ushort)(0 < sVar2) * sVar2;
  pcVar6 = (char *)CONCAT31(uVar13,(cVar4 + -0x65) - CARRY1(bVar1,bVar12));
  pcVar5 = (char *)(((int)unaff_EBP + -1) * 3 + 0x40);
  *pcVar5 = *pcVar5 + cVar17;
  *pcVar6 = *pcVar6 + cVar17;
  puVar26 = (uint *)(unaff_EBP + -1);
  pcVar5 = (char *)(param_3 + 0x69c00040 + (int)puVar26 * 2);
  *pcVar5 = *pcVar5 + bVar12;
  pcRam0000003c = pcVar6 + 1;
  pcVar6[-0x4bffb29a] = pcVar6[-0x4bffb29a] + cVar17;
  uVar13 = (undefined3)((uint)pcRam0000003c >> 8);
  uVar9 = *puVar26;
  *puVar26 = *puVar26 & CONCAT31(uVar13,(char)pcRam0000003c + cVar16);
  cVar4 = cRam24004d67;
  iVar8 = CONCAT31(uVar13,cRam24004d67);
  puVar24 = (undefined1 *)0x38;
  uRam00000038 = 0x6960004d;
  puVar27 = (undefined4 *)((int)unaff_EBP + -3);
  *(char *)(iVar8 + -0x43) = *(char *)(iVar8 + -0x43) + cVar19;
  pbVar7 = (byte *)(iVar8 + 0x24004612);
  bVar1 = *pbVar7;
  *pbVar7 = *pbVar7 + bVar20;
  if (CARRY1(bVar1,bVar20)) {
    uVar9 = CONCAT31(uVar13,cVar4 + bVar20) | *(uint *)(unaff_ESI + 1);
    uRam00000034 = (uint)(in_NT & 1) * 0x4000 | (uint)(in_IF & 1) * 0x200 |
                   (uint)(in_TF & 1) * 0x100 | (uint)((int)uVar9 < 0) * 0x80 |
                   (uint)(uVar9 == 0) * 0x40 | (uint)(in_AF & 1) * 0x10 |
                   (uint)((POPCOUNT(uVar9 & 0xff) & 1U) == 0) * 4 | (uint)(in_ID & 1) * 0x200000 |
                   (uint)(in_VIP & 1) * 0x100000 | (uint)(in_VIF & 1) * 0x80000 |
                   (uint)(in_AC & 1) * 0x40000;
    unaff_0006ba00 = '\x18';
    puVar24 = &DAT_00000030;
    unaff_0006be00 = &DAT_00000030;
    puVar25 = (undefined4 *)&DAT_00000030;
    cVar4 = '\x17';
    _DAT_00000030 = puVar27;
    do {
      puVar27 = puVar27 + -1;
      puVar25 = puVar25 + -1;
      *puVar25 = *puVar27;
      cVar4 = cVar4 + -1;
    } while ('\0' < cVar4);
  }
  else {
    *(char *)(iVar8 + -0x4117ffb1) = *(char *)(iVar8 + -0x4117ffb1) << 1;
    *(char *)(iVar8 + 0x72) = *(char *)(iVar8 + 0x72) + (char)(uVar9 * 0x60 >> 8);
  }
  iVar8 = (uint)(byte)(unaff_0006ba00 - 1) * -4;
  *(undefined1 **)(puVar24 + iVar8 + -4) = unaff_0006be00;
  iVar30 = *(int *)(puVar24 + iVar8 + -0x51);
  iVar29 = *(int *)(puVar24 + iVar8 + -0x4d);
  iVar28 = *(int *)(puVar24 + iVar8 + -0x49);
  iVar22 = *(int *)(puVar24 + iVar8 + -0x41);
  iVar18 = *(int *)(puVar24 + iVar8 + -0x3d);
  iVar15 = *(int *)(puVar24 + iVar8 + -0x39);
  uVar10 = *(undefined4 *)(puVar24 + iVar8 + -0x35);
  pcVar5 = (char *)(iVar15 + 0x46 + iVar18);
  cVar23 = (char)((uint)iVar22 >> 8);
  *pcVar5 = *pcVar5 + cVar23;
  cVar21 = (char)iVar22;
  cVar17 = (char)uVar10 + cVar21;
  *(int *)(puVar24 + iVar8 + -0x35) = iVar29;
  *(uint *)(puVar24 + iVar8 + -0x39) = CONCAT31((int3)((uint)uVar10 >> 8),cVar17);
  uVar14 = (undefined2)((uint)uVar10 >> 0x10);
  cVar4 = (char)((uint)uVar10 >> 8) * '\x02';
  pcVar5 = (char *)CONCAT22(uVar14,CONCAT11(cVar4,cVar17));
  iVar8 = *(int *)(puVar24 + iVar8 + -0x39);
  *(char **)(iVar8 + -4) = pcVar5;
  cVar19 = (char)((uint)iVar18 >> 8);
  *pcVar5 = *pcVar5 + cVar19;
  iVar8 = *(int *)(iVar8 + -4);
  *(char **)(iVar8 + -4) = pcVar5;
  cVar16 = (char)((uint)iVar15 >> 8);
  pcVar5[(iVar28 + -1) * 8] = pcVar5[(iVar28 + -1) * 8] + cVar16;
  cVar4 = cVar4 + cVar17;
  pcVar5 = (char *)CONCAT22(uVar14,CONCAT11(cVar4,cVar17));
  *(int *)(iVar8 + -8) = iVar29;
  *pcVar5 = *pcVar5 + cVar23;
  *(int *)(iVar8 + -0xc) = iVar30 + -1;
  cVar4 = cVar4 + cVar19;
  uVar13 = (undefined3)(CONCAT22(uVar14,CONCAT11(cVar4,cVar17)) >> 8);
  iVar11 = CONCAT31(uVar13,cVar17 + cVar4);
  *(int *)(iVar8 + -0x10) = iVar11;
  *(int *)(iVar8 + -0x14) = iVar11;
  *(char *)(iVar11 + 0x6f) = *(char *)(iVar11 + 0x6f) + cVar4;
  pcVar6 = (char *)CONCAT31(uVar13,cVar17 + cVar4 + cVar4);
  *(char **)(iVar8 + -0x19) = pcVar6;
  *pcVar6 = *pcVar6 + cVar23;
  pcVar6[iVar29 * 2 + 0x4d] = pcVar6[iVar29 * 2 + 0x4d] + cVar16;
  pcVar5 = (char *)((iVar28 + -4) * 8 + -0x3ab7ffb1);
  *pcVar5 = *pcVar5 + cVar21;
  pcVar6[-0x43] = pcVar6[-0x43] + cVar4;
  cVar17 = cVar16 + 'O';
  iVar11 = CONCAT31(uVar13,cVar17);
  *(char *)(iVar15 + -0x1b2fff62) = *(char *)(iVar15 + -0x1b2fff62) + cVar4;
  *(char *)(iVar11 * 9) = *(char *)(iVar11 * 9) + cVar16;
  *(char *)(iVar22 + -0x1b2fff15) = *(char *)(iVar22 + -0x1b2fff15) + cVar4;
  pcVar5 = (char *)((iVar28 + -7) * 4 + 0x7268004f);
  *pcVar5 = *pcVar5 + cVar19;
  *(char *)(iVar11 + 0x6c004fed) = *(char *)(iVar11 + 0x6c004fed) + cVar4;
  *(int *)(iVar8 + -0x1d) = iVar11;
  *(char *)(iVar11 + -0x5fffafb2) = *(char *)(iVar11 + -0x5fffafb2) + cVar17;
  *(int *)(iVar8 + -0x21) = iVar11;
  pcVar5 = (char *)(iVar15 * 2 + 0x7268009f);
  *pcVar5 = *pcVar5 + cVar4;
  iVar11 = CONCAT31(uVar13,cVar17 + cVar4);
  iVar8 = *(int *)(iVar8 + -0x21);
  pcVar5 = (char *)(iVar22 + 0x4d + (iVar30 + -3) * 2);
  *pcVar5 = *pcVar5 + cVar23;
  *(char *)(iVar18 * 2) = *(char *)(iVar18 * 2) + cVar21;
  *(int *)(iVar8 + -4) = iVar11;
  pcVar5 = (char *)(iVar11 + -0x53);
  *pcVar5 = *pcVar5 + cVar4;
  pcVar3 = (code *)swi(1);
  (*pcVar3)();
  return;
}

