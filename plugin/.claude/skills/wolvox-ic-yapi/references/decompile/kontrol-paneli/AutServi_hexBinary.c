// AutServi_hexBinary  entry=01286550  body=40 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Instruction at (ram,0x012866e4) overlaps instruction at (ram,0x012866e3)
    */
/* WARNING: Control flow encountered bad instruction data */
/* WARNING (jumptable): Unable to track spacebase fully for stack */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Removing unreachable block (ram,0x01286650) */
/* WARNING: Removing unreachable block (ram,0x0128664e) */
/* WARNING: Removing unreachable block (ram,0x01286854) */

uint * AutServi_hexBinary(char *param_1,ushort *param_2,byte *param_3)

{
  ushort *puVar1;
  uint *puVar2;
  undefined1 uVar3;
  short sVar4;
  longlong lVar5;
  uint uVar6;
  undefined1 uVar7;
  undefined1 uVar8;
  char cVar9;
  byte bVar10;
  byte bVar11;
  byte bVar12;
  int iVar13;
  undefined3 uVar21;
  int *piVar14;
  char *pcVar15;
  undefined2 uVar23;
  ushort *puVar16;
  int iVar17;
  uint3 uVar22;
  uint *puVar18;
  char *pcVar19;
  code *pcVar20;
  byte bVar24;
  int *extraout_ECX;
  byte *extraout_ECX_00;
  undefined2 uVar25;
  ushort *extraout_EDX;
  byte bVar26;
  char cVar27;
  byte bVar28;
  char *unaff_EBX;
  ushort uVar29;
  undefined1 *unaff_EBP;
  undefined1 *puVar30;
  int unaff_ESI;
  byte *pbVar31;
  byte *pbVar32;
  byte *pbVar33;
  uint *unaff_EDI;
  int *piVar34;
  undefined2 in_ES;
  undefined2 in_SS;
  undefined2 in_DS;
  int in_FS_OFFSET;
  int in_GS_OFFSET;
  bool bVar35;
  bool bVar36;
  byte bVar37;
  bool bVar38;
  bool bVar39;
  char cStack_403a;
  char cStack_4039;
  undefined2 uStack_4038;
  byte bStack_4033;
  undefined1 uStack_402f;
  undefined2 uStack_402e;
  undefined1 uStack_402c;
  undefined1 uStack_402b;
  undefined1 uStack_402a;
  undefined1 uStack_4029;
  undefined1 uStack_4028;
  undefined1 uStack_4027;
  char cStack_4026;
  undefined1 uStack_4025;
  undefined1 uStack_4024;
  undefined1 uStack_4023;
  undefined1 uStack_4022;
  undefined1 uStack_4021;
  ushort uStack_4020;
  undefined1 uStack_401e;
  undefined1 uStack_401d;
  undefined1 uStack_401c;
  undefined1 uStack_401b;
  char *pcStack_401a;
  undefined1 *puStack_4016;
  undefined4 uStack_4012;
  byte *pbStack_20;
  uint *puStack_8;
  
  bVar37 = 0;
  bVar10 = (byte)param_1;
  *param_3 = *param_3 - bVar10;
  *param_1 = *param_1 + bVar10;
  *param_1 = *param_1 + bVar10;
  *param_1 = *param_1 + bVar10;
  *param_1 = *param_1 + bVar10;
  puVar18 = (uint *)CONCAT22((short)((uint)param_1 >> 0x10),CONCAT11(0x65,bVar10));
  *param_3 = *param_3 - bVar10;
  *(byte *)(unaff_ESI + 0x28) = *(byte *)(unaff_ESI + 0x28) ^ 0x65;
  pbVar31 = param_3 + unaff_ESI;
  param_3[in_GS_OFFSET] = param_3[in_GS_OFFSET] - bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(uint *)(pbVar31 + 0x28) = *(uint *)(pbVar31 + 0x28) & (uint)&stack0x00000000;
  *(int *)((int)puVar18 * 2) = (int)(unaff_EBX + *(int *)((int)puVar18 * 2));
  bVar35 = CARRY1((byte)*puVar18,bVar10);
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  while( true ) {
    while( true ) {
      do {
        piVar34 = (int *)unaff_EDI;
        pcVar19 = unaff_EBX;
        bVar28 = (byte)((uint)pcVar19 >> 8);
        bVar26 = ((char)pcVar19 - bVar28) - bVar35;
        unaff_EBX = (char *)CONCAT31((int3)((uint)pcVar19 >> 8),bVar26);
        *(byte *)puVar18 = (byte)*puVar18 << 1 | (char)(byte)*puVar18 < '\0';
        cVar27 = (char)((uint)puVar18 >> 8);
        cVar9 = (char)puVar18 + cVar27;
        iVar13 = CONCAT31((int3)((uint)puVar18 >> 8),cVar9);
        *(char *)(iVar13 + 0x6d) = *(char *)(iVar13 + 0x6d) + cVar27;
        *(char *)(iVar13 + 0x6e) = *(char *)(iVar13 + 0x6e) + bVar26;
        *(char *)(iVar13 + 0x6f) = *(char *)(iVar13 + 0x6f) + bVar28;
        pcVar15 = (char *)((int)unaff_EBP * 3 + 0x40);
        *pcVar15 = *pcVar15 + bVar28;
        *(char *)(iVar13 + 0x74004070) = *(char *)(iVar13 + 0x74004070) + cVar9 + '\x03';
        unaff_EDI = (uint *)(piVar34 + 1);
        uVar23 = SUB42(param_2,0);
        iVar17 = in(uVar23);
        *piVar34 = iVar17;
        cVar9 = (char)((uint)param_2 >> 8);
        param_3[(int)unaff_EBP * 2 + 0x69d00040] = param_3[(int)unaff_EBP * 2 + 0x69d00040] + cVar9;
        iVar13 = iVar13 + 5;
        bVar11 = (byte)iVar13;
        bVar35 = CARRY1(bVar11,bVar26);
        uVar21 = (undefined3)((uint)iVar13 >> 8);
        bVar10 = bVar11 + bVar26;
        puVar18 = (uint *)CONCAT31(uVar21,bVar10);
      } while (SCARRY1(bVar11,bVar26) == (char)bVar10 < '\0');
      pbVar33 = (byte *)((int)puVar18 + 0x7d);
      *pbVar33 = *pbVar33 + cVar9;
      bVar35 = (int)*puVar18 < 0;
      *puVar18 = *puVar18 << 1 | (uint)bVar35;
      if (*pbVar33 != 0 && (bVar35 != (int)*puVar18 < 0) == (char)*pbVar33 < '\0') break;
      param_3 = param_3 + -1;
      if (param_3 != (byte *)0x0 && *pbVar33 != 0) goto code_r0x012865ec;
      puVar18 = (uint *)((int)puVar18 + 1);
    }
    bVar35 = CARRY1(bVar10,bVar28);
    bVar11 = bVar10 + bVar28;
    puVar18 = (uint *)CONCAT31(uVar21,bVar11);
    if (bVar11 != 0 && SCARRY1(bVar10,bVar28) == (char)bVar11 < '\0') break;
    iVar17 = in(uVar23);
    *unaff_EDI = iVar17;
    unaff_EDI = (uint *)(piVar34 + 2);
    pbStack_20 = pbVar31;
    puStack_8 = puVar18;
  }
  bVar24 = (byte)param_3;
  *pbVar31 = *pbVar31 + bVar24;
  *(byte *)puVar18 = (byte)*puVar18 + bVar11;
  *(byte *)puVar18 = (byte)*puVar18 + bVar11;
  *(byte *)param_2 = (byte)*param_2 + bVar11;
  *(byte *)puVar18 = (byte)*puVar18 + bVar11;
  bVar10 = bVar11 + bVar24 + *(char *)CONCAT31(uVar21,bVar11 + bVar24) + CARRY1(bVar11,bVar24);
  *(char *)CONCAT31(uVar21,bVar10) = *(char *)CONCAT31(uVar21,bVar10) + bVar10;
  bVar11 = bVar10 % 99;
  piVar14 = (int *)CONCAT31((int3)(CONCAT22((short)((uint)iVar13 >> 0x10),
                                            CONCAT11(bVar10 / 99,bVar10)) >> 8),bVar11);
  bVar10 = *param_3;
  *param_3 = *param_3 - bVar11;
  *(byte *)piVar14 = (char)*piVar14 + bVar11 + (bVar10 < bVar11);
  *(byte *)piVar14 = (char)*piVar14 + bVar11;
  *(byte *)piVar14 = (char)*piVar14 + bVar11;
  *(byte *)piVar14 = (char)*piVar14 + bVar11;
  *(byte *)piVar14 = (char)*piVar14 + bVar11;
  bVar10 = (byte)(char *)((int)piVar14 + *piVar14);
  uVar21 = (undefined3)((uint)((int)piVar14 + *piVar14) >> 8);
  cVar9 = bVar10 + bVar24;
  cVar9 = cVar9 + *(char *)CONCAT31(uVar21,cVar9) + CARRY1(bVar10,bVar24);
  pcVar15 = (char *)CONCAT31(uVar21,cVar9);
  *pcVar15 = *pcVar15 + cVar9;
  pcVar15 = pcVar15 + 0x78655446;
  bVar10 = (byte)pcVar15;
  if (pcVar15 != (char *)0x0) {
    *pcVar15 = *pcVar15 + bVar10;
  }
  bVar11 = bVar10 % 99;
  puVar18 = (uint *)CONCAT31((int3)(CONCAT22((short)((uint)pcVar15 >> 0x10),
                                             CONCAT11(bVar10 / 99,bVar10)) >> 8),bVar11);
  bVar35 = *param_3 < bVar11;
  *param_3 = *param_3 - bVar11;
code_r0x012865ec:
  bVar10 = (byte)puVar18;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10 + bVar35;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  uVar21 = (undefined3)((uint)puVar18 >> 8);
  puVar16 = (ushort *)((uint)puVar18 | 0x46);
  puVar1 = (ushort *)((int)piVar34 + 0x72);
  uVar29 = (ushort)unaff_EBP;
  sVar4 = (uVar29 & 3) - (*puVar1 & 3);
  *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
  puVar1 = puVar16;
  pbVar33 = pbVar31;
  if (0 < sVar4) {
code_r0x0128665c:
    puStack_8 = unaff_EDI;
    puVar16 = puVar1;
    unaff_EBX = (char *)CONCAT22((short)((uint)pcVar19 >> 0x10),CONCAT11(bVar28 << 2,bVar26));
    *(byte **)puVar16 = (byte *)(*(int *)puVar16 + (int)puVar16);
    *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
code_r0x01286668:
    *(byte *)puVar16 = (byte)*puVar16 & (byte)puVar16;
    *(byte *)puVar16 = (byte)*puVar16 + (byte)puVar16;
    unaff_EDI = puStack_8;
code_r0x0128666c:
    *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
    puVar1 = puVar16 + 0x2a020000;
    *(byte *)puVar1 = (byte)*puVar1 + (char)puVar16;
    bVar35 = (char)(byte)*puVar1 < '\0';
code_r0x01286674:
    pbVar31 = param_3;
    puStack_8 = unaff_EDI;
    if (bVar35) goto code_r0x012866eb;
code_r0x01286677:
    bVar10 = (byte)puVar16;
    uVar23 = (undefined2)((uint)puVar16 >> 0x10);
    bVar11 = bVar10 % 99;
    puVar18 = (uint *)CONCAT31((int3)(CONCAT22(uVar23,CONCAT11(bVar10 / 99,bVar10)) >> 8),bVar11);
    bVar10 = *param_3;
    *param_3 = *param_3 - bVar11;
    *(byte *)puVar18 = (char)*puVar18 + bVar11 + (bVar10 < bVar11);
    unaff_EBX = (char *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                 CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
    *param_3 = *param_3 - bVar11;
    in_ES = (undefined2)((uint6)*(undefined6 *)(puVar18 + 0x4404a) >> 0x20);
    *(byte *)puVar18 = (char)*puVar18 + bVar11;
    *(byte *)puVar18 = (char)*puVar18 + bVar11;
    pbVar31 = (byte *)((int)puVar18 + 0x630b0001);
    bVar38 = CARRY1(*pbVar31,bVar11);
    bVar39 = SCARRY1(*pbVar31,bVar11);
    *pbVar31 = *pbVar31 + bVar11;
    bVar36 = (char)*pbVar31 < '\0';
    bVar35 = *pbVar31 == 0;
    uVar25 = SUB42(param_2,0);
    out(*(undefined4 *)pbVar33,uVar25);
    pbVar31 = pbVar33 + (uint)bVar37 * -8 + 4 + (uint)bVar37 * -2 + 1;
    out(pbVar33[(uint)bVar37 * -8 + 4],uVar25);
    if (!bVar35) {
      pbVar33 = pbVar31 + (uint)bVar37 * -2 + 1;
      out(*pbVar31,uVar25);
      unaff_EDI = puStack_8;
      if (!bVar36) goto code_r0x0128670c;
code_r0x0128669c:
      uVar21 = (undefined3)((uint)puVar18 >> 8);
      cVar9 = (char)puVar18 + *(char *)(in_GS_OFFSET + (int)puVar18);
      unaff_EBX = unaff_EBX + *(int *)((char *)CONCAT31(uVar21,cVar9) + 0x66);
      *param_3 = *param_3 - cVar9;
      cVar9 = cVar9 + *(char *)CONCAT31(uVar21,cVar9);
      pbVar33 = pbVar33 + *(int *)((int)puStack_8 + 0x66);
      *param_3 = *param_3 - cVar9;
      cVar9 = cVar9 + *(char *)CONCAT31(uVar21,cVar9);
      cVar9 = cVar9 + *(char *)CONCAT31(uVar21,cVar9);
      pbVar32 = (byte *)CONCAT31(uVar21,cVar9);
      *(byte *)(puStack_8 + 10) = *(byte *)(puStack_8 + 10) | (byte)((uint)puVar18 >> 8);
      *(byte **)pbVar32 = pbVar32 + *(int *)pbVar32;
      *pbVar32 = *pbVar32 + cVar9;
      *pbVar32 = *pbVar32 + cVar9;
      *pbVar32 = *pbVar32 + cVar9;
      *pbVar32 = *pbVar32 + cVar9;
      *pbVar32 = *pbVar32 + cVar9;
      pbVar32[(int)unaff_EBP * 2 + 0x28] = pbVar32[(int)unaff_EBP * 2 + 0x28] + cVar9;
      pbVar31 = param_3;
      unaff_EDI = puStack_8;
      goto code_r0x012866c3;
    }
    iVar17 = CONCAT22(uVar23,CONCAT11(0x69,bVar11)) + 1;
    cVar9 = (char)iVar17 + (char)param_2;
    lVar5 = (longlong)*(int *)CONCAT31((int3)((uint)iVar17 >> 8),cVar9) * 0x128a0cc;
    puVar18 = (uint *)lVar5;
    pbVar33 = pbVar31;
    if ((int)puVar18 == lVar5) goto code_r0x0128670a;
    cVar9 = *(char *)(in_FS_OFFSET + (int)puVar18);
    param_3[(int)param_2] = param_3[(int)param_2] + (char)param_2;
    pcVar15 = (char *)(CONCAT31((int3)((ulonglong)lVar5 >> 8),(char)lVar5 + cVar9) + 1);
    *pcVar15 = *pcVar15 + (char)((uint)param_3 >> 8);
    *pcVar15 = *pcVar15 + (char)pcVar15;
    cRam4f505546 = cRam4f505546 + (char)param_3;
    puVar30 = unaff_EBP;
code_r0x01286798:
    uStack_4024 = (undefined1)((uint)unaff_EBX >> 8);
    uVar3 = uStack_4024;
    uStack_4023 = (undefined1)((uint)unaff_EBX >> 0x10);
    uVar21 = (undefined3)((uint)pcVar15 >> 8);
    bVar37 = (char)pcVar15 + *pcVar15;
    pbVar33 = (byte *)CONCAT31(uVar21,bVar37);
    bVar10 = *pbVar33;
    *pbVar33 = *pbVar33 + bVar37;
    *pbVar33 = *pbVar33 + bVar37 + CARRY1(bVar10,bVar37);
    *pbVar33 = *pbVar33 ^ bVar37;
    *pbVar33 = *pbVar33 + bVar37;
    in_SS = (undefined2)((uint)unaff_EBX >> 8);
    uStack_4022 = (undefined1)((uint)puVar30 >> 0x10);
    uStack_4021 = (undefined1)((uint)puVar30 >> 0x18);
    uStack_4029 = (undefined1)((uint)unaff_EBX >> 0x18);
    pbVar32 = param_3 + -6;
    if (!SCARRY4((int)&uStack_402c,1)) {
      puVar1 = (ushort *)(param_3 + 0x60);
      uStack_4020 = (ushort)puVar30;
      sVar4 = (uStack_4020 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
      *(byte **)pbVar33 =
           pbVar33 + (uint)((longlong)(int)&uStack_401c !=
                           (longlong)*(int *)(puVar30 + 100) * 0x14000002) + *(int *)pbVar33;
      *pbVar33 = *pbVar33 + bVar37;
      *(uint *)(pbVar31 + 0x54) = *(uint *)(pbVar31 + 0x54) | (uint)pbVar33;
      puVar30 = puVar30 + 1;
      param_3 = param_3 + -7;
      bVar37 = bVar37 + *pbVar33;
      pbVar31 = (byte *)CONCAT31(uVar21,bVar37);
      bVar10 = *pbVar31;
      *pbVar31 = *pbVar31 + bVar37;
      *pbVar31 = *pbVar31 + bVar37 + CARRY1(bVar10,bVar37);
      puVar18 = (uint *)(pbVar31 + 1);
      *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18;
      *unaff_EBX = *unaff_EBX + (char)param_2;
      uStack_4027 = SUB41(puVar30,0);
      cStack_4026 = (char)((uint)puVar30 >> 8);
      uStack_4025 = (undefined1)((uint)puVar30 >> 0x10);
      uStack_4024 = (undefined1)((uint)puVar30 >> 0x18);
      uVar7 = uStack_4023;
      uVar8 = uStack_4029;
      uStack_401e = uStack_4022;
      uStack_401d = uStack_4021;
      goto code_r0x012867e7;
    }
    if ((int)&uStack_402b < 0) {
      *pbVar33 = *pbVar33 + bVar37;
      *pbVar33 = *pbVar33 + bVar37;
      *pbVar33 = *pbVar33 + (char)pbVar32;
      *pbVar32 = *pbVar32 + bVar37;
      pbVar33[0x68] = pbVar33[0x68] | bVar37;
      *pbVar32 = *pbVar32 - bVar37;
      *pbVar33 = *pbVar33 + bVar37;
    }
    else {
      *pbVar33 = *pbVar33 + bVar37;
      *pbVar33 = *pbVar33 | bVar37;
      *(byte **)pbVar33 = pbVar32 + *(int *)pbVar33;
      pbVar33 = pbVar33 + 1;
    }
    uVar21 = (undefined3)((uint)pbVar33 >> 8);
    cVar9 = (char)pbVar33 + 'S';
    uVar3 = in((short)param_2);
    *(undefined1 *)CONCAT13(bVar37,(int3)((uint)unaff_EBX >> 8)) = uVar3;
    cVar9 = cVar9 + *(char *)CONCAT31(uVar21,cVar9);
    pcVar15 = unaff_EBX + 1;
    puVar18 = (uint *)(CONCAT31(uVar21,cVar9 + *(char *)CONCAT31(uVar21,cVar9)) + -1);
    param_3 = param_3 + -6;
  }
  else {
    pbVar33 = pbVar31 + 1;
    out(*pbVar31,uVar23);
    if (-1 < (char)(bVar10 | 0x46)) goto code_r0x0128666c;
    bVar12 = (bVar10 | 0x46) + *(byte *)(in_GS_OFFSET + (int)puVar16);
    pbVar32 = (byte *)CONCAT31(uVar21,bVar12);
    bVar10 = *pbVar32;
    *pbVar32 = *pbVar32 + bVar12;
    bVar11 = *pbVar32;
    bVar24 = *pbVar32;
    *pbVar32 = bVar24 + bVar12 + CARRY1(bVar10,bVar12);
    bVar12 = bVar12 + (CARRY1(bVar11,bVar12) || CARRY1(bVar24 + bVar12,CARRY1(bVar10,bVar12)));
    puVar16 = (ushort *)CONCAT31(uVar21,bVar12);
    *(byte *)puVar16 = (byte)*puVar16 + bVar12;
    puStack_8 = (uint *)CONCAT22(puStack_8._2_2_,in_SS);
    bVar38 = SCARRY4((int)pbVar33,1);
    pbVar32 = pbVar31 + 2;
    bVar35 = (int)pbVar32 < 0;
    puVar1 = (ushort *)((int)piVar34 + 0x72);
    sVar4 = (uVar29 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
    pbVar33 = pbVar32;
    if (0 < sVar4) goto code_r0x01286674;
    pbVar33 = pbVar31 + 3;
    out(*pbVar32,uVar23);
    if (!bVar35) {
      puVar16 = (ushort *)CONCAT31(uVar21,uRam00110128);
      puStack_8 = unaff_EDI;
      goto code_r0x01286677;
    }
    if (bVar38) {
code_r0x0128667e:
                    /* WARNING: Could not recover jumptable at 0x0128667e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
      puVar18 = (uint *)(**(code **)(puVar16 + -0x1dff6bb0))();
      return puVar18;
    }
    puVar1 = (ushort *)(param_3 + 0x66);
    sVar4 = (uVar29 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
    if (bVar35) goto code_r0x01286668;
    iVar17 = *(int *)(pbVar31 + 100);
    *param_3 = *param_3 - bVar12;
    in_ES = 0x40;
    puVar18 = (uint *)((int)puVar16 + 0x65);
    *puVar18 = *puVar18 | iVar17 * 0x30907972;
    if ((int)*puVar18 < 0) {
      sVar4 = ((ushort)(iVar17 * 0x30907972) & 3) - (*puVar16 & 3);
      *puVar16 = *puVar16 + (ushort)(0 < sVar4) * sVar4;
      *(byte **)puVar16 = (byte *)(*(int *)puVar16 + (int)param_2);
      *(byte *)puVar16 = (byte)*puVar16 + bVar12;
      goto code_r0x0128667e;
    }
    unaff_EBP = (undefined1 *)(*(int *)(pbVar31 + 100) * 0x65a87972);
    *param_3 = *param_3 - bVar12;
    bVar37 = 1;
    *(byte *)puVar16 = (byte)*puVar16 << 1 | (char)(byte)*puVar16 < '\0';
    bVar35 = CARRY1(bVar12,(byte)*puVar16);
    bVar12 = bVar12 + (byte)*puVar16;
    pbVar32 = (byte *)CONCAT31(uVar21,bVar12);
    pbVar31 = param_3 + 0x75;
    bVar10 = *pbVar31;
    bVar11 = *pbVar31;
    *pbVar31 = bVar11 + bVar12 + bVar35;
    if (*pbVar31 == 0) {
      puVar18 = (uint *)CONCAT31(uVar21,bVar12 + *pbVar32);
      goto code_r0x0128669c;
    }
    pbVar31 = param_3;
    unaff_EDI = puStack_8;
    if (!CARRY1(bVar10,bVar12) && !CARRY1(bVar11 + bVar12,bVar35)) {
      bVar37 = 1;
      pbVar33 = (byte *)(*(int *)(unaff_EBX + 0x5f) * 0x42495a49);
      param_3 = param_3 + -1;
      puVar1 = (ushort *)CONCAT31(uVar21,bVar12 + *pbVar32);
      param_2 = puVar16;
      unaff_EBP = (undefined1 *)register0x00000010;
      goto code_r0x0128665c;
    }
code_r0x012866c3:
    while( true ) {
      while( true ) {
        *unaff_EDI = (uint)(*unaff_EDI + (int)param_2);
        bVar11 = (byte)pbVar32;
        *pbVar31 = *pbVar31 - bVar11;
        pcVar15 = (char *)segment(in_DS,(short)unaff_EBX + (short)unaff_EDI);
        *pcVar15 = *pcVar15 - bVar11;
        *pbVar32 = *pbVar32 + bVar11;
        *pbVar32 = *pbVar32 + bVar11;
        bVar10 = *pbVar32;
        *pbVar32 = *pbVar32 + bVar11;
        cVar27 = ((char)unaff_EBX - (char)((uint)unaff_EBX >> 8)) - CARRY1(bVar10,bVar11);
        unaff_EBX = (char *)CONCAT31((int3)((uint)unaff_EBX >> 8),cVar27);
        *pbVar32 = *pbVar32 << 1 | (char)*pbVar32 < '\0';
        cVar9 = (char)((uint)pbVar32 >> 8);
        iVar17 = CONCAT31((int3)((uint)pbVar32 >> 8),bVar11 + cVar9);
        uStack_4012 = 0x40;
        *(char *)(iVar17 + 0x6d) = *(char *)(iVar17 + 0x6d) + cVar9;
        *(char *)(iVar17 + 0x6e) = *(char *)(iVar17 + 0x6e) + cVar27;
        puVar16 = (ushort *)(iVar17 + 2);
code_r0x012866eb:
        cVar9 = (char)((uint)unaff_EBX >> 8);
        *(byte *)((int)puVar16 + 0x6d) = *(byte *)((int)puVar16 + 0x6d) + cVar9;
        pcVar15 = (char *)((int)unaff_EBP * 3 + 0x40);
        *pcVar15 = *pcVar15 + cVar9;
        *(byte *)(puVar16 + 0x3a002037) = (byte)puVar16[0x3a002037] + (char)puVar16 + '\x01';
        puStack_8 = unaff_EDI + (uint)bVar37 * -2 + 1;
        iVar17 = in((short)param_2);
        *unaff_EDI = iVar17;
        pbVar31[(int)unaff_EBP * 2 + 0x69d00040] =
             pbVar31[(int)unaff_EBP * 2 + 0x69d00040] + (char)((uint)param_2 >> 8);
        cVar9 = (char)((uint)((int)puVar16 + 3) >> 8) + (char)pbVar31;
        puVar18 = (uint *)CONCAT31(CONCAT21((short)((uint)((int)puVar16 + 3) >> 0x10),cVar9),
                                   uRam7d700128);
        param_3 = pbVar31;
code_r0x0128670a:
        bVar35 = cVar9 == '\0';
        bVar36 = cVar9 < '\0';
        bVar38 = (int)*puVar18 < 0;
        *puVar18 = *puVar18 << 1 | (uint)bVar38;
        bVar39 = bVar38 != (int)*puVar18 < 0;
        unaff_EDI = puStack_8;
code_r0x0128670c:
        cVar9 = (char)puVar18;
        uVar22 = (uint3)((uint)puVar18 >> 8);
        cStack_4026 = (char)((uint)unaff_EBX >> 8);
        if (bVar35 || bVar39 != bVar36) break;
        cVar27 = cVar9 + cStack_4026;
        pbVar32 = (byte *)CONCAT31(uVar22,cVar27);
        if (cVar27 != '\0' && SCARRY1(cVar9,cStack_4026) == cVar27 < '\0') {
          *pbVar32 = *pbVar32 + cVar27;
          *pbVar32 = *pbVar32 + cVar27;
          *pbVar32 = *pbVar32 + cVar27;
          *param_3 = *param_3 + (char)param_3;
          *pbVar32 = *pbVar32 + cVar27;
          return (uint *)(pbVar32 + 1);
        }
        iVar17 = in((short)param_2);
        *unaff_EDI = iVar17;
        pbVar31 = param_3;
        unaff_EDI = unaff_EDI + (uint)bVar37 * -2 + 1;
      }
      pbVar31 = param_3 + -1;
      if (pbVar31 != (byte *)0x0 && !bVar35) break;
      pbVar32 = (byte *)((int)puVar18 + 1);
    }
    *(char *)puVar18 = ((char)*puVar18 - cVar9) - bVar38;
    *(char *)puVar18 = (char)*puVar18 + cVar9;
    *(uint *)(pbVar33 + 0x43) = *(uint *)(pbVar33 + 0x43) | (uint)puVar18;
    uStack_401b = (undefined1)((uint)param_2 >> 0x18);
    bVar37 = cVar9 + (char)*puVar18;
    puVar18 = (uint *)CONCAT31(uVar22,bVar37);
    *(byte *)((int)puVar18 + -0x3e) = *(byte *)((int)puVar18 + -0x3e) + bVar37;
    *puVar18 = *puVar18 << 1 | (uint)((int)*puVar18 < 0);
    *(byte *)puVar18 = (byte)*puVar18 & bVar37;
    *(byte *)puVar18 = (byte)*puVar18 + bVar37;
    uStack_401d = (undefined1)in_ES;
    uStack_401c = (undefined1)((ushort)in_ES >> 8);
    pbVar31 = pbVar33 + 1;
    uStack_4020 = (ushort)((uint)(unaff_EBP + 1) >> 8);
    uStack_401e = (undefined1)((uint)(unaff_EBP + 1) >> 0x18);
    uStack_4023 = (undefined1)((uint)&uStack_4020 >> 8);
    uStack_4022 = (undefined1)((uint)&uStack_4020 >> 0x10);
    uStack_4021 = (undefined1)((uint)&uStack_4020 >> 0x18);
    bVar37 = bVar37 + (byte)*puVar18;
    pbVar32 = (byte *)CONCAT31(uVar22,bVar37);
    bVar10 = *pbVar32;
    *pbVar32 = *pbVar32 + bVar37;
    *pbVar32 = *pbVar32 + bVar37 + CARRY1(bVar10,bVar37);
    puVar18 = (uint *)((uint)uVar22 * 0x100);
    *(byte *)puVar18 = (byte)*puVar18;
    pbVar33[0x56] = pbVar33[0x56];
    puVar30 = unaff_EBP + 3;
    uStack_4027 = SUB41(unaff_EBX,0);
    uStack_4025 = (undefined1)((uint)unaff_EBX >> 0x10);
    uStack_4024 = (undefined1)((uint)unaff_EBX >> 0x18);
    uVar3 = uStack_4023;
    uVar7 = uStack_4022;
    uVar8 = uStack_4021;
    pcStack_401a = unaff_EBX;
    puStack_4016 = unaff_EBP;
    if (!SCARRY4((int)(unaff_EBP + 2),1)) {
      puVar1 = (ushort *)(param_3 + 0x66);
      sVar4 = ((ushort)puVar30 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
      *puVar18 = (uint)((int)puVar18 +
                       (uint)((longlong)(int)&uStack_4021 !=
                             (longlong)*(int *)(unaff_EBP + 0x67) * 0x14000002) + *puVar18);
      *(byte *)puVar18 = (byte)*puVar18;
      *(byte *)puVar18 = (byte)*puVar18;
      pcVar15 = (char *)((uint)puVar18 | 0x4f505546);
      goto code_r0x01286798;
    }
code_r0x012867e7:
    uStack_4021 = uVar8;
    uStack_4022 = uVar7;
    uStack_4023 = uVar3;
    uStack_402a = (undefined1)((uint)puVar30 >> 8);
    uStack_4029 = (undefined1)((uint)puVar30 >> 0x10);
    uStack_4028 = (undefined1)((uint)puVar30 >> 0x18);
    bStack_4033 = (byte)param_2;
    pbVar31 = param_3 + -1;
    uStack_402e = SUB42(unaff_EBX,0);
    uStack_402c = (undefined1)((uint)unaff_EBX >> 0x10);
    uStack_402b = (undefined1)((uint)unaff_EBX >> 0x18);
    if (!SCARRY4((int)&uStack_402f,1)) {
      puVar1 = (ushort *)(param_3 + 0x65);
      sVar4 = ((short)puVar30 + 1U & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar4) * sVar4;
      iVar17 = *(int *)(puVar30 + 0x65);
      *puVar18 = (uint)(*puVar18 + (int)puVar18);
      *(undefined2 *)(iVar17 * 2 + -4) = in_SS;
      *(undefined **)(iVar17 * 2 + -8) = &UNK_004d0128;
                    /* WARNING: Bad instruction - Truncating control flow here */
      halt_baddata();
    }
    bVar10 = (byte)puVar18;
    *pbVar31 = *pbVar31 - bVar10;
    uStack_402f = (undefined1)((uint)puVar18 >> 0x18);
    *(byte *)puVar18 = (byte)*puVar18 << 1 | (char)(byte)*puVar18 < '\0';
    uVar6 = *puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + bStack_4033;
    if (pbVar31 != (byte *)0xffffffff) goto LAB_012868d7;
    cStack_403a = (char)unaff_EBX;
    cStack_4039 = (char)((uint)unaff_EBX >> 8);
    uStack_4038 = (undefined2)((uint)unaff_EBX >> 0x10);
    if (CARRY1((byte)uVar6,bStack_4033)) {
      return puVar18;
    }
    *(byte *)((int)puVar18 + -0x3e) = *(byte *)((int)puVar18 + -0x3e) + bVar10;
    *puVar18 = *puVar18 << 1 | (uint)((int)*puVar18 < 0);
    pcVar15 = (char *)CONCAT22(uStack_4038,CONCAT11(cStack_4039 << 2,cStack_403a));
    *puVar18 = (uint)(*puVar18 + (int)puVar18);
    *(byte *)puVar18 = (byte)*puVar18 + bVar10;
    *(byte *)puVar18 = (byte)*puVar18 | bVar10;
    *(byte *)puVar18 = (byte)*puVar18 + bVar10;
    *(byte *)puVar18 = (byte)*puVar18 + bVar10;
    puVar2 = puVar18 + 0x10c14000;
    uVar6 = *puVar2;
    *(byte *)puVar2 = (byte)*puVar2 + bVar10;
    pcVar19 = (char *)(CONCAT31((int3)((uint)puVar18 >> 8),
                                bVar10 + 0x11 + CARRY1((byte)uVar6,bVar10)) + 1);
    *pcVar19 = *pcVar19 + cStack_403a;
    *pcVar19 = *pcVar19 + (char)pcVar19;
    pcVar19 = (char *)(**(code **)pcVar19)(pcVar19,unaff_EBX,0);
    bVar10 = (byte)pcVar19;
    *pcVar19 = *pcVar19 + bVar10;
    *extraout_ECX = *extraout_ECX + 1;
    *pcVar19 = *pcVar19 + bVar10;
    *pcVar19 = *pcVar19 + (char)extraout_ECX;
    *pcVar19 = *pcVar19 + bVar10;
    *pcVar19 = *pcVar19 + bVar10;
    *pcVar19 = *pcVar19 + bVar10;
    *(char *)extraout_ECX = (char)*extraout_ECX;
    pcVar20 = (code *)(CONCAT31((int3)((uint)pcVar19 >> 8),(bVar10 | 0x43) + 0x11) + 1);
    *pcVar20 = (code)((char)*pcVar20 + cStack_403a);
    *pcVar20 = (code)((char)*pcVar20 + (char)pcVar20);
    puVar18 = (uint *)(*pcVar20)();
    *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18;
    param_3 = extraout_ECX_00;
    param_2 = extraout_EDX;
  }
  *(int *)param_3 = *(int *)param_3 + 1;
  bVar10 = (byte)puVar18;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + (char)param_3;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)puVar18 = (byte)*puVar18 + bVar10;
  *(byte *)param_2 = (byte)*param_2;
  pcVar15[0x55] = pcVar15[0x55] | bVar10;
LAB_012868d7:
  return (uint *)((int)puVar18 + 1);
}

