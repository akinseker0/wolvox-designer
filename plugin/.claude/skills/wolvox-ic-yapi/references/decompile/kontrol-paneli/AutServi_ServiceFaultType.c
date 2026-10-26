// AutServi_ServiceFaultType  entry=012c36f0  body=40 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Control flow encountered bad instruction data */
/* WARNING: Instruction at (ram,0x012c3c68) overlaps instruction at (ram,0x012c3c66)
    */
/* WARNING (jumptable): Unable to track spacebase fully for stack */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Removing unreachable block (ram,0x012c38ee) */
/* WARNING: Removing unreachable block (ram,0x012c3879) */
/* WARNING: Removing unreachable block (ram,0x012c38da) */
/* WARNING: Removing unreachable block (ram,0x012c387b) */
/* WARNING: Removing unreachable block (ram,0x012c3a66) */
/* WARNING: Removing unreachable block (ram,0x012c3ac9) */
/* WARNING: Removing unreachable block (ram,0x012c3a7e) */
/* WARNING: Removing unreachable block (ram,0x012c3814) */
/* WARNING: Removing unreachable block (ram,0x012c3817) */
/* WARNING: Removing unreachable block (ram,0x012c3889) */
/* WARNING: Removing unreachable block (ram,0x012c3842) */
/* WARNING: Removing unreachable block (ram,0x012c3bca) */
/* WARNING: Removing unreachable block (ram,0x012c3bdd) */
/* WARNING: Removing unreachable block (ram,0x012c3c51) */
/* WARNING: Type propagation algorithm not settling */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void AutServi_ServiceFaultType(int param_1,int *param_2,int *param_3)

