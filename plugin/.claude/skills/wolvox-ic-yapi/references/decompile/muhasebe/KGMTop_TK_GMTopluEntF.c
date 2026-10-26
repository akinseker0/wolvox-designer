// KGMTop_TK_GMTopluEntF  entry=02425ee4  body=40 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x408270  System.@LStrCat
//   0x4086a4  System.InternalUniqueString
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x24267f4  "\n"



/* WARNING: Control flow encountered bad instruction data */
/* WARNING: Instruction at (ram,0x024263e8) overlaps instruction at (ram,0x024263e6)
    */
/* WARNING (jumptable): Unable to track spacebase fully for stack */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Removing unreachable block (ram,0x024267d3) */
/* WARNING: Removing unreachable block (ram,0x02426754) */
/* WARNING: Removing unreachable block (ram,0x02426769) */
/* WARNING: Removing unreachable block (ram,0x02426448) */
/* WARNING: Removing unreachable block (ram,0x02426452) */
/* WARNING: Removing unreachable block (ram,0x0242646e) */
/* WARNING: Removing unreachable block (ram,0x02426470) */
/* WARNING: Removing unreachable block (ram,0x02426472) */
/* WARNING: Removing unreachable block (ram,0x024264ed) */
/* WARNING: Removing unreachable block (ram,0x0242648c) */
/* WARNING: Removing unreachable block (ram,0x024264d3) */
/* WARNING: Removing unreachable block (ram,0x0242648e) */
/* WARNING: Removing unreachable block (ram,0x024260be) */
/* WARNING: Removing unreachable block (ram,0x02426178) */
/* WARNING: Removing unreachable block (ram,0x02426571) */
/* WARNING: Removing unreachable block (ram,0x02426573) */
/* WARNING: Removing unreachable block (ram,0x024262ff) */
/* WARNING: Removing unreachable block (ram,0x02426302) */
/* WARNING: Removing unreachable block (ram,0x02426305) */
/* WARNING: Removing unreachable block (ram,0x02426307) */
/* WARNING: Removing unreachable block (ram,0x02426358) */
/* WARNING: Removing unreachable block (ram,0x02426345) */
/* WARNING: Removing unreachable block (ram,0x02426350) */
/* WARNING: Removing unreachable block (ram,0x02426399) */
/* WARNING: Removing unreachable block (ram,0x02426294) */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void KGMTop_TK_GMTopluEntF(char *param_1,int param_2,int param_3)

