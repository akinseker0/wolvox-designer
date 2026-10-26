// AutServi_loginResponse  entry=012c3648  body=40 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Control flow encountered bad instruction data */
/* WARNING: Instruction at (ram,0x012c3c68) overlaps instruction at (ram,0x012c3c66)
    */
/* WARNING (jumptable): Unable to track spacebase fully for stack */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Removing unreachable block (ram,0x012c38ee) */
/* WARNING: Removing unreachable block (ram,0x012c36cf) */
/* WARNING: Removing unreachable block (ram,0x012c36d9) */
/* WARNING: Removing unreachable block (ram,0x012c36dd) */
/* WARNING: Removing unreachable block (ram,0x012c36cb) */
/* WARNING: Removing unreachable block (ram,0x012c3734) */
/* WARNING: Removing unreachable block (ram,0x012c37a7) */
/* WARNING: Removing unreachable block (ram,0x012c3879) */
/* WARNING: Removing unreachable block (ram,0x012c38da) */
/* WARNING: Removing unreachable block (ram,0x012c387b) */
/* WARNING: Removing unreachable block (ram,0x012c3a66) */
/* WARNING: Removing unreachable block (ram,0x012c3ac9) */
/* WARNING: Removing unreachable block (ram,0x012c3a7e) */
/* WARNING: Removing unreachable block (ram,0x012c3814) */
/* WARNING: Removing unreachable block (ram,0x012c3817) */
/* WARNING: Removing unreachable block (ram,0x012c3889) */
/* WARNING: Removing unreachable block (ram,0x012c3bca) */
/* WARNING: Removing unreachable block (ram,0x012c3bdd) */
/* WARNING: Removing unreachable block (ram,0x012c3c51) */
/* WARNING: Removing unreachable block (ram,0x012c3842) */
/* WARNING: Type propagation algorithm not settling */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void AutServi_loginResponse(undefined4 param_1,uint *param_2,uint *param_3)