{
  ushort *puVar1;
  char *pcVar2;
  uint uVar3;
  undefined1 uVar4;
  code *pcVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined2 *puVar8;
  longlong lVar9;
  byte bVar10;
  char cVar11;
  char cVar12;
  byte bVar13;
  byte bVar14;
  byte bVar15;
  byte bVar16;
  char cVar24;
  undefined3 uVar25;
  uint3 uVar26;
  undefined1 *puVar17;
  uint *puVar18;
  char *pcVar19;
  byte *pbVar20;
  uint *puVar21;
  int iVar22;
  undefined4 uVar23;
  int *extraout_ECX;
  int *extraout_ECX_00;
  int *extraout_ECX_01;
  undefined4 extraout_ECX_02;
  undefined2 uVar27;
  int *extraout_EDX;
  int *extraout_EDX_00;
  int *extraout_EDX_01;
  int *extraout_EDX_02;
  byte bVar28;
  char cVar30;
  uint *unaff_EBX;
  undefined2 uVar31;
  uint *puVar29;
  short sVar32;
  undefined4 *puVar33;
  int *piVar34;
  undefined2 *puVar35;
  undefined4 *puVar39;
  undefined4 *puVar40;
  undefined1 *puVar41;
  undefined2 *puVar42;
  undefined4 *puVar43;
  undefined4 *puVar44;
  undefined4 *puVar45;
  undefined4 *puVar48;
  undefined1 *puVar50;
  undefined1 *puVar51;
  undefined1 *puVar52;
  undefined1 *puVar53;
  undefined1 *puVar54;
  word *pwVar55;
  ushort uVar56;
  undefined1 **unaff_EBP;
  undefined4 *puVar57;
  undefined4 *puVar58;
  byte *unaff_ESI;
  byte *pbVar59;
  int iVar60;
  uint uVar61;
  undefined4 *unaff_EDI;
  undefined2 in_ES;
  undefined2 in_CS;
  undefined2 in_SS;
  undefined4 *in_FS_OFFSET;
  int in_GS_OFFSET;
  bool bVar62;
  bool bVar63;
  bool bVar64;
  byte in_AF;
  bool bVar65;
  byte in_TF;
  byte in_IF;
  byte bVar66;
  bool bVar67;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  undefined1 *apuStack_4022 [4094];
  undefined4 *puStack_28;
  undefined4 *puStack_8;
  int *piVar36;
  undefined4 *puVar37;
  undefined1 *puVar38;
  undefined4 *puVar46;
  undefined1 *puVar47;
  int iVar49;
  
  bVar66 = 0;
  param_1 = param_1 + -1;
  bVar16 = 9 < ((byte)param_1 & 0xf) | in_AF;
  uVar61 = CONCAT31((int3)((uint)param_1 >> 8),(byte)param_1 + bVar16 * '\x06') & 0xffffff0f;
  cVar12 = (char)uVar61;
  cVar24 = (char)((uint)param_1 >> 8) + bVar16;
  uVar25 = (undefined3)(CONCAT22((short)(uVar61 >> 0x10),CONCAT11(cVar24,cVar12)) >> 8);
  bVar10 = cVar12 - 1;
  pcVar19 = (char *)CONCAT31(uVar25,bVar10);
  *pcVar19 = *pcVar19 + bVar10;
  *pcVar19 = *pcVar19 + bVar10;
  *pcVar19 = *pcVar19 + bVar10;
  *pcVar19 = *pcVar19 + bVar10;
  puStack_8 = (undefined4 *)&stack0xfffffffc;
  bVar16 = 9 < (bVar10 & 0xf) | bVar16;
  uVar61 = CONCAT31(uVar25,bVar10 + bVar16 * '\x06') & 0xffffff0f;
  cVar12 = (char)uVar61;
  uVar25 = (undefined3)(CONCAT22((short)(uVar61 >> 0x10),CONCAT11(cVar24 + bVar16,cVar12)) >> 8);
  piVar34 = (int *)CONCAT31(uVar25,cVar12 + -1);
  cVar24 = (char)((uint)param_2 >> 8);
  uVar27 = SUB42(param_2,0);
  if (*(byte *)((int)param_3 + (int)piVar34) <= (byte)((uint)param_3 >> 8)) {
    puVar18 = (uint *)(*piVar34 * 0x4069d0);
    goto code_r0x012c3747;
  }
  cVar11 = cVar12 + -2;
  pcVar19 = (char *)CONCAT31(uVar25,cVar11);
  *pcVar19 = *pcVar19 + cVar11;
  *pcVar19 = *pcVar19 + cVar11;
  *pcVar19 = *pcVar19 + cVar11;
  *pcVar19 = *pcVar19 + cVar11;
  bVar10 = cVar12 - 3;
  puVar18 = (uint *)CONCAT31(uVar25,bVar10);
  *(byte *)puVar18 = (byte)*puVar18 ^ bVar10;
  bVar62 = CARRY1((byte)*puVar18,bVar10);
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  puVar44 = unaff_EDI;
  while( true ) {
    while( true ) {
      do {
        cVar30 = (char)((uint)unaff_EBX >> 8);
        bVar28 = ((char)unaff_EBX - cVar30) - bVar62;
        unaff_EBX = (uint *)CONCAT31((int3)((uint)unaff_EBX >> 8),bVar28);
        *(byte *)puVar18 = (byte)*puVar18 << 1 | (char)(byte)*puVar18 < '\0';
        cVar11 = (char)((uint)puVar18 >> 8);
        cVar12 = (char)puVar18 + cVar11;
        iVar22 = CONCAT31((int3)((uint)puVar18 >> 8),cVar12);
        puStack_8 = (undefined4 *)0x40;
        *(char *)(iVar22 + 0x6d) = *(char *)(iVar22 + 0x6d) + cVar11;
        *(char *)(iVar22 + 0x6e) = *(char *)(iVar22 + 0x6e) + bVar28;
        *(char *)(iVar22 + 0x6f) = *(char *)(iVar22 + 0x6f) + cVar30;
        pcVar19 = (char *)((int)unaff_EBP * 3 + 0x40);
        *pcVar19 = *pcVar19 + cVar30;
        *(char *)(iVar22 + 0x74004070) = *(char *)(iVar22 + 0x74004070) + cVar12 + '\x03';
        unaff_EDI = puVar44 + 1;
        uVar23 = in(uVar27);
        *puVar44 = uVar23;
        pcVar19 = (char *)((int)param_3 + (int)unaff_EBP * 2 + 0x69d00040);
        *pcVar19 = *pcVar19 + cVar24;
        bVar10 = (byte)(iVar22 + 5);
        bVar62 = CARRY1(bVar10,bVar28);
        puVar18 = (uint *)CONCAT31((int3)((uint)(iVar22 + 5) >> 8),bVar10 + bVar28);
        puVar44 = unaff_EDI;
      } while (SCARRY1(bVar10,bVar28) == (char)(bVar10 + bVar28) < '\0');
code_r0x012c3747:
      pbVar59 = (byte *)((int)puVar18 + 0x7d);
      *pbVar59 = *pbVar59 + cVar24;
      bVar62 = (int)*puVar18 < 0;
      *puVar18 = *puVar18 << 1 | (uint)bVar62;
      bVar10 = (byte)((uint)unaff_EBX >> 8);
      if (*pbVar59 != 0 && (bVar62 != (int)*puVar18 < 0) == (char)*pbVar59 < '\0') break;
      param_3 = (int *)((int)param_3 + -1);
      if (param_3 != (int *)0x0 && *pbVar59 != 0) goto code_r0x012c378c;
      puVar18 = (uint *)((int)puVar18 + 1);
      puVar44 = unaff_EDI;
    }
    bVar28 = (byte)puVar18;
    bVar62 = CARRY1(bVar28,bVar10);
    uVar26 = (uint3)((uint)puVar18 >> 8);
    bVar13 = bVar28 + bVar10;
    puVar18 = (uint *)CONCAT31(uVar26,bVar13);
    if (bVar13 != 0 && SCARRY1(bVar28,bVar10) == (char)bVar13 < '\0') break;
    uVar23 = in(uVar27);
    *unaff_EDI = uVar23;
    puVar44 = unaff_EDI + 1;
    puStack_28 = unaff_EDI;
  }
  bVar15 = (byte)param_3;
  *unaff_ESI = *unaff_ESI + bVar15;
  *(byte *)puVar18 = (byte)*puVar18 + bVar13;
  *(byte *)puVar18 = (byte)*puVar18 + bVar13;
  *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar13;
  *(byte *)puVar18 = (byte)*puVar18 + bVar13;
  bVar13 = bVar13 + bVar15 + *(char *)CONCAT31(uVar26,bVar13 + bVar15) + CARRY1(bVar13,bVar15);
  pbVar59 = (byte *)CONCAT31(uVar26,bVar13);
  bVar28 = *pbVar59;
  *pbVar59 = *pbVar59 + bVar13;
  cVar12 = bVar13 - CARRY1(bVar28,bVar13);
  pcVar19 = (char *)CONCAT31(uVar26,cVar12);
  *pcVar19 = *pcVar19 + cVar12;
  unaff_EBP = apuStack_4022;
  apuStack_4022[0] = &stack0xfffffff4;
  puVar17 = (undefined1 *)((uint)uVar26 << 8);
  *puVar17 = *puVar17;
  *puVar17 = *puVar17;
  *puVar17 = *puVar17;
  *puVar17 = *puVar17;
  *puVar17 = *puVar17;
  cVar12 = bVar15 + *(char *)CONCAT31(uVar26,bVar15);
  pcVar19 = (char *)CONCAT31(uVar26,cVar12);
  *pcVar19 = *pcVar19 + cVar12;
  puVar18 = (uint *)(pcVar19 + 0x646f6346);
code_r0x012c378c:
  uVar26 = (uint3)((uint)puVar18 >> 8);
  bVar14 = (char)puVar18 + *(byte *)(in_GS_OFFSET + (int)puVar18);
  pbVar59 = (byte *)CONCAT31(uVar26,bVar14);
  bVar28 = *pbVar59;
  *pbVar59 = *pbVar59 + bVar14;
  bVar13 = *pbVar59;
  bVar15 = *pbVar59;
  *pbVar59 = bVar15 + bVar14 + CARRY1(bVar28,bVar14);
  *pbVar59 = *pbVar59 + bVar14 +
             (CARRY1(bVar13,bVar14) || CARRY1(bVar15 + bVar14,CARRY1(bVar28,bVar14)));
  bVar28 = *pbVar59;
  *pbVar59 = *pbVar59 + bVar14;
  uVar56 = (ushort)unaff_EBP;
  uVar31 = (undefined2)((uint)unaff_EBX >> 0x10);
  if (SCARRY1(bVar28,bVar14)) {
    puVar18 = (uint *)((uint)uVar26 << 8);
    pbVar59 = unaff_ESI;
code_r0x012c3802:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar32 = (uVar56 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    piVar34 = (int *)((int)unaff_EBP[0x19] * -0x37fffffe);
    puVar17 = (undefined1 *)((uint)puVar18 & 0xffffff00);
    *puVar17 = *puVar17;
    pbVar59[0x74] = pbVar59[0x74];
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    puVar1 = (ushort *)((int)unaff_EBP + 0x49);
    sVar32 = ((ushort)piVar34 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    bVar15 = *(byte *)((int)in_FS_OFFSET + (int)puVar17);
    uVar25 = (undefined3)((uint)puVar17 >> 8);
    pbVar20 = (byte *)CONCAT31(uVar25,bVar15);
    bVar28 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar15;
    *pbVar20 = *pbVar20 + bVar15 + CARRY1(bVar28,bVar15);
    *pbVar20 = *pbVar20 - bVar15;
    bVar62 = CARRY1(*pbVar20,bVar15);
    *pbVar20 = *pbVar20 + bVar15;
    pbVar20 = pbVar59 + 0x74;
    bVar28 = *pbVar20;
    bVar14 = bVar15 + *pbVar20;
    bVar13 = bVar14 + bVar62;
    puVar18 = (uint *)CONCAT31(uVar25,bVar13);
    if (CARRY1(bVar15,*pbVar20) || CARRY1(bVar14,bVar62)) {
      pbVar59 = (byte *)((int)puVar18 + (int)unaff_EBX);
code_r0x012c3878:
      iVar22 = *(int *)((int)unaff_EBX + 0x5f);
      *(int **)((int)piVar34 + -4) = param_2;
      puVar40 = (undefined4 *)((int)piVar34 + -8);
      *(undefined1 ***)((int)piVar34 + -8) = unaff_EBP;
      unaff_EBX = (uint *)CONCAT22(uVar31,CONCAT11(bVar10 * '\x02',(char)unaff_EBX));
      bVar16 = 9 < ((byte)pbVar59 & 0xf) | bVar16;
      uVar61 = CONCAT31((int3)((uint)pbVar59 >> 8),(byte)pbVar59 + bVar16 * -6) & 0xffffff0f;
      cVar12 = (char)uVar61;
      piVar34 = (int *)0xd8012c3f;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
      bVar10 = cVar12 - 1;
      puVar18 = (uint *)CONCAT31((int3)(CONCAT22((short)(uVar61 >> 0x10),
                                                 CONCAT11((char)((uint)pbVar59 >> 8) - bVar16,cVar12
                                                         )) >> 8),bVar10);
      *puVar18 = *puVar18 | (uint)puVar18;
      *(byte *)puVar18 = (byte)*puVar18 + bVar10;
      *(byte *)puVar18 = (byte)*puVar18 + bVar10;
      puVar21 = puVar18 + 0x18c10000;
      bVar63 = CARRY1((byte)*puVar21,bVar10);
      bVar67 = SCARRY1((byte)*puVar21,bVar10);
      *(byte *)puVar21 = (byte)*puVar21 + bVar10;
      bVar65 = (char)(byte)*puVar21 < '\0';
      bVar62 = (byte)*puVar21 == 0;
      bVar64 = (POPCOUNT((byte)*puVar21) & 1U) == 0;
      unaff_EBP = (undefined1 **)puVar40;
      pbVar20 = (byte *)(iVar22 * 0x45505553);
code_r0x012c389e:
      pbVar59 = pbVar20 + (uint)bVar66 * -8 + 4;
      out(*(undefined4 *)pbVar20,uVar27);
      puVar33 = (undefined4 *)((int)piVar34 + -4);
      puVar41 = (undefined1 *)((int)piVar34 + -4);
      *(uint *)((int)piVar34 + -4) =
           (uint)(in_NT & 1) * 0x4000 | (uint)bVar67 * 0x800 | (uint)bVar66 * 0x400 |
           (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar65 * 0x80 |
           (uint)bVar62 * 0x40 | (uint)(bVar16 & 1) * 0x10 | (uint)bVar64 * 4 | (uint)bVar63 |
           (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 |
           (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
      uVar61 = *puVar18;
      bVar28 = (byte)puVar18;
      bVar10 = (byte)*puVar18 + bVar28;
      *(byte *)puVar18 = bVar10 + bVar63;
      puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),
                                 bVar28 + (CARRY1((byte)uVar61,bVar28) || CARRY1(bVar10,bVar63)));
      cVar12 = (char)((uint)unaff_EBX >> 8) * '\x02';
      unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),CONCAT11(cVar12,(char)unaff_EBX)
                                  );
      if (param_3 == (int *)0x1 || cVar12 == '\0') goto code_r0x012c38ab;
code_r0x012c38ea:
      pcVar5 = *(code **)((int)puVar18 * 3);
      puVar42 = (undefined2 *)(puVar41 + -4);
      *(undefined **)(puVar41 + -4) = &UNK_012c38ed;
      uVar23 = (*pcVar5)();
      bVar10 = (char)uVar23 - 1;
      pcVar19 = (char *)CONCAT31((int3)((uint)uVar23 >> 8),bVar10);
      pcVar19[0x2c] = pcVar19[0x2c] ^ bVar10;
      *extraout_ECX_00 = *extraout_ECX_00 + (int)extraout_ECX_00;
      *pcVar19 = *pcVar19 + bVar10;
      *pcVar19 = *pcVar19 + bVar10;
      *pcVar19 = *pcVar19 + bVar10;
      *(byte *)unaff_EBX = (byte)*unaff_EBX;
      in_ES = *puVar42;
      piVar34 = (int *)(puVar42 + 2);
      param_3 = extraout_ECX_00;
      param_2 = extraout_EDX_00;
      if ((byte)*unaff_EBX == 0) goto code_r0x012c3972;
      pbVar59 = *(byte **)(puVar42 + 4);
      unaff_EBP = *(undefined1 ***)(puVar42 + 6);
      unaff_EBX = *(uint **)(puVar42 + 10);
      param_2 = *(int **)(puVar42 + 0xc);
      param_3 = *(int **)(puVar42 + 0xe);
      uVar23 = *(undefined4 *)(puVar42 + 0x10);
      piVar34 = (int *)(puVar42 + 0x12);
      puVar1 = (ushort *)((int)unaff_EBP + 0x49);
      sVar32 = ((ushort)(puVar42 + 0x12) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
      cVar12 = (char)uVar23;
      goto code_r0x012c3907;
    }
    puVar1 = (ushort *)((int)unaff_EBP + 0x49);
    sVar32 = ((ushort)piVar34 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    puStack_8 = (undefined4 *)*piVar34;
    *piVar34 = (int)unaff_EBX;
    if (SCARRY1(bVar15,bVar28) != SCARRY1(bVar14,bVar62)) {
      *(byte *)puVar18 = (byte)*puVar18;
      bVar63 = 0x9c < bVar13;
      bVar67 = SCARRY1(bVar13,'c');
      cVar12 = bVar13 + 99;
      puVar18 = (uint *)CONCAT31(uVar25,cVar12);
      bVar65 = cVar12 < '\0';
      bVar62 = cVar12 == '\0';
      bVar64 = (POPCOUNT(cVar12) & 1U) == 0;
      pbVar20 = pbVar59;
      goto code_r0x012c389e;
    }
code_r0x012c3834:
    bVar65 = (char)bVar13 < '\0';
    bVar64 = (POPCOUNT(bVar13) & 1U) == 0;
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar32 = (uVar56 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    piVar34 = (int *)((longlong)(int)unaff_EBP[0x19] * 0x53100002);
    if ((longlong)(int)piVar34 != (longlong)(int)unaff_EBP[0x19] * 0x53100002) {
code_r0x012c38b7:
      pbVar20 = (byte *)((int)puVar18 + 0x65090001);
      bVar10 = *pbVar20;
      *pbVar20 = *pbVar20 + (byte)puVar18;
      bVar63 = false;
      if (CARRY1(bVar10,(byte)puVar18)) goto code_r0x012c3931;
code_r0x012c38bf:
      out(*(undefined4 *)pbVar59,uVar27);
      pbVar59 = pbVar59 + 4;
      goto code_r0x012c38c0;
    }
    lVar9 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x6c756146;
    piVar34 = (int *)lVar9;
    bVar63 = (int)piVar34 != lVar9;
    bVar62 = true;
    pbVar20 = pbVar59;
    bVar67 = bVar63;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    if (0 < sVar32) goto code_r0x012c389e;
    if (bVar65) {
      *(int **)((int)piVar34 + -4) = piVar34;
      bVar62 = *(byte *)((int)param_3 + (int)puVar18) < (byte)((uint)param_3 >> 8);
      in_ES = *(undefined2 *)((int)piVar34 + -4);
      goto code_r0x012c3855;
    }
    if (!bVar63) goto code_r0x012c38bf;
  }
  else {
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar32 = (uVar56 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    lVar9 = (longlong)(int)unaff_EBP[0x19] * -0x63fffffe;
    puVar33 = (undefined4 *)lVar9;
    bVar28 = *pbVar59;
    bVar13 = *pbVar59;
    *pbVar59 = bVar13 + bVar14 + ((int)puVar33 != lVar9);
    bVar14 = bVar14 + (CARRY1(bVar28,bVar14) || CARRY1(bVar13 + bVar14,(int)puVar33 != lVar9));
    *(char *)CONCAT31(uVar26,bVar14) = *(char *)CONCAT31(uVar26,bVar14) + bVar14;
    out(*(undefined4 *)unaff_ESI,uVar27);
    pbVar59 = unaff_ESI + 8;
    out(*(undefined4 *)(unaff_ESI + 4),uVar27);
    bVar14 = (bVar14 | unaff_ESI[0x65]) +
             *(char *)(in_GS_OFFSET + CONCAT31(uVar26,bVar14 | unaff_ESI[0x65]));
    pbVar20 = (byte *)CONCAT31(uVar26,bVar14);
    bVar28 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar14;
    bVar13 = *pbVar20;
    bVar15 = *pbVar20;
    *pbVar20 = bVar15 + bVar14 + CARRY1(bVar28,bVar14);
    *pbVar20 = (*pbVar20 - bVar14) -
               (CARRY1(bVar13,bVar14) || CARRY1(bVar15 + bVar14,CARRY1(bVar28,bVar14)));
    bVar62 = CARRY1(*pbVar20,bVar14);
    *pbVar20 = *pbVar20 + bVar14;
    bVar28 = bVar14 + 0x46;
    bVar13 = bVar28 + bVar62;
    puVar18 = (uint *)CONCAT31(uVar26,bVar13);
    if (bVar14 < 0xba && !CARRY1(bVar28,bVar62)) {
      out(*(undefined4 *)pbVar59,uVar27);
      pbVar59 = unaff_ESI + 0x10;
      out(*(undefined4 *)(unaff_ESI + 0xc),uVar27);
      puVar44 = (undefined4 *)*puVar33;
      *puVar33 = unaff_EBX;
      if (SCARRY1(bVar14,'F') != SCARRY1(bVar28,bVar62)) {
        puVar33[-1] = unaff_EBX;
        puStack_8 = puVar44;
        goto code_r0x012c3834;
      }
      puVar1 = (ushort *)((int)param_3 + 0x66);
      sVar32 = (uVar56 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
      lVar9 = (longlong)(int)unaff_EBP[0x19] * -0x37fffffe;
      piVar34 = (int *)lVar9;
      bVar28 = bVar13 + (byte)*puVar18;
      bVar28 = (bVar28 + ((int)piVar34 != lVar9)) -
               (CARRY1(bVar13,(byte)*puVar18) || CARRY1(bVar28,(int)piVar34 != lVar9));
      *(char *)CONCAT31(uVar26,bVar28) = *(char *)CONCAT31(uVar26,bVar28) + bVar28;
      puVar18 = (uint *)CONCAT31(uVar26,bVar28 + 0x46);
      uVar23 = in(uVar27);
      *puVar44 = uVar23;
      bVar62 = false;
      puStack_8 = puVar44 + 1;
      if (0xb9 < bVar28) {
        bVar28 = bVar28 + 0x46 + (byte)*puVar18;
        puVar18 = (uint *)CONCAT31(uVar26,bVar28);
        uVar61 = *puVar18;
        *(byte *)puVar18 = (byte)*puVar18 + bVar28;
        *(byte *)puVar18 = (byte)*puVar18 + bVar28 + CARRY1((byte)uVar61,bVar28);
        *(byte *)puVar18 = (byte)*puVar18 & bVar28;
        uVar61 = *puVar18;
        *(byte *)puVar18 = (byte)*puVar18 + bVar28;
        puVar35 = (undefined2 *)((int)piVar34 + -4);
        piVar36 = (int *)((int)piVar34 + -4);
        puVar37 = (undefined4 *)((int)piVar34 + -4);
        puVar38 = (undefined1 *)((int)piVar34 + -4);
        piVar34 = (int *)((int)piVar34 + -4);
        *puVar35 = in_CS;
        bVar62 = SCARRY4((int)pbVar59,1);
        puStack_8 = puVar44 + 2;
        uVar23 = in(uVar27);
        puVar44[1] = uVar23;
        if (CARRY1((byte)uVar61,bVar28)) {
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
          puStack_8 = (undefined4 *)*piVar36;
          *puVar37 = unaff_EBX;
          piVar34 = (int *)puVar38;
          pbVar59 = unaff_ESI + 0x11;
          if (!bVar62) goto code_r0x012c3802;
        }
        else {
code_r0x012c3865:
          puVar18 = (uint *)((int)puVar18 + -1);
        }
        bVar16 = 9 < ((byte)puVar18 & 0xf) | bVar16;
        uVar61 = CONCAT31((int3)((uint)puVar18 >> 8),(byte)puVar18 + bVar16 * '\x06') & 0xffffff0f;
        cVar12 = (char)uVar61;
        uVar25 = (undefined3)
                 (CONCAT22((short)(uVar61 >> 0x10),
                           CONCAT11((char)((uint)puVar18 >> 8) + bVar16,cVar12)) >> 8);
        cVar12 = cVar12 + -1;
        pbVar59 = (byte *)CONCAT31(uVar25,cVar12);
        *(byte **)((int)piVar34 + -4) = pbVar59;
        bVar66 = 1;
        *pbVar59 = *pbVar59 << 1 | (char)*pbVar59 < '\0';
        pbVar59 = (byte *)CONCAT31(uVar25,cVar12);
        puVar39 = (undefined4 *)((int)piVar34 + -8);
        piVar34 = (int *)((int)piVar34 + -8);
        *puVar39 = unaff_EBX;
        goto code_r0x012c3878;
      }
code_r0x012c3855:
      pbVar20 = (byte *)((int)unaff_EBX + 0x65);
      bVar28 = *pbVar20;
      bVar13 = *pbVar20 + (byte)param_2;
      *pbVar20 = bVar13 + bVar62;
      if (CARRY1(bVar28,(byte)param_2) || CARRY1(bVar13,bVar62)) {
        *(int *)((int)puVar18 * 3) = *(int *)((int)puVar18 * 3) + (int)param_3;
        puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),(char)puVar18 + -1);
      }
      else {
        piVar34 = (int *)(*(int *)((int)unaff_EBX + 0x65) * 0x6c756146);
        if (*pbVar20 == 0) goto code_r0x012c38b7;
        if ((char)*pbVar20 < '\0') goto code_r0x012c3865;
      }
      *puVar18 = *puVar18 | (uint)puVar18;
      bVar13 = (byte)puVar18;
      *(byte *)puVar18 = (byte)*puVar18 + bVar13;
      *(byte *)puVar18 = (byte)*puVar18 + bVar13;
      pbVar20 = (byte *)((int)puVar18 + 0x6d030002);
      bVar28 = *pbVar20;
      *pbVar20 = *pbVar20 + bVar13;
      puVar44 = puStack_8;
      if (!CARRY1(bVar28,bVar13)) goto code_r0x012c394a;
      *(undefined1 ***)((int)piVar34 + -4) = unaff_EBP;
      puVar41 = (undefined1 *)((int)piVar34 + -0x4016);
      unaff_EBX = (uint *)CONCAT22(uVar31,CONCAT11(bVar10 * '\x02',(char)unaff_EBX));
      puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),CARRY1(bVar10,bVar10) + '@');
      unaff_EBP = (undefined1 **)((int)piVar34 + -4);
      goto code_r0x012c38ea;
    }
code_r0x012c38ab:
    piVar34 = (int *)((int)puVar33 + -4);
    *(undefined **)((int)puVar33 + -4) = &UNK_012c38b2;
    puVar18 = (uint *)func_0x0a2d64f1(CONCAT31((int3)((uint)puVar18 >> 8),(char)puVar18 + -1));
    cVar12 = (char)puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + cVar12;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    *(byte *)puVar18 = (byte)*puVar18 + cVar12;
    *(byte *)puVar18 = (byte)*puVar18 + cVar12;
    *(char *)extraout_ECX = (char)*extraout_ECX;
    bVar63 = false;
    *(uint *)((int)unaff_EBP + 0x72) = *(uint *)((int)unaff_EBP + 0x72) | (uint)piVar34;
    param_3 = extraout_ECX;
    param_2 = extraout_EDX;
code_r0x012c38c0:
    cVar12 = (char)puVar18;
    if (!bVar63) {
      out(*(undefined4 *)pbVar59,(short)param_2);
      *(undefined1 ***)((int)piVar34 + -4) = unaff_EBP;
                    /* WARNING: Bad instruction - Truncating control flow here */
      halt_baddata();
    }
code_r0x012c3907:
    *(byte *)unaff_EBX = (byte)*unaff_EBX + cVar12 + (char)param_2[0x804b0e];
    *(byte *)unaff_EBX = (byte)*unaff_EBX - 0x16;
    puStack_8 = (undefined4 *)uRam310130ea;
    piVar34 = (int *)((int)piVar34 + (int)unaff_EBX);
    cVar12 = cRam310130e9 + -0x17 + *(char *)CONCAT31(0x310130,cRam310130e9 + -0x17);
    cVar12 = cVar12 + *(char *)CONCAT31(0x310130,cVar12);
    puVar18 = (uint *)CONCAT31(0x310130,cVar12);
    *puVar18 = (uint)(*puVar18 + (int)puVar18);
    *(byte *)puVar18 = (byte)*puVar18 + cVar12;
    *(byte *)puVar18 = (byte)*puVar18 + cVar12;
  }
code_r0x012c3931:
  do {
    cVar12 = (char)puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + cVar12;
    *(byte *)((int)puVar18 + -0x6ffed3c7) = *(byte *)((int)puVar18 + -0x6ffed3c7) + (char)param_2;
    param_2 = (int *)CONCAT31((int3)((uint)param_2 >> 8),0x39);
    uVar25 = (undefined3)((uint)puVar18 >> 8);
    bVar10 = cVar12 - 1;
    puVar18 = (uint *)CONCAT31(uVar25,bVar10);
    *(byte *)puVar18 = (byte)*puVar18 + bVar10;
    *(byte *)puVar18 = (byte)*puVar18 + bVar10;
    *(byte *)puVar18 = (byte)*puVar18 + bVar10;
    uVar61 = *puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + bVar10;
    puVar44 = puStack_8;
    if ((char)(byte)*puVar18 < '\0') {
      puVar18 = (uint *)CONCAT31(uVar25,cVar12 + '{' + CARRY1((byte)uVar61,bVar10));
    }
    else {
code_r0x012c394a:
      cVar12 = (char)puVar18 + -1;
      pcVar19 = (char *)CONCAT31((int3)((uint)puVar18 >> 8),cVar12);
      *(int **)((int)piVar34 + -4) = piVar34;
      *pcVar19 = *pcVar19 + cVar12;
      pcVar19[-0x27ff2efe] = pcVar19[-0x27ff2efe] + (char)((uint)param_2 >> 8);
      *(undefined4 *)((int)piVar34 + -8) = 0x40;
      cVar24 = (char)((uint)puVar18 >> 8);
      bVar10 = cVar12 + cVar24;
      puVar43 = (undefined4 *)((int)piVar34 + -0xc);
      puVar17 = (undefined1 *)((int)piVar34 + -0xc);
      piVar34 = (int *)((int)piVar34 + -0xc);
      *puVar43 = 0x40;
      bVar28 = (byte)param_3;
      iVar22 = CONCAT22((short)((uint)puVar18 >> 0x10),CONCAT11(cVar24 + bVar28,bVar10));
      if (SCARRY1(cVar24,bVar28) != (char)(cVar24 + bVar28) < '\0') {
        uVar25 = (undefined3)((uint)iVar22 >> 8);
        puVar18 = (uint *)CONCAT31(uVar25,bVar10 + bVar28 +
                                          *(char *)CONCAT31(uVar25,bVar10 + bVar28) +
                                          CARRY1(bVar10,bVar28));
        break;
      }
      *(char *)(iVar22 + 0x6d) = *(char *)(iVar22 + 0x6d) + (char)unaff_EBX;
      cVar12 = (char)((uint)unaff_EBX >> 8);
      *(char *)(iVar22 + 0x6e) = *(char *)(iVar22 + 0x6e) + cVar12;
      pcVar19 = (char *)(iVar22 + 2);
      pcVar2 = (char *)((int)unaff_EBP * 3 + 0x40);
      *pcVar2 = *pcVar2 + cVar12;
      *(char *)(iVar22 + 0x7400406f) = *(char *)(iVar22 + 0x7400406f) + (char)pcVar19;
      puStack_8 = puVar44 + (uint)bVar66 * -2 + 1;
      uVar23 = in((short)param_2);
      *puVar44 = uVar23;
code_r0x012c3972:
      pcVar2 = (char *)((int)param_3 + (int)unaff_EBP * 2 + 0x69d00040);
      *pcVar2 = *pcVar2 + (char)((uint)param_2 >> 8);
      cVar12 = (char)(pcVar19 + 2) + (char)param_2;
      puVar18 = (uint *)CONCAT31((int3)((uint)(pcVar19 + 2) >> 8),cVar12);
      if ((POPCOUNT(cVar12) & 1U) != 0) goto code_r0x012c39c1;
    }
    *(char *)((int)piVar34 + (int)puStack_8 * 2 + 0x42) =
         *(char *)((int)piVar34 + (int)puStack_8 * 2 + 0x42) + (char)((uint)param_2 >> 8);
    *(char *)((int)piVar34 + (int)puStack_8 * 2) =
         *(char *)((int)piVar34 + (int)puStack_8 * 2) + (char)param_2;
    param_2 = (int *)((int)param_2 + 1);
    pbVar20 = (byte *)((int)puVar18 + -0x59);
    *pbVar20 = *pbVar20 + (char)puVar18;
    *puVar18 = *puVar18 << 1 | (uint)((int)*puVar18 < 0);
    puVar17 = (undefined1 *)piVar34;
  } while ((char)*pbVar20 < '\0');
  *puVar18 = *puVar18 << 1 | (uint)((int)*puVar18 < 0);
  *(undefined2 *)(puVar17 + -4) = in_CS;
  bVar10 = (byte)puVar18;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  bVar28 = (byte)param_3;
  uVar25 = (undefined3)((uint)puVar18 >> 8);
  bVar10 = bVar10 + bVar28 + *(char *)CONCAT31(uVar25,bVar10 + bVar28) + CARRY1(bVar10,bVar28);
  pbVar20 = (byte *)CONCAT31(uVar25,bVar10);
  *pbVar20 = *pbVar20 ^ bVar10;
  *pbVar20 = *pbVar20 + bVar10;
  *(undefined1 ***)(puVar17 + -8) = unaff_EBP;
  pbVar20 = pbVar20 + 1;
  bVar10 = (byte)pbVar20;
  *pbVar20 = *pbVar20 + bVar10;
  uVar25 = (undefined3)((uint)pbVar20 >> 8);
  puVar18 = (uint *)(CONCAT31(uVar25,bVar10 + bVar28 + *(char *)CONCAT31(uVar25,bVar10 + bVar28) +
                                     CARRY1(bVar10,bVar28)) + -1);
  bVar10 = (byte)puVar18;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar10;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar10;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar10;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar10;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar28;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar10;
  unaff_EBP = (undefined1 **)(puVar17 + -0x401e);
  *(undefined1 **)(puVar17 + -0x401e) = puVar17 + -8;
  piVar34 = (int *)(puVar17 + -0x8030);
  *(byte *)puVar18 = *(byte *)puVar18 ^ bVar10;
code_r0x012c39c1:
  *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18;
  pbVar20 = (byte *)((int)puVar18 + 0x646f6346);
  uVar25 = (undefined3)((uint)pbVar20 >> 8);
  bVar13 = (char)pbVar20 + pbVar20[in_GS_OFFSET];
  pbVar20 = (byte *)CONCAT31(uVar25,bVar13);
  bVar10 = *pbVar20;
  *pbVar20 = *pbVar20 + bVar13;
  *pbVar20 = *pbVar20 + bVar13 + CARRY1(bVar10,bVar13);
  pbVar20 = (byte *)CONCAT31(uVar25,bVar13);
  bVar28 = *pbVar20;
  bVar10 = *pbVar20;
  *pbVar20 = *pbVar20 + bVar13;
  puVar44 = piVar34;
  if (CARRY1(bVar28,bVar13) || *pbVar20 == 0) {
    puVar44 = (undefined4 *)*(undefined1 **)((int)unaff_EBX + 0x6f);
  }
  puVar18 = (uint *)*puVar44;
  *puVar44 = unaff_EBX;
  bVar28 = (byte)param_3;
  uVar56 = (ushort)unaff_EBP;
  if (SCARRY1(bVar10,bVar13)) {
    puVar21 = (uint *)CONCAT31(uVar25,bVar13 + *(byte *)((int)in_FS_OFFSET + (int)pbVar20) + bVar28)
    ;
code_r0x012c3a3e:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar32 = (uVar56 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    puVar48 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * -0x37fffffe);
    pbVar20 = (byte *)(CONCAT31((int3)((uint)puVar21 >> 8),
                                (char)puVar21 + (byte)*puVar21 +
                                ((longlong)(int)puVar48 !=
                                (longlong)(int)unaff_EBP[0x19] * -0x37fffffe)) + -1);
    *pbVar20 = *pbVar20 + (char)pbVar20;
    *pbVar20 = *pbVar20 + bVar28;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    bVar62 = pbVar59 == (byte *)0xffffffff;
    pbVar59 = (byte *)0x0;
    if (bVar62) {
code_r0x012c3ac5:
      unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                   CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
      piVar34 = (int *)((int)pbVar20 * 3 + 0x2c);
      *piVar34 = (int)(*piVar34 + (int)param_2);
      *param_3 = (int)(*param_3 + (int)param_3);
      cVar12 = (char)pbVar20;
      *pbVar20 = *pbVar20 + cVar12;
      *pbVar20 = *pbVar20 + cVar12;
      *pbVar20 = *pbVar20 + cVar12;
      *pbVar20 = *pbVar20;
      puVar17 = (undefined1 *)puVar48;
code_r0x012c3ad9:
      bVar10 = (byte)pbVar20;
      bVar67 = 0x9c < bVar10;
      cVar12 = bVar10 + 99;
      puVar21 = (uint *)CONCAT31((int3)((uint)pbVar20 >> 8),cVar12);
      bVar63 = cVar12 < '\0';
      bVar65 = cVar12 == '\0';
      bVar62 = (POPCOUNT(cVar12) & 1U) == 0;
      bVar64 = SCARRY1(bVar10,'c');
    }
    else {
      puVar18 = (uint *)*puVar48;
      iVar60 = puVar48[1];
      unaff_EBP = (undefined1 **)puVar48[2];
      unaff_EBX = (uint *)puVar48[4];
      param_2 = (int *)puVar48[5];
      param_3 = (int *)puVar48[6];
      iVar22 = puVar48[7];
      puVar1 = (ushort *)((int)unaff_EBP + 0x49);
      sVar32 = ((ushort)(puVar48 + 8) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
      bVar28 = (char)iVar22 + *(char *)((int)in_FS_OFFSET + iVar22);
      pbVar20 = (byte *)CONCAT31((int3)((uint)iVar22 >> 8),bVar28);
      bVar10 = *pbVar20;
      *pbVar20 = *pbVar20 + bVar28;
      *pbVar20 = *pbVar20 + bVar28 + CARRY1(bVar10,bVar28);
      *pbVar20 = *pbVar20 + bVar28;
      *(char *)param_2 = (char)*param_2 + (char)param_2;
      uVar61 = iVar60 + 1;
      bVar63 = (int)uVar61 < 0;
      bVar13 = POPCOUNT(uVar61 & 0xff);
      pbVar59 = (byte *)0x0;
      puVar17 = (undefined1 *)((int)puVar48 + 0x1f);
      if (uVar61 == 0) goto code_r0x012c3ad9;
      pbVar59 = *(byte **)((int)puVar48 + 0x23);
      unaff_EBP = *(undefined1 ***)((int)puVar48 + 0x27);
      unaff_EBX = *(uint **)((int)puVar48 + 0x2f);
      param_2 = *(int **)((int)puVar48 + 0x33);
      param_3 = *(int **)((int)puVar48 + 0x37);
      puVar21 = *(uint **)((int)puVar48 + 0x3b);
      puVar17 = (undefined1 *)((int)puVar48 + 0x3f);
      puVar1 = (ushort *)((int)unaff_EBP + 0x49);
      sVar32 = ((ushort)((int)puVar48 + 0x3f) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
      puVar18 = *(uint **)((int)puVar48 + 0x3f);
      *(uint **)((int)puVar48 + 0x3f) = unaff_EBX;
      if (!SCARRY4(iVar60,1)) goto code_r0x012c3a70;
      puVar29 = puVar21 + 0x18c10000;
      bVar10 = (byte)puVar21;
      bVar67 = CARRY1((byte)*puVar29,bVar10);
      bVar64 = SCARRY1((byte)*puVar29,bVar10);
      *(byte *)puVar29 = (byte)*puVar29 + bVar10;
      bVar63 = (char)(byte)*puVar29 < '\0';
      bVar65 = (byte)*puVar29 == 0;
      bVar62 = (POPCOUNT((byte)*puVar29) & 1U) == 0;
    }
code_r0x012c3adb:
    pbVar20 = pbVar59 + (uint)bVar66 * -8 + 4;
    out(*(undefined4 *)pbVar59,(short)param_2);
    *(uint *)(puVar17 + -4) =
         (uint)(in_NT & 1) * 0x4000 | (uint)bVar64 * 0x800 | (uint)(bVar66 & 1) * 0x400 |
         (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar63 * 0x80 |
         (uint)bVar65 * 0x40 | (uint)(bVar16 & 1) * 0x10 | (uint)bVar62 * 4 | (uint)bVar67 |
         (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 | (uint)(in_VIF & 1) * 0x80000
         | (uint)(in_AC & 1) * 0x40000;
    *(byte *)puVar21 = (byte)*puVar21 + (char)puVar21 + bVar67;
    unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                 CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
    puVar44 = *(undefined4 **)(puVar17 + -4);
    puVar57 = unaff_EBP;
code_r0x012c3ae7:
    iVar22 = CONCAT31((int3)((uint)((int)puVar21 + 1) >> 8),(char)(byte *)((int)puVar21 + 1) + -1) +
             1;
    bVar10 = (char)iVar22 - 1;
    puVar21 = (uint *)CONCAT31((int3)((uint)iVar22 >> 8),bVar10);
    *puVar21 = *puVar21 | (uint)puVar21;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    *(byte *)puVar21 = (byte)*puVar21 + bVar10;
    *(byte *)puVar21 = (byte)*puVar21 + bVar10;
    pbVar59 = (byte *)((int)puVar21 + 0x65090001);
    bVar16 = *pbVar59;
    *pbVar59 = *pbVar59 + bVar10;
    bVar62 = (char)*pbVar59 < '\0';
    puVar29 = unaff_EBX;
    pbVar59 = pbVar20;
    if (!CARRY1(bVar16,bVar10)) {
      pbVar59 = pbVar20 + (uint)bVar66 * -8 + 4;
      out(*(undefined4 *)pbVar20,(short)param_2);
      unaff_EBP = (undefined1 **)puVar57;
code_r0x012c3afd:
      out(*(undefined4 *)pbVar59,(short)param_2);
      *(undefined1 ***)((int)puVar44 + -4) = unaff_EBP;
      pbVar59 = (byte *)((int)puVar21 + 1);
      *pbVar59 = *pbVar59 + (char)pbVar59;
                    /* WARNING: Could not recover jumptable at 0x012c3b09. Too many branches */
                    /* WARNING: Treating indirect jump as call */
      (**(code **)((int)puVar21 + (int)pbVar59 * 2 + 0x2d))();
      return;
    }
code_r0x012c3b6e:
    *(undefined4 *)((int)puVar44 + -4) = 0x76726553;
    puVar51 = (undefined1 *)(*(int *)((int)puVar29 + 0x65) * 0x74726f50);
    *(undefined1 **)(puVar51 + -4) = puVar51;
    if (bVar62) {
      *(byte *)(in_GS_OFFSET + 0x6d090040) = *(byte *)(in_GS_OFFSET + 0x6d090040) | (byte)puVar29;
      bVar16 = in((short)param_2);
      unaff_EBX = (uint *)CONCAT31((int3)((uint)puVar21 >> 8),bVar16 + 0x7b);
      *puVar18 = *puVar18 << 1 | (uint)(bVar16 < 0x85);
      *(undefined2 *)(puVar51 + -8) = in_CS;
      puVar52 = puVar51 + -0xc;
      *(undefined **)(puVar51 + -0xc) = &UNK_012c3b90;
      puVar21 = (uint *)(*(code *)(puVar57 + -0x357b642))(puVar29);
      param_3 = (int *)CONCAT31((int3)((uint)extraout_ECX_02 >> 8),
                                (byte)extraout_ECX_02 ^ *(byte *)((int)extraout_EDX_02 + 0x72));
      puVar53 = puVar52 + -4;
      *(uint **)(puVar52 + -4) = unaff_EBX;
      param_2 = extraout_EDX_02;
code_r0x012c3b9b:
      iVar22 = *(int *)((int)unaff_EBX + 0x5f);
      pwVar55 = (word *)(puVar53 + -4);
      *(int **)(puVar53 + -4) = param_2;
      *puVar21 = (uint)(*puVar21 + (int)puVar21);
      *puVar21 = (uint)(*puVar21 + (int)puVar21);
      puVar21 = puVar21 + 0x1a59dbd3;
      out(*(undefined1 *)(iVar22 * 0x45505553),(short)param_2);
      *unaff_EBX = (uint)(*unaff_EBX + (int)puVar21);
      uVar61 = *puVar21;
      bVar16 = (byte)puVar21;
      uVar4 = in((short)param_2);
      *(undefined1 *)puVar18 = uVar4;
      if (CONCAT31((int3)((uint)param_3 >> 8),(char)param_3 + (char)uVar61) == -1) {
        *(undefined4 *)(puVar53 + -8) = 0x76726553;
        lVar9 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x74726f50;
        puVar54 = (undefined1 *)lVar9;
        *(undefined1 **)(puVar54 + -4) = puVar54;
        if ((int)puVar54 == lVar9) {
                    /* WARNING: Bad instruction - Truncating control flow here */
          halt_baddata();
        }
code_r0x012c3c3b:
        *(undefined **)(puVar54 + -4) = &UNK_012c3c48;
        FUN_0040964c(puVar57 + -1,
                     L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc?singleWsdl");
        puVar21 = unaff_EBX;
        puVar44 = (undefined4 *)puVar54;
      }
      else {
        puVar21 = (uint *)(uint)(byte)(bVar16 + 0x9c + (0xac < bVar16) + -1 +
                                      (0xb6 < (byte)(bVar16 + 0x53) ||
                                      CARRY1(bVar16 + 0x9c,0xac < bVar16)));
code_r0x012c3c11:
        uVar23 = puVar57[-1];
        *(undefined **)((int)pwVar55 + -4) = &UNK_012c3c1b;
        thunk_FUN_004089f4(uVar23);
        *(undefined4 **)((int)pwVar55 + -4) = puVar57;
        *(undefined **)((int)pwVar55 + -8) = &UNK_012c3d15;
        puVar54 = (undefined1 *)((int)pwVar55 + -0xc);
        *(undefined4 *)((int)pwVar55 + -0xc) = *in_FS_OFFSET;
        *in_FS_OFFSET = (undefined1 *)((int)pwVar55 + -0xc);
        uVar23 = puVar57[2];
        *(undefined **)((int)pwVar55 + -0x10) = &UNK_012c3c31;
        FUN_0040cad0(uVar23);
        puVar44 = (undefined4 *)((int)pwVar55 + -0xc);
        if (puVar57[-1] == 0) {
          unaff_EBX = puVar21;
          if ((char)puVar21 != '\0') goto code_r0x012c3c3b;
          *(undefined **)((int)pwVar55 + -0x10) = &UNK_012c3c57;
          FUN_0040964c(puVar57 + -1,L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc");
          puVar44 = (undefined4 *)((int)pwVar55 + -0xc);
        }
      }
      puVar29 = puVar21;
      unaff_EBX = puVar21;
      puVar58 = puVar57;
      if (puVar57[-2] == 0) goto code_r0x012c3c61;
    }
    else {
      bVar62 = CARRY4((uint)puRam69676f6c,(uint)param_3);
      puRam69676f6c = puRam69676f6c + (int)param_3;
code_r0x012c3bf3:
      uVar27 = SUB42(param_2,0);
      out(*pbVar59,uVar27);
      *(int **)(puVar51 + -8) = param_2;
      if (bVar62) {
        out(*(undefined4 *)(pbVar59 + (uint)bVar66 * -2 + 1),uVar27);
        out((pbVar59 + (uint)bVar66 * -2 + 1)[(uint)bVar66 * -8 + 4],uVar27);
        *(byte *)(puVar29 + -0x4dd2a90) = (byte)puVar29[-0x4dd2a90] + (char)param_3;
                    /* WARNING (jumptable): Read-only address (ram,0x02012c26) is written */
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
        pwVar55 = &WORD_02012c26;
        puVar57[-2] = param_3;
        puVar57[-1] = param_2;
        _WORD_02012c26 = puVar29;
        goto code_r0x012c3c11;
      }
      iVar22 = *(int *)((int)puVar18 * 9 + -0x140bba77);
      puVar44 = (undefined4 *)(puVar51 + iVar22 + -0xc);
      *(undefined2 *)(puVar51 + iVar22 + -0xc) = in_ES;
    }
    cVar12 = (char)puVar29;
    puVar57[-3] = puVar57[-2];
  }
  else {
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar32 = (uVar56 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    puVar44 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * -0x63fffffe);
    *pbVar20 = *pbVar20 + bVar13 +
               ((longlong)(int)puVar44 != (longlong)(int)unaff_EBP[0x19] * -0x63fffffe);
    *pbVar20 = *pbVar20 + bVar13;
    uVar27 = SUB42(param_2,0);
    out(*(undefined4 *)pbVar59,uVar27);
    pbVar20 = pbVar59 + (uint)bVar66 * -8 + 4 + (uint)bVar66 * -8 + 4;
    out(*(undefined4 *)(pbVar59 + (uint)bVar66 * -8 + 4),uVar27);
    bVar15 = (bVar13 | pbVar59[0x65]) +
             *(char *)(in_GS_OFFSET + CONCAT31(uVar25,bVar13 | pbVar59[0x65]));
    pbVar59 = (byte *)CONCAT31(uVar25,bVar15);
    bVar10 = *pbVar59;
    *pbVar59 = *pbVar59 + bVar15;
    *pbVar59 = *pbVar59 + bVar15 + CARRY1(bVar10,bVar15);
    bVar62 = CARRY1(*pbVar59,bVar15);
    *pbVar59 = *pbVar59 + bVar15;
    bVar10 = bVar15 + 0x46;
    cVar12 = bVar10 + bVar62;
    puVar21 = (uint *)CONCAT31(uVar25,cVar12);
    bVar63 = cVar12 < '\0';
    bVar13 = POPCOUNT(cVar12);
    puVar57 = unaff_EBP;
    if (0xb9 < bVar15 || CARRY1(bVar10,bVar62)) goto code_r0x012c3ae7;
    out(*(undefined4 *)pbVar20,uVar27);
    pbVar59 = pbVar20 + (uint)bVar66 * -8 + 4 + (uint)bVar66 * -8 + 4;
    out(*(undefined4 *)(pbVar20 + (uint)bVar66 * -8 + 4),uVar27);
    puVar18 = (uint *)*puVar44;
    *puVar44 = unaff_EBX;
    if (SCARRY1(bVar15,'F') != SCARRY1(bVar10,bVar62)) {
      puVar44[-1] = unaff_EBX;
code_r0x012c3a70:
      bVar62 = (bVar13 & 1) == 0;
      puVar1 = (ushort *)((int)param_3 + 0x66);
      sVar32 = ((ushort)unaff_EBP & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
      puVar44 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * 0x53110002);
      if ((longlong)(int)puVar44 == (longlong)(int)unaff_EBP[0x19] * 0x53110002) {
        lVar9 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x6c756146;
        puVar44 = (undefined4 *)lVar9;
        bVar67 = (int)puVar44 != lVar9;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
        if (0 < sVar32) {
          puVar29 = puVar18 + 0x19;
          sVar32 = ((ushort)unaff_EBP & 3) - ((ushort)*puVar29 & 3);
          bVar65 = 0 < sVar32;
          *(ushort *)puVar29 = (short)*puVar29 + (ushort)bVar65 * sVar32;
          puVar17 = (undefined1 *)((int)puVar44 + -4);
          *(uint *)((int)puVar44 + -4) =
               (uint)(in_NT & 1) * 0x4000 | (uint)bVar67 * 0x800 | (uint)(bVar66 & 1) * 0x400 |
               (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar63 * 0x80 |
               (uint)bVar65 * 0x40 | (uint)(bVar16 & 1) * 0x10 | (uint)bVar62 * 4 | (uint)bVar67 |
               (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 |
               (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
          bVar64 = bVar67;
          goto code_r0x012c3adb;
        }
        if (bVar63) {
          param_3 = (int *)CONCAT31((int3)((uint)param_3 >> 8),
                                    (byte)param_3 ^
                                    *(byte *)((int)unaff_EBX + in_GS_OFFSET + 0x2c3a90c0));
          bVar62 = CARRY4(*puVar18,(uint)puVar21);
          *puVar18 = (uint)(*puVar18 + (int)puVar21);
          goto code_r0x012c3a91;
        }
      }
      else {
code_r0x012c3af3:
        *(byte *)puVar21 = (byte)*puVar21 + (char)puVar21;
        *(char *)param_3 = (char)*param_3;
      }
      *(uint *)((int)unaff_EBP + 0x72) = *(uint *)((int)unaff_EBP + 0x72) | (uint)puVar44;
      goto code_r0x012c3afd;
    }
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar32 = (uVar56 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    puVar44 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * -0x37fffffe);
    puVar21 = (uint *)(CONCAT31(uVar25,cVar12 + (byte)*puVar21 +
                                       ((longlong)(int)puVar44 !=
                                       (longlong)(int)unaff_EBP[0x19] * -0x37fffffe)) + 1);
    bVar13 = (byte)puVar21;
    *(byte *)puVar21 = *(byte *)puVar21 + bVar13;
    pbVar20 = pbVar59 + (int)puVar21 * 2;
    bVar10 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar13;
    puVar29 = puVar18 + (uint)bVar66 * -2 + 1;
    uVar61 = in(uVar27);
    *puVar18 = uVar61;
    bVar62 = false;
    puVar18 = puVar29;
    if (CARRY1(bVar10,bVar13)) {
      bVar13 = bVar13 + *(byte *)puVar21;
      puVar21 = (uint *)CONCAT31((int3)((uint)puVar21 >> 8),bVar13);
      uVar61 = *puVar21;
      *(byte *)puVar21 = (byte)*puVar21 + bVar13;
      *(byte *)puVar21 = (byte)*puVar21 + bVar13 + CARRY1((byte)uVar61,bVar13);
      puVar45 = (undefined4 *)((int)puVar44 + 1);
      puVar46 = (undefined4 *)((int)puVar44 + 1);
      puVar47 = (undefined1 *)((int)puVar44 + 1);
      puVar44 = (undefined4 *)((int)puVar44 + 1);
      *(byte *)puVar21 = (byte)*puVar21 + bVar13;
      bVar10 = *pbVar59;
      *pbVar59 = *pbVar59 + bVar28;
      bVar62 = SCARRY4((int)pbVar59,1);
      pbVar59 = pbVar59 + 1;
      puVar18 = puVar29 + (uint)bVar66 * -2 + 1;
      uVar61 = in(uVar27);
      *puVar29 = uVar61;
      if (CARRY1(bVar10,bVar28)) {
        puVar18 = (uint *)*puVar45;
        *puVar46 = unaff_EBX;
        if (!bVar62) goto code_r0x012c3a3e;
        puVar44 = (undefined4 *)(puVar47 + (int)param_2);
      }
code_r0x012c3aa1:
      uVar25 = (undefined3)((uint)puVar21 >> 8);
      bVar13 = ((byte)puVar21 ^ *(byte *)((int)puVar21 + in_GS_OFFSET + -0x2bfed3c7)) - 0x2f;
      puVar21 = (uint *)CONCAT31(uVar25,bVar13);
      pbVar20 = (byte *)((int)puVar21 * 2);
      bVar28 = *pbVar20;
      bVar10 = *pbVar20;
      *pbVar20 = *pbVar20 + bVar13;
      if (!SCARRY1(bVar10,bVar13)) {
        pbVar59 = (byte *)puVar57[0x1d];
      }
      puVar50 = (undefined1 *)((int)puVar44 + -4);
      *(uint **)((int)puVar44 + -4) = unaff_EBX;
      if (!CARRY1(bVar28,bVar13)) {
        pbVar59 = (byte *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
        *(int **)((int)puVar44 + -8) = param_2;
        pbVar20 = (byte *)CONCAT31(uVar25,bVar13);
        unaff_EBP = (undefined1 **)((int)puVar44 + -0xc);
        *(undefined4 **)((int)puVar44 + -0xc) = puVar57;
        puVar48 = (undefined4 *)((int)puVar44 + -0x401e);
        *pbVar20 = *pbVar20 ^ bVar13;
        goto code_r0x012c3ac5;
      }
    }
    else {
code_r0x012c3a91:
      puVar29 = (uint *)((int)unaff_EBX + 0x65);
      uVar61 = *puVar29;
      uVar3 = *puVar29;
      *puVar29 = (uint)((char *)(uVar3 + (int)param_2) + bVar62);
      if (CARRY4(uVar61,(uint)param_2) || CARRY4(uVar3 + (int)param_2,(uint)bVar62)) {
        bVar16 = (char)puVar21 - 1;
        puVar21 = (uint *)CONCAT31((int3)((uint)puVar21 >> 8),bVar16);
        *(byte *)(puVar21 + 0xb) = bVar16;
      }
      else {
        puVar44 = (undefined4 *)(*(int *)((int)unaff_EBX + 0x65) * 0x6c756146);
        if (*puVar29 == 0) goto code_r0x012c3af3;
        puVar57 = unaff_EBP;
        if ((int)*puVar29 < 0) goto code_r0x012c3aa1;
      }
      *param_3 = *param_3 + (int)param_3;
      cVar12 = (char)puVar21;
      *(byte *)puVar21 = (byte)*puVar21 + cVar12;
      *(byte *)puVar21 = (byte)*puVar21 + cVar12;
      *(byte *)puVar21 = (byte)*puVar21 + cVar12;
      *(char *)param_2 = (char)*param_2;
      iVar22 = (int)unaff_EBP + *(int *)((int)unaff_EBP + 0x73);
      sVar32 = (short)puVar44 + -2;
      puVar8 = (undefined2 *)segment(in_SS,sVar32);
      *puVar8 = (short)iVar22;
      puVar57 = (undefined4 *)CONCAT22((short)((uint)iVar22 >> 0x10),sVar32);
      iVar49 = CONCAT22((short)((uint)puVar44 >> 0x10),(short)puVar44 + -0x4014);
      pbVar20 = (byte *)((int)puVar21 + -1);
      *pbVar20 = *pbVar20 + (char)pbVar20;
      pcVar5 = *(code **)((int)puVar21 + -0x53fed3c1);
      puVar50 = (undefined1 *)(iVar49 + -4);
      *(undefined **)(iVar49 + -4) = &UNK_012c3b2d;
      iVar22 = (*pcVar5)();
      puVar21 = (uint *)CONCAT31((int3)((uint)(iVar22 + 1) >> 8),(char)(iVar22 + 1) + -1);
      *puVar21 = *puVar21 | (uint)puVar21;
      param_3 = extraout_ECX_01;
      param_2 = extraout_EDX_01;
    }
    piVar34 = (int *)((int)puVar21 * 3 + 0x9012c);
    *piVar34 = *piVar34 + (int)puVar57;
    bVar10 = (byte)puVar21;
    *(byte *)puVar21 = (char)*puVar21 + bVar10;
    *(byte *)puVar21 = (char)*puVar21 + bVar10;
    pbVar20 = (byte *)((int)puVar21 + 0x74070003);
    bVar16 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar10;
    if (CARRY1(bVar16,bVar10)) {
      *(undefined4 **)(puVar50 + -4) = puVar57;
      puVar53 = puVar50 + -8;
      *(uint **)(puVar50 + -8) = puVar21;
      puVar57 = (undefined4 *)((int)puVar57 + 1);
      goto code_r0x012c3b9b;
    }
    puVar1 = (ushort *)((int)puVar57 + 0x49);
    sVar32 = ((ushort)puVar50 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar32) * sVar32;
    puVar18 = (uint *)((int)puVar18 + *(int *)((int)puVar18 + 0x2012c3a));
    *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar10;
    uVar25 = (undefined3)((uint)puVar21 >> 8);
    pcVar19 = (char *)(CONCAT31(uVar25,(bVar10 - 1) + *(char *)CONCAT31(uVar25,bVar10 - 1)) +
                      *param_2);
    uVar25 = (undefined3)((uint)pcVar19 >> 8);
    cVar12 = (char)pcVar19 + *pcVar19;
    piVar34 = (int *)CONCAT31(uVar25,cVar12);
    iVar22 = *piVar34;
    bVar10 = cVar12 + (char)*piVar34;
    bVar62 = CARRY1(bVar10,*(byte *)CONCAT31(uVar25,bVar10));
    bVar10 = bVar10 + *(byte *)CONCAT31(uVar25,bVar10);
    puVar44 = (undefined4 *)(puVar50 + iVar22 + -4);
    puVar51 = puVar50 + iVar22 + -4;
    *(undefined4 *)(puVar50 + iVar22 + -4) = 0xf012c3b;
    bVar16 = bVar10 + 0x49;
    bVar63 = CARRY1(bVar16,bVar62);
    cVar12 = bVar16 + bVar62;
    puVar21 = (uint *)CONCAT31(uVar25,cVar12);
    bVar67 = SCARRY4((int)param_3,1);
    param_3 = (int *)((int)param_3 + 1);
    bVar62 = (int)param_3 < 0;
    puVar29 = unaff_EBX;
    if (param_3 == (int *)0x0) goto code_r0x012c3b6e;
    out(*pbVar59,(short)param_2);
    *(int **)(puVar50 + iVar22 + -8) = param_2;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    if ((bVar67) && (0xb6 < bVar10 || bVar63)) {
      bVar62 = false;
      puVar21 = (uint *)((byte)(cVar12 + (0xb6 < bVar10 || bVar63) + 0x35) | 0x69676f6c);
      pbVar59 = pbVar59 + (uint)bVar66 * -2 + 1;
      goto code_r0x012c3bf3;
    }
    puVar58 = (undefined4 *)*puVar57;
    puVar44 = puVar57 + 1;
code_r0x012c3c61:
    cVar12 = (char)unaff_EBX;
    *(undefined **)((int)puVar44 + -4) = &UNK_012c3c6b;
    uVar23 = FUN_00d03fd8(&PTR_FUN_00d03c94);
    puVar58[-3] = uVar23;
    puVar57 = puVar58;
  }
  *(undefined4 **)((int)puVar44 + -4) = puVar57;
  *(undefined **)((int)puVar44 + -8) = &UNK_012c3cf8;
  *(undefined4 *)((int)puVar44 + -0xc) = *in_FS_OFFSET;
  *in_FS_OFFSET = (undefined1 *)((int)puVar44 + -0xc);
  uVar23 = puVar57[2];
  iVar22 = puVar57[-3];
  if (iVar22 != 0) {
    iVar22 = iVar22 + 0xe0;
  }
  *(undefined **)((int)puVar44 + -0x10) = &UNK_012c3c9e;
  FUN_0040cb14(uVar23,iVar22,&UNK_012c3e44);
  if (cVar12 == '\0') {
    uVar23 = puVar57[-1];
    uVar6 = puVar57[-3];
    *(undefined **)((int)puVar44 + -0x10) = &UNK_012c3cd4;
    FUN_00d043b8(uVar6,uVar23);
  }
  else {
    uVar23 = puVar57[-1];
    uVar6 = puVar57[-3];
    *(undefined **)((int)puVar44 + -0x10) = &UNK_012c3cad;
    FUN_00d04424(uVar6,uVar23);
    uVar23 = puVar57[-3];
    *(undefined **)((int)puVar44 + -0x10) = &UNK_012c3cba;
    FUN_00d04360(uVar23,L"AuthService");
    uVar23 = puVar57[-3];
    *(undefined **)((int)puVar44 + -0x10) = &UNK_012c3cc7;
    FUN_00d04308(uVar23,L"HttpSoap12");
  }
  uVar23 = *(undefined4 *)((int)puVar44 + -0xc);
  uVar6 = *(undefined4 *)((int)puVar44 + -4);
  *in_FS_OFFSET = uVar23;
  *(undefined **)((int)puVar44 + -4) = &UNK_012c3cff;
  if ((*(int *)puVar57[2] == 0) && (puVar57[-2] == 0)) {
    uVar7 = puVar57[-3];
    *(undefined **)((int)puVar44 + -8) = &UNK_012c3cf7;
    FUN_00406a1c(uVar7,uVar23,uVar6);
  }
  return;
}

