// AutServi_CHANGE_INFOType  entry=012866b0  body=40 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Instruction at (ram,0x012866e4) overlaps instruction at (ram,0x012866e3)
    */
/* WARNING: Control flow encountered bad instruction data */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Removing unreachable block (ram,0x01286854) */

uint * AutServi_CHANGE_INFOType(byte *param_1,undefined1 *param_2,char *param_3)

{
  ushort *puVar1;
  uint *puVar2;
  undefined1 uVar3;
  short sVar4;
  uint3 uVar5;
  uint uVar6;
  undefined1 uVar7;
  byte bVar8;
  byte bVar9;
  char cVar10;
  byte bVar15;
  int iVar11;
  undefined3 uVar16;
  uint *puVar12;
  byte *pbVar13;
  code *pcVar14;
  char *pcVar17;
  int *piVar18;
  int *extraout_ECX;
  int *extraout_ECX_00;
  undefined2 uVar19;
  undefined1 *extraout_EDX;
  char cVar20;
  char cVar22;
  char *unaff_EBX;
  char *pcVar21;
  int iVar24;
  int unaff_EBP;
  int iVar25;
  int unaff_ESI;
  int *unaff_EDI;
  undefined2 in_ES;
  undefined2 in_SS;
  undefined2 in_DS;
  bool bVar26;
  undefined2 uStack_32;
  undefined1 uStack_29;
  undefined2 uStack_28;
  undefined1 uStack_26;
  undefined1 uStack_25;
  undefined1 uStack_24;
  undefined1 uStack_23;
  undefined1 uStack_22;
  char cStack_21;
  char cStack_20;
  undefined1 uStack_1f;
  undefined1 uStack_1e;
  char cStack_1d;
  undefined1 uStack_1c;
  undefined1 uStack_1b;
  ushort uStack_1a;
  undefined1 uStack_18;
  undefined1 uStack_17;
  undefined1 uStack_16;
  undefined1 uStack_15;
  char *pcStack_14;
  undefined3 uVar23;
  
  while( true ) {
    while( true ) {
      bVar9 = (byte)((uint)param_1 >> 8);
      *(byte *)(unaff_EDI + 10) = *(byte *)(unaff_EDI + 10) | bVar9;
      *(byte **)param_1 = param_1 + *(int *)param_1;
      bVar8 = (byte)param_1;
      *param_1 = *param_1 + bVar8;
      *param_1 = *param_1 + bVar8;
      *param_1 = *param_1 + bVar8;
      *param_1 = *param_1 + bVar8;
      *param_1 = *param_1 + bVar8;
      param_1[unaff_EBP * 2 + 0x28] = param_1[unaff_EBP * 2 + 0x28] + bVar8;
      *unaff_EDI = (int)(param_2 + *unaff_EDI);
      *param_3 = *param_3 - bVar8;
      pcVar17 = (char *)segment(in_DS,(short)unaff_EBX + (short)unaff_EDI);
      *pcVar17 = *pcVar17 - bVar8;
      *param_1 = *param_1 + bVar8;
      *param_1 = *param_1 + bVar8;
      bVar15 = *param_1;
      *param_1 = *param_1 + bVar8;
      cVar22 = (char)((uint)unaff_EBX >> 8);
      uVar23 = (undefined3)((uint)unaff_EBX >> 8);
      cVar20 = ((char)unaff_EBX - cVar22) - CARRY1(bVar15,bVar8);
      pcStack_14 = (char *)CONCAT31(uVar23,cVar20);
      *param_1 = *param_1 << 1 | (char)*param_1 < '\0';
      iVar11 = CONCAT31((int3)((uint)param_1 >> 8),bVar8 + bVar9);
      *(char *)(iVar11 + 0x6d) = *(char *)(iVar11 + 0x6d) + bVar9;
      *(char *)(iVar11 + 0x6e) = *(char *)(iVar11 + 0x6e) + cVar20;
      *(char *)(iVar11 + 0x6f) = *(char *)(iVar11 + 0x6f) + cVar22;
      pcVar17 = (char *)(unaff_EBP * 3 + 0x40);
      *pcVar17 = *pcVar17 + cVar22;
      *(char *)(iVar11 + 0x74004070) = *(char *)(iVar11 + 0x74004070) + bVar8 + bVar9 + '\x03';
      uVar19 = SUB42(param_2,0);
      iVar25 = in(uVar19);
      *unaff_EDI = iVar25;
      param_3[unaff_EBP * 2 + 0x69d00040] =
           param_3[unaff_EBP * 2 + 0x69d00040] + (char)((uint)param_2 >> 8);
      cVar10 = cRam7d700128;
      bVar15 = (char)((uint)(iVar11 + 5) >> 8) + (char)param_3;
      uVar5 = CONCAT21((short)((uint)(iVar11 + 5) >> 0x10),bVar15);
      puVar12 = (uint *)CONCAT31(uVar5,cRam7d700128);
      bVar26 = (int)*puVar12 < 0;
      *puVar12 = *puVar12 << 1 | (uint)bVar26;
      if (bVar15 == 0 || (bVar26 != (int)*puVar12 < 0) != (short)((ushort)bVar15 << 8) < 0) break;
      cVar20 = cVar10 + cVar22;
      param_1 = (byte *)CONCAT31(uVar5,cVar20);
      if (cVar20 != '\0' && SCARRY1(cVar10,cVar22) == cVar20 < '\0') {
        *param_1 = *param_1 + cVar20;
        *param_1 = *param_1 + cVar20;
        *param_1 = *param_1 + cVar20;
        *param_3 = *param_3 + (char)param_3;
        *param_1 = *param_1 + cVar20;
        return (uint *)(param_1 + 1);
      }
      iVar25 = in(uVar19);
      unaff_EDI[1] = iVar25;
      unaff_EBX = pcStack_14;
      unaff_EDI = unaff_EDI + 2;
    }
    if (param_3 + -1 != (char *)0x0 && bVar15 != 0) break;
    param_1 = (byte *)((int)puVar12 + 1);
    param_3 = param_3 + -1;
    unaff_EBX = pcStack_14;
    unaff_EDI = unaff_EDI + 1;
  }
  *(char *)puVar12 = ((char)*puVar12 - cVar10) - bVar26;
  *(char *)puVar12 = (char)*puVar12 + cVar10;
  *(uint *)(unaff_ESI + 0x43) = *(uint *)(unaff_ESI + 0x43) | (uint)puVar12;
  uStack_15 = (undefined1)((uint)param_2 >> 0x18);
  bVar8 = cVar10 + (char)*puVar12;
  puVar12 = (uint *)CONCAT31(uVar5,bVar8);
  *(byte *)((int)puVar12 + -0x3e) = *(byte *)((int)puVar12 + -0x3e) + bVar8;
  *puVar12 = *puVar12 << 1 | (uint)((int)*puVar12 < 0);
  *(byte *)puVar12 = (byte)*puVar12 & bVar8;
  *(byte *)puVar12 = (byte)*puVar12 + bVar8;
  uStack_17 = (undefined1)in_ES;
  uStack_16 = (undefined1)((ushort)in_ES >> 8);
  uStack_1a = (ushort)((uint)(unaff_EBP + 1) >> 8);
  uStack_18 = (undefined1)((uint)(unaff_EBP + 1) >> 0x18);
  cStack_1d = (char)((uint)&uStack_1a >> 8);
  uStack_1c = (undefined1)((uint)&uStack_1a >> 0x10);
  uStack_1b = (undefined1)((uint)&uStack_1a >> 0x18);
  bVar8 = bVar8 + (byte)*puVar12;
  pbVar13 = (byte *)CONCAT31(uVar5,bVar8);
  bVar15 = *pbVar13;
  *pbVar13 = *pbVar13 + bVar8;
  *pbVar13 = *pbVar13 + bVar8 + CARRY1(bVar15,bVar8);
  puVar12 = (uint *)((uint)uVar5 * 0x100);
  *(byte *)puVar12 = (byte)*puVar12;
  *(undefined1 *)(unaff_ESI + 0x56) = *(undefined1 *)(unaff_ESI + 0x56);
  iVar25 = unaff_EBP + 3;
  uStack_1f = (undefined1)((uint)unaff_EBX >> 0x10);
  uStack_26 = uStack_1f;
  uStack_1e = (undefined1)((uint)unaff_EBX >> 0x18);
  uStack_25 = uStack_1e;
  bVar15 = (byte)param_2;
  cStack_21 = cVar20;
  cStack_20 = cVar22;
  uVar3 = uStack_1c;
  uVar7 = uStack_1b;
  if (SCARRY4(unaff_EBP + 2,1)) {
code_r0x012867e7:
    uStack_1b = uVar7;
    uStack_1c = uVar3;
    uStack_24 = (undefined1)((uint)iVar25 >> 8);
    uStack_23 = (undefined1)((uint)iVar25 >> 0x10);
    uStack_22 = (undefined1)((uint)iVar25 >> 0x18);
    pcVar17 = param_3 + -1;
    uStack_28 = SUB42(pcStack_14,0);
    if (!SCARRY4((int)&uStack_29,1)) {
      puVar1 = (ushort *)(param_3 + 0x65);
      sVar4 = ((short)iVar25 + 1U & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
      iVar24 = *(int *)(iVar25 + 0x65) * 2;
      *puVar12 = (uint)(*puVar12 + (int)puVar12);
      *(undefined2 *)(iVar24 + -4) = in_SS;
      *(undefined **)(iVar24 + -8) = &UNK_004d0128;
                    /* WARNING: Bad instruction - Truncating control flow here */
      halt_baddata();
    }
    bVar8 = (byte)puVar12;
    *pcVar17 = *pcVar17 - bVar8;
    uStack_29 = (undefined1)((uint)puVar12 >> 0x18);
    *(byte *)puVar12 = (byte)*puVar12 << 1 | (char)(byte)*puVar12 < '\0';
    uVar6 = *puVar12;
    *(byte *)puVar12 = (byte)*puVar12 + bVar15;
    if (pcVar17 != (char *)0xffffffff) goto LAB_012868d7;
    uStack_32 = (undefined2)((uint)unaff_EBX >> 0x10);
    if (CARRY1((byte)uVar6,bVar15)) {
      return puVar12;
    }
    *(byte *)((int)puVar12 + -0x3e) = *(byte *)((int)puVar12 + -0x3e) + bVar8;
    *puVar12 = *puVar12 << 1 | (uint)((int)*puVar12 < 0);
    pcVar21 = (char *)CONCAT22(uStack_32,CONCAT11(cVar22 << 2,cVar20));
    *puVar12 = (uint)(*puVar12 + (int)puVar12);
    *(byte *)puVar12 = (byte)*puVar12 + bVar8;
    *(byte *)puVar12 = (byte)*puVar12 | bVar8;
    *(byte *)puVar12 = (byte)*puVar12 + bVar8;
    *(byte *)puVar12 = (byte)*puVar12 + bVar8;
    puVar2 = puVar12 + 0x10c14000;
    uVar6 = *puVar2;
    *(byte *)puVar2 = (byte)*puVar2 + bVar8;
    pcVar17 = (char *)(CONCAT31((int3)((uint)puVar12 >> 8),bVar8 + 0x11 + CARRY1((byte)uVar6,bVar8))
                      + 1);
    *pcVar17 = *pcVar17 + cVar20;
    *pcVar17 = *pcVar17 + (char)pcVar17;
    pcVar17 = (char *)(**(code **)pcVar17)(pcVar17,pcStack_14,0);
    bVar15 = (byte)pcVar17;
    *pcVar17 = *pcVar17 + bVar15;
    *extraout_ECX = *extraout_ECX + 1;
    *pcVar17 = *pcVar17 + bVar15;
    *pcVar17 = *pcVar17 + (char)extraout_ECX;
    *pcVar17 = *pcVar17 + bVar15;
    *pcVar17 = *pcVar17 + bVar15;
    *pcVar17 = *pcVar17 + bVar15;
    *(char *)extraout_ECX = (char)*extraout_ECX;
    pcVar14 = (code *)(CONCAT31((int3)((uint)pcVar17 >> 8),(bVar15 | 0x43) + 0x11) + 1);
    *pcVar14 = (code)((char)*pcVar14 + cVar20);
    *pcVar14 = (code)((char)*pcVar14 + (char)pcVar14);
    puVar12 = (uint *)(*pcVar14)();
    *(byte *)puVar12 = (byte)*puVar12 + (char)puVar12;
    piVar18 = extraout_ECX_00;
    param_2 = extraout_EDX;
  }
  else {
    puVar1 = (ushort *)(param_3 + 0x66);
    uStack_1a = (ushort)iVar25;
    sVar4 = (uStack_1a & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
    *puVar12 = (uint)((int)puVar12 +
                     (uint)((longlong)(int)&uStack_1b !=
                           (longlong)*(int *)(unaff_EBP + 0x67) * 0x14000002) + *puVar12);
    *(byte *)puVar12 = (byte)*puVar12;
    *(byte *)puVar12 = (byte)*puVar12;
    uVar16 = (undefined3)(((uint)puVar12 | 0x4f505546) >> 8);
    bVar9 = *(char *)((uint)puVar12 | 0x4f505546) + 0x46;
    pbVar13 = (byte *)CONCAT31(uVar16,bVar9);
    bVar8 = *pbVar13;
    *pbVar13 = *pbVar13 + bVar9;
    *pbVar13 = *pbVar13 + bVar9 + CARRY1(bVar8,bVar9);
    *pbVar13 = *pbVar13 ^ bVar9;
    *pbVar13 = *pbVar13 + bVar9;
    in_SS = (undefined2)((uint)unaff_EBX >> 8);
    uStack_1c = (undefined1)((uint)iVar25 >> 0x10);
    uStack_1b = (undefined1)((uint)iVar25 >> 0x18);
    pcVar17 = param_3 + -6;
    if (!SCARRY4((int)&uStack_26,1)) {
      puVar1 = (ushort *)(param_3 + 0x60);
      sVar4 = (uStack_1a & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
      *(byte **)pbVar13 =
           pbVar13 + (uint)((longlong)(int)&uStack_16 !=
                           (longlong)*(int *)(unaff_EBP + 0x67) * 0x14000002) + *(int *)pbVar13;
      *pbVar13 = *pbVar13 + bVar9;
      *(uint *)(unaff_ESI + 0x55) = *(uint *)(unaff_ESI + 0x55) | (uint)pbVar13;
      iVar25 = unaff_EBP + 4;
      param_3 = param_3 + -7;
      bVar9 = bVar9 + *pbVar13;
      pbVar13 = (byte *)CONCAT31(uVar16,bVar9);
      bVar8 = *pbVar13;
      *pbVar13 = *pbVar13 + bVar9;
      *pbVar13 = *pbVar13 + bVar9 + CARRY1(bVar8,bVar9);
      puVar12 = (uint *)(pbVar13 + 1);
      *(byte *)puVar12 = (byte)*puVar12 + (char)puVar12;
      *pcStack_14 = *pcStack_14 + bVar15;
      cStack_21 = (char)iVar25;
      cStack_20 = (char)((uint)iVar25 >> 8);
      uStack_1f = (undefined1)((uint)iVar25 >> 0x10);
      uStack_1e = (undefined1)((uint)iVar25 >> 0x18);
      cStack_1d = cVar22;
      uVar3 = uStack_26;
      uVar7 = uStack_25;
      uStack_18 = uStack_1c;
      uStack_17 = uStack_1b;
      goto code_r0x012867e7;
    }
    if ((int)&uStack_25 < 0) {
      *pbVar13 = *pbVar13 + bVar9;
      *pbVar13 = *pbVar13 + bVar9;
      *pbVar13 = *pbVar13 + (char)pcVar17;
      *pcVar17 = *pcVar17 + bVar9;
      pbVar13[0x68] = pbVar13[0x68] | bVar9;
      *pcVar17 = *pcVar17 - bVar9;
      *pbVar13 = *pbVar13 + bVar9;
    }
    else {
      *pbVar13 = *pbVar13 + bVar9;
      *pbVar13 = *pbVar13 | bVar9;
      *(char **)pbVar13 = pcVar17 + *(int *)pbVar13;
      pbVar13 = pbVar13 + 1;
    }
    uVar16 = (undefined3)((uint)pbVar13 >> 8);
    cVar10 = (char)pbVar13 + 'S';
    uVar3 = in(uVar19);
    *(undefined1 *)CONCAT13(bVar9,uVar23) = uVar3;
    cVar10 = cVar10 + *(char *)CONCAT31(uVar16,cVar10);
    pcVar21 = pcStack_14 + 1;
    puVar12 = (uint *)(CONCAT31(uVar16,cVar10 + *(char *)CONCAT31(uVar16,cVar10)) + -1);
    piVar18 = (int *)(param_3 + -6);
  }
  *piVar18 = *piVar18 + 1;
  bVar15 = (byte)puVar12;
  *(byte *)puVar12 = (byte)*puVar12 + bVar15;
  *(byte *)puVar12 = (byte)*puVar12 + (char)piVar18;
  *(byte *)puVar12 = (byte)*puVar12 + bVar15;
  *(byte *)puVar12 = (byte)*puVar12 + bVar15;
  *(byte *)puVar12 = (byte)*puVar12 + bVar15;
  *param_2 = *param_2;
  pcVar21[0x55] = pcVar21[0x55] | bVar15;
LAB_012868d7:
  return (uint *)((int)puVar12 + 1);
}