{
  ushort *puVar1;
  byte bVar2;
  undefined1 uVar3;
  short sVar4;
  char unaff_0006ba00;
  undefined1 *unaff_0006be00;
  longlong lVar5;
  code *pcVar6;
  undefined4 uVar7;
  char cVar8;
  byte bVar9;
  byte bVar10;
  byte bVar11;
  undefined3 uVar20;
  uint uVar12;
  undefined4 uVar13;
  byte *pbVar14;
  int iVar15;
  byte *pbVar16;
  byte *pbVar17;
  int *piVar18;
  int iVar19;
  byte bVar21;
  int iVar22;
  byte *extraout_ECX;
  byte *extraout_ECX_00;
  byte *pbVar23;
  undefined3 uVar26;
  byte *pbVar24;
  char *pcVar25;
  char cVar27;
  undefined2 uVar28;
  char cVar32;
  int iVar29;
  char cVar33;
  uint *extraout_EDX;
  uint *puVar30;
  uint *puVar31;
  uint *extraout_EDX_00;
  char cVar35;
  char *unaff_EBX;
  byte *pbVar34;
  undefined1 *puVar36;
  undefined1 *puVar38;
  undefined1 *puVar39;
  undefined1 *puVar40;
  undefined1 *puVar41;
  undefined1 *puVar42;
  undefined1 *puVar43;
  undefined4 *puVar44;
  uint *puVar45;
  undefined1 *puVar46;
  undefined1 *puVar47;
  undefined1 *puVar48;
  undefined4 *puVar49;
  undefined1 *puVar50;
  uint *puVar51;
  undefined1 *puVar52;
  undefined1 *puVar53;
  undefined1 *puVar54;
  undefined4 *puVar55;
  undefined4 *puVar56;
  undefined4 *puVar57;
  undefined1 *puVar58;
  undefined4 *puVar59;
  undefined4 *puVar60;
  undefined4 *puVar61;
  undefined4 *puVar62;
  undefined4 *puVar63;
  undefined4 *puVar64;
  ushort *unaff_EBP;
  undefined4 *puVar65;
  int iVar66;
  byte *pbVar67;
  int unaff_ESI;
  int iVar68;
  byte *pbVar69;
  char *pcVar70;
  byte *pbVar71;
  undefined1 *puVar72;
  int unaff_EDI;
  int iVar73;
  byte *pbVar74;
  undefined2 in_ES;
  undefined2 in_CS;
  undefined2 uVar75;
  undefined2 in_SS;
  undefined4 *in_FS_OFFSET;
  int in_GS_OFFSET;
  bool bVar76;
  bool bVar77;
  byte in_AF;
  bool bVar78;
  bool bVar79;
  byte in_TF;
  byte bVar80;
  byte bVar81;
  bool bVar82;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  undefined4 *puVar37;
  
  bVar81 = 0;
  param_2 = param_2 + 1;
  uVar20 = (undefined3)((uint)param_1 >> 8);
  cVar8 = (char)param_1 + *param_1;
  pcVar70 = (char *)CONCAT31(uVar20,cVar8);
  *pcVar70 = *pcVar70 + cVar8;
  *pcVar70 = *pcVar70 + cVar8;
  *pcVar70 = *pcVar70 + cVar8;
  *pcVar70 = *pcVar70 + cVar8;
  *pcVar70 = *pcVar70 + cVar8;
  *(char *)(unaff_EDI + 0x42) = *(char *)(unaff_EDI + 0x42) + cVar8;
  cVar27 = (char)param_2 + pcVar70[0x42];
  cVar32 = (char)((uint)param_2 >> 8) + *unaff_EBX;
  iVar15 = CONCAT22((short)((uint)param_2 >> 0x10),CONCAT11(cVar32,cVar27));
  puVar1 = (ushort *)(iVar15 + 2);
  sVar4 = ((ushort)pcVar70 & 3) - (*puVar1 & 3);
  *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
  *pcVar70 = *pcVar70 + cVar8;
  *pcVar70 = *pcVar70 + cVar8;
  bVar80 = 1;
  puVar1 = (ushort *)(iVar15 + 2);
  sVar4 = ((ushort)pcVar70 & 3) - (*puVar1 & 3);
  *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
  *pcVar70 = *pcVar70 + cVar8;
  cVar8 = cVar8 + -5 + (char)param_3 + cVar27;
  pbVar16 = (byte *)CONCAT31(uVar20,cVar8);
  pcVar70 = (char *)((int)unaff_EBP * 2 + 0x12700040);
  *pcVar70 = *pcVar70 + cVar32;
  bVar9 = *pbVar16;
  bVar21 = (byte)((uint)param_1 >> 8);
  *pbVar16 = *pbVar16 + bVar21;
  sVar4 = ((ushort)param_3 & 3) - (*unaff_EBP & 3);
  *unaff_EBP = *unaff_EBP + (ushort)(0 < sVar4) * sVar4;
  pcVar25 = (char *)CONCAT31(uVar20,(cVar8 + -0x65) - CARRY1(bVar9,bVar21));
  pcVar70 = (char *)(((int)unaff_EBP + -1) * 3 + 0x40);
  *pcVar70 = *pcVar70 + cVar27;
  *pcVar25 = *pcVar25 + cVar27;
  puVar30 = (uint *)(unaff_EBP + -1);
  pcVar70 = (char *)(param_3 + 0x69c00040 + (int)puVar30 * 2);
  *pcVar70 = *pcVar70 + bVar21;
  pcRam0000003c = pcVar25 + 1;
  pcVar25[-0x4bffb29a] = pcVar25[-0x4bffb29a] + cVar27;
  uVar20 = (undefined3)((uint)pcRam0000003c >> 8);
  uVar12 = *puVar30;
  *puVar30 = *puVar30 & CONCAT31(uVar20,(char)pcRam0000003c + cVar32);
  cVar8 = cRam24004d67;
  iVar15 = CONCAT31(uVar20,cRam24004d67);
  puVar36 = (undefined1 *)0x38;
  uRam00000038 = 0x6960004d;
  puVar65 = (undefined4 *)((int)unaff_EBP + -3);
  *(char *)(iVar15 + -0x43) = *(char *)(iVar15 + -0x43) + (char)((uint)unaff_EBX >> 8);
  pbVar16 = (byte *)(iVar15 + 0x24004612);
  bVar9 = *pbVar16;
  bVar21 = (byte)unaff_EBX;
  *pbVar16 = *pbVar16 + bVar21;
  if (CARRY1(bVar9,bVar21)) {
    uVar12 = CONCAT31(uVar20,cVar8 + bVar21) | *(uint *)(unaff_ESI + 1);
    uRam00000034 = (uint)(in_NT & 1) * 0x4000 | 0x200 | (uint)(in_TF & 1) * 0x100 |
                   (uint)((int)uVar12 < 0) * 0x80 | (uint)(uVar12 == 0) * 0x40 |
                   (uint)(in_AF & 1) * 0x10 | (uint)((POPCOUNT(uVar12 & 0xff) & 1U) == 0) * 4 |
                   (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 |
                   (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
    unaff_0006ba00 = '\x18';
    puVar36 = &DAT_00000030;
    unaff_0006be00 = &DAT_00000030;
    puVar37 = (undefined4 *)&DAT_00000030;
    cVar8 = '\x17';
    _DAT_00000030 = puVar65;
    do {
      puVar65 = puVar65 + -1;
      puVar37 = puVar37 + -1;
      *puVar37 = *puVar65;
      cVar8 = cVar8 + -1;
    } while ('\0' < cVar8);
  }
  else {
    *(char *)(iVar15 + -0x4117ffb1) = *(char *)(iVar15 + -0x4117ffb1) << 1;
    *(char *)(iVar15 + 0x72) = *(char *)(iVar15 + 0x72) + (char)(uVar12 * 0x60 >> 8);
  }
  iVar15 = (uint)(byte)(unaff_0006ba00 - 1) * -4;
  *(undefined1 **)(puVar36 + iVar15 + -4) = unaff_0006be00;
  iVar73 = *(int *)(puVar36 + iVar15 + -0x51);
  iVar68 = *(int *)(puVar36 + iVar15 + -0x4d);
  iVar66 = *(int *)(puVar36 + iVar15 + -0x49);
  pbVar34 = *(byte **)(puVar36 + iVar15 + -0x41);
  iVar29 = *(int *)(puVar36 + iVar15 + -0x3d);
  iVar22 = *(int *)(puVar36 + iVar15 + -0x39);
  uVar13 = *(undefined4 *)(puVar36 + iVar15 + -0x35);
  pcVar70 = (char *)(iVar22 + 0x46 + iVar29);
  cVar35 = (char)((uint)pbVar34 >> 8);
  *pcVar70 = *pcVar70 + cVar35;
  bVar9 = (byte)pbVar34;
  cVar27 = (char)uVar13 + bVar9;
  *(int *)(puVar36 + iVar15 + -0x35) = iVar68;
  *(uint *)(puVar36 + iVar15 + -0x39) = CONCAT31((int3)((uint)uVar13 >> 8),cVar27);
  uVar75 = (undefined2)((uint)uVar13 >> 0x10);
  cVar8 = (char)((uint)uVar13 >> 8) * '\x02';
  pcVar70 = (char *)CONCAT22(uVar75,CONCAT11(cVar8,cVar27));
  iVar15 = *(int *)(puVar36 + iVar15 + -0x39);
  *(char **)(iVar15 + -4) = pcVar70;
  cVar33 = (char)((uint)iVar29 >> 8);
  *pcVar70 = *pcVar70 + cVar33;
  iVar15 = *(int *)(iVar15 + -4);
  *(char **)(iVar15 + -4) = pcVar70;
  cVar32 = (char)((uint)iVar22 >> 8);
  pcVar70[(iVar66 + -1) * 8] = pcVar70[(iVar66 + -1) * 8] + cVar32;
  cVar8 = cVar8 + cVar27;
  pcVar70 = (char *)CONCAT22(uVar75,CONCAT11(cVar8,cVar27));
  *(int *)(iVar15 + -8) = iVar68;
  *pcVar70 = *pcVar70 + cVar35;
  *(int *)(iVar15 + -0xc) = iVar73 + -1;
  cVar8 = cVar8 + cVar33;
  uVar20 = (undefined3)(CONCAT22(uVar75,CONCAT11(cVar8,cVar27)) >> 8);
  iVar19 = CONCAT31(uVar20,cVar27 + cVar8);
  *(int *)(iVar15 + -0x10) = iVar19;
  *(int *)(iVar15 + -0x14) = iVar19;
  *(char *)(iVar19 + 0x6f) = *(char *)(iVar19 + 0x6f) + cVar8;
  pcVar25 = (char *)CONCAT31(uVar20,cVar27 + cVar8 + cVar8);
  *(char **)(iVar15 + -0x19) = pcVar25;
  *pcVar25 = *pcVar25 + cVar35;
  pcVar25[iVar68 * 2 + 0x4d] = pcVar25[iVar68 * 2 + 0x4d] + cVar32;
  pcVar70 = (char *)((iVar66 + -4) * 8 + -0x3ab7ffb1);
  *pcVar70 = *pcVar70 + bVar9;
  pcVar25[-0x43] = pcVar25[-0x43] + cVar8;
  cVar27 = cVar32 + 'O';
  iVar19 = CONCAT31(uVar20,cVar27);
  *(char *)(iVar22 + -0x1b2fff62) = *(char *)(iVar22 + -0x1b2fff62) + cVar8;
  *(char *)(iVar19 * 9) = *(char *)(iVar19 * 9) + cVar32;
  pbVar34[-0x1b2fff15] = pbVar34[-0x1b2fff15] + cVar8;
  pcVar70 = (char *)((iVar66 + -7) * 4 + 0x7268004f);
  *pcVar70 = *pcVar70 + cVar33;
  *(char *)(iVar19 + 0x6c004fed) = *(char *)(iVar19 + 0x6c004fed) + cVar8;
  *(int *)(iVar15 + -0x1d) = iVar19;
  *(char *)(iVar19 + -0x5fffafb2) = *(char *)(iVar19 + -0x5fffafb2) + cVar27;
  pbVar74 = (byte *)(iVar73 + -3);
  *(int *)(iVar15 + -0x21) = iVar19;
  pcVar70 = (char *)(iVar22 * 2 + 0x7268009f);
  *pcVar70 = *pcVar70 + cVar8;
  pbVar69 = (byte *)CONCAT31(uVar20,cVar27 + cVar8);
  iVar15 = *(int *)(iVar15 + -0x21);
  pbVar34[(int)pbVar74 * 2 + 0x4d] = pbVar34[(int)pbVar74 * 2 + 0x4d] + cVar35;
  *(char *)(iVar29 * 2) = *(char *)(iVar29 * 2) + bVar9;
  *(byte **)(iVar15 + -4) = pbVar69;
  pbVar69[iVar29 * 4] = pbVar69[iVar29 * 4] + cVar8;
  pbVar69[(int)pbVar34 * 4] = pbVar69[(int)pbVar34 * 4] + bVar9;
  *pbVar69 = *pbVar69 + cVar8;
  pbVar67 = (byte *)(iVar66 + -0xc);
  pcVar70 = (char *)(iVar29 * 2 + 0x12d80050);
  *pcVar70 = *pcVar70 + cVar33;
  *(undefined4 *)(iVar15 + -8) = 0x7268004f;
  cVar8 = CARRY1(bRam3e684de8,bVar9);
  bRam3e684de8 = bRam3e684de8 + bVar9;
  *(undefined2 *)(iVar15 + -0xc) = in_CS;
  uVar75 = 0x50;
  puVar38 = (undefined1 *)(iVar15 + -0x10);
  *(undefined ***)(iVar15 + -0x10) = &PTR_LAB_02426008;
  uVar13 = func_0x10f0004d();
  uVar13 = CONCAT31((int3)((uint)uVar13 >> 8),((char)uVar13 + -0x6e) - cVar8);
  pbVar16 = extraout_ECX;
  puVar30 = extraout_EDX;
  puVar40 = puVar38;
  do {
    puVar39 = puVar40;
    *(undefined4 *)(puVar39 + -4) = uVar13;
    pbVar74[(int)pbVar16 * 2 + -0x5d97ffb0] =
         pbVar74[(int)pbVar16 * 2 + -0x5d97ffb0] + (char)((uint)pbVar16 >> 8);
    pcVar70 = (char *)((int)(pbVar67 + -1) * 3 + 0x16ac0050);
    *pcVar70 = *pcVar70 + (char)puVar30;
    *(undefined4 *)(puVar39 + -8) = uVar13;
    cVar27 = (char)pbVar16;
    pbVar34[(int)pbVar16 * 2 + 0x6ee40050] = pbVar34[(int)pbVar16 * 2 + 0x6ee40050] + cVar27;
    *(undefined4 *)(puVar39 + -0xc) = uVar13;
    pbVar74 = (byte *)0x558c004d;
    uVar13 = *(undefined4 *)(puVar39 + -0xc);
    pbVar34[(int)(pbVar67 + -3) * 4] = pbVar34[(int)(pbVar67 + -3) * 4] + (char)((uint)puVar30 >> 8)
    ;
    cVar8 = (char)uVar13;
    iVar15 = CONCAT22((short)((uint)uVar13 >> 0x10),
                      CONCAT11((char)((uint)uVar13 >> 8) + cVar8,cVar8));
    *(char *)(iVar15 + 0x67) = *(char *)(iVar15 + 0x67) + cVar8;
    *(char *)(iVar15 + -0x2bffb23c) = *(char *)(iVar15 + -0x2bffb23c) + cVar27;
    pbVar34[-0xccbfe7f] = pbVar34[-0xccbfe7f] + cVar27;
    pbVar67 = (byte *)(CONCAT22((short)((uint)(pbVar67 + -4) >> 0x10),(short)(pbVar67 + -4) + -1) +
                      -3);
    bVar9 = cVar8 + cVar27;
    pbVar14 = (byte *)CONCAT31((int3)((uint)iVar15 >> 8),bVar9);
    *pbVar67 = *pbVar67 >> 4 | *pbVar67 << 4;
    if ((char)*pbVar67 < '\0') {
      pbVar16[0x74] = pbVar16[0x74] | bVar9;
      puVar41 = puVar39 + -0xc;
      *(undefined1 **)(puVar39 + -0xc) = puVar39 + -8;
      goto code_r0x024260a6;
    }
    *pbVar16 = *pbVar16 + (char)puVar30;
    *(byte *)puVar30 = (byte)*puVar30 + cVar27;
    puVar30 = (uint *)((int)puVar30 + 1);
    bVar21 = cVar27 + pbVar14[3];
    pbVar16 = (byte *)CONCAT31((int3)((uint)pbVar16 >> 8),bVar21);
    pbVar16[(int)pbVar14 * 2] = pbVar16[(int)pbVar14 * 2] + bVar21;
    puVar1 = (ushort *)(pbVar16 + (int)pbVar67 * 2 + 0x6f);
    sVar4 = ((ushort)pbVar69 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
    out(*pbVar69,(short)puVar30);
    puVar42 = puVar39 + -9;
    pbVar69 = (byte *)(*(int *)(pbVar34 + 0x74) * 0x38c534b);
    *pbVar14 = *pbVar14 + bVar9;
    *(byte **)pbVar14 = pbVar14 + *(int *)pbVar14;
    pbVar14 = pbVar14 + 0x6170614b;
    uVar13 = 0;
    puVar40 = puVar39 + -9;
  } while (pbVar14 == (byte *)0x0);
  iVar15 = *(int *)pbVar14;
  bVar9 = (byte)(pbVar14 + iVar15);
  *(byte *)puVar30 = *(byte *)puVar30 + bVar9;
  bVar76 = CARRY1(bRam6f465341,bVar21);
  bRam6f465341 = bRam6f465341 + bVar21;
  if (bVar76) {
    bVar76 = false;
    pbVar14 = (byte *)CONCAT31((int3)((uint)(pbVar14 + iVar15) >> 8),bVar9 | pbVar16[0x73]);
code_r0x024260f7:
    pbVar17 = pbVar16 + 1;
    puVar51 = (uint *)(puVar42 + -4);
    puVar47 = puVar42 + -4;
    *(byte **)(puVar42 + -4) = pbVar17;
    puVar31 = puVar30;
    pbVar71 = pbVar69;
    if (pbVar17 != (byte *)0x0) {
code_r0x02426160:
      pbVar67 = pbVar67 + 1;
      *(undefined2 *)((int)puVar51 + -4) = in_SS;
      *pbVar34 = *pbVar34 + (char)pbVar14;
      pbVar14 = (byte *)((uint)pbVar14 ^ 0x7d);
      *(byte **)((int)puVar51 + -8) = pbVar17;
      pbVar14[0xc000003] = pbVar14[0xc000003] + (char)pbVar17;
      pbVar16 = pbVar17 + 1;
      puVar1 = (ushort *)(pbVar17 + (int)pbVar67 * 2 + 0x70);
      sVar4 = ((ushort)pbVar71 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
      out(*pbVar71,(short)puVar31);
      puVar43 = (undefined1 *)((int)puVar51 + -9);
      pbVar69 = (byte *)(*(int *)(pbVar34 + 0x74) * 0x2534b +
                        *(int *)(pbVar74 + (int)pbVar14 * 4 + 0x38c0051));
      goto code_r0x02426182;
    }
    if (!bVar76) {
      *(uint *)(pbVar34 + 0x80000 + (int)pbVar14) =
           *(uint *)(pbVar34 + 0x80000 + (int)pbVar14) ^ (uint)pbVar69;
      bVar76 = false;
      pbVar14 = (byte *)CONCAT31((int3)((uint)pbVar14 >> 8),(byte)pbVar14 | pbVar16[0x74]);
      pbVar16 = pbVar16 + 2;
      bVar78 = pbVar16 == (byte *)0x0;
      puVar51 = (uint *)(puVar42 + -8);
      *(byte **)(puVar42 + -8) = pbVar16;
      puVar40 = (undefined1 *)0x0;
      goto code_r0x0242610a;
    }
    bVar76 = true;
code_r0x024261c3:
    if (bVar76) {
      return;
    }
    puVar46 = puVar47 + -4;
    *(undefined1 **)(puVar47 + -4) = puVar47;
  }
  else {
    pcVar70 = *(char **)(puVar39 + -5);
    iVar15 = *(int *)(puVar39 + 0x13);
    uVar13 = *(undefined4 *)(puVar39 + 0x17);
    **(char **)(puVar39 + 7) = **(char **)(puVar39 + 7) + (char)(puVar39 + 0x17) + (char)uVar13;
    *pcVar70 = *pcVar70 + (char)(puVar39 + 0x17) + (char)uVar13;
    uVar13 = *(undefined4 *)(iVar15 + 0x17);
    pbVar16 = *(byte **)(iVar15 + 0x1b);
    puVar40 = (undefined1 *)(iVar15 + 0x1f);
    *(uint *)(pbVar16 + 0x4000003) = *(uint *)(pbVar16 + 0x4000003) ^ *(uint *)(iVar15 + 0xf);
    bVar9 = (byte)uVar13;
    bVar76 = CARRY1(*pbVar16,bVar9);
    *pbVar16 = *pbVar16 + bVar9;
    bVar78 = iVar15 == -0x20;
    pbVar74 = *(byte **)(iVar15 + 0x20);
    pbVar69 = *(byte **)(iVar15 + 0x24);
    pbVar67 = *(byte **)(iVar15 + 0x28);
    pbVar34 = *(byte **)(iVar15 + 0x30);
    puVar30 = *(uint **)(iVar15 + 0x34);
    pbVar16 = *(byte **)(iVar15 + 0x38);
    pbVar14 = *(byte **)(iVar15 + 0x3c);
    puVar51 = (uint *)(iVar15 + 0x40);
    if (bVar78) {
code_r0x0242610a:
      puVar31 = puVar30;
      if (!bVar78) {
        pbVar71 = pbVar69 + (uint)bVar81 * -8 + 4;
        out(*(undefined4 *)pbVar69,(short)puVar30);
        pbVar17 = pbVar16;
        goto code_r0x02426160;
      }
      if (!bVar76) {
        pbVar34 = (byte *)CONCAT22((short)((uint)pbVar34 >> 0x10),
                                   CONCAT11((byte)((uint)pbVar34 >> 8) ^ pbVar14[0x8000003],
                                            (char)pbVar34));
        uVar12 = *puVar30;
        bVar9 = (byte)pbVar16;
        *(byte *)puVar30 = (byte)*puVar30 + bVar9;
        pbVar16 = pbVar16 + 1;
        bVar78 = pbVar16 == (byte *)0x0;
        bVar76 = true;
        puVar40 = (undefined1 *)puVar51;
        pbVar71 = pbVar69;
        if (CARRY1((byte)uVar12,bVar9)) goto code_r0x02426119;
        goto code_r0x0242615a;
      }
      if (SCARRY4((int)puVar40,1)) goto code_r0x024261ea;
code_r0x02426189:
      if (!bVar78) {
        *pbVar34 = *pbVar34 + (char)pbVar14;
      }
      uVar12 = *puVar51;
      puVar45 = puVar51 + 1;
      in_NT = (uVar12 & 0x4000) != 0;
      bVar81 = (uVar12 & 0x400) != 0;
      bVar80 = (uVar12 & 0x200) != 0;
      in_TF = (uVar12 & 0x100) != 0;
      in_AF = (uVar12 & 0x10) != 0;
      in_ID = (uVar12 & 0x200000) != 0;
      in_AC = (uVar12 & 0x40000) != 0;
      in_VIP = 0;
      in_VIF = 0;
      pbVar74 = pbVar74 + (uint)bVar81 * -8 + 4;
code_r0x02426190:
      pbVar17 = pbVar14 + 0xd000003;
      bVar78 = CARRY1(*pbVar17,(byte)puVar30);
      *pbVar17 = *pbVar17 + (byte)puVar30;
      pbVar16 = pbVar16 + 1;
      puVar49 = (undefined4 *)((int)puVar45 + -4);
      *(byte **)((int)puVar45 + -4) = pbVar34;
      pbVar17 = pbVar74;
    }
    else {
      puVar41 = (undefined1 *)(iVar15 + 0x3c);
      *(int *)(iVar15 + 0x3c) = iVar15 + 0x40;
code_r0x024260a6:
      *(uint **)(puVar41 + -4) = puVar30;
      pbVar17 = pbVar14 + -1;
      *(uint *)(pbVar34 + 0x40000 + (int)pbVar17) =
           *(uint *)(pbVar34 + 0x40000 + (int)pbVar17) ^ (uint)pbVar34;
      pbVar16[0x74] = pbVar16[0x74] | (byte)pbVar17;
      *(undefined1 **)(puVar41 + -8) = puVar41 + -4;
      puVar49 = (undefined4 *)(puVar41 + -0xc);
      puVar51 = (uint *)(puVar41 + -0xc);
      puVar42 = puVar41 + -0xc;
      puVar43 = puVar41 + -0xc;
      *(uint **)(puVar41 + -0xc) = puVar30;
      pbVar17 = pbVar14 + -2;
      pbVar17 = (byte *)CONCAT22((short)((uint)pbVar17 >> 0x10),
                                 CONCAT11((byte)((uint)pbVar17 >> 8) ^ pbVar14[0x5000001],
                                          (char)pbVar17));
      pbVar14 = pbVar16 + (int)pbVar17 * 2;
      bVar9 = (byte)pbVar16;
      bVar76 = CARRY1(*pbVar14,bVar9);
      *pbVar14 = *pbVar14 + bVar9;
      bVar78 = *pbVar14 == 0;
      pbVar14 = pbVar17;
      puVar31 = puVar30;
      puVar40 = puVar41 + -0xc;
      if (!bVar76) {
code_r0x02426119:
        puVar43 = puVar40 + -4;
        puVar49 = (undefined4 *)(puVar40 + -4);
        puVar45 = (uint *)(puVar40 + -4);
        *(byte **)(puVar40 + -4) = pbVar16;
        if (!bVar78) {
code_r0x02426182:
          *pbVar14 = *pbVar14 + (char)pbVar14;
          pbVar14 = pbVar14 + 0x6170614b;
          bVar78 = pbVar14 == (byte *)0x0;
          puVar30 = puVar31;
          puVar51 = (uint *)puVar43;
          goto code_r0x02426189;
        }
        bVar78 = true;
        puVar30 = puVar31;
        pbVar17 = pbVar74;
        if (bVar76) goto code_r0x02426198;
        pbVar74 = (byte *)((uint)pbVar74 ^ *(uint *)(pbVar34 + 0x90000 + (int)pbVar14));
        puVar30 = (uint *)((uint)puVar31 | *(uint *)(pbVar34 + 0x61));
        if (puVar30 != (uint *)0x0) {
          puVar43 = (undefined1 *)(*(int *)(pbVar16 + 0x6c) * -0x3fce9891);
          pbVar14 = pbVar14 + *(int *)pbVar14;
          bVar9 = (byte)pbVar16;
          *pbVar14 = *pbVar14 + bVar9;
          uVar12 = *puVar30;
          *(byte *)puVar30 = (byte)*puVar30 + bVar9;
          pbVar16 = pbVar16 + 1;
          bVar76 = true;
          if (CARRY1((byte)uVar12,bVar9)) goto code_r0x0242613c;
          LOCK();
          puVar31 = *(uint **)pbVar16;
          *(uint **)pbVar16 = puVar30;
          UNLOCK();
          *(undefined2 *)pbVar34 = in_ES;
          goto code_r0x02426182;
        }
        goto code_r0x02426190;
      }
      pbVar67 = (byte *)(*(int *)(pbVar69 + 0x42) * 0x6f747475);
      pbVar71 = pbVar69 + (uint)bVar81 * -2 + 1;
      out(*pbVar69,(short)puVar30);
      *(uint *)(pbVar34 + 0x60000 + (int)pbVar17) =
           *(uint *)(pbVar34 + 0x60000 + (int)pbVar17) ^ (uint)(puVar41 + -0xc);
      pbVar14 = pbVar17 + 0x6f6d654d;
      *(uint *)(pbVar17 + 0x766d6550) = *(uint *)(pbVar17 + 0x766d6550) ^ (uint)pbVar67;
      pbVar69 = pbVar14 + (int)puVar30 * 2;
      bVar21 = *pbVar69;
      bVar10 = (byte)pbVar14;
      *pbVar69 = *pbVar69 + bVar10;
      pbVar69 = pbVar71;
      if (!CARRY1(bVar21,bVar10)) {
        *(uint *)(pbVar34 + 0x70000 + (int)pbVar14) =
             *(uint *)(pbVar34 + 0x70000 + (int)pbVar14) ^ (uint)pbVar67;
        uVar20 = (undefined3)((uint)pbVar14 >> 8);
        bVar21 = bVar10 + 0x50;
        pbVar14 = (byte *)CONCAT31(uVar20,bVar21);
        if (0xaf < bVar10) {
          *pbVar14 = *pbVar14 + bVar21;
          pbVar14 = (byte *)CONCAT31(uVar20,bVar21 | *pbVar14);
          *(uint *)(pbVar34 + 0x6f) = *(uint *)(pbVar34 + 0x6f) | (uint)pbVar14;
          goto code_r0x0242615a;
        }
        puVar30 = (uint *)CONCAT22((short)((uint)puVar30 >> 0x10),
                                   CONCAT11((byte)((uint)puVar30 >> 8) ^ pbVar14[0x8000003],
                                            (char)puVar30));
        uVar12 = *puVar30;
        *(byte *)puVar30 = (byte)*puVar30 + bVar9;
        bVar76 = true;
        if (CARRY1((byte)uVar12,bVar9)) goto code_r0x024260f7;
        bVar76 = false;
        pbVar14 = (byte *)CONCAT31(uVar20,bVar21 | pbVar16[0x74]);
        pbVar16 = pbVar16 + 2;
code_r0x0242613c:
        puVar46 = puVar43 + -4;
        puVar49 = (undefined4 *)(puVar43 + -4);
        *(byte **)(puVar43 + -4) = pbVar16;
        if (pbVar16 != (byte *)0x0) goto code_r0x024261a5;
        if (bVar76) {
          pbVar14[0x8000003] = pbVar14[0x8000003] + (char)pbVar34;
          bVar76 = puVar43 == (undefined1 *)0x3;
          pbVar69 = *(byte **)(puVar43 + 1);
          puVar30 = *(uint **)(puVar43 + 0x11);
          pbVar14 = *(byte **)(puVar43 + 0x19);
          puVar47 = puVar43 + 0x1d;
          goto code_r0x024261c3;
        }
        pbVar14 = (byte *)((int)((uint)pbVar14 ^ 0xc4) + *(int *)((uint)pbVar14 ^ 0xc4));
        *pbVar34 = *pbVar34 + (char)pbVar14;
        pbVar16 = (byte *)0x0;
      }
      bVar9 = *pbVar74;
      *pbVar74 = *pbVar74 + (byte)pbVar14;
      bVar78 = false;
      pbVar17 = pbVar74;
      if (CARRY1(bVar9,(byte)pbVar14)) {
        pbVar74 = (byte *)*puVar49;
        puVar65 = (undefined4 *)puVar49[1];
        pbVar67 = (byte *)puVar49[2];
        iVar15 = puVar49[4];
        puVar30 = (uint *)puVar49[5];
        pbVar16 = (byte *)puVar49[6];
        puVar51 = puVar49 + 8;
        pbVar14 = (byte *)((int)(puVar49[7] ^ (uint)pbVar16) + *(int *)(puVar49[7] ^ (uint)pbVar16))
        ;
        *(byte *)puVar30 = (byte)*puVar30 + (char)pbVar16;
        *pbVar16 = *pbVar16 + (char)pbVar16;
        pbVar34 = (byte *)(iVar15 + 1);
        pbVar71 = (byte *)(puVar65 + (uint)bVar81 * -2 + 1);
        out(*puVar65,(short)puVar30);
code_r0x0242615a:
        uVar13 = in((short)puVar30);
        *(undefined4 *)pbVar74 = uVar13;
        puVar44 = (undefined4 *)((int)puVar51 + -4);
        puVar51 = (uint *)((int)puVar51 + -4);
        *puVar44 = pbVar67;
        pbVar17 = pbVar16;
        puVar31 = (uint *)((int)puVar30 + 1);
        pbVar74 = pbVar74 + (uint)bVar81 * -8 + 4;
        goto code_r0x02426160;
      }
    }
code_r0x02426198:
    bVar82 = SCARRY4((int)pbVar69,1);
    pbVar74 = pbVar69 + 1;
    bVar76 = (int)pbVar74 < 0;
    pbVar69 = pbVar69 + (uint)bVar81 * -8 + 5;
    out(*(undefined4 *)pbVar74,(short)puVar30);
    if (bVar78) goto code_r0x02426209;
    pbVar69 = *(byte **)((int)puVar49 + 4);
    puVar30 = *(uint **)((int)puVar49 + 0x14);
    pcVar70 = *(char **)((int)puVar49 + 0x1c);
    puVar46 = (undefined1 *)((int)puVar49 + 0x20);
    pbVar14 = (byte *)CONCAT31((int3)((uint)pcVar70 >> 8),(char)pcVar70 + *pcVar70);
  }
code_r0x024261a5:
  pbVar16 = (byte *)((int)pbVar14 * 2 + -0x6c);
  *pbVar16 = *pbVar16 | (byte)((uint)((int)puVar30 + *(int *)pbVar14) >> 8);
  *pbVar69 = *pbVar69 + (char)pbVar14 + (char)*(undefined4 *)pbVar14;
  pbVar17 = *(byte **)(puVar46 + -1);
  pbVar69 = *(byte **)(puVar46 + 3);
  pbVar67 = *(byte **)(puVar46 + 7);
  pbVar34 = *(byte **)(puVar46 + 0xf);
  puVar30 = *(uint **)(puVar46 + 0x13);
  pbVar16 = *(byte **)(puVar46 + 0x17);
  pcVar70 = *(char **)(puVar46 + 0x1b);
  *puVar30 = *puVar30 ^ (uint)pcVar70;
  bVar9 = (byte)pcVar70;
  *pbVar34 = *pbVar34 + bVar9;
  pbVar34[0x3980071] = pbVar34[0x3980071] >> 1;
  *pcVar70 = *pcVar70 + bVar9;
  pbVar16[0x74] = pbVar16[0x74] | bVar9;
  *(undefined1 **)(puVar46 + 0x1b) = puVar46 + 0x1f;
  puVar48 = puVar46 + 0x17;
  *(uint **)(puVar46 + 0x17) = puVar30;
  pbVar14 = (byte *)(pcVar70 + -1);
  *puVar30 = *puVar30 ^ (uint)pbVar14;
  *pbVar34 = *pbVar34 + (char)pbVar14;
  pbVar34[0x39c0071] = pbVar34[0x39c0071] >> 1;
  *pbVar14 = *pbVar14 + (char)pbVar14;
  while( true ) {
    while( true ) {
      pbVar16[0x74] = pbVar16[0x74] | (byte)pbVar14;
      *(undefined1 **)(puVar48 + -4) = puVar48;
      puVar51 = (uint *)(puVar48 + -8);
      *(uint **)(puVar48 + -8) = puVar30;
      pbVar71 = pbVar14 + -1;
      bVar9 = (byte)pbVar71 ^ (byte)*puVar30;
      pbVar14 = (byte *)CONCAT31((int3)((uint)pbVar71 >> 8),bVar9);
      *pbVar34 = *pbVar34 + bVar9;
      *(byte *)((int)puVar30 + 0x75) = *(byte *)((int)puVar30 + 0x75) | (byte)((uint)pbVar16 >> 8);
      pbVar74 = pbVar14 + 0xc000003;
      bVar9 = (byte)((uint)pbVar71 >> 8);
      bVar76 = CARRY1(*pbVar74,bVar9);
      *pbVar74 = *pbVar74 + bVar9;
      pbVar16 = pbVar16 + 1;
      pbVar74 = pbVar17;
code_r0x024261ea:
      bVar9 = (byte)pbVar14;
      if (!bVar76) {
        pcVar70 = (char *)CONCAT22((short)((uint)pbVar14 >> 0x10),CONCAT11(3,bVar9));
        *pcVar70 = *pcVar70 + bVar9;
        bVar76 = false;
        pbVar14 = (byte *)CONCAT31((int3)((uint)pcVar70 >> 8),bVar9 | pbVar16[0x73]);
        bVar82 = SCARRY4((int)pbVar16,1);
        pbVar71 = pbVar16 + 1;
        bVar78 = pbVar71 == (byte *)0x0;
        goto code_r0x0242624b;
      }
      pbVar67 = (byte *)(*(int *)(pbVar69 + 0x42) * 0x6f747475);
      pbVar71 = pbVar69 + (uint)bVar81 * -2 + 1;
      uVar28 = SUB42(puVar30,0);
      out(*pbVar69,uVar28);
      *puVar30 = *puVar30 ^ (uint)pbVar14;
      bVar21 = *pbVar34;
      bVar10 = *pbVar34;
      *pbVar34 = *pbVar34 + bVar9;
      puVar49 = (undefined4 *)((int)puVar51 + -4);
      *(uint *)((int)puVar51 + -4) =
           (uint)(in_NT & 1) * 0x4000 | (uint)SCARRY1(bVar10,bVar9) * 0x800 |
           (uint)(bVar81 & 1) * 0x400 | (uint)(bVar80 & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 |
           (uint)((char)*pbVar34 < '\0') * 0x80 | (uint)(*pbVar34 == 0) * 0x40 |
           (uint)(in_AF & 1) * 0x10 | (uint)((POPCOUNT(*pbVar34) & 1U) == 0) * 4 |
           (uint)CARRY1(bVar21,bVar9) | (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000
           | (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
      out(0xb4,bVar9);
      (pbVar34 + 0x4d050000)[(int)pbVar14] =
           (pbVar34 + 0x4d050000)[(int)pbVar14] + (char)((uint)pbVar14 >> 8);
      pbVar17 = pbVar74 + (uint)bVar81 * -8 + 4;
      uVar13 = in(uVar28);
      *(undefined4 *)pbVar74 = uVar13;
      pbVar69 = pbVar71 + (uint)bVar81 * -8 + 4;
      out(*(undefined4 *)pbVar71,uVar28);
      *puVar30 = *puVar30 ^ (uint)pbVar14;
      bVar82 = SCARRY1(*pbVar34,bVar9);
      *pbVar34 = *pbVar34 + bVar9;
      bVar76 = (char)*pbVar34 < '\0';
code_r0x02426209:
      *(byte **)((int)puVar49 + -4) = pbVar14;
      *(byte **)((int)puVar49 + -8) = pbVar16;
      *(uint **)((int)puVar49 + -0xc) = puVar30;
      *(byte **)((int)puVar49 + -0x10) = pbVar34;
      *(undefined4 **)((int)puVar49 + -0x14) = puVar49;
      *(byte **)((int)puVar49 + -0x18) = pbVar67;
      *(byte **)((int)puVar49 + -0x1c) = pbVar69;
      *(byte **)((int)puVar49 + -0x20) = pbVar17;
      bVar9 = (byte)pbVar16;
      if (bVar82 != bVar76) break;
      pbVar74 = pbVar14 + 0x4000003;
      bVar21 = *pbVar74;
      bVar10 = (byte)((uint)pbVar16 >> 8);
      *pbVar74 = *pbVar74 + bVar10;
      *(byte **)((int)puVar49 + -0x24) = pbVar14;
      if (CARRY1(bVar21,bVar10)) {
        pbVar23 = pbVar69 + (uint)bVar81 * -8 + 4;
        out(*(undefined4 *)pbVar69,(short)puVar30);
        puVar51 = (uint *)segment(in_SS,(short)pbVar67 + (short)pbVar23);
        *puVar51 = *puVar51 ^ (uint)pbVar14;
        goto code_r0x02426278;
      }
      *puVar30 = *puVar30 ^ (uint)pbVar14;
      bVar2 = *pbVar34;
      bVar11 = (byte)pbVar14;
      *pbVar34 = *pbVar34 + bVar11;
      bVar21 = *pbVar34;
      *(byte **)((int)puVar49 + -0x28) = pbVar14;
      *(byte **)((int)puVar49 + -0x2c) = pbVar16;
      *(uint **)((int)puVar49 + -0x30) = puVar30;
      *(byte **)((int)puVar49 + -0x34) = pbVar34;
      *(undefined1 **)((int)puVar49 + -0x38) = (undefined1 *)((int)puVar49 + -0x24);
      *(byte **)((int)puVar49 + -0x3c) = pbVar67;
      *(byte **)((int)puVar49 + -0x40) = pbVar69;
      puVar51 = (uint *)((int)puVar49 + -0x44);
      puVar50 = (undefined1 *)((int)puVar49 + -0x44);
      *(byte **)((int)puVar49 + -0x44) = pbVar17;
      if (SCARRY1(bVar2,bVar11) == (char)bVar21 < '\0') {
        pbVar74 = pbVar34 + 0x50040000 + (int)pbVar14;
        bVar21 = *pbVar74;
        bVar82 = SCARRY1(*pbVar74,bVar10);
        *pbVar74 = *pbVar74 + bVar10;
        bVar78 = *pbVar74 == 0;
        bVar76 = true;
        pbVar23 = pbVar69;
        if (CARRY1(bVar21,bVar10)) goto code_r0x0242628c;
        *pbVar34 = *pbVar34 + (bVar11 ^ (byte)*puVar30);
        piVar18 = (int *)CONCAT31((int3)((uint)pbVar14 >> 8),uRamb000c6cb);
        pbVar14 = (byte *)((int)piVar18 + *piVar18);
        bVar76 = CARRY1((byte)*puVar30,bVar9);
        *(byte *)puVar30 = (byte)*puVar30 + bVar9;
        pbVar16 = pbVar16 + 1;
        bVar78 = pbVar16 == (byte *)0x0;
        pbVar71 = pbVar17;
        if (!bVar76) goto code_r0x02426276;
        puVar53 = (undefined1 *)((int)puVar49 + -0x48);
        puVar51 = (uint *)((int)puVar49 + -0x48);
        *(byte **)((int)puVar49 + -0x48) = pbVar16;
        bVar9 = (byte)pbVar14;
        if (!bVar78) {
          bVar21 = *pbVar14;
          *pbVar14 = *pbVar14 + bVar9;
          puVar52 = (undefined1 *)((int)puVar49 + -0x44);
          puVar55 = (undefined4 *)((int)puVar49 + -0x44);
          if (!CARRY1(bVar21,bVar9)) goto code_r0x024262ef;
          goto code_r0x024262a3;
        }
        pbVar74 = pbVar17;
        if (bVar76) goto code_r0x024262b4;
        *puVar30 = *puVar30 ^ (uint)pbVar14;
        *pbVar34 = *pbVar34 + bVar9;
        pbVar14 = (byte *)CONCAT31((int3)((uint)pbVar14 >> 8),uRamb400c6cb);
        pbVar16 = (byte *)0x0;
        goto code_r0x02426244;
      }
      puVar48 = (undefined1 *)((int)puVar49 + -0x48);
      *(undefined4 *)((int)puVar49 + -0x48) = 0x75;
    }
    pbVar14[*(int *)pbVar14] = pbVar14[*(int *)pbVar14] + bVar9;
    pbVar17 = *(byte **)((int)puVar49 + -0x1f);
    pbVar69 = *(byte **)((int)puVar49 + -0x1b);
    pbVar67 = *(byte **)((int)puVar49 + -0x17);
    pbVar34 = *(byte **)((int)puVar49 + -0xf);
    puVar30 = *(uint **)((int)puVar49 + -0xb);
    pbVar16 = *(byte **)((int)puVar49 + -7);
    pbVar14 = *(byte **)((int)puVar49 + -3);
    if (puVar49 == (undefined4 *)&DAT_0000001f) break;
    puVar48 = (undefined1 *)((int)puVar49 + -3);
    *(undefined1 **)((int)puVar49 + -3) = (undefined1 *)((int)puVar49 + 1);
  }
  puVar51 = (uint *)(*(int *)(pbVar14 + -0x4bff3935) + 0x20);
code_r0x02426244:
  pbVar14 = pbVar14 + *(int *)pbVar14;
  bVar76 = CARRY1((byte)*puVar30,(byte)pbVar16);
  *(byte *)puVar30 = (byte)*puVar30 + (byte)pbVar16;
  bVar82 = SCARRY4((int)pbVar16,1);
  pbVar71 = pbVar16 + 1;
  bVar78 = pbVar71 == (byte *)0x0;
  pbVar16 = pbVar71;
  pbVar23 = pbVar69;
  pbVar74 = pbVar17;
  if (bVar76) {
code_r0x0242624b:
    puVar53 = (undefined1 *)((int)puVar51 + -4);
    puVar54 = (undefined1 *)((int)puVar51 + -4);
    *(byte **)((int)puVar51 + -4) = pbVar71;
    if (!bVar78) {
code_r0x024262b4:
      out(*(undefined4 *)pbVar69,(short)puVar30);
      uVar13 = in((short)puVar30);
      *(undefined4 *)pbVar74 = uVar13;
      *(byte **)(puVar53 + -4) = pbVar67;
      bVar21 = (char)pbVar14 + *pbVar14;
      pbVar16 = (byte *)CONCAT31((int3)((uint)pbVar14 >> 8),bVar21);
      bVar9 = *pbVar16;
      *pbVar16 = *pbVar16 + bVar21;
      *pbVar16 = *pbVar16 + bVar21 + CARRY1(bVar9,bVar21);
      pcVar6 = (code *)swi(3);
      (*pcVar6)(pbVar16,(byte *)((int)puVar30 + 1));
      return;
    }
    bVar77 = true;
    pbVar16 = pbVar71;
    if (bVar76) {
code_r0x024262ca:
      bVar79 = (int)pbVar16 < 0;
      bVar76 = false;
      pbVar17 = pbVar74;
      if (!bVar77) goto code_r0x02426338;
      uVar13 = in((short)puVar30);
      *(undefined4 *)pbVar74 = uVar13;
      puVar51 = (uint *)(puVar54 + 4);
      goto code_r0x024262cf;
    }
    *pbVar34 = *pbVar34 + ((byte)pbVar14 ^ (byte)*puVar30);
    piVar18 = (int *)CONCAT31((int3)((uint)pbVar14 >> 8),uRamb800c6cb);
    pbVar14 = (byte *)((int)piVar18 + *piVar18);
    bVar77 = CARRY1((byte)*puVar30,(byte)pbVar71);
    *(byte *)puVar30 = (byte)*puVar30 + (byte)pbVar71;
    bVar82 = SCARRY4((int)pbVar71,1);
    pbVar16 = pbVar71 + 1;
    bVar78 = pbVar16 == (byte *)0x0;
    if (!bVar77) {
      puVar52 = (undefined1 *)((int)puVar51 + -5);
code_r0x024262a3:
      pcVar70 = *(char **)(puVar52 + 0x10);
      uVar12 = *(uint *)(puVar52 + 0x1c);
      **(uint **)(puVar52 + 0x14) = **(uint **)(puVar52 + 0x14) ^ uVar12;
      *pcVar70 = *pcVar70 + (char)uVar12;
                    /* WARNING: Bad instruction - Truncating control flow here */
      halt_baddata();
    }
    puVar54 = (undefined1 *)((int)puVar51 + -8);
    puVar65 = (undefined4 *)((int)puVar51 + -8);
    puVar50 = (undefined1 *)((int)puVar51 + -8);
    *(byte **)((int)puVar51 + -8) = pbVar16;
    if (!bVar78) goto code_r0x024262ca;
    if (!bVar77) {
      pbVar14 = (byte *)((uint)pbVar14 ^ *puVar30);
      *pbVar34 = *pbVar34 + (char)pbVar14;
      *pbVar14 = *pbVar14 + (char)pbVar14;
      bVar76 = false;
      puVar30 = (uint *)((uint)puVar30 | *(uint *)(pbVar34 + 0x61));
      bVar78 = puVar30 == (uint *)0x0;
      pbVar16 = (byte *)0x0;
      pbVar23 = pbVar69;
      pbVar71 = pbVar74;
code_r0x02426276:
      puVar65 = (undefined4 *)puVar50;
      pbVar69 = pbVar23;
      pbVar17 = pbVar71;
      if (!bVar76 && !bVar78) {
code_r0x02426278:
        puVar51 = (uint *)(*(int *)(pbVar16 + 0x6c) * 0x231676f);
        *pbVar34 = *pbVar34 + (char)pbVar14;
        piVar18 = (int *)CONCAT31((int3)((uint)pbVar14 >> 8),uRamc000c6cb);
        pbVar14 = (byte *)((int)piVar18 + *piVar18);
        bVar76 = CARRY1((byte)*puVar30,(byte)pbVar16);
        *(byte *)puVar30 = (byte)*puVar30 + (byte)pbVar16;
        bVar82 = SCARRY4((int)pbVar16,1);
        pbVar16 = pbVar16 + 1;
        bVar78 = pbVar16 == (byte *)0x0;
        goto code_r0x0242628c;
      }
      goto code_r0x024262dd;
    }
    *pbVar14 = *pbVar14 + (char)pbVar14;
    bVar76 = false;
    pbVar23 = (byte *)(uint)pbVar71[0x74];
    pbVar71 = pbVar74 + (uint)bVar81 * -2 + 1;
    bVar9 = in((short)puVar30);
    *pbVar74 = bVar9;
code_r0x024262e6:
    pbVar17 = pbVar71 + (uint)bVar81 * -8 + 4;
    uVar13 = in((short)puVar30);
    *(undefined4 *)pbVar71 = uVar13;
    pbVar16 = pbVar23 + -1;
    if (!SBORROW4((int)pbVar23,1)) {
      pbVar69 = (byte *)puVar65[1];
      pbVar67 = (byte *)puVar65[2];
      pbVar34 = (byte *)puVar65[4];
      puVar30 = (uint *)puVar65[5];
      pbVar16 = (byte *)puVar65[6];
      pcVar70 = (char *)puVar65[7];
      puVar55 = puVar65 + 8;
      pbVar17 = (undefined1 *)*puVar65 + (uint)bVar81 * -2 + 1;
      uVar3 = in((short)puVar30);
      *(undefined1 *)*puVar65 = uVar3;
      pbVar14 = (byte *)CONCAT31((int3)((uint)pcVar70 >> 8),(char)pcVar70 + *pcVar70);
code_r0x024262ef:
      bVar9 = *pbVar14;
      bVar10 = (byte)pbVar14;
      *pbVar14 = *pbVar14 + bVar10;
      bVar80 = *pbVar14;
      bVar21 = *pbVar14;
      *pbVar14 = bVar21 + bVar10 + CARRY1(bVar9,bVar10);
      pcVar6 = (code *)swi(4);
      if (SCARRY1(bVar80,bVar10) != SCARRY1(bVar21 + bVar10,CARRY1(bVar9,bVar10))) {
        pbVar14 = (byte *)(*pcVar6)();
        pbVar16 = extraout_ECX_00;
        puVar30 = extraout_EDX_00;
      }
      pbVar14 = pbVar14 + *(int *)pbVar14;
code_r0x024262f7:
      bVar80 = *pbVar34;
      bVar10 = (byte)pbVar16;
      *pbVar34 = *pbVar34 + bVar10;
      bVar21 = *pbVar34;
      bVar9 = *pbVar34;
      *(undefined4 **)((int)puVar55 + -4) = puVar55;
      if (!CARRY1(bVar80,bVar10)) {
        uVar28 = SUB42(puVar30,0);
        out(*pbVar69,uVar28);
        if (bVar9 == 0) {
          *(int *)(pbVar16 + 0x66) = *(int *)(pbVar16 + 0x66) + 1;
code_r0x024263e1:
          do {
                    /* WARNING: Do nothing block with infinite loop */
          } while( true );
        }
        if ((char)bVar21 < '\0') goto code_r0x024263e1;
        pbVar74 = pbVar34 + 1;
        bVar9 = in(uVar28);
        *pbVar17 = bVar9;
        pbVar71 = pbVar69 + (uint)bVar81 * -2 + 1 + (uint)bVar81 * -8 + 4;
        out(*(undefined4 *)(pbVar69 + (uint)bVar81 * -2 + 1),uVar28);
        cVar8 = (char)pbVar14 + -0x40;
        iVar15 = CONCAT31((int3)((uint)pbVar14 >> 8),cVar8);
        *pbVar16 = *pbVar16 + cVar8;
        puVar1 = (ushort *)(pbVar67 + 0x74);
        sVar4 = ((ushort)pbVar71 & 3) - (*puVar1 & 3);
        *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
        pbVar69 = (byte *)(iVar15 + *(int *)(in_GS_OFFSET + iVar15));
        bVar9 = (byte)pbVar69;
        *pbVar69 = *pbVar69 + bVar9;
        *pbVar69 = *pbVar69 + bVar9;
        *pbVar69 = *pbVar69 | bVar9;
        bVar21 = *pbVar69;
        uVar26 = (undefined3)((uint)pbVar16 >> 8);
        pcVar70 = (char *)CONCAT31(uVar26,bVar10 + bVar21);
        pbVar69 = pbVar69 + 1;
        pbVar67 = (byte *)((int)puVar30 + 1);
        uVar20 = (undefined3)((uint)pbVar69 >> 8);
        cVar8 = (char)pbVar69 + *pbVar69;
        pbVar74[(int)pbVar67 * 2] = pbVar74[(int)pbVar67 * 2] + cVar8;
        pbVar69 = pbVar17 + (uint)bVar81 * -2 + 1 + (uint)bVar81 * -2 + 1;
        uVar28 = SUB42(pbVar67,0);
        bVar9 = in(uVar28);
        pbVar17[(uint)bVar81 * -2 + 1] = bVar9;
        bVar80 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
        pbVar16 = (byte *)CONCAT31(uVar20,bVar80);
        pbVar16[0x100401c] = pbVar16[0x100401c] | (byte)((uint)pbVar67 >> 8);
        bVar9 = *pbVar71;
        *pbVar71 = *pbVar71 + bVar80;
        *(byte **)((int)puVar55 + -8) = pbVar74;
        out(*pbVar71,uVar28);
        if (!CARRY1(bVar9,bVar80)) {
          *pbVar67 = *pbVar67 + bVar80;
        }
        *pcVar70 = *pcVar70 + bVar80;
        pbVar67 = pbVar16 + 0x42;
        bVar9 = *pbVar67;
        *pbVar67 = (char)*pbVar67 >> 2;
        *(byte **)(pcVar70 + 0x73) =
             pbVar16 + (uint)(((char)bVar9 >> 1 & 1U) != 0) + *(int *)(pcVar70 + 0x73);
        *(byte **)((int)puVar55 + -0xc) = pbVar69;
        pbVar67 = pbVar71 + (uint)bVar81 * -2 + 1 + (uint)bVar81 * -2 + 1;
        out(pbVar71[(uint)bVar81 * -2 + 1],uVar28);
        *(uint *)(pbVar34 + 0x6d) = *(uint *)(pbVar34 + 0x6d) ^ (uint)pbVar16;
        puVar56 = (undefined4 *)(*(int *)(pbVar34 + 0x6c) * 3);
        *pbVar16 = *pbVar16 + bVar80;
        *pbVar16 = *pbVar16 | bVar80;
        uVar13 = CONCAT31(uVar26,bVar10 + bVar21 + *pbVar16);
        pbVar16 = pbVar16 + 1;
        pbVar34 = (byte *)((int)puVar30 + 2);
        uVar20 = (undefined3)((uint)pbVar16 >> 8);
        cVar8 = (char)pbVar16 + *pbVar16;
        pbVar74[(int)pbVar34 * 2] = pbVar74[(int)pbVar34 * 2] + cVar8;
        pbVar14 = pbVar69 + (uint)bVar81 * -2 + 1;
        uVar28 = SUB42(pbVar34,0);
        bVar9 = in(uVar28);
        *pbVar69 = bVar9;
        bVar21 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
        pbVar69 = (byte *)((int)&PTR_FUN_0100401c + CONCAT31(uVar20,bVar21));
        *pbVar69 = *pbVar69 | (byte)((uint)pbVar34 >> 8);
        bVar9 = *pbVar67;
        *pbVar67 = *pbVar67 + bVar21;
        puVar57 = puVar56 + -1;
        puVar56[-1] = pbVar74;
        out(*pbVar67,uVar28);
        if (!CARRY1(bVar9,bVar21)) {
          *pbVar34 = *pbVar34 + bVar21;
        }
        *pbVar34 = *pbVar34 + (char)((uint)pbVar74 >> 8);
        pbVar69 = (byte *)CONCAT22((short)((uint)pbVar16 >> 0x10),
                                   CONCAT11((char)((uint)pbVar16 >> 8) + bVar21,bVar21));
        puVar30 = puVar30 + 1;
        uVar12 = *puVar30;
        *(byte *)puVar30 = (byte)*puVar30 + 10;
        pbVar16 = pbVar67 + (uint)bVar81 * -8 + (uint)bVar81 * -2 + 6;
        out(*(undefined4 *)(pbVar67 + (uint)bVar81 * -2 + 2),uVar28);
        if ((byte)uVar12 < 0xf6) {
          bVar76 = pbVar74 == (byte *)0xffffffff;
          pbVar14 = (byte *)puVar56[-1];
          pbVar16 = (byte *)*puVar56;
          pbVar67 = (byte *)puVar56[3];
          pbVar34 = (byte *)puVar56[4];
          uVar13 = puVar56[5];
          pbVar69 = (byte *)puVar56[6];
          puVar57 = puVar56 + 7;
          pbVar74 = pbVar67;
          if (bVar76) {
code_r0x02426574:
            *pbVar69 = *pbVar69 + (char)pbVar69;
            goto code_r0x02426576;
          }
          pbVar69 = pbVar69 + *(int *)pbVar69;
          bVar9 = (byte)pbVar69;
          *pbVar69 = *pbVar69 + bVar9;
          *pbVar69 = *pbVar69 + bVar9;
          *pbVar69 = *pbVar69 | bVar9;
          uVar26 = (undefined3)((uint)uVar13 >> 8);
          bVar80 = (char)uVar13 + *pbVar69;
          pbVar69 = pbVar69 + 1;
          pbVar17 = pbVar34 + 1;
          uVar20 = (undefined3)((uint)pbVar69 >> 8);
          cVar8 = (char)pbVar69 + *pbVar69;
          pbVar67[(int)pbVar17 * 2] = pbVar67[(int)pbVar17 * 2] + cVar8;
          pbVar71 = pbVar14 + (uint)bVar81 * -2 + 1;
          bVar9 = in((short)pbVar17);
          *pbVar14 = bVar9;
          bVar21 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          pbVar69 = (byte *)CONCAT31(uVar20,bVar21);
          pbVar69[0x100401c] = pbVar69[0x100401c] | (byte)((uint)pbVar17 >> 8);
          bVar9 = *pbVar16;
          *pbVar16 = *pbVar16 + bVar21;
          puVar56[6] = pbVar67;
          out(*pbVar16,(short)pbVar17);
          if (!CARRY1(bVar9,bVar21)) {
            *pbVar17 = *pbVar17 + bVar21;
          }
          *pbVar67 = *pbVar67 + (char)((uint)uVar13 >> 8);
          pcVar70 = (char *)(CONCAT31(uVar26,bVar80) + 0x42 + (int)pbVar69 * 4);
          *pcVar70 = *pcVar70 + (char)((uint)pbVar67 >> 8);
          pbVar23 = _DAT_00000018;
          iVar15 = iRam00000014;
          pbVar74 = _DAT_00000010;
          pbVar16 = _DAT_00000004;
          puVar72 = _ImgDelayDescr_Module_Handle_00000000;
          pbVar24 = (byte *)CONCAT31(uVar26,bVar80 + *pbVar67);
          puVar40 = (undefined1 *)((int)puVar56 + 0x19);
          if (puVar56 != (undefined4 *)0xffffffe7) {
code_r0x024265b4:
            pbVar17 = pbVar34 + 2;
            goto code_r0x024265b6;
          }
          pbVar24 = pbVar24 + 1;
          if (-1 < (int)pbVar24) {
            pbVar69 = pbVar69 + *(int *)(pbVar69 + in_GS_OFFSET);
            bVar9 = (byte)pbVar69;
            *pbVar69 = *pbVar69 + bVar9;
            *pbVar69 = *pbVar69 + bVar9;
            *pbVar69 = *pbVar69 | bVar9;
            *(byte **)pbVar69 = pbVar24 + *(int *)pbVar69;
            pbVar69 = pbVar69 + 1;
            goto code_r0x024265b4;
          }
          puVar40 = (undefined1 *)0x0;
          if (CARRY1(bVar80,*pbVar67)) goto code_r0x024265b5;
          pbRam0000001c = pbRam0000001c + *(int *)pbRam0000001c;
          bVar9 = (byte)pbRam0000001c;
          *pbRam0000001c = *pbRam0000001c + bVar9;
          *pbRam0000001c = *pbRam0000001c + bVar9;
          *pbRam0000001c = *pbRam0000001c | bVar9;
          *(byte **)pbRam0000001c = pbVar23 + *(int *)pbRam0000001c;
          pbRam0000001c = pbRam0000001c + 1;
          pbVar34 = (byte *)(iVar15 + 1);
          uVar20 = (undefined3)((uint)pbRam0000001c >> 8);
          cVar8 = (char)pbRam0000001c + *pbRam0000001c;
          pbVar74[(int)pbVar34 * 2] = pbVar74[(int)pbVar34 * 2] + cVar8;
          pbVar14 = puVar72 + (uint)bVar81 * -2 + 1;
          uVar3 = in((short)pbVar34);
          *puVar72 = uVar3;
          cVar8 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          bVar9 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          pbVar69 = (byte *)(CONCAT31(uVar20,bVar9) ^ 0x42677400);
          uVar20 = (undefined3)((uint)pbVar23 >> 8);
          cVar8 = (byte)pbVar23 + *pbVar69;
          uVar13 = CONCAT31(uVar20,cVar8);
          puVar58 = (undefined1 *)0x1c;
          pbRam0000001c = pbVar14;
          if (!CARRY1((byte)pbVar23,*pbVar69)) {
            if (cVar8 != '\0') {
              puVar57 = (undefined4 *)&DAT_00000018;
              _DAT_00000018 = pbVar74;
              pbVar69 = pbVar69 + *(int *)pbVar69;
              goto code_r0x02426574;
            }
            *pbVar69 = *pbVar69 + bVar9;
          }
          *pbVar69 = *pbVar69 + bVar9;
          *pbVar69 = *pbVar69 | bVar9;
          pbVar24 = (byte *)CONCAT31(uVar20,cVar8 + *pbVar69);
          pbVar69 = pbVar69 + 1;
          pbVar17 = (byte *)(iVar15 + 2);
code_r0x024265df:
          uVar20 = (undefined3)((uint)pbVar69 >> 8);
          cVar8 = (char)pbVar69 + *pbVar69;
          pbVar74[(int)pbVar17 * 2] = pbVar74[(int)pbVar17 * 2] + cVar8;
          bVar9 = in((short)pbVar17);
          *pbVar14 = bVar9;
          bVar9 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          cVar8 = bVar9 + (byte)pbVar24;
          pbVar69 = (byte *)CONCAT31(uVar20,cVar8 + *(char *)CONCAT31(uVar20,cVar8) +
                                            CARRY1(bVar9,(byte)pbVar24));
          *(byte **)pbVar69 = pbVar69 + *(int *)pbVar69;
          pbVar74 = pbVar74 + 0x75;
          *pbVar74 = *pbVar74 | (byte)pbVar17;
          out(*(undefined4 *)pbVar16,(short)pbVar17);
          puVar65 = (undefined4 *)puVar58;
          if (*pbVar74 == 0) {
code_r0x024265fa:
            *pbVar17 = *pbVar17 + (char)pbVar69;
            puVar65 = (undefined4 *)puVar58;
          }
code_r0x024265fc:
          *pbVar24 = *pbVar24 + (char)((uint)pbVar24 >> 8);
          pbVar69 = pbVar69 + 0x9024286;
          bVar76 = CARRY1(*pbVar69,(byte)pbVar17);
          *pbVar69 = *pbVar69 + (byte)pbVar17;
          pbVar67 = (byte *)*puVar65;
          pbVar74 = (byte *)puVar65[4];
          pbVar17 = (byte *)puVar65[5];
          pbVar24 = (byte *)puVar65[6];
          pbVar69 = (byte *)puVar65[7];
          puVar59 = puVar65 + 8;
code_r0x02426606:
          if (bVar76) {
            puVar59[-1] = pbVar74;
            goto code_r0x02426661;
          }
          bVar9 = *pbVar69;
          bVar21 = (byte)pbVar69;
          *pbVar69 = *pbVar69 + bVar21;
          *pbVar69 = *pbVar69 + bVar21 + CARRY1(bVar9,bVar21);
          *pbVar69 = *pbVar69 | bVar21;
          *(byte **)pbVar69 = pbVar24 + *(int *)pbVar69 + 1;
          pbVar69 = pbVar69 + 1;
          pbVar17 = pbVar17 + 1;
          uVar20 = (undefined3)((uint)pbVar69 >> 8);
          cVar8 = (char)pbVar69 + *pbVar69;
          pbVar74[(int)pbVar17 * 2] = pbVar74[(int)pbVar17 * 2] + cVar8;
          bVar9 = in((short)pbVar17);
          *pbVar67 = bVar9;
          cVar8 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          piVar18 = (int *)CONCAT31(uVar20,cVar8 + *(char *)CONCAT31(uVar20,cVar8));
          *piVar18 = *piVar18 - (int)piVar18;
          pbVar14 = (byte *)*puVar59;
          puVar40 = (undefined1 *)puVar59[1];
          iVar15 = puVar59[2];
          pbVar74 = (byte *)puVar59[4];
          pcVar70 = (char *)puVar59[5];
          pcVar25 = (char *)puVar59[6];
          pbVar69 = (byte *)puVar59[7];
          puVar62 = puVar59 + 8;
          puVar61 = puVar59 + 8;
          puVar60 = puVar59 + 8;
          bVar9 = (byte)pbVar69;
          if (pbVar67[(uint)bVar81 * -2 + 0x4b090243] < (byte)pbVar17) {
            bVar21 = *pbVar69;
            *pbVar69 = *pbVar69 + bVar9;
            *pbVar69 = *pbVar69 + bVar9 + CARRY1(bVar21,bVar9);
            *pbVar69 = *pbVar69 | bVar9;
            *(char **)pbVar69 = pcVar25 + *(int *)pbVar69 + 1;
            pbVar69 = pbVar69 + 1;
            goto code_r0x02426641;
          }
          *pcVar25 = *pcVar25 + bVar9;
          pbVar69[0x67] = pbVar69[0x67] | bVar9;
          pbVar17 = (byte *)(pcVar70 + 1);
          uVar20 = (undefined3)((uint)pbVar69 >> 8);
          cVar8 = bVar9 + *pbVar69;
          pbVar74[(int)pbVar17 * 2] = pbVar74[(int)pbVar17 * 2] + cVar8;
          pbVar67 = pbVar14 + (uint)bVar81 * -2 + 1;
          bVar9 = in((short)pbVar17);
          *pbVar14 = bVar9;
          cVar8 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          pbVar16 = (byte *)(CONCAT31(uVar20,cVar8 + *(char *)CONCAT31(uVar20,cVar8)) + -0x432f4400)
          ;
          cVar8 = (char)pcVar25 + cRam536b6543;
          pbVar24 = (byte *)CONCAT31((int3)((uint)pcVar25 >> 8),cVar8);
          puVar72 = puVar40 + (uint)bVar81 * -2 + 1;
          out(*puVar40,(short)pbVar17);
          if (cVar8 != '\0') {
            puVar65 = (undefined4 *)(*(int *)(pbVar24 + 0x72) * 3);
            bVar9 = *pbVar16;
            bVar21 = (byte)pbVar16;
            *pbVar16 = *pbVar16 + bVar21;
            *pbVar16 = *pbVar16 + bVar21 + CARRY1(bVar9,bVar21);
            *pbVar16 = *pbVar16 | bVar21;
            goto code_r0x024266c0;
          }
code_r0x024266f5:
          pbVar74[(int)pbVar17 * 2] = pbVar74[(int)pbVar17 * 2] + (char)pbVar16;
          bVar9 = in((short)pbVar17);
          *pbVar67 = bVar9;
          uVar20 = (undefined3)((uint)pbVar16 >> 8);
          bVar9 = (char)pbVar16 + *pbVar16;
          cVar8 = bVar9 + (byte)pbVar24;
          bVar9 = cVar8 + *(char *)CONCAT31(uVar20,cVar8) + CARRY1(bVar9,(byte)pbVar24);
          piVar18 = (int *)CONCAT31(uVar20,bVar9);
          *piVar18 = *piVar18 + (int)piVar18;
          puVar72[0x69] = puVar72[0x69] | bVar9;
          bVar9 = in((short)pbVar17);
          pbVar67[(uint)bVar81 * -2 + 1] = bVar9;
          iVar15 = puVar62[2];
          pbVar74 = (byte *)puVar62[4];
          iVar22 = puVar62[5];
          pbVar24 = (byte *)puVar62[6];
          iVar19 = puVar62[7];
          puVar61 = puVar62 + 8;
          puVar37 = (undefined4 *)*puVar62 + (uint)bVar81 * -2 + 1;
          uVar13 = in((short)iVar22);
          *(undefined4 *)*puVar62 = uVar13;
          uVar20 = (undefined3)((uint)iVar19 >> 8);
          bVar9 = (char)iVar19 + *(char *)(in_GS_OFFSET + iVar19);
          bVar21 = bVar9 + *(byte *)CONCAT31(uVar20,bVar9);
          bVar9 = bVar21 + (9 < (bVar21 & 0xf) | in_AF) * -6 +
                  (0x99 < bVar21 || CARRY1(bVar9,*(byte *)CONCAT31(uVar20,bVar9))) * -0x60;
          pcVar70 = (char *)CONCAT31(uVar20,bVar9);
          pcVar70[0xf024328] = pcVar70[0xf024328] + (char)pbVar74;
          puVar65 = (undefined4 *)(*(int *)(pbVar24 + (int)pcVar70 * 2 + 0x6b) * 0x3726174);
          *pcVar70 = *pcVar70 + bVar9;
          *pcVar70 = *pcVar70 + bVar9;
          *pcVar70 = *pcVar70 + (char)pbVar24;
          *pbVar24 = *pbVar24 + bVar9;
          pcVar70[0x67] = pcVar70[0x67] | bVar9;
          pbVar17 = (byte *)(iVar22 + 1);
          cVar8 = bVar9 + *pcVar70;
          pbVar74[(int)pbVar17 * 2] = pbVar74[(int)pbVar17 * 2] + cVar8;
          pbVar69 = (byte *)((int)puVar37 + (uint)bVar81 * -2 + 1);
          uVar3 = in((short)pbVar17);
          *(undefined1 *)puVar37 = uVar3;
          cVar8 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          iVar19 = CONCAT31(uVar20,cVar8 + *(char *)CONCAT31(uVar20,cVar8));
        }
        else {
code_r0x02426576:
          *pbVar69 = *pbVar69 + (byte)pbVar69;
          *pbVar69 = *pbVar69 | (byte)pbVar69;
          cVar27 = (char)uVar13 + *pbVar69;
          pbVar24 = (byte *)CONCAT31((int3)((uint)uVar13 >> 8),cVar27);
          pbVar69 = pbVar69 + 1;
          pbVar17 = pbVar34 + 1;
          uVar20 = (undefined3)((uint)pbVar69 >> 8);
          cVar8 = (char)pbVar69 + *pbVar69;
          pbVar74[(int)pbVar17 * 2] = pbVar74[(int)pbVar17 * 2] + cVar8;
          pbVar67 = pbVar14 + (uint)bVar81 * -2 + 1;
          uVar28 = SUB42(pbVar17,0);
          bVar9 = in(uVar28);
          *pbVar14 = bVar9;
          bVar21 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          pbVar69 = (byte *)CONCAT31(uVar20,bVar21);
          pbVar34[0x41] = pbVar34[0x41] + (char)((uint)pbVar74 >> 8);
          *pbVar24 = *pbVar24 + bVar21;
          bVar76 = CARRY1(*pbVar74,bVar21);
          *pbVar74 = *pbVar74 + bVar21;
          bVar9 = *pbVar74;
          puVar59 = (undefined4 *)((int)puVar57 + -4);
          *(byte **)((int)puVar57 + -4) = pbVar74;
          if (bVar9 == 0) goto code_r0x02426606;
          cVar32 = bVar21 + *pbVar69 + *(char *)CONCAT31(uVar20,bVar21 + *pbVar69);
          cVar8 = *(char *)CONCAT31(uVar20,cVar32);
          lVar5 = (longlong)*(int *)(pbVar34 + 3) * 10;
          pbVar69 = (byte *)lVar5;
          puVar58 = (undefined1 *)((int)puVar57 + -8);
          puVar65 = (undefined4 *)((int)puVar57 + -8);
          puVar40 = (undefined1 *)((int)puVar57 + -8);
          *(undefined1 **)((int)puVar57 + -8) = (undefined1 *)((int)puVar57 + -4);
          pbVar71 = pbVar67 + (uint)bVar81 * -8 + 4;
          uVar13 = in(uVar28);
          *(undefined4 *)pbVar67 = uVar13;
          if ((int)pbVar69 != lVar5) {
            if (cVar32 == cVar8) goto code_r0x024265fa;
            goto code_r0x024265fc;
          }
          out(*(undefined4 *)pbVar16,uVar28);
          *pbVar69 = *pbVar69 + cVar27;
          *pbVar24 = *pbVar24 + (byte)lVar5;
          pbVar69[0x67] = pbVar69[0x67] | (byte)lVar5;
          pbVar67 = pbVar74;
code_r0x024265b5:
          pbVar17 = pbVar17 + 1;
code_r0x024265b6:
          pbVar67[(int)pbVar17 * 2] = pbVar67[(int)pbVar17 * 2] + (char)pbVar69 + *pbVar69;
          bVar9 = in((short)pbVar17);
          *pbVar71 = bVar9;
          bVar9 = *pbVar24;
          *(byte **)(puVar40 + -4) = pbVar67;
          pbVar14 = *(byte **)(puVar40 + -4);
          pbVar74 = *(byte **)(puVar40 + 0xc);
          pcVar70 = *(char **)(puVar40 + 0x10);
          pbVar69 = *(byte **)(puVar40 + 0x18);
          puVar60 = (undefined4 *)(puVar40 + 0x1c);
          puVar58 = puVar40 + 0x1c;
          if (!CARRY1((byte)pbVar24,bVar9)) {
            pbVar24 = (byte *)(*(int *)(puVar40 + 0x14) + 1);
            pbVar16 = (byte *)(*(int *)(*(int *)(puVar40 + 0x14) + 0x73) * 3);
            bVar9 = (byte)pbVar69;
            *pbVar69 = *pbVar69 + bVar9;
            *pbVar69 = *pbVar69 + bVar9;
            *pbVar69 = *pbVar69 + (char)pbVar24;
            *pcVar70 = *pcVar70 + bVar9;
            pbVar69[0x67] = pbVar69[0x67] | bVar9;
            pbVar17 = (byte *)(pcVar70 + 1);
            goto code_r0x024265df;
          }
code_r0x02426641:
          pbVar74[(int)(pcVar70 + 1) * 2] =
               pbVar74[(int)(pcVar70 + 1) * 2] + (char)pbVar69 + *pbVar69;
          bVar9 = in((short)(pcVar70 + 1));
          *pbVar14 = bVar9;
          pbVar67 = (byte *)*puVar60;
          iVar15 = puVar60[2];
          pbVar74 = (byte *)puVar60[4];
          pbVar17 = (byte *)puVar60[5];
          pbVar24 = (byte *)puVar60[6];
          pbVar16 = (byte *)puVar60[7];
          puVar65 = (undefined4 *)((undefined1 *)puVar60[1] + (uint)bVar81 * -2 + 1);
          out(*(undefined1 *)puVar60[1],(short)pbVar17);
          puVar61 = (undefined4 *)((longlong)*(int *)(pbVar24 + 0x41) * 0x6b);
          if (pcVar70 != (char *)0xfffffffd) {
            pbVar69 = pbVar16;
            if ((longlong)(int)puVar61 != (longlong)*(int *)(pbVar24 + 0x41) * 0x6b) {
              pbVar69 = pbVar16 + 1;
              *pbVar69 = *pbVar69 + (char)pbVar24;
              *pbVar24 = *pbVar24 + (byte)pbVar69;
              pbVar16[0x68] = pbVar16[0x68] | (byte)pbVar69;
              pbVar17 = pbVar17 + 1;
            }
code_r0x02426661:
            bVar9 = *pbVar69;
            bVar21 = (byte)pbVar69;
            *pbVar69 = *pbVar69 + bVar21;
            *pbVar69 = *pbVar69 + bVar21 + CARRY1(bVar9,bVar21);
            *pbVar69 = *pbVar69 | bVar21;
            *(byte **)pbVar69 = pbVar24 + *(int *)pbVar69;
            pbVar74[(int)(pbVar17 + 1) * 2] =
                 pbVar74[(int)(pbVar17 + 1) * 2] + (char)(pbVar69 + 1) + pbVar69[1];
            bVar9 = in((short)(pbVar17 + 1));
            *pbVar67 = bVar9;
            do {
                    /* WARNING: Do nothing block with infinite loop */
            } while( true );
          }
code_r0x024266c0:
          *(byte **)pbVar16 = pbVar24 + *(int *)pbVar16;
          pbVar16 = pbVar16 + 1;
          pbVar17 = pbVar17 + 1;
          uVar20 = (undefined3)((uint)pbVar16 >> 8);
          cVar8 = (char)pbVar16 + *pbVar16;
          pbVar74[(int)pbVar17 * 2] = pbVar74[(int)pbVar17 * 2] + cVar8;
          pbVar69 = pbVar67 + (uint)bVar81 * -2 + 1;
          bVar9 = in((short)pbVar17);
          *pbVar67 = bVar9;
          cVar8 = cVar8 + *(char *)CONCAT31(uVar20,cVar8);
          iVar19 = CONCAT31(uVar20,cVar8 + *(char *)CONCAT31(uVar20,cVar8)) + 1;
          pbVar16 = (byte *)(iVar15 + 0x430e0243 + (int)pbVar24 * 2);
          bVar9 = *pbVar16;
          *pbVar16 = *pbVar16 + (byte)pbVar74;
          if (!CARRY1(bVar9,(byte)pbVar74)) {
            pbVar69 = (byte *)*puVar61;
            puVar65 = (undefined4 *)puVar61[1];
            iVar15 = puVar61[2];
            pbVar74 = (byte *)puVar61[4];
            pbVar17 = (byte *)puVar61[5];
            pbVar24 = (byte *)puVar61[6];
            iVar19 = puVar61[7];
            puVar63 = puVar61 + 8;
            if (*pbVar16 == 0) goto code_r0x02426743;
            puVar61[7] = iVar15;
            puVar62 = puVar61 + 6;
            puVar61[6] = puVar61 + 7;
            puVar72 = (undefined1 *)((int)puVar65 + 1);
            pbVar67 = pbVar69 + (uint)bVar81 * -2 + 1;
            bVar9 = in((short)pbVar17);
            *pbVar69 = bVar9;
            pbVar16 = (byte *)(iVar19 + *(int *)(in_GS_OFFSET + iVar19));
            bVar9 = (byte)pbVar16;
            *pbVar16 = *pbVar16 + bVar9;
            *pbVar16 = *pbVar16 + bVar9;
            *pbVar16 = *pbVar16 | bVar9;
            pbVar24 = (byte *)(uint)(byte)((char)pbVar24 + *pbVar16);
            pbVar16 = pbVar16 + 1;
            pbVar17 = pbVar17 + 1;
            pbVar16 = (byte *)CONCAT31((int3)((uint)pbVar16 >> 8),(char)pbVar16 + *pbVar16);
            goto code_r0x024266f5;
          }
        }
        puVar63 = (undefined4 *)((int)puVar61 + 1);
        pbVar17 = pbVar17 + 1;
code_r0x02426743:
        uVar20 = (undefined3)((uint)iVar19 >> 8);
        cVar8 = (char)iVar19 + *pbVar69;
        pcVar70 = (char *)CONCAT31(uVar20,cVar8);
        *(undefined2 *)((int)puVar63 + -4) = uVar75;
        *(undefined1 **)((int)puVar63 + -8) = (undefined1 *)((int)puVar63 + -4);
        pbVar74 = pbVar74 + -1;
        puVar72 = (undefined1 *)(iVar15 + -1);
        puVar40 = (undefined1 *)((int)puVar63 + -8);
        *(undefined1 **)((int)puVar63 + -8) = (undefined1 *)((int)puVar63 + -4);
        out(*puVar65,(short)pbVar17);
        if (SBORROW4(iVar15,1)) {
          *pbVar74 = *pbVar74 << 1 | (char)*pbVar74 < '\0';
          *pcVar70 = *pcVar70 + cVar8;
        }
        else {
          if (puVar72 == (undefined1 *)0x0) {
            out(*(undefined1 *)(puVar65 + (uint)bVar81 * -2 + 1),(short)pbVar17);
            return;
          }
          *pcVar70 = *pcVar70 + cVar8;
          *pcVar70 = *pcVar70 + cVar8;
          pbVar16 = (byte *)CONCAT31(uVar20,cVar8 + *pcVar70);
          *(undefined1 **)((int)puVar63 + -0xc) = puVar72;
          *(byte **)((int)puVar63 + -0x10) = pbVar24;
          *(byte **)((int)puVar63 + -0x14) = pbVar74;
          *(byte **)((int)puVar63 + -0x10) = pbVar17;
          *(undefined **)((int)puVar63 + -0x18) = &UNK_02426786;
          System__LStrAddRef(*(undefined4 *)((int)puVar63 + -0x10));
          *(undefined1 **)((int)puVar63 + -0x18) = (undefined1 *)((int)puVar63 + -0xc);
          *(undefined **)((int)puVar63 + -0x1c) = &UNK_024267da;
          *(undefined4 *)((int)puVar63 + -0x20) = *in_FS_OFFSET;
          *in_FS_OFFSET = (undefined1 *)((int)puVar63 + -0x20);
          *(undefined **)((int)puVar63 + -0x24) = &UNK_024267a1;
          System__LStrCat((undefined1 *)((int)puVar63 + -0x10),&UNK_024267f4);
          *(undefined **)((int)puVar63 + -0x24) = &UNK_024267a9;
          pbVar17 = (byte *)System_InternalUniqueString((undefined1 *)((int)puVar63 + -0x10));
          pcVar70 = (char *)0x0;
          pbVar74 = pbVar16;
          puVar40 = (undefined1 *)((int)puVar63 + -0x20);
          puVar72 = (undefined1 *)((int)puVar63 + -0xc);
          if (*(int *)((int)puVar63 + -0x10) != 0) {
            pcVar70 = *(char **)(*(int *)((int)puVar63 + -0x10) + -4);
            puVar40 = (undefined1 *)((int)puVar63 + -0x20);
            puVar72 = (undefined1 *)((int)puVar63 + -0xc);
          }
        }
        piVar18 = *(int **)(pbVar74 + 0x3d0);
        pcVar6 = *(code **)(*piVar18 + 0x10);
        puVar64 = (undefined4 *)(puVar40 + -4);
        *(undefined **)(puVar40 + -4) = &UNK_024267c4;
        (*pcVar6)(piVar18,pbVar17,pcVar70);
        uVar13 = *puVar64;
        uVar7 = puVar64[2];
        *in_FS_OFFSET = uVar13;
        puVar64[2] = &UNK_024267e1;
        puVar64[1] = &UNK_024267d9;
        System__LStrClr(puVar72 + -4,uVar13,uVar7);
        return;
      }
      bVar76 = CARRY1((byte)puVar30,*pbVar16);
      puVar30 = (uint *)CONCAT31((int3)((uint)puVar30 >> 8),(byte)puVar30 + *pbVar16);
    }
    pbVar23 = pbVar16 + 1;
    if (!bVar76) {
code_r0x024263b9:
      do {
                    /* WARNING: Do nothing block with infinite loop */
      } while( true );
    }
  }
  else {
code_r0x0242628c:
    if (bVar76) {
      puVar55 = puVar51 + -1;
      puVar51[-1] = (uint)pbVar16;
      pbVar69 = pbVar23;
      if (bVar78) {
        *pbVar14 = *pbVar14 + (char)pbVar14;
        uVar13 = *puVar51;
        pbVar14 = (byte *)(puVar51 + 1);
        piVar18 = (int *)CONCAT22((short)((uint)uVar13 >> 0x10),
                                  CONCAT11((char)((uint)uVar13 >> 8) + (char)puVar30,(char)uVar13));
        pbVar74 = (byte *)((int)piVar18 + *piVar18);
        pbVar23[1] = pbVar23[1] + (char)pbVar16;
        pbVar69 = (byte *)(*(int *)((int)puVar51 + (int)pbVar16 * 2 + 0x6d) * 0x27473);
        bVar76 = CARRY1(*pbVar74,(byte)pbVar74);
        *pbVar74 = *pbVar74 + (byte)pbVar74;
        bVar79 = (char)*pbVar74 < '\0';
        bVar78 = *pbVar74 == 0;
code_r0x02426338:
        if (!bVar79) {
          bVar76 = CARRY1((byte)pbVar16,*pbVar16);
          pbVar16 = (byte *)(uint)(byte)((byte)pbVar16 + *pbVar16);
          pbVar74 = pbVar69 + 1;
          pbVar69 = pbVar69 + (uint)bVar81 * -8 + 5;
          out(*(undefined4 *)pbVar74,(short)puVar30);
          goto code_r0x0242633e;
        }
        goto code_r0x0242637c;
      }
      goto code_r0x024262f7;
    }
code_r0x024262cf:
    pbVar17 = (byte *)*puVar51;
    pbVar69 = (byte *)puVar51[1];
    pbVar67 = (byte *)puVar51[2];
    pbVar34 = (byte *)puVar51[4];
    puVar30 = (uint *)puVar51[5];
    pbVar16 = (byte *)puVar51[6];
    pbVar14 = (byte *)puVar51[7];
    puVar65 = puVar51 + 8;
    if (bVar82) {
      bVar76 = false;
      *(uint *)(pbVar69 + 0x6f) = *(uint *)(pbVar69 + 0x6f) | (uint)pbVar14;
code_r0x0242633e:
      if (bVar76) {
        do {
                    /* WARNING: Do nothing block with infinite loop */
        } while( true );
      }
      bVar9 = in((short)puVar30);
      *pbVar17 = bVar9;
      out(*(undefined4 *)pbVar69,(short)puVar30);
                    /* WARNING: Could not recover jumptable at 0x024263aa. Too many branches */
                    /* WARNING: Treating indirect jump as call */
      (**(code **)(pbVar34 + 0x66))(pbVar14,puVar30,pbVar16);
      return;
    }
    bVar9 = in((short)puVar30);
    *pbVar17 = bVar9;
    pbVar71 = (byte *)(*(int *)(pbVar16 + 0x6f) * 0x272);
    *pbVar14 = *pbVar14 + (char)puVar30;
    pbVar14 = pbVar14 + 1;
code_r0x024262dd:
    bVar9 = (byte)pbVar16;
    iVar15 = CONCAT22((short)((uint)pbVar16 >> 0x10),
                      CONCAT11((char)((uint)pbVar16 >> 8) + bVar9,bVar9));
    pbVar14 = pbVar14 + *(int *)pbVar14;
    uVar12 = *puVar30;
    *(byte *)puVar30 = (byte)*puVar30 + bVar9;
    pbVar23 = (byte *)(iVar15 + -1);
    bVar76 = true;
    if (CARRY1((byte)uVar12,bVar9)) goto code_r0x024262e6;
    if ((int)pbVar23 < 0) goto code_r0x024263b9;
    puVar1 = (ushort *)(pbVar67 + 0x74);
    sVar4 = ((ushort)pbVar69 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
    pbVar14[in_GS_OFFSET] = pbVar14[in_GS_OFFSET] - (char)pbVar14;
    pbVar16 = pbVar14 + 0x42;
    bVar9 = *pbVar16;
    *pbVar16 = (char)*pbVar16 >> 2;
    piVar18 = (int *)(iVar15 + 0x72);
    *piVar18 = (int)(pbVar14 + (uint)(((char)bVar9 >> 1 & 1U) != 0) + *piVar18);
    *(byte **)((int)puVar65 + -4) = pbVar71;
    pbVar17 = pbVar71;
  }
  out(*pbVar69,(short)puVar30);
  *(uint *)(pbVar34 + 0x6c) = *(uint *)(pbVar34 + 0x6c) ^ (uint)pbVar14;
  pbVar16 = (byte *)((int)puVar30 + 1);
  bVar9 = *pbVar16;
  pbVar74 = pbVar69 + (uint)bVar81 * -2 + 2;
  pbVar69 = pbVar69 + (uint)bVar81 * -8 + (uint)bVar81 * -2 + 6;
  out(*(undefined4 *)pbVar74,(short)pbVar16);
  if (CARRY1((byte)pbVar23,*pbVar16)) {
    *(undefined **)(*(int *)(pbVar34 + 0x6b) * -0x7f3bffef + -4) = &UNK_024263ec;
    (*(code *)CONCAT31((int3)((uint)pbVar23 >> 8),(byte)pbVar23 + bVar9))();
    do {
                    /* WARNING: Do nothing block with infinite loop */
    } while( true );
  }
  bVar78 = pbVar34 == (byte *)0xffffffff;
  bVar76 = false;
code_r0x0242637c:
  if (bVar76) {
    *pbVar17 = *pbVar69;
  }
  else if (!bVar78) {
                    /* WARNING: Bad instruction - Truncating control flow here */
    halt_baddata();
  }
  do {
                    /* WARNING: Do nothing block with infinite loop */
  } while( true );
}