{
  ushort *puVar1;
  char *pcVar2;
  undefined1 uVar3;
  code *pcVar4;
  undefined2 *puVar5;
  longlong lVar6;
  undefined4 uVar7;
  uint **ppuVar8;
  char cVar9;
  char cVar10;
  byte bVar11;
  byte bVar12;
  byte bVar13;
  byte bVar14;
  byte bVar15;
  undefined3 uVar25;
  byte *pbVar16;
  uint *puVar17;
  int iVar18;
  int *piVar19;
  uint3 uVar26;
  undefined1 *puVar20;
  byte *pbVar21;
  uint *puVar22;
  undefined4 uVar23;
  char *pcVar24;
  byte bVar27;
  uint *extraout_ECX;
  uint *extraout_ECX_00;
  uint *extraout_ECX_01;
  undefined4 extraout_ECX_02;
  undefined2 uVar28;
  char cVar30;
  uint *extraout_EDX;
  uint *extraout_EDX_00;
  uint *extraout_EDX_01;
  uint *extraout_EDX_02;
  uint uVar29;
  char cVar31;
  char cVar33;
  uint *unaff_EBX;
  undefined2 uVar34;
  uint *puVar32;
  short sVar35;
  undefined4 *puVar36;
  undefined4 *puVar37;
  undefined4 *puVar40;
  undefined1 *puVar42;
  undefined1 *puVar43;
  undefined1 *puVar44;
  undefined1 *puVar45;
  undefined1 *puVar46;
  word *pwVar47;
  ushort uVar48;
  uint *unaff_EBP;
  uint **ppuVar49;
  uint *puVar50;
  char *unaff_ESI;
  byte *pbVar51;
  int iVar52;
  uint uVar53;
  int *unaff_EDI;
  int *piVar54;
  undefined2 in_ES;
  undefined2 in_CS;
  undefined2 in_SS;
  undefined4 *in_FS_OFFSET;
  int in_GS_OFFSET;
  bool bVar55;
  bool bVar56;
  byte in_AF;
  bool bVar57;
  bool bVar58;
  byte in_TF;
  byte in_IF;
  byte bVar59;
  bool bVar60;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  undefined1 *puStack_403a;
  uint *puStack_4036;
  byte *pbStack_4032;
  uint *puStack_402e;
  uint *puStack_4026;
  uint *puStack_4022;
  uint *puStack_401e;
  uint *puStack_401a;
  uint *puStack_4016;
  byte *pbStack_4012;
  undefined1 auStack_400a [16330];
  int *piStack_40;
  byte *pbStack_3c;
  uint *puStack_38;
  undefined1 *puStack_34;
  uint *puStack_30;
  uint *puStack_2c;
  uint *puStack_28;
  uint *puStack_24;
  uint *in_stack_ffffffe0;
  uint *in_stack_fffffff0;
  undefined4 *puVar38;
  undefined1 *puVar39;
  int iVar41;
  
  cVar9 = DAT_00012c36;
  bVar59 = 0;
  uVar25 = (undefined3)((uint)param_1 >> 8);
  pcVar24 = (char *)CONCAT31(uVar25,DAT_00012c36);
  *pcVar24 = *pcVar24 + DAT_00012c36;
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  cVar9 = cVar9 * '\x02' + -1;
  pcVar24 = (char *)CONCAT31(uVar25,cVar9);
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  cVar9 = *unaff_ESI + -1;
  puVar17 = (uint *)CONCAT31(uVar25,cVar9);
  *(byte *)puVar17 = ((byte)*puVar17 - cVar9) - (*unaff_ESI == '\0');
  *(byte *)puVar17 = (byte)*puVar17 + cVar9;
  while( true ) {
    while( true ) {
      do {
        piVar19 = unaff_EDI;
        pbVar16 = (byte *)(((uint)((int)puVar17 + 1) ^ 0x2c) + (int)unaff_EBX);
        cVar10 = (char)((uint)pbVar16 >> 8);
        cVar9 = (char)pbVar16 + cVar10;
        iVar52 = CONCAT31((int3)((uint)pbVar16 >> 8),cVar9);
        *(char *)(iVar52 + 0x6d) = *(char *)(iVar52 + 0x6d) + cVar10;
        cVar31 = (char)unaff_EBX;
        *(char *)(iVar52 + 0x6e) = *(char *)(iVar52 + 0x6e) + cVar31;
        cVar33 = (char)((uint)unaff_EBX >> 8);
        *(char *)(iVar52 + 0x6f) = *(char *)(iVar52 + 0x6f) + cVar33;
        pcVar24 = (char *)((int)unaff_EBP * 3 + 0x40);
        *pcVar24 = *pcVar24 + cVar33;
        *(char *)(iVar52 + 0x74004070) = *(char *)(iVar52 + 0x74004070) + cVar9 + '\x03';
        unaff_EDI = piVar19 + 1;
        uVar28 = SUB42(param_2,0);
        iVar18 = in(uVar28);
        *piVar19 = iVar18;
        pbVar16 = (byte *)((int)param_3 + (int)unaff_EBP * 2 + 0x69d00040);
        cVar30 = (char)((uint)param_2 >> 8);
        *pbVar16 = *pbVar16 + cVar30;
        cVar9 = (char)(iVar52 + 5);
        uVar25 = (undefined3)((uint)(iVar52 + 5) >> 8);
        cVar10 = cVar9 + cVar31;
        puVar17 = (uint *)CONCAT31(uVar25,cVar10);
      } while (SCARRY1(cVar9,cVar31) == cVar10 < '\0');
      bVar15 = (byte)param_2;
      *(byte *)((int)puVar17 + 0x3f) = *(byte *)((int)puVar17 + 0x3f) + bVar15;
      cVar9 = cVar10 + -1;
      pcVar24 = (char *)CONCAT31(uVar25,cVar9);
      piVar54 = unaff_EDI;
      if (cVar9 == '\0' || cVar10 < '\x01') break;
      cVar10 = cVar9 + cVar33;
      puVar17 = (uint *)CONCAT31(uVar25,cVar10);
      if (cVar10 != '\0' && SCARRY1(cVar9,cVar33) == cVar10 < '\0') {
        bVar12 = (byte)param_3;
        bVar55 = CARRY1((byte)pbRam69676f6c,bVar12);
        pbRam69676f6c._0_1_ = (byte)pbRam69676f6c + bVar12;
        out((byte)*(uint *)(unaff_ESI + 1),uVar28);
        puVar22 = unaff_EBP;
        pbVar16 = (byte *)(unaff_ESI + 2);
        if (!bVar55) goto code_r0x012c3726;
        out(*(undefined4 *)(unaff_ESI + 2),uVar28);
        pbVar51 = (byte *)(unaff_ESI + 7);
        out(unaff_ESI[6],uVar28);
        if (!bVar55) goto code_r0x012c371f;
        *pbVar51 = 0;
        *unaff_EDI = (int)(*unaff_EDI + (int)puVar17);
        puVar17 = (uint *)((uint)puVar17 | 0x69676f6c);
        pbVar16 = (byte *)(unaff_ESI + 8);
        out(*pbVar51,uVar28);
        unaff_EBP = param_2;
        goto code_r0x012c373b;
      }
      iVar18 = in(uVar28);
      *unaff_EDI = iVar18;
      unaff_EDI = piVar19 + 2;
      puStack_24 = (uint *)(unaff_ESI + 1);
      in_stack_ffffffe0 = unaff_EBP;
      in_stack_fffffff0 = param_3;
    }
    param_3 = (uint *)((int)param_3 + -1);
    if (param_3 != (uint *)0x0 && cVar9 != '\0') break;
    puVar17 = (uint *)(pcVar24 + 1);
  }
  puVar22 = (uint *)((int)unaff_EBP + 1);
  pbVar51 = (byte *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
  *pcVar24 = *pcVar24 + cVar9;
  *pcVar24 = *pcVar24 + cVar9;
  iVar18 = CONCAT31(uVar25,cVar9 + *pcVar24) + -1;
  bVar12 = 9 < ((byte)iVar18 & 0xf) | in_AF;
  uVar53 = CONCAT31((int3)((uint)iVar18 >> 8),(byte)iVar18 + bVar12 * '\x06') & 0xffffff0f;
  cVar9 = (char)uVar53;
  cVar10 = (char)((uint)iVar18 >> 8) + bVar12;
  uVar25 = (undefined3)(CONCAT22((short)(uVar53 >> 0x10),CONCAT11(cVar10,cVar9)) >> 8);
  bVar11 = cVar9 - 1;
  pcVar24 = (char *)CONCAT31(uVar25,bVar11);
  *pcVar24 = *pcVar24 + bVar11;
  *pcVar24 = *pcVar24 + bVar11;
  *pcVar24 = *pcVar24 + bVar11;
  *pcVar24 = *pcVar24 + bVar11;
  in_stack_ffffffe0 = (uint *)&stack0xffffffe4;
  in_AF = 9 < (bVar11 & 0xf) | bVar12;
  uVar53 = CONCAT31(uVar25,bVar11 + in_AF * '\x06') & 0xffffff0f;
  cVar9 = (char)uVar53;
  uVar25 = (undefined3)(CONCAT22((short)(uVar53 >> 0x10),CONCAT11(cVar10 + in_AF,cVar9)) >> 8);
  piVar19 = (int *)CONCAT31(uVar25,cVar9 + -1);
  if ((byte)((uint)param_3 >> 8) < *(byte *)((int)param_3 + (int)piVar19)) {
    cVar10 = cVar9 + -2;
    pcVar24 = (char *)CONCAT31(uVar25,cVar10);
    *pcVar24 = *pcVar24 + cVar10;
    *pcVar24 = *pcVar24 + cVar10;
    *pcVar24 = *pcVar24 + cVar10;
    *pcVar24 = *pcVar24 + cVar10;
    bVar12 = cVar9 - 3;
    puVar17 = (uint *)CONCAT31(uVar25,bVar12);
    *(byte *)puVar17 = (byte)*puVar17 ^ bVar12;
    bVar55 = CARRY1((byte)*puVar17,bVar12);
    *(byte *)puVar17 = (byte)*puVar17 + bVar12;
    in_stack_ffffffe0 = (uint *)&stack0xffffffe4;
    goto code_r0x012c3718;
  }
  puVar17 = (uint *)(*piVar19 * 0x4069d0);
  while( true ) {
    pbVar16 = (byte *)((int)puVar17 + 0x7d);
    *pbVar16 = *pbVar16 + cVar30;
    uVar53 = *puVar17;
    *puVar17 = *puVar17 << 1 | (uint)((int)uVar53 < 0);
    bVar12 = (byte)((uint)unaff_EBX >> 8);
    in_stack_fffffff0 = unaff_EBP;
    if (*pbVar16 == 0 || ((int)uVar53 < 0 != (int)*puVar17 < 0) != (char)*pbVar16 < '\0') break;
    cVar9 = (char)puVar17;
    uVar26 = (uint3)((uint)puVar17 >> 8);
    bVar11 = cVar9 + bVar12;
    puVar17 = (uint *)CONCAT31(uVar26,bVar11);
    if (bVar11 != 0 && SCARRY1(cVar9,bVar12) == (char)bVar11 < '\0') {
      bVar27 = (byte)param_3;
      *pbVar51 = *pbVar51 + bVar27;
      *(byte *)puVar17 = (byte)*puVar17 + bVar11;
      *(byte *)puVar17 = (byte)*puVar17 + bVar11;
      *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar11;
      *(byte *)puVar17 = (byte)*puVar17 + bVar11;
      bVar13 = bVar11 + bVar27 + *(char *)CONCAT31(uVar26,bVar11 + bVar27) + CARRY1(bVar11,bVar27);
      pbVar16 = (byte *)CONCAT31(uVar26,bVar13);
      bVar11 = *pbVar16;
      *pbVar16 = *pbVar16 + bVar13;
      cVar9 = bVar13 - CARRY1(bVar11,bVar13);
      pcVar24 = (char *)CONCAT31(uVar26,cVar9);
      *pcVar24 = *pcVar24 + cVar9;
      puStack_403a = (undefined1 *)&puStack_24;
      puVar20 = (undefined1 *)((uint)uVar26 << 8);
      *puVar20 = *puVar20;
      *puVar20 = *puVar20;
      *puVar20 = *puVar20;
      *puVar20 = *puVar20;
      *puVar20 = *puVar20;
      cVar9 = bVar27 + *(char *)CONCAT31(uVar26,bVar27);
      pcVar24 = (char *)CONCAT31(uVar26,cVar9);
      *pcVar24 = *pcVar24 + cVar9;
      puVar17 = (uint *)(pcVar24 + 0x646f6346);
      ppuVar49 = (uint **)&puStack_403a;
      puStack_24 = puVar22;
      goto code_r0x012c378c;
    }
    unaff_EDI = piVar54 + 1;
    iVar18 = in(uVar28);
    *piVar54 = iVar18;
    pbVar16 = pbVar51;
    piStack_40 = piVar54;
    pbStack_3c = pbVar51;
    puStack_38 = puVar22;
    puStack_34 = &stack0xffffffe0;
    puStack_30 = unaff_EBX;
    puStack_2c = param_2;
    puStack_28 = param_3;
    puStack_24 = puVar17;
code_r0x012c3726:
    while( true ) {
      unaff_EBP = in_stack_fffffff0;
      *(byte *)((int)puVar17 + 0x6e) = *(byte *)((int)puVar17 + 0x6e) + (char)unaff_EBX;
      cVar9 = (char)((uint)unaff_EBX >> 8);
      *(byte *)((int)puVar17 + 0x6f) = *(byte *)((int)puVar17 + 0x6f) + cVar9;
      pcVar24 = (char *)((int)puVar22 * 3 + 0x40);
      *pcVar24 = *pcVar24 + cVar9;
      *(byte *)(puVar17 + 0x1d00101c) = (byte)puVar17[0x1d00101c] + (char)puVar17 + '\x03';
      piVar54 = unaff_EDI + 1;
      iVar18 = in(uVar28);
      *unaff_EDI = iVar18;
      puVar17 = puVar17 + 1;
code_r0x012c373b:
      pbVar51 = (byte *)((int)param_3 + (int)puVar22 * 2 + 0x69d00040);
      *pbVar51 = *pbVar51 + cVar30;
      bVar12 = (byte)(byte *)((int)puVar17 + 1);
      bVar11 = (byte)unaff_EBX;
      bVar55 = CARRY1(bVar12,bVar11);
      puVar17 = (uint *)CONCAT31((int3)((uint)((int)puVar17 + 1) >> 8),bVar12 + bVar11);
      pbVar51 = pbVar16;
      if (SCARRY1(bVar12,bVar11) != (char)(bVar12 + bVar11) < '\0') break;
code_r0x012c3718:
      unaff_EBX = (uint *)CONCAT31((int3)((uint)unaff_EBX >> 8),
                                   ((char)unaff_EBX - (char)((uint)unaff_EBX >> 8)) - bVar55);
      *(byte *)puVar17 = (byte)*puVar17 << 1 | (char)(byte)*puVar17 < '\0';
      unaff_EDI = piVar54;
      in_stack_fffffff0 = unaff_EBP;
code_r0x012c371f:
      cVar9 = (char)((uint)puVar17 >> 8);
      puVar17 = (uint *)CONCAT31((int3)((uint)puVar17 >> 8),(char)puVar17 + cVar9);
      piStack_40 = (int *)0x40;
      *(byte *)((int)puVar17 + 0x6d) = *(byte *)((int)puVar17 + 0x6d) + cVar9;
      pbVar16 = pbVar51;
    }
  }
  param_3 = (uint *)((int)param_3 + -1);
  ppuVar49 = (uint **)puVar22;
  if (param_3 == (uint *)0x0 || *pbVar16 == 0) {
    puVar17 = (uint *)((int)puVar17 + 1);
    unaff_EDI = piVar54;
    goto code_r0x012c371f;
  }
code_r0x012c378c:
  uVar26 = (uint3)((uint)puVar17 >> 8);
  bVar14 = (char)puVar17 + *(byte *)(in_GS_OFFSET + (int)puVar17);
  pbVar16 = (byte *)CONCAT31(uVar26,bVar14);
  bVar11 = *pbVar16;
  *pbVar16 = *pbVar16 + bVar14;
  bVar13 = *pbVar16;
  bVar27 = *pbVar16;
  *pbVar16 = bVar27 + bVar14 + CARRY1(bVar11,bVar14);
  *pbVar16 = *pbVar16 + bVar14 +
             (CARRY1(bVar13,bVar14) || CARRY1(bVar27 + bVar14,CARRY1(bVar11,bVar14)));
  bVar11 = *pbVar16;
  *pbVar16 = *pbVar16 + bVar14;
  uVar48 = (ushort)ppuVar49;
  uVar34 = (undefined2)((uint)unaff_EBX >> 0x10);
  ppuVar8 = ppuVar49;
  puVar17 = unaff_EBP;
  if (SCARRY1(bVar11,bVar14)) {
    puVar22 = (uint *)((uint)uVar26 << 8);
    pbVar16 = pbVar51;
code_r0x012c3802:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar20 = (undefined1 *)((uint)puVar22 & 0xffffff00);
    *puVar20 = *puVar20;
    pbVar16[0x74] = pbVar16[0x74];
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    puVar1 = (ushort *)((int)ppuVar49 + 0x49);
    sVar35 = ((ushort)auStack_400a & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    bVar27 = *(byte *)((int)in_FS_OFFSET + (int)puVar20);
    uVar25 = (undefined3)((uint)puVar20 >> 8);
    pbVar51 = (byte *)CONCAT31(uVar25,bVar27);
    bVar11 = *pbVar51;
    *pbVar51 = *pbVar51 + bVar27;
    *pbVar51 = *pbVar51 + bVar27 + CARRY1(bVar11,bVar27);
    *pbVar51 = *pbVar51 - bVar27;
    bVar55 = CARRY1(*pbVar51,bVar27);
    *pbVar51 = *pbVar51 + bVar27;
    pbVar51 = pbVar16 + 0x74;
    bVar11 = *pbVar51;
    bVar14 = bVar27 + *pbVar51;
    bVar13 = bVar14 + bVar55;
    puVar22 = (uint *)CONCAT31(uVar25,bVar13);
    if (CARRY1(bVar27,*pbVar51) || CARRY1(bVar14,bVar55)) {
      pbVar16 = (byte *)((int)puVar22 + (int)unaff_EBX);
      puVar17 = in_stack_ffffffe0;
code_r0x012c3878:
      iVar18 = *(int *)((int)unaff_EBX + 0x5f);
      unaff_EBX = (uint *)CONCAT22(uVar34,CONCAT11(bVar12 * '\x02',(char)unaff_EBX));
      in_AF = 9 < ((byte)pbVar16 & 0xf) | in_AF;
      uVar53 = CONCAT31((int3)((uint)pbVar16 >> 8),(byte)pbVar16 + in_AF * -6) & 0xffffff0f;
      cVar9 = (char)uVar53;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
      bVar15 = cVar9 - 1;
      puVar22 = (uint *)CONCAT31((int3)(CONCAT22((short)(uVar53 >> 0x10),
                                                 CONCAT11((char)((uint)pbVar16 >> 8) - in_AF,cVar9))
                                       >> 8),bVar15);
      *puVar22 = *puVar22 | (uint)puVar22;
      *(byte *)puVar22 = (byte)*puVar22 + bVar15;
      *(byte *)puVar22 = (byte)*puVar22 + bVar15;
      puVar50 = puVar22 + 0x18c10000;
      bVar55 = CARRY1((byte)*puVar50,bVar15);
      *(byte *)puVar50 = (byte)*puVar50 + bVar15;
      ppuVar8 = &puStack_401e;
      pbVar51 = (byte *)(iVar18 * 0x45505553);
      puStack_401e = (uint *)ppuVar49;
      puStack_401a = param_2;
code_r0x012c389e:
      ppuVar49 = ppuVar8;
      pbVar16 = pbVar51 + (uint)bVar59 * -8 + 4;
      out(*(undefined4 *)pbVar51,uVar28);
      uVar53 = *puVar22;
      bVar12 = (byte)puVar22;
      bVar15 = (byte)*puVar22 + bVar12;
      *(byte *)puVar22 = bVar15 + bVar55;
      puVar22 = (uint *)CONCAT31((int3)((uint)puVar22 >> 8),
                                 bVar12 + (CARRY1((byte)uVar53,bVar12) || CARRY1(bVar15,bVar55)));
      cVar9 = (char)((uint)unaff_EBX >> 8) * '\x02';
      unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),CONCAT11(cVar9,(char)unaff_EBX))
      ;
      if (param_3 == (uint *)0x1 || cVar9 == '\0') goto code_r0x012c38ab;
code_r0x012c38ea:
      uVar23 = (**(code **)((int)puVar22 * 3))();
      bVar15 = (char)uVar23 - 1;
      pcVar24 = (char *)CONCAT31((int3)((uint)uVar23 >> 8),bVar15);
      pcVar24[0x2c] = pcVar24[0x2c] ^ bVar15;
      *extraout_ECX_00 = (uint)(*extraout_ECX_00 + (int)extraout_ECX_00);
      *pcVar24 = *pcVar24 + bVar15;
      *pcVar24 = *pcVar24 + bVar15;
      *pcVar24 = *pcVar24 + bVar15;
      *(byte *)unaff_EBX = (byte)*unaff_EBX;
      param_3 = extraout_ECX_00;
      param_2 = extraout_EDX_00;
      in_ES = puStack_403a._0_2_;
      if ((byte)*unaff_EBX == 0) goto code_r0x012c3972;
      puVar1 = (ushort *)((int)puStack_402e + 0x49);
      sVar35 = ((ushort)&puStack_4016 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      cVar9 = (char)puStack_401a;
      param_3 = puStack_401e;
      ppuVar49 = (uint **)puStack_402e;
      pbVar16 = pbStack_4032;
      goto code_r0x012c3907;
    }
    puVar1 = (ushort *)((int)ppuVar49 + 0x49);
    *puVar1 = *puVar1 + (ushort)(0 < (short)-(*puVar1 & 3)) * -(*puVar1 & 3);
    if (SCARRY1(bVar27,bVar11) != SCARRY1(bVar14,bVar55)) {
      *(byte *)puVar22 = (byte)*puVar22;
      bVar55 = 0x9c < bVar13;
      puVar22 = (uint *)CONCAT31(uVar25,bVar13 + 99);
      pbVar51 = pbVar16;
      goto code_r0x012c389e;
    }
code_r0x012c3834:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    if ((longlong)(int)&puStack_4016 != (longlong)(int)ppuVar49[0x19] * 0x53100002) {
code_r0x012c38b7:
      pbVar51 = (byte *)((int)puVar22 + 0x65090001);
      bVar15 = *pbVar51;
      *pbVar51 = *pbVar51 + (byte)puVar22;
      bVar55 = false;
      puStack_4022 = param_2;
      if (CARRY1(bVar15,(byte)puVar22)) goto code_r0x012c3931;
code_r0x012c38bf:
      out(*(undefined4 *)pbVar16,uVar28);
      puStack_4022 = param_2;
      puStack_4026 = unaff_EBX;
      pbVar16 = pbVar16 + 4;
      goto code_r0x012c38c0;
    }
    bVar55 = (longlong)(int)&puStack_4016 != (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x6c756146;
    pbVar51 = pbVar16;
    if (0 < sVar35) goto code_r0x012c389e;
    if ((char)bVar13 < '\0') {
      puStack_401a = (uint *)&puStack_4016;
      puVar50 = puStack_401a;
      bVar55 = *(byte *)((int)param_3 + (int)puVar22) < (byte)((uint)param_3 >> 8);
      puStack_401a._0_2_ = SUB42(&puStack_4016,0);
      in_ES = puStack_401a._0_2_;
      puStack_401a = puVar50;
      goto code_r0x012c3855;
    }
    puStack_4022 = param_2;
    if (!bVar55) goto code_r0x012c38bf;
  }
  else {
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    bVar55 = (longlong)(int)&stack0xfffffff0 != (longlong)(int)ppuVar49[0x19] * -0x63fffffe;
    bVar11 = *pbVar16;
    bVar13 = *pbVar16;
    *pbVar16 = bVar13 + bVar14 + bVar55;
    bVar14 = bVar14 + (CARRY1(bVar11,bVar14) || CARRY1(bVar13 + bVar14,bVar55));
    *(char *)CONCAT31(uVar26,bVar14) = *(char *)CONCAT31(uVar26,bVar14) + bVar14;
    out(*(undefined4 *)pbVar51,uVar28);
    pbVar16 = pbVar51 + 8;
    out(*(undefined4 *)(pbVar51 + 4),uVar28);
    bVar14 = (bVar14 | pbVar51[0x65]) +
             *(char *)(in_GS_OFFSET + CONCAT31(uVar26,bVar14 | pbVar51[0x65]));
    pbVar21 = (byte *)CONCAT31(uVar26,bVar14);
    bVar11 = *pbVar21;
    *pbVar21 = *pbVar21 + bVar14;
    bVar13 = *pbVar21;
    bVar27 = *pbVar21;
    *pbVar21 = bVar27 + bVar14 + CARRY1(bVar11,bVar14);
    *pbVar21 = (*pbVar21 - bVar14) -
               (CARRY1(bVar13,bVar14) || CARRY1(bVar27 + bVar14,CARRY1(bVar11,bVar14)));
    bVar55 = CARRY1(*pbVar21,bVar14);
    *pbVar21 = *pbVar21 + bVar14;
    bVar11 = bVar14 + 0x46;
    bVar13 = bVar11 + bVar55;
    puVar22 = (uint *)CONCAT31(uVar26,bVar13);
    if (bVar14 < 0xba && !CARRY1(bVar11,bVar55)) {
      out(*(undefined4 *)pbVar16,uVar28);
      pbVar16 = pbVar51 + 0x10;
      out(*(undefined4 *)(pbVar51 + 0xc),uVar28);
      if (SCARRY1(bVar14,'F') != SCARRY1(bVar11,bVar55)) goto code_r0x012c3834;
      puVar1 = (ushort *)((int)param_3 + 0x66);
      sVar35 = (uVar48 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      bVar55 = (longlong)(int)auStack_400a != (longlong)(int)ppuVar49[0x19] * -0x37fffffe;
      bVar11 = bVar13 + (byte)*puVar22;
      bVar11 = (bVar11 + bVar55) - (CARRY1(bVar13,(byte)*puVar22) || CARRY1(bVar11,bVar55));
      *(char *)CONCAT31(uVar26,bVar11) = *(char *)CONCAT31(uVar26,bVar11) + bVar11;
      puVar22 = (uint *)CONCAT31(uVar26,bVar11 + 0x46);
      uVar53 = in(uVar28);
      *unaff_EBP = uVar53;
      bVar55 = false;
      puVar17 = unaff_EBP + 1;
      if (0xb9 < bVar11) {
        bVar11 = bVar11 + 0x46 + (byte)*puVar22;
        puVar22 = (uint *)CONCAT31(uVar26,bVar11);
        uVar53 = *puVar22;
        *(byte *)puVar22 = (byte)*puVar22 + bVar11;
        *(byte *)puVar22 = (byte)*puVar22 + bVar11 + CARRY1((byte)uVar53,bVar11);
        *(byte *)puVar22 = (byte)*puVar22 & bVar11;
        uVar29 = *puVar22;
        *(byte *)puVar22 = (byte)*puVar22 + bVar11;
        bVar55 = SCARRY4((int)pbVar16,1);
        puVar17 = unaff_EBP + 2;
        uVar53 = in(uVar28);
        unaff_EBP[1] = uVar53;
        if (CARRY1((byte)uVar29,bVar11)) {
          pbVar16 = pbVar51 + 0x11;
          in_stack_ffffffe0 = unaff_EBX;
          puVar17 = unaff_EBX;
          if (!bVar55) goto code_r0x012c3802;
        }
        else {
code_r0x012c3865:
          puVar22 = (uint *)((int)puVar22 + -1);
        }
        in_AF = 9 < ((byte)puVar22 & 0xf) | in_AF;
        uVar53 = CONCAT31((int3)((uint)puVar22 >> 8),(byte)puVar22 + in_AF * '\x06') & 0xffffff0f;
        cVar9 = (char)uVar53;
        uVar25 = (undefined3)
                 (CONCAT22((short)(uVar53 >> 0x10),
                           CONCAT11((char)((uint)puVar22 >> 8) + in_AF,cVar9)) >> 8);
        cVar9 = cVar9 + -1;
        pbStack_4012 = (byte *)CONCAT31(uVar25,cVar9);
        bVar59 = 1;
        *pbStack_4012 = *pbStack_4012 << 1 | (char)*pbStack_4012 < '\0';
        pbVar16 = (byte *)CONCAT31(uVar25,cVar9);
        puStack_4016 = unaff_EBX;
        goto code_r0x012c3878;
      }
code_r0x012c3855:
      pbVar51 = (byte *)((int)unaff_EBX + 0x65);
      bVar11 = *pbVar51;
      bVar13 = *pbVar51;
      *pbVar51 = bVar13 + bVar15 + bVar55;
      if (CARRY1(bVar11,bVar15) || CARRY1(bVar13 + bVar15,bVar55)) {
        *(int *)((int)puVar22 * 3) = (int)(*(int *)((int)puVar22 * 3) + (int)param_3);
        puVar22 = (uint *)CONCAT31((int3)((uint)puVar22 >> 8),(char)puVar22 + -1);
      }
      else {
        if (*pbVar51 == 0) goto code_r0x012c38b7;
        if ((char)*pbVar51 < '\0') goto code_r0x012c3865;
      }
      *puVar22 = *puVar22 | (uint)puVar22;
      bVar11 = (byte)puVar22;
      *(byte *)puVar22 = (byte)*puVar22 + bVar11;
      *(byte *)puVar22 = (byte)*puVar22 + bVar11;
      pbVar51 = (byte *)((int)puVar22 + 0x6d030002);
      bVar15 = *pbVar51;
      *pbVar51 = *pbVar51 + bVar11;
      puVar50 = puVar17;
      if (!CARRY1(bVar15,bVar11)) goto code_r0x012c394a;
      ppuVar49 = (uint **)&stack0x00004002;
      unaff_EBX = (uint *)CONCAT22(uVar34,CONCAT11(bVar12 * '\x02',(char)unaff_EBX));
      puVar22 = (uint *)CONCAT31((int3)((uint)puVar22 >> 8),CARRY1(bVar12,bVar12) + '@');
      goto code_r0x012c38ea;
    }
code_r0x012c38ab:
    puVar22 = (uint *)func_0x0a2d64f1(CONCAT31((int3)((uint)puVar22 >> 8),(char)puVar22 + -1));
    cVar9 = (char)puVar22;
    *(byte *)puVar22 = (byte)*puVar22 + cVar9;
    *(byte *)puVar22 = (byte)*puVar22 + cVar9;
    *(byte *)puVar22 = (byte)*puVar22 + cVar9;
    *(byte *)extraout_ECX = (byte)*extraout_ECX;
    bVar55 = false;
    *(uint *)((int)ppuVar49 + 0x72) = *(uint *)((int)ppuVar49 + 0x72) | (uint)&puStack_4016;
    param_3 = extraout_ECX;
    puStack_4022 = extraout_EDX;
    puStack_4026 = unaff_EBX;
code_r0x012c38c0:
    cVar9 = (char)puVar22;
    if (!bVar55) {
      out(*(undefined4 *)pbVar16,(short)puStack_4022);
                    /* WARNING: Bad instruction - Truncating control flow here */
      halt_baddata();
    }
code_r0x012c3907:
    *(byte *)puStack_4026 = (byte)*puStack_4026 + cVar9 + (char)puStack_4022[0x804b0e];
    *(byte *)puStack_4026 = (byte)*puStack_4026 - 0x16;
    puVar17 = (uint *)uRam310130ea;
    cVar9 = cRam310130e9 + -0x17 + *(char *)CONCAT31(0x310130,cRam310130e9 + -0x17);
    cVar9 = cVar9 + *(char *)CONCAT31(0x310130,cVar9);
    puVar22 = (uint *)CONCAT31(0x310130,cVar9);
    *puVar22 = (uint)(*puVar22 + (int)puVar22);
    *(byte *)puVar22 = (byte)*puVar22 + cVar9;
    *(byte *)puVar22 = (byte)*puVar22 + cVar9;
    unaff_EBX = puStack_4026;
  }
code_r0x012c3931:
  do {
    cVar9 = (char)puVar22;
    *(byte *)puVar22 = (byte)*puVar22 + cVar9;
    *(byte *)((int)puVar22 + -0x6ffed3c7) =
         *(byte *)((int)puVar22 + -0x6ffed3c7) + (char)puStack_4022;
    param_2 = (uint *)CONCAT31((int3)((uint)puStack_4022 >> 8),0x39);
    uVar25 = (undefined3)((uint)puVar22 >> 8);
    bVar15 = cVar9 - 1;
    puVar22 = (uint *)CONCAT31(uVar25,bVar15);
    *(byte *)puVar22 = (byte)*puVar22 + bVar15;
    *(byte *)puVar22 = (byte)*puVar22 + bVar15;
    *(byte *)puVar22 = (byte)*puVar22 + bVar15;
    uVar53 = *puVar22;
    *(byte *)puVar22 = (byte)*puVar22 + bVar15;
    puVar50 = puVar17;
    if ((char)(byte)*puVar22 < '\0') {
      puVar22 = (uint *)CONCAT31(uVar25,cVar9 + '{' + CARRY1((byte)uVar53,bVar15));
    }
    else {
code_r0x012c394a:
      cVar9 = (char)puVar22 + -1;
      pcVar24 = (char *)CONCAT31((int3)((uint)puVar22 >> 8),cVar9);
      *pcVar24 = *pcVar24 + cVar9;
      pcVar24[-0x27ff2efe] = pcVar24[-0x27ff2efe] + (char)((uint)param_2 >> 8);
      cVar10 = (char)((uint)puVar22 >> 8);
      bVar15 = cVar9 + cVar10;
      bVar12 = (byte)param_3;
      iVar18 = CONCAT22((short)((uint)puVar22 >> 0x10),CONCAT11(cVar10 + bVar12,bVar15));
      if (SCARRY1(cVar10,bVar12) != (char)(cVar10 + bVar12) < '\0') {
        uVar25 = (undefined3)((uint)iVar18 >> 8);
        puVar22 = (uint *)CONCAT31(uVar25,bVar15 + bVar12 +
                                          *(char *)CONCAT31(uVar25,bVar15 + bVar12) +
                                          CARRY1(bVar15,bVar12));
        puStack_4022 = param_2;
        break;
      }
      *(char *)(iVar18 + 0x6d) = *(char *)(iVar18 + 0x6d) + (char)unaff_EBX;
      cVar9 = (char)((uint)unaff_EBX >> 8);
      *(char *)(iVar18 + 0x6e) = *(char *)(iVar18 + 0x6e) + cVar9;
      pcVar24 = (char *)(iVar18 + 2);
      pcVar2 = (char *)((int)ppuVar49 * 3 + 0x40);
      *pcVar2 = *pcVar2 + cVar9;
      *(char *)(iVar18 + 0x7400406f) = *(char *)(iVar18 + 0x7400406f) + (char)pcVar24;
      puVar17 = puVar50 + (uint)bVar59 * -2 + 1;
      uVar53 = in((short)param_2);
      *puVar50 = uVar53;
code_r0x012c3972:
      pbVar51 = (byte *)((int)param_3 + (int)ppuVar49 * 2 + 0x69d00040);
      *pbVar51 = *pbVar51 + (char)((uint)param_2 >> 8);
      cVar9 = (char)(pcVar24 + 2) + (char)param_2;
      puVar22 = (uint *)CONCAT31((int3)((uint)(pcVar24 + 2) >> 8),cVar9);
      if ((POPCOUNT(cVar9) & 1U) != 0) goto code_r0x012c39c1;
    }
    (&stack0x0000403c)[(int)puVar17 * 2] =
         (&stack0x0000403c)[(int)puVar17 * 2] + (char)((uint)param_2 >> 8);
    (&stack0x00003ffa)[(int)puVar17 * 2] = (&stack0x00003ffa)[(int)puVar17 * 2] + (char)param_2;
    puStack_4022 = (uint *)((int)param_2 + 1);
    pbVar51 = (byte *)((int)puVar22 + -0x59);
    *pbVar51 = *pbVar51 + (char)puVar22;
    *puVar22 = *puVar22 << 1 | (uint)((int)*puVar22 < 0);
  } while ((char)*pbVar51 < '\0');
  *puVar22 = *puVar22 << 1 | (uint)((int)*puVar22 < 0);
  bVar15 = (byte)puVar22;
  *(byte *)puVar22 = (byte)*puVar22 + bVar15;
  *(byte *)puVar22 = (byte)*puVar22 + bVar15;
  *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar15;
  *(byte *)puVar22 = (byte)*puVar22 + bVar15;
  bVar12 = (byte)param_3;
  uVar25 = (undefined3)((uint)puVar22 >> 8);
  bVar15 = bVar15 + bVar12 + *(char *)CONCAT31(uVar25,bVar15 + bVar12) + CARRY1(bVar15,bVar12);
  pbVar51 = (byte *)CONCAT31(uVar25,bVar15);
  *pbVar51 = *pbVar51 ^ bVar15;
  *pbVar51 = *pbVar51 + bVar15;
  puStack_24 = (uint *)&stack0x00003ff2;
  pbVar51 = pbVar51 + 1;
  bVar15 = (byte)pbVar51;
  *pbVar51 = *pbVar51 + bVar15;
  uVar25 = (undefined3)((uint)pbVar51 >> 8);
  puVar22 = (uint *)(CONCAT31(uVar25,bVar15 + bVar12 + *(char *)CONCAT31(uVar25,bVar15 + bVar12) +
                                     CARRY1(bVar15,bVar12)) + -1);
  bVar15 = (byte)puVar22;
  *(byte *)puVar22 = *(byte *)puVar22 + bVar15;
  *(byte *)puVar22 = *(byte *)puVar22 + bVar15;
  *(byte *)puVar22 = *(byte *)puVar22 + bVar15;
  *(byte *)puVar22 = *(byte *)puVar22 + bVar15;
  *(byte *)puVar22 = *(byte *)puVar22 + bVar12;
  *(byte *)puVar22 = *(byte *)puVar22 + bVar15;
  ppuVar49 = &puStack_24;
  *(byte *)puVar22 = *(byte *)puVar22 ^ bVar15;
  param_2 = puStack_4022;
code_r0x012c39c1:
  puVar17 = puStack_4036;
  *(byte *)puVar22 = (byte)*puVar22 + (char)puVar22;
  pbVar51 = (byte *)((int)puVar22 + 0x646f6346);
  uVar25 = (undefined3)((uint)pbVar51 >> 8);
  bVar12 = (char)pbVar51 + pbVar51[in_GS_OFFSET];
  pbVar51 = (byte *)CONCAT31(uVar25,bVar12);
  bVar15 = *pbVar51;
  *pbVar51 = *pbVar51 + bVar12;
  *pbVar51 = *pbVar51 + bVar12 + CARRY1(bVar15,bVar12);
  pcVar24 = (char *)CONCAT31(uVar25,bVar12);
  cVar9 = *pcVar24;
  *pcVar24 = *pcVar24 + bVar12;
  puStack_4036 = unaff_EBX;
  bVar15 = (byte)param_3;
  uVar48 = (ushort)ppuVar49;
  if (SCARRY1(cVar9,bVar12)) {
    puVar22 = (uint *)CONCAT31(uVar25,bVar12 + *(char *)((int)in_FS_OFFSET + (int)pcVar24) + bVar15)
    ;
code_r0x012c3a3e:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar40 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * -0x37fffffe);
    pbVar51 = (byte *)(CONCAT31((int3)((uint)puVar22 >> 8),
                                (char)puVar22 + (byte)*puVar22 +
                                ((longlong)(int)puVar40 !=
                                (longlong)(int)ppuVar49[0x19] * -0x37fffffe)) + -1);
    *pbVar51 = *pbVar51 + (char)pbVar51;
    *pbVar51 = *pbVar51 + bVar15;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    bVar55 = pbVar16 == (byte *)0xffffffff;
    pbVar16 = (byte *)0x0;
    if (bVar55) {
code_r0x012c3ac5:
      unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                   CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
      piVar19 = (int *)((int)pbVar51 * 3 + 0x2c);
      *piVar19 = (int)(*piVar19 + (int)param_2);
      *param_3 = (uint)(*param_3 + (int)param_3);
      cVar9 = (char)pbVar51;
      *pbVar51 = *pbVar51 + cVar9;
      *pbVar51 = *pbVar51 + cVar9;
      *pbVar51 = *pbVar51 + cVar9;
      *pbVar51 = *pbVar51;
      puVar20 = (undefined1 *)puVar40;
code_r0x012c3ad9:
      bVar15 = (byte)pbVar51;
      bVar56 = 0x9c < bVar15;
      cVar9 = bVar15 + 99;
      puVar22 = (uint *)CONCAT31((int3)((uint)pbVar51 >> 8),cVar9);
      bVar58 = cVar9 < '\0';
      bVar57 = cVar9 == '\0';
      bVar55 = (POPCOUNT(cVar9) & 1U) == 0;
      bVar60 = SCARRY1(bVar15,'c');
    }
    else {
      puVar17 = (uint *)*puVar40;
      iVar52 = puVar40[1];
      ppuVar49 = (uint **)puVar40[2];
      unaff_EBX = (uint *)puVar40[4];
      param_2 = (uint *)puVar40[5];
      param_3 = (uint *)puVar40[6];
      iVar18 = puVar40[7];
      puVar1 = (ushort *)((int)ppuVar49 + 0x49);
      sVar35 = ((ushort)(puVar40 + 8) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      bVar12 = (char)iVar18 + *(char *)((int)in_FS_OFFSET + iVar18);
      pbVar51 = (byte *)CONCAT31((int3)((uint)iVar18 >> 8),bVar12);
      bVar15 = *pbVar51;
      *pbVar51 = *pbVar51 + bVar12;
      *pbVar51 = *pbVar51 + bVar12 + CARRY1(bVar15,bVar12);
      *pbVar51 = *pbVar51 + bVar12;
      *(byte *)param_2 = (byte)*param_2 + (char)param_2;
      uVar53 = iVar52 + 1;
      bVar58 = (int)uVar53 < 0;
      bVar11 = POPCOUNT(uVar53 & 0xff);
      pbVar16 = (byte *)0x0;
      puVar20 = (undefined1 *)((int)puVar40 + 0x1f);
      if (uVar53 == 0) goto code_r0x012c3ad9;
      pbVar16 = *(byte **)((int)puVar40 + 0x23);
      ppuVar49 = *(uint ***)((int)puVar40 + 0x27);
      unaff_EBX = *(uint **)((int)puVar40 + 0x2f);
      param_2 = *(uint **)((int)puVar40 + 0x33);
      param_3 = *(uint **)((int)puVar40 + 0x37);
      puVar22 = *(uint **)((int)puVar40 + 0x3b);
      puVar20 = (undefined1 *)((int)puVar40 + 0x3f);
      puVar1 = (ushort *)((int)ppuVar49 + 0x49);
      sVar35 = ((ushort)((int)puVar40 + 0x3f) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      puVar17 = *(uint **)((int)puVar40 + 0x3f);
      *(uint **)((int)puVar40 + 0x3f) = unaff_EBX;
      if (!SCARRY4(iVar52,1)) goto code_r0x012c3a70;
      puVar50 = puVar22 + 0x18c10000;
      bVar15 = (byte)puVar22;
      bVar56 = CARRY1((byte)*puVar50,bVar15);
      bVar60 = SCARRY1((byte)*puVar50,bVar15);
      *(byte *)puVar50 = (byte)*puVar50 + bVar15;
      bVar58 = (char)(byte)*puVar50 < '\0';
      bVar57 = (byte)*puVar50 == 0;
      bVar55 = (POPCOUNT((byte)*puVar50) & 1U) == 0;
    }
code_r0x012c3adb:
    pbVar51 = pbVar16 + (uint)bVar59 * -8 + 4;
    out(*(undefined4 *)pbVar16,(short)param_2);
    *(uint *)(puVar20 + -4) =
         (uint)(in_NT & 1) * 0x4000 | (uint)bVar60 * 0x800 | (uint)(bVar59 & 1) * 0x400 |
         (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar58 * 0x80 |
         (uint)bVar57 * 0x40 | (uint)(in_AF & 1) * 0x10 | (uint)bVar55 * 4 | (uint)bVar56 |
         (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 | (uint)(in_VIF & 1) * 0x80000
         | (uint)(in_AC & 1) * 0x40000;
    *(byte *)puVar22 = (byte)*puVar22 + (char)puVar22 + bVar56;
    unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                 CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
    puVar36 = *(undefined4 **)(puVar20 + -4);
    puVar50 = (uint *)ppuVar49;
code_r0x012c3ae7:
    iVar18 = CONCAT31((int3)((uint)((int)puVar22 + 1) >> 8),(char)(byte *)((int)puVar22 + 1) + -1) +
             1;
    bVar12 = (char)iVar18 - 1;
    puVar22 = (uint *)CONCAT31((int3)((uint)iVar18 >> 8),bVar12);
    *puVar22 = *puVar22 | (uint)puVar22;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    *(byte *)puVar22 = (byte)*puVar22 + bVar12;
    *(byte *)puVar22 = (byte)*puVar22 + bVar12;
    pbVar16 = (byte *)((int)puVar22 + 0x65090001);
    bVar15 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar12;
    bVar55 = (char)*pbVar16 < '\0';
    puVar32 = unaff_EBX;
    pbVar16 = pbVar51;
    if (!CARRY1(bVar15,bVar12)) {
      pbVar16 = pbVar51 + (uint)bVar59 * -8 + 4;
      out(*(undefined4 *)pbVar51,(short)param_2);
      ppuVar49 = (uint **)puVar50;
code_r0x012c3afd:
      out(*(undefined4 *)pbVar16,(short)param_2);
      *(uint ***)((int)puVar36 + -4) = ppuVar49;
      pbVar16 = (byte *)((int)puVar22 + 1);
      *pbVar16 = *pbVar16 + (char)pbVar16;
                    /* WARNING: Could not recover jumptable at 0x012c3b09. Too many branches */
                    /* WARNING: Treating indirect jump as call */
      (**(code **)((int)puVar22 + (int)pbVar16 * 2 + 0x2d))();
      return;
    }
code_r0x012c3b6e:
    *(undefined4 *)((int)puVar36 + -4) = 0x76726553;
    puVar43 = (undefined1 *)(*(int *)((int)puVar32 + 0x65) * 0x74726f50);
    *(undefined1 **)(puVar43 + -4) = puVar43;
    if (bVar55) {
      *(byte *)(in_GS_OFFSET + 0x6d090040) = *(byte *)(in_GS_OFFSET + 0x6d090040) | (byte)puVar32;
      bVar59 = in((short)param_2);
      unaff_EBX = (uint *)CONCAT31((int3)((uint)puVar22 >> 8),bVar59 + 0x7b);
      *puVar17 = *puVar17 << 1 | (uint)(bVar59 < 0x85);
      *(undefined2 *)(puVar43 + -8) = in_CS;
      puVar44 = puVar43 + -0xc;
      *(undefined **)(puVar43 + -0xc) = &UNK_012c3b90;
      puVar22 = (uint *)(*(code *)(puVar50 + -0x357b642))(puVar32);
      param_3 = (uint *)CONCAT31((int3)((uint)extraout_ECX_02 >> 8),
                                 (byte)extraout_ECX_02 ^ *(byte *)((int)extraout_EDX_02 + 0x72));
      puVar45 = puVar44 + -4;
      *(uint **)(puVar44 + -4) = unaff_EBX;
      param_2 = extraout_EDX_02;
code_r0x012c3b9b:
      iVar18 = *(int *)((int)unaff_EBX + 0x5f);
      pwVar47 = (word *)(puVar45 + -4);
      *(uint **)(puVar45 + -4) = param_2;
      *puVar22 = (uint)(*puVar22 + (int)puVar22);
      *puVar22 = (uint)(*puVar22 + (int)puVar22);
      puVar22 = puVar22 + 0x1a59dbd3;
      out(*(undefined1 *)(iVar18 * 0x45505553),(short)param_2);
      *unaff_EBX = (uint)(*unaff_EBX + (int)puVar22);
      uVar53 = *puVar22;
      bVar59 = (byte)puVar22;
      uVar3 = in((short)param_2);
      *(undefined1 *)puVar17 = uVar3;
      if (CONCAT31((int3)((uint)param_3 >> 8),(char)param_3 + (char)uVar53) == -1) {
        *(undefined4 *)(puVar45 + -8) = 0x76726553;
        lVar6 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x74726f50;
        puVar46 = (undefined1 *)lVar6;
        *(undefined1 **)(puVar46 + -4) = puVar46;
        if ((int)puVar46 == lVar6) {
                    /* WARNING: Bad instruction - Truncating control flow here */
          halt_baddata();
        }
code_r0x012c3c3b:
        *(undefined **)(puVar46 + -4) = &UNK_012c3c48;
        FUN_0040964c(puVar50 + -1,
                     L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc?singleWsdl");
        puVar22 = unaff_EBX;
        puVar17 = (uint *)puVar46;
      }
      else {
        puVar22 = (uint *)(uint)(byte)(bVar59 + 0x9c + (0xac < bVar59) + -1 +
                                      (0xb6 < (byte)(bVar59 + 0x53) ||
                                      CARRY1(bVar59 + 0x9c,0xac < bVar59)));
code_r0x012c3c11:
        uVar53 = puVar50[-1];
        *(undefined **)((int)pwVar47 + -4) = &UNK_012c3c1b;
        thunk_FUN_004089f4(uVar53);
        *(uint **)((int)pwVar47 + -4) = puVar50;
        *(undefined **)((int)pwVar47 + -8) = &UNK_012c3d15;
        puVar46 = (undefined1 *)((int)pwVar47 + -0xc);
        *(undefined4 *)((int)pwVar47 + -0xc) = *in_FS_OFFSET;
        *in_FS_OFFSET = (undefined1 *)((int)pwVar47 + -0xc);
        uVar53 = puVar50[2];
        *(undefined **)((int)pwVar47 + -0x10) = &UNK_012c3c31;
        FUN_0040cad0(uVar53);
        puVar17 = (uint *)((int)pwVar47 + -0xc);
        if (puVar50[-1] == 0) {
          unaff_EBX = puVar22;
          if ((char)puVar22 != '\0') goto code_r0x012c3c3b;
          *(undefined **)((int)pwVar47 + -0x10) = &UNK_012c3c57;
          FUN_0040964c(puVar50 + -1,L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc");
          puVar17 = (uint *)((int)pwVar47 + -0xc);
        }
      }
      puVar32 = puVar22;
      unaff_EBX = puVar22;
      puVar22 = puVar50;
      if (puVar50[-2] == 0) goto code_r0x012c3c61;
    }
    else {
      bVar55 = CARRY4((uint)pbRam69676f6c,(uint)param_3);
      pbRam69676f6c = pbRam69676f6c + (int)param_3;
code_r0x012c3bf3:
      uVar28 = SUB42(param_2,0);
      out(*pbVar16,uVar28);
      *(uint **)(puVar43 + -8) = param_2;
      if (bVar55) {
        out(*(undefined4 *)(pbVar16 + (uint)bVar59 * -2 + 1),uVar28);
        out((pbVar16 + (uint)bVar59 * -2 + 1)[(uint)bVar59 * -8 + 4],uVar28);
        *(byte *)(puVar32 + -0x4dd2a90) = (byte)puVar32[-0x4dd2a90] + (char)param_3;
                    /* WARNING (jumptable): Read-only address (ram,0x02012c26) is written */
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
        pwVar47 = &WORD_02012c26;
        puVar50[-2] = (uint)param_3;
        puVar50[-1] = (uint)param_2;
        _WORD_02012c26 = puVar32;
        goto code_r0x012c3c11;
      }
      iVar18 = *(int *)((int)puVar17 * 9 + -0x140bba77);
      puVar17 = (uint *)(puVar43 + iVar18 + -0xc);
      *(undefined2 *)(puVar43 + iVar18 + -0xc) = in_ES;
    }
    cVar9 = (char)puVar32;
    puVar50[-3] = puVar50[-2];
  }
  else {
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar36 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * -0x63fffffe);
    *pcVar24 = *pcVar24 + bVar12 +
               ((longlong)(int)puVar36 != (longlong)(int)ppuVar49[0x19] * -0x63fffffe);
    *pcVar24 = *pcVar24 + bVar12;
    uVar28 = SUB42(param_2,0);
    out(*(undefined4 *)pbVar16,uVar28);
    pbVar51 = pbVar16 + (uint)bVar59 * -8 + 4 + (uint)bVar59 * -8 + 4;
    out(*(undefined4 *)(pbVar16 + (uint)bVar59 * -8 + 4),uVar28);
    bVar13 = (bVar12 | pbVar16[0x65]) +
             *(char *)(in_GS_OFFSET + CONCAT31(uVar25,bVar12 | pbVar16[0x65]));
    pbVar16 = (byte *)CONCAT31(uVar25,bVar13);
    bVar12 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar13;
    *pbVar16 = *pbVar16 + bVar13 + CARRY1(bVar12,bVar13);
    bVar55 = CARRY1(*pbVar16,bVar13);
    *pbVar16 = *pbVar16 + bVar13;
    bVar12 = bVar13 + 0x46;
    cVar9 = bVar12 + bVar55;
    puVar22 = (uint *)CONCAT31(uVar25,cVar9);
    bVar58 = cVar9 < '\0';
    bVar11 = POPCOUNT(cVar9);
    puVar50 = (uint *)ppuVar49;
    if (0xb9 < bVar13 || CARRY1(bVar12,bVar55)) goto code_r0x012c3ae7;
    out(*(undefined4 *)pbVar51,uVar28);
    pbVar16 = pbVar51 + (uint)bVar59 * -8 + 4 + (uint)bVar59 * -8 + 4;
    out(*(undefined4 *)(pbVar51 + (uint)bVar59 * -8 + 4),uVar28);
    puVar17 = (uint *)*puVar36;
    *puVar36 = unaff_EBX;
    if (SCARRY1(bVar13,'F') != SCARRY1(bVar12,bVar55)) {
      puVar36[-1] = unaff_EBX;
code_r0x012c3a70:
      bVar55 = (bVar11 & 1) == 0;
      puVar1 = (ushort *)((int)param_3 + 0x66);
      sVar35 = ((ushort)ppuVar49 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      puVar36 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * 0x53110002);
      if ((longlong)(int)puVar36 == (longlong)(int)ppuVar49[0x19] * 0x53110002) {
        lVar6 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x6c756146;
        puVar36 = (undefined4 *)lVar6;
        bVar56 = (int)puVar36 != lVar6;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
        if (0 < sVar35) {
          puVar50 = puVar17 + 0x19;
          sVar35 = ((ushort)ppuVar49 & 3) - ((ushort)*puVar50 & 3);
          bVar57 = 0 < sVar35;
          *(ushort *)puVar50 = (short)*puVar50 + (ushort)bVar57 * sVar35;
          puVar20 = (undefined1 *)((int)puVar36 + -4);
          *(uint *)((int)puVar36 + -4) =
               (uint)(in_NT & 1) * 0x4000 | (uint)bVar56 * 0x800 | (uint)(bVar59 & 1) * 0x400 |
               (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar58 * 0x80 |
               (uint)bVar57 * 0x40 | (uint)(in_AF & 1) * 0x10 | (uint)bVar55 * 4 | (uint)bVar56 |
               (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 |
               (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
          bVar60 = bVar56;
          goto code_r0x012c3adb;
        }
        if (bVar58) {
          param_3 = (uint *)CONCAT31((int3)((uint)param_3 >> 8),
                                     (byte)param_3 ^
                                     *(byte *)((int)unaff_EBX + in_GS_OFFSET + 0x2c3a90c0));
          bVar55 = CARRY4(*puVar17,(uint)puVar22);
          *puVar17 = (uint)(*puVar17 + (int)puVar22);
          goto code_r0x012c3a91;
        }
      }
      else {
code_r0x012c3af3:
        *(byte *)puVar22 = (byte)*puVar22 + (char)puVar22;
        *(byte *)param_3 = (byte)*param_3;
      }
      *(uint *)((int)ppuVar49 + 0x72) = *(uint *)((int)ppuVar49 + 0x72) | (uint)puVar36;
      goto code_r0x012c3afd;
    }
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar36 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * -0x37fffffe);
    puVar22 = (uint *)(CONCAT31(uVar25,cVar9 + (byte)*puVar22 +
                                       ((longlong)(int)puVar36 !=
                                       (longlong)(int)ppuVar49[0x19] * -0x37fffffe)) + 1);
    bVar11 = (byte)puVar22;
    *(byte *)puVar22 = *(byte *)puVar22 + bVar11;
    pbVar51 = pbVar16 + (int)puVar22 * 2;
    bVar12 = *pbVar51;
    *pbVar51 = *pbVar51 + bVar11;
    puVar32 = puVar17 + (uint)bVar59 * -2 + 1;
    uVar53 = in(uVar28);
    *puVar17 = uVar53;
    bVar55 = false;
    puVar17 = puVar32;
    if (CARRY1(bVar12,bVar11)) {
      bVar11 = bVar11 + *(byte *)puVar22;
      puVar22 = (uint *)CONCAT31((int3)((uint)puVar22 >> 8),bVar11);
      uVar53 = *puVar22;
      *(byte *)puVar22 = (byte)*puVar22 + bVar11;
      *(byte *)puVar22 = (byte)*puVar22 + bVar11 + CARRY1((byte)uVar53,bVar11);
      puVar37 = (undefined4 *)((int)puVar36 + 1);
      puVar38 = (undefined4 *)((int)puVar36 + 1);
      puVar39 = (undefined1 *)((int)puVar36 + 1);
      puVar36 = (undefined4 *)((int)puVar36 + 1);
      *(byte *)puVar22 = (byte)*puVar22 + bVar11;
      bVar12 = *pbVar16;
      *pbVar16 = *pbVar16 + bVar15;
      bVar55 = SCARRY4((int)pbVar16,1);
      pbVar16 = pbVar16 + 1;
      puVar17 = puVar32 + (uint)bVar59 * -2 + 1;
      uVar53 = in(uVar28);
      *puVar32 = uVar53;
      if (CARRY1(bVar12,bVar15)) {
        puVar17 = (uint *)*puVar37;
        *puVar38 = unaff_EBX;
        if (!bVar55) goto code_r0x012c3a3e;
        puVar36 = (undefined4 *)(puVar39 + (int)param_2);
      }
code_r0x012c3aa1:
      uVar25 = (undefined3)((uint)puVar22 >> 8);
      bVar11 = ((byte)puVar22 ^ *(byte *)((int)puVar22 + in_GS_OFFSET + -0x2bfed3c7)) - 0x2f;
      puVar22 = (uint *)CONCAT31(uVar25,bVar11);
      pbVar51 = (byte *)((int)puVar22 * 2);
      bVar12 = *pbVar51;
      bVar15 = *pbVar51;
      *pbVar51 = *pbVar51 + bVar11;
      if (!SCARRY1(bVar15,bVar11)) {
        pbVar16 = (byte *)puVar50[0x1d];
      }
      puVar42 = (undefined1 *)((int)puVar36 + -4);
      *(uint **)((int)puVar36 + -4) = unaff_EBX;
      if (!CARRY1(bVar12,bVar11)) {
        pbVar16 = (byte *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
        *(uint **)((int)puVar36 + -8) = param_2;
        pbVar51 = (byte *)CONCAT31(uVar25,bVar11);
        ppuVar49 = (uint **)((int)puVar36 + -0xc);
        *(uint **)((int)puVar36 + -0xc) = puVar50;
        puVar40 = (undefined4 *)((int)puVar36 + -0x401e);
        *pbVar51 = *pbVar51 ^ bVar11;
        goto code_r0x012c3ac5;
      }
    }
    else {
code_r0x012c3a91:
      puVar32 = (uint *)((int)unaff_EBX + 0x65);
      uVar53 = *puVar32;
      uVar29 = *puVar32;
      *puVar32 = (uint)((byte *)(uVar29 + (int)param_2) + bVar55);
      if (CARRY4(uVar53,(uint)param_2) || CARRY4(uVar29 + (int)param_2,(uint)bVar55)) {
        bVar15 = (char)puVar22 - 1;
        puVar22 = (uint *)CONCAT31((int3)((uint)puVar22 >> 8),bVar15);
        *(byte *)(puVar22 + 0xb) = bVar15;
      }
      else {
        puVar36 = (undefined4 *)(*(int *)((int)unaff_EBX + 0x65) * 0x6c756146);
        if (*puVar32 == 0) goto code_r0x012c3af3;
        puVar50 = (uint *)ppuVar49;
        if ((int)*puVar32 < 0) goto code_r0x012c3aa1;
      }
      *param_3 = (uint)(*param_3 + (int)param_3);
      cVar9 = (char)puVar22;
      *(byte *)puVar22 = (byte)*puVar22 + cVar9;
      *(byte *)puVar22 = (byte)*puVar22 + cVar9;
      *(byte *)puVar22 = (byte)*puVar22 + cVar9;
      *(byte *)param_2 = (byte)*param_2;
      pbVar51 = (byte *)((int)ppuVar49 + *(int *)((int)ppuVar49 + 0x73));
      sVar35 = (short)puVar36 + -2;
      puVar5 = (undefined2 *)segment(in_SS,sVar35);
      *puVar5 = (short)pbVar51;
      puVar50 = (uint *)CONCAT22((short)((uint)pbVar51 >> 0x10),sVar35);
      iVar41 = CONCAT22((short)((uint)puVar36 >> 0x10),(short)puVar36 + -0x4014);
      pbVar51 = (byte *)((int)puVar22 + -1);
      *pbVar51 = *pbVar51 + (char)pbVar51;
      pcVar4 = *(code **)((int)puVar22 + -0x53fed3c1);
      puVar42 = (undefined1 *)(iVar41 + -4);
      *(undefined **)(iVar41 + -4) = &UNK_012c3b2d;
      iVar18 = (*pcVar4)();
      puVar22 = (uint *)CONCAT31((int3)((uint)(iVar18 + 1) >> 8),(char)(iVar18 + 1) + -1);
      *puVar22 = *puVar22 | (uint)puVar22;
      param_3 = extraout_ECX_01;
      param_2 = extraout_EDX_01;
    }
    piVar19 = (int *)((int)puVar22 * 3 + 0x9012c);
    *piVar19 = (int)(*piVar19 + (int)puVar50);
    bVar12 = (byte)puVar22;
    *(byte *)puVar22 = (char)*puVar22 + bVar12;
    *(byte *)puVar22 = (char)*puVar22 + bVar12;
    pbVar51 = (byte *)((int)puVar22 + 0x74070003);
    bVar15 = *pbVar51;
    *pbVar51 = *pbVar51 + bVar12;
    if (CARRY1(bVar15,bVar12)) {
      *(uint **)(puVar42 + -4) = puVar50;
      puVar45 = puVar42 + -8;
      *(uint **)(puVar42 + -8) = puVar22;
      puVar50 = (uint *)((int)puVar50 + 1);
      goto code_r0x012c3b9b;
    }
    puVar1 = (ushort *)((int)puVar50 + 0x49);
    sVar35 = ((ushort)puVar42 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar17 = (uint *)((int)puVar17 + *(int *)((int)puVar17 + 0x2012c3a));
    *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar12;
    uVar25 = (undefined3)((uint)puVar22 >> 8);
    pcVar24 = (char *)(CONCAT31(uVar25,(bVar12 - 1) + *(char *)CONCAT31(uVar25,bVar12 - 1)) +
                      *param_2);
    uVar25 = (undefined3)((uint)pcVar24 >> 8);
    cVar9 = (char)pcVar24 + *pcVar24;
    piVar19 = (int *)CONCAT31(uVar25,cVar9);
    iVar18 = *piVar19;
    bVar12 = cVar9 + (char)*piVar19;
    bVar55 = CARRY1(bVar12,*(byte *)CONCAT31(uVar25,bVar12));
    bVar12 = bVar12 + *(byte *)CONCAT31(uVar25,bVar12);
    puVar36 = (undefined4 *)(puVar42 + iVar18 + -4);
    puVar43 = puVar42 + iVar18 + -4;
    *(undefined4 *)(puVar42 + iVar18 + -4) = 0xf012c3b;
    bVar15 = bVar12 + 0x49;
    bVar58 = CARRY1(bVar15,bVar55);
    cVar9 = bVar15 + bVar55;
    puVar22 = (uint *)CONCAT31(uVar25,cVar9);
    bVar56 = SCARRY4((int)param_3,1);
    param_3 = (uint *)((int)param_3 + 1);
    bVar55 = (int)param_3 < 0;
    puVar32 = unaff_EBX;
    if (param_3 == (uint *)0x0) goto code_r0x012c3b6e;
    out(*pbVar16,(short)param_2);
    *(uint **)(puVar42 + iVar18 + -8) = param_2;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    if ((bVar56) && (0xb6 < bVar12 || bVar58)) {
      bVar55 = false;
      puVar22 = (uint *)((byte)(cVar9 + (0xb6 < bVar12 || bVar58) + 0x35) | 0x69676f6c);
      pbVar16 = pbVar16 + (uint)bVar59 * -2 + 1;
      goto code_r0x012c3bf3;
    }
    puVar22 = (uint *)*puVar50;
    puVar17 = puVar50 + 1;
code_r0x012c3c61:
    cVar9 = (char)unaff_EBX;
    *(undefined **)((int)puVar17 + -4) = &UNK_012c3c6b;
    uVar53 = FUN_00d03fd8(&PTR_FUN_00d03c94);
    puVar22[-3] = uVar53;
    puVar50 = puVar22;
  }
  *(uint **)((int)puVar17 + -4) = puVar50;
  *(undefined **)((int)puVar17 + -8) = &UNK_012c3cf8;
  *(undefined4 *)((int)puVar17 + -0xc) = *in_FS_OFFSET;
  *in_FS_OFFSET = (undefined1 *)((int)puVar17 + -0xc);
  uVar53 = puVar50[2];
  uVar29 = puVar50[-3];
  if (uVar29 != 0) {
    uVar29 = uVar29 + 0xe0;
  }
  *(undefined **)((int)puVar17 + -0x10) = &UNK_012c3c9e;
  FUN_0040cb14(uVar53,uVar29,&UNK_012c3e44);
  if (cVar9 == '\0') {
    uVar53 = puVar50[-1];
    uVar29 = puVar50[-3];
    *(undefined **)((int)puVar17 + -0x10) = &UNK_012c3cd4;
    FUN_00d043b8(uVar29,uVar53);
  }
  else {
    uVar53 = puVar50[-1];
    uVar29 = puVar50[-3];
    *(undefined **)((int)puVar17 + -0x10) = &UNK_012c3cad;
    FUN_00d04424(uVar29,uVar53);
    uVar53 = puVar50[-3];
    *(undefined **)((int)puVar17 + -0x10) = &UNK_012c3cba;
    FUN_00d04360(uVar53,L"AuthService");
    uVar53 = puVar50[-3];
    *(undefined **)((int)puVar17 + -0x10) = &UNK_012c3cc7;
    FUN_00d04308(uVar53,L"HttpSoap12");
  }
  uVar23 = *(undefined4 *)((int)puVar17 + -0xc);
  uVar7 = *(undefined4 *)((int)puVar17 + -4);
  *in_FS_OFFSET = uVar23;
  *(undefined **)((int)puVar17 + -4) = &UNK_012c3cff;
  if ((*(int *)puVar50[2] == 0) && (puVar50[-2] == 0)) {
    uVar53 = puVar50[-3];
    *(undefined **)((int)puVar17 + -8) = &UNK_012c3cf7;
    FUN_00406a1c(uVar53,uVar23,uVar7);
  }
  return;
}

