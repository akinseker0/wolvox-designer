// AutServi_loginRequest  entry=012c35a0  body=40 bytes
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
/* WARNING: Removing unreachable block (ram,0x012c3842) */
/* WARNING: Removing unreachable block (ram,0x012c3bca) */
/* WARNING: Removing unreachable block (ram,0x012c3bdd) */
/* WARNING: Removing unreachable block (ram,0x012c3c51) */
/* WARNING: Type propagation algorithm not settling */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void AutServi_loginRequest(uint param_1,uint *param_2,uint *param_3)

{
  ushort *puVar1;
  char cVar2;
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
  char cVar26;
  byte *pbVar16;
  undefined3 uVar27;
  uint *puVar17;
  uint *puVar18;
  byte *pbVar19;
  uint uVar20;
  int iVar21;
  int *piVar22;
  uint3 uVar28;
  undefined1 *puVar23;
  undefined4 uVar24;
  char *pcVar25;
  byte bVar29;
  uint *extraout_ECX;
  uint *extraout_ECX_00;
  uint *extraout_ECX_01;
  undefined4 extraout_ECX_02;
  undefined2 uVar30;
  uint *extraout_EDX;
  uint *extraout_EDX_00;
  uint *extraout_EDX_01;
  uint *extraout_EDX_02;
  uint uVar31;
  char cVar32;
  char cVar33;
  uint *unaff_EBX;
  undefined2 uVar34;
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
  int unaff_EBP;
  undefined1 **ppuVar49;
  char *unaff_ESI;
  char *pcVar50;
  byte *pbVar51;
  int iVar52;
  uint *unaff_EDI;
  uint *puVar53;
  undefined2 in_ES;
  undefined2 in_CS;
  undefined2 in_SS;
  undefined4 *in_FS_OFFSET;
  int in_GS_OFFSET;
  bool bVar54;
  bool bVar55;
  bool bVar56;
  byte in_AF;
  bool bVar57;
  byte in_TF;
  byte in_IF;
  byte bVar58;
  bool bVar59;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  uint *puVar60;
  undefined2 uStack_4062;
  uint *puStack_405e;
  byte *pbStack_405a;
  uint *puStack_4056;
  uint *puStack_404e;
  uint *puStack_404a;
  uint *puStack_4046;
  uint *puStack_4042;
  uint *puStack_403e;
  byte *pbStack_403a;
  undefined1 *apuStack_4032 [4089];
  undefined1 *apuStack_4c [4];
  uint *puStack_3c;
  uint *puStack_38;
  byte *pbStack_34;
  uint *puStack_30;
  undefined1 *puStack_2c;
  uint *puStack_28;
  uint *puStack_24;
  uint *in_stack_ffffffe8;
  undefined4 *puVar38;
  undefined1 *puVar39;
  int iVar41;
  
  bVar58 = 0;
  pbVar16 = (byte *)(param_1 ^ 300);
  bVar12 = (byte)pbVar16;
  *pbVar16 = *pbVar16 + bVar12;
  *pbVar16 = *pbVar16 + bVar12;
  *pbVar16 = *pbVar16 + bVar12;
  *pbVar16 = *pbVar16 + bVar12;
  bVar15 = *pbVar16;
  *pbVar16 = *pbVar16 + bVar12;
  cVar26 = (char)((uint)param_2 >> 8);
  *unaff_ESI = (*unaff_ESI - cVar26) - CARRY1(bVar15,bVar12);
  uVar27 = (undefined3)((uint)pbVar16 >> 8);
  cVar9 = bVar12 - 1;
  pcVar25 = (char *)CONCAT31(uVar27,cVar9);
  *pcVar25 = *pcVar25 + cVar9;
  *pcVar25 = *pcVar25 + cVar9;
  *pcVar25 = *pcVar25 + cVar9;
  *pcVar25 = *pcVar25 + cVar9;
  *pcVar25 = *pcVar25 + cVar9;
  *pcVar25 = *pcVar25 + cVar9;
  cVar9 = bVar12 + 0x34;
  puVar18 = (uint *)CONCAT31(uVar27,cVar9);
  *(byte *)puVar18 = (byte)*puVar18 - cVar9;
  *(byte *)puVar18 = (byte)*puVar18 + cVar9;
  while( true ) {
    do {
      puVar53 = unaff_EDI;
      cVar10 = (char)((uint)puVar18 >> 8);
      cVar9 = (((byte)puVar18 | 0x32) - 1) + cVar10;
      iVar21 = CONCAT31((int3)((uint)puVar18 >> 8),cVar9);
      *(char *)(iVar21 + 0x6d) = *(char *)(iVar21 + 0x6d) + cVar10;
      cVar32 = (char)unaff_EBX;
      *(char *)(iVar21 + 0x6e) = *(char *)(iVar21 + 0x6e) + cVar32;
      cVar33 = (char)((uint)unaff_EBX >> 8);
      *(char *)(iVar21 + 0x6f) = *(char *)(iVar21 + 0x6f) + cVar33;
      pcVar25 = (char *)(unaff_EBP * 3 + 0x40);
      *pcVar25 = *pcVar25 + cVar33;
      *(char *)(iVar21 + 0x74004070) = *(char *)(iVar21 + 0x74004070) + cVar9 + '\x03';
      unaff_EDI = puVar53 + 1;
      uVar30 = SUB42(param_2,0);
      uVar20 = in(uVar30);
      *puVar53 = uVar20;
      pbVar16 = (byte *)((int)param_3 + unaff_EBP * 2 + 0x69d00040);
      *pbVar16 = *pbVar16 + cVar26;
      cVar10 = (char)(iVar21 + 5);
      uVar27 = (undefined3)((uint)(iVar21 + 5) >> 8);
      cVar9 = cVar10 + cVar32;
      puVar18 = (uint *)CONCAT31(uVar27,cVar9);
    } while (SCARRY1(cVar10,cVar32) == cVar9 < '\0');
    pcVar25 = unaff_ESI + 0x7e64012c + (int)unaff_EDI;
    *pcVar25 = *pcVar25 + cVar32;
    cVar2 = *pcVar25;
    cVar10 = *pcVar25;
    uVar20 = *puVar18;
    *puVar18 = *puVar18 << 1 | (uint)((int)uVar20 < 0);
    if (cVar10 != '\0' && ((int)uVar20 < 0 != (int)*puVar18 < 0) == cVar2 < '\0') break;
    uVar20 = in(uVar30);
    *unaff_EDI = uVar20;
    unaff_EDI = puVar53 + 2;
    in_stack_ffffffe8 = (uint *)register0x00000010;
  }
  (&stack0x00000000)[unaff_EBP * 2] = (&stack0x00000000)[unaff_EBP * 2] + (char)param_3;
  pbVar16 = (byte *)(unaff_ESI + 4);
  out(*(undefined4 *)unaff_ESI,uVar30);
  piVar22 = (int *)segment(in_SS,(short)unaff_EBP + 0x52);
  lVar6 = (longlong)*piVar22 * 0x65757165;
  ppuVar49 = (undefined1 **)lVar6;
  bVar15 = (byte)param_2;
  if ((int)ppuVar49 != lVar6) {
    *pbVar16 = (*pbVar16 - cVar26) - ((int)ppuVar49 != lVar6);
    in_ES = 0x40;
    uVar20 = CONCAT31(uVar27,cVar9 + -1) | 0x6c;
    out(*(undefined4 *)pbVar16,uVar30);
    piVar22 = (int *)segment(in_SS,(short)lVar6 + 0x52);
    lVar6 = (longlong)*piVar22 * 0x65757165;
    ppuVar49 = (undefined1 **)lVar6;
    pbVar16 = (byte *)(unaff_ESI + 8);
    puVar53 = unaff_EDI;
    if ((int)ppuVar49 == lVar6) goto code_r0x012c369a;
    puVar17 = (uint *)CONCAT31((int3)((uVar20 ^ 0x3384012c) >> 8),(char)(uVar20 ^ 0x3384012c) + -1);
    puVar18 = (uint *)((int)puVar17 + *puVar17);
    if (!SCARRY4((int)puVar17,*puVar17)) {
      pbVar16 = ppuVar49[0x1d];
    }
    if (CARRY4((uint)puVar17,*puVar17)) {
      out(*(undefined4 *)pbVar16,uVar30);
      piVar22 = (int *)segment(in_SS,(short)lVar6 + 0x52);
      ppuVar49 = (undefined1 **)((longlong)*piVar22 * 0x6f707365);
      bVar54 = (longlong)(int)ppuVar49 != (longlong)*piVar22 * 0x6f707365;
      goto code_r0x012c36b7;
    }
    pcVar50 = (char *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
    *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18;
    cVar9 = cRam00012c36;
    uVar27 = (undefined3)((uint)puVar18 >> 8);
    pcVar25 = (char *)CONCAT31(uVar27,cRam00012c36);
    *pcVar25 = *pcVar25 + cRam00012c36;
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    cVar9 = cVar9 * '\x02' + -1;
    pcVar25 = (char *)CONCAT31(uVar27,cVar9);
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    *pcVar25 = *pcVar25 + cVar9;
    pbVar16 = (byte *)(pcVar50 + 1);
    cVar9 = *pcVar50;
    cVar10 = cVar9 + -1;
    puVar18 = (uint *)CONCAT31(uVar27,cVar10);
    *(byte *)puVar18 = ((byte)*puVar18 - cVar10) - (cVar9 == '\0');
    *(byte *)puVar18 = (byte)*puVar18 + cVar10;
  }
  else {
    puVar53 = puVar53 + 2;
    uVar20 = in(uVar30);
    *unaff_EDI = uVar20;
  }
  while( true ) {
    while( true ) {
      do {
        pbVar19 = (byte *)(((uint)((int)puVar18 + 1) ^ 0x2c) + (int)unaff_EBX);
        cVar10 = (char)((uint)pbVar19 >> 8);
        cVar9 = (char)pbVar19 + cVar10;
        iVar21 = CONCAT31((int3)((uint)pbVar19 >> 8),cVar9);
        *(char *)(iVar21 + 0x6d) = *(char *)(iVar21 + 0x6d) + cVar10;
        *(char *)(iVar21 + 0x6e) = *(char *)(iVar21 + 0x6e) + cVar32;
        *(char *)(iVar21 + 0x6f) = *(char *)(iVar21 + 0x6f) + cVar33;
        pcVar25 = (char *)((int)ppuVar49 * 3 + 0x40);
        *pcVar25 = *pcVar25 + cVar33;
        *(char *)(iVar21 + 0x74004070) = *(char *)(iVar21 + 0x74004070) + cVar9 + '\x03';
        uVar20 = in(uVar30);
        *puVar53 = uVar20;
        uVar20 = iVar21 + 4;
        pbVar19 = (byte *)((int)param_3 + (int)ppuVar49 * 2 + 0x69d00040);
        *pbVar19 = *pbVar19 + cVar26;
        puVar53 = puVar53 + 1;
code_r0x012c369a:
        cVar10 = (char)(uVar20 + 1);
        uVar27 = (undefined3)(uVar20 + 1 >> 8);
        cVar9 = cVar10 + cVar32;
        puVar18 = (uint *)CONCAT31(uVar27,cVar9);
      } while (SCARRY1(cVar10,cVar32) == cVar9 < '\0');
      *(byte *)((int)puVar18 + 0x3f) = *(byte *)((int)puVar18 + 0x3f) + bVar15;
      cVar10 = cVar9 + -1;
      pcVar25 = (char *)CONCAT31(uVar27,cVar10);
      unaff_EDI = puVar53;
      if (cVar10 != '\0' && '\0' < cVar9) break;
      param_3 = (uint *)((int)param_3 + -1);
      if (param_3 != (uint *)0x0 && cVar10 != '\0') {
        ppuVar49 = (undefined1 **)((int)ppuVar49 + 1);
        pbVar19 = (byte *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
        *pcVar25 = *pcVar25 + cVar10;
        *pcVar25 = *pcVar25 + cVar10;
        iVar21 = CONCAT31(uVar27,cVar10 + *pcVar25) + -1;
        bVar12 = 9 < ((byte)iVar21 & 0xf) | in_AF;
        uVar20 = CONCAT31((int3)((uint)iVar21 >> 8),(byte)iVar21 + bVar12 * '\x06') & 0xffffff0f;
        cVar9 = (char)uVar20;
        cVar10 = (char)((uint)iVar21 >> 8) + bVar12;
        uVar27 = (undefined3)(CONCAT22((short)(uVar20 >> 0x10),CONCAT11(cVar10,cVar9)) >> 8);
        bVar11 = cVar9 - 1;
        pcVar25 = (char *)CONCAT31(uVar27,bVar11);
        *pcVar25 = *pcVar25 + bVar11;
        *pcVar25 = *pcVar25 + bVar11;
        *pcVar25 = *pcVar25 + bVar11;
        *pcVar25 = *pcVar25 + bVar11;
        in_stack_ffffffe8 = (uint *)&stack0xffffffec;
        in_AF = 9 < (bVar11 & 0xf) | bVar12;
        uVar20 = CONCAT31(uVar27,bVar11 + in_AF * '\x06') & 0xffffff0f;
        cVar9 = (char)uVar20;
        uVar27 = (undefined3)(CONCAT22((short)(uVar20 >> 0x10),CONCAT11(cVar10 + in_AF,cVar9)) >> 8)
        ;
        piVar22 = (int *)CONCAT31(uVar27,cVar9 + -1);
        if ((byte)((uint)param_3 >> 8) < *(byte *)((int)param_3 + (int)piVar22)) {
          cVar10 = cVar9 + -2;
          pcVar25 = (char *)CONCAT31(uVar27,cVar10);
          *pcVar25 = *pcVar25 + cVar10;
          *pcVar25 = *pcVar25 + cVar10;
          *pcVar25 = *pcVar25 + cVar10;
          *pcVar25 = *pcVar25 + cVar10;
          bVar12 = cVar9 - 3;
          puVar18 = (uint *)CONCAT31(uVar27,bVar12);
          *(byte *)puVar18 = (byte)*puVar18 ^ bVar12;
          bVar54 = CARRY1((byte)*puVar18,bVar12);
          *(byte *)puVar18 = (byte)*puVar18 + bVar12;
          in_stack_ffffffe8 = (uint *)&stack0xffffffec;
          goto code_r0x012c3718;
        }
        puVar18 = (uint *)(*piVar22 * 0x4069d0);
        goto code_r0x012c3747;
      }
      puVar18 = (uint *)(pcVar25 + 1);
    }
    cVar9 = cVar10 + cVar33;
    puVar18 = (uint *)CONCAT31(uVar27,cVar9);
    if (cVar9 != '\0' && SCARRY1(cVar10,cVar33) == cVar9 < '\0') break;
    uVar20 = in(uVar30);
    *puVar53 = uVar20;
    puVar53 = puVar53 + 1;
    in_stack_ffffffe8 = (uint *)ppuVar49;
  }
  bVar54 = CARRY1((byte)pbRam69676f6c,(byte)param_3);
  pbRam69676f6c._0_1_ = (byte)pbRam69676f6c + (byte)param_3;
  pbVar19 = pbVar16 + 1;
  out(*pbVar16,uVar30);
  if (!bVar54) goto code_r0x012c3726;
  out(*(undefined4 *)pbVar19,uVar30);
  pbVar16 = pbVar19;
code_r0x012c36b7:
  pbVar51 = pbVar16 + 5;
  out(pbVar16[4],uVar30);
  pbVar19 = pbVar51;
  puVar53 = unaff_EDI;
  if (!bVar54) goto code_r0x012c371f;
  *pbVar51 = 0;
  *unaff_EDI = (uint)(*unaff_EDI + (int)puVar18);
  puVar18 = (uint *)((uint)puVar18 | 0x69676f6c);
  pbVar19 = pbVar16 + 6;
  out(*pbVar51,uVar30);
  puStack_38 = param_2;
  goto code_r0x012c373b;
code_r0x012c3747:
  pbVar16 = (byte *)((int)puVar18 + 0x7d);
  *pbVar16 = *pbVar16 + cVar26;
  uVar20 = *puVar18;
  *puVar18 = *puVar18 << 1 | (uint)((int)uVar20 < 0);
  bVar12 = (byte)((uint)unaff_EBX >> 8);
  if (*pbVar16 == 0 || ((int)uVar20 < 0 != (int)*puVar18 < 0) != (char)*pbVar16 < '\0')
  goto code_r0x012c3720;
  cVar9 = (char)puVar18;
  uVar28 = (uint3)((uint)puVar18 >> 8);
  bVar11 = cVar9 + bVar12;
  puVar18 = (uint *)CONCAT31(uVar28,bVar11);
  if (bVar11 != 0 && SCARRY1(cVar9,bVar12) == (char)bVar11 < '\0') {
    bVar29 = (byte)param_3;
    *pbVar19 = *pbVar19 + bVar29;
    *(byte *)puVar18 = (byte)*puVar18 + bVar11;
    *(byte *)puVar18 = (byte)*puVar18 + bVar11;
    *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar11;
    *(byte *)puVar18 = (byte)*puVar18 + bVar11;
    bVar13 = bVar11 + bVar29 + *(char *)CONCAT31(uVar28,bVar11 + bVar29) + CARRY1(bVar11,bVar29);
    pbVar16 = (byte *)CONCAT31(uVar28,bVar13);
    bVar11 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar13;
    cVar9 = bVar13 - CARRY1(bVar11,bVar13);
    pcVar25 = (char *)CONCAT31(uVar28,cVar9);
    *pcVar25 = *pcVar25 + cVar9;
    ppuVar49 = apuStack_4032;
    apuStack_4032[0] = &stack0xffffffe4;
    puVar23 = (undefined1 *)((uint)uVar28 << 8);
    *puVar23 = *puVar23;
    *puVar23 = *puVar23;
    *puVar23 = *puVar23;
    *puVar23 = *puVar23;
    *puVar23 = *puVar23;
    cVar9 = bVar29 + *(char *)CONCAT31(uVar28,bVar29);
    pcVar25 = (char *)CONCAT31(uVar28,cVar9);
    *pcVar25 = *pcVar25 + cVar9;
    puVar18 = (uint *)(pcVar25 + 0x646f6346);
    goto code_r0x012c378c;
  }
  puVar53 = unaff_EDI + 1;
  uVar20 = in(uVar30);
  *unaff_EDI = uVar20;
  puStack_38 = unaff_EDI;
  pbStack_34 = pbVar19;
  puStack_30 = (uint *)ppuVar49;
  puStack_2c = &stack0xffffffe8;
  puStack_28 = unaff_EBX;
  puStack_24 = param_2;
code_r0x012c3726:
  while( true ) {
    *(byte *)((int)puVar18 + 0x6e) = *(byte *)((int)puVar18 + 0x6e) + (char)unaff_EBX;
    cVar9 = (char)((uint)unaff_EBX >> 8);
    *(byte *)((int)puVar18 + 0x6f) = *(byte *)((int)puVar18 + 0x6f) + cVar9;
    pcVar25 = (char *)((int)ppuVar49 * 3 + 0x40);
    *pcVar25 = *pcVar25 + cVar9;
    *(byte *)(puVar18 + 0x1d00101c) = (byte)puVar18[0x1d00101c] + (char)puVar18 + '\x03';
    unaff_EDI = puVar53 + 1;
    uVar20 = in(uVar30);
    *puVar53 = uVar20;
    puVar18 = puVar18 + 1;
code_r0x012c373b:
    pbVar16 = (byte *)((int)param_3 + (int)ppuVar49 * 2 + 0x69d00040);
    *pbVar16 = *pbVar16 + cVar26;
    bVar12 = (byte)(byte *)((int)puVar18 + 1);
    bVar11 = (byte)unaff_EBX;
    bVar54 = CARRY1(bVar12,bVar11);
    puVar18 = (uint *)CONCAT31((int3)((uint)((int)puVar18 + 1) >> 8),bVar12 + bVar11);
    if (SCARRY1(bVar12,bVar11) != (char)(bVar12 + bVar11) < '\0') break;
code_r0x012c3718:
    unaff_EBX = (uint *)CONCAT31((int3)((uint)unaff_EBX >> 8),
                                 ((char)unaff_EBX - (char)((uint)unaff_EBX >> 8)) - bVar54);
    *(byte *)puVar18 = (byte)*puVar18 << 1 | (char)(byte)*puVar18 < '\0';
    puVar53 = unaff_EDI;
code_r0x012c371f:
    cVar9 = (char)((uint)puVar18 >> 8);
    puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),(char)puVar18 + cVar9);
    puStack_38 = (uint *)0x40;
    *(byte *)((int)puVar18 + 0x6d) = *(byte *)((int)puVar18 + 0x6d) + cVar9;
  }
  goto code_r0x012c3747;
code_r0x012c3720:
  param_3 = (uint *)((int)param_3 + -1);
  if (param_3 == (uint *)0x0 || *pbVar16 == 0) {
    puVar18 = (uint *)((int)puVar18 + 1);
    puVar53 = unaff_EDI;
    goto code_r0x012c371f;
  }
code_r0x012c378c:
  uVar28 = (uint3)((uint)puVar18 >> 8);
  bVar14 = (char)puVar18 + *(byte *)(in_GS_OFFSET + (int)puVar18);
  pbVar16 = (byte *)CONCAT31(uVar28,bVar14);
  bVar11 = *pbVar16;
  *pbVar16 = *pbVar16 + bVar14;
  bVar13 = *pbVar16;
  bVar29 = *pbVar16;
  *pbVar16 = bVar29 + bVar14 + CARRY1(bVar11,bVar14);
  *pbVar16 = *pbVar16 + bVar14 +
             (CARRY1(bVar13,bVar14) || CARRY1(bVar29 + bVar14,CARRY1(bVar11,bVar14)));
  bVar11 = *pbVar16;
  *pbVar16 = *pbVar16 + bVar14;
  uVar48 = (ushort)ppuVar49;
  uVar34 = (undefined2)((uint)unaff_EBX >> 0x10);
  ppuVar8 = (uint **)ppuVar49;
  if (SCARRY1(bVar11,bVar14)) {
    puVar18 = (uint *)((uint)uVar28 << 8);
    pbVar51 = pbVar19;
code_r0x012c3802:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar23 = (undefined1 *)((uint)puVar18 & 0xffffff00);
    *puVar23 = *puVar23;
    pbVar51[0x74] = pbVar51[0x74];
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    puVar1 = (ushort *)((int)ppuVar49 + 0x49);
    sVar35 = ((ushort)apuStack_4032 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    bVar29 = *(byte *)((int)in_FS_OFFSET + (int)puVar23);
    uVar27 = (undefined3)((uint)puVar23 >> 8);
    pbVar16 = (byte *)CONCAT31(uVar27,bVar29);
    bVar11 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar29;
    *pbVar16 = *pbVar16 + bVar29 + CARRY1(bVar11,bVar29);
    *pbVar16 = *pbVar16 - bVar29;
    bVar54 = CARRY1(*pbVar16,bVar29);
    *pbVar16 = *pbVar16 + bVar29;
    pbVar16 = pbVar51 + 0x74;
    bVar11 = *pbVar16;
    bVar14 = bVar29 + *pbVar16;
    bVar13 = bVar14 + bVar54;
    puVar18 = (uint *)CONCAT31(uVar27,bVar13);
    if (CARRY1(bVar29,*pbVar16) || CARRY1(bVar14,bVar54)) {
      pbVar16 = (byte *)((int)puVar18 + (int)unaff_EBX);
      puStack_38 = in_stack_ffffffe8;
code_r0x012c3878:
      pbVar51 = (byte *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
      unaff_EBX = (uint *)CONCAT22(uVar34,CONCAT11(bVar12 * '\x02',(char)unaff_EBX));
      in_AF = 9 < ((byte)pbVar16 & 0xf) | in_AF;
      uVar20 = CONCAT31((int3)((uint)pbVar16 >> 8),(byte)pbVar16 + in_AF * -6) & 0xffffff0f;
      cVar9 = (char)uVar20;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
      bVar15 = cVar9 - 1;
      puVar18 = (uint *)CONCAT31((int3)(CONCAT22((short)(uVar20 >> 0x10),
                                                 CONCAT11((char)((uint)pbVar16 >> 8) - in_AF,cVar9))
                                       >> 8),bVar15);
      *puVar18 = *puVar18 | (uint)puVar18;
      *(byte *)puVar18 = (byte)*puVar18 + bVar15;
      *(byte *)puVar18 = (byte)*puVar18 + bVar15;
      puVar53 = puVar18 + 0x18c10000;
      bVar55 = CARRY1((byte)*puVar53,bVar15);
      bVar59 = SCARRY1((byte)*puVar53,bVar15);
      *(byte *)puVar53 = (byte)*puVar53 + bVar15;
      bVar57 = (char)(byte)*puVar53 < '\0';
      bVar54 = (byte)*puVar53 == 0;
      bVar56 = (POPCOUNT((byte)*puVar53) & 1U) == 0;
      ppuVar8 = &puStack_4046;
      puStack_4046 = (uint *)ppuVar49;
      puStack_4042 = param_2;
code_r0x012c389e:
      ppuVar49 = (undefined1 **)ppuVar8;
      pbVar16 = pbVar51 + (uint)bVar58 * -8 + 4;
      out(*(undefined4 *)pbVar51,uVar30);
      puVar60 = (uint *)((uint)(in_NT & 1) * 0x4000 | (uint)bVar59 * 0x800 | (uint)bVar58 * 0x400 |
                         (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar57 * 0x80
                         | (uint)bVar54 * 0x40 | (uint)(in_AF & 1) * 0x10 | (uint)bVar56 * 4 |
                         (uint)bVar55 | (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000
                         | (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000);
      uVar20 = *puVar18;
      bVar12 = (byte)puVar18;
      bVar15 = (byte)*puVar18 + bVar12;
      *(byte *)puVar18 = bVar15 + bVar55;
      puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),
                                 bVar12 + (CARRY1((byte)uVar20,bVar12) || CARRY1(bVar15,bVar55)));
      cVar9 = (char)((uint)unaff_EBX >> 8) * '\x02';
      unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),CONCAT11(cVar9,(char)unaff_EBX))
      ;
      puVar17 = unaff_EBX;
      pbVar51 = pbVar16;
      puVar53 = puStack_38;
      puStack_38 = puVar60;
      if (param_3 == (uint *)0x1 || cVar9 == '\0') goto code_r0x012c38ab;
code_r0x012c38ea:
      unaff_EBX = puVar17;
      puStack_3c = (uint *)&UNK_012c38ed;
      uVar24 = (**(code **)((int)puVar18 * 3))();
      bVar15 = (char)uVar24 - 1;
      pcVar25 = (char *)CONCAT31((int3)((uint)uVar24 >> 8),bVar15);
      pcVar25[0x2c] = pcVar25[0x2c] ^ bVar15;
      *extraout_ECX_00 = (uint)(*extraout_ECX_00 + (int)extraout_ECX_00);
      *pcVar25 = *pcVar25 + bVar15;
      *pcVar25 = *pcVar25 + bVar15;
      *pcVar25 = *pcVar25 + bVar15;
      *(byte *)unaff_EBX = (byte)*unaff_EBX;
      param_3 = extraout_ECX_00;
      param_2 = extraout_EDX_00;
      if ((byte)*unaff_EBX == 0) goto code_r0x012c3972;
      puVar1 = (ushort *)((int)puStack_4056 + 0x49);
      sVar35 = ((ushort)&puStack_403e & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      cVar9 = (char)puStack_4042;
      param_3 = puStack_4046;
      pbVar51 = pbStack_405a;
      in_ES = uStack_4062;
      goto code_r0x012c3907;
    }
    puVar1 = (ushort *)((int)ppuVar49 + 0x49);
    *puVar1 = *puVar1 + (ushort)(0 < (short)-(*puVar1 & 3)) * -(*puVar1 & 3);
    puVar53 = puStack_38;
    puVar17 = puStack_3c;
    if (SCARRY1(bVar29,bVar11) != SCARRY1(bVar14,bVar54)) {
      *(byte *)puVar18 = (byte)*puVar18;
      bVar55 = 0x9c < bVar13;
      bVar59 = SCARRY1(bVar13,'c');
      cVar9 = bVar13 + 99;
      puVar18 = (uint *)CONCAT31(uVar27,cVar9);
      bVar57 = cVar9 < '\0';
      bVar54 = cVar9 == '\0';
      bVar56 = (POPCOUNT(cVar9) & 1U) == 0;
      goto code_r0x012c389e;
    }
code_r0x012c3834:
    puStack_3c = puVar17;
    bVar57 = (char)bVar13 < '\0';
    bVar56 = (POPCOUNT(bVar13) & 1U) == 0;
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    if ((longlong)(int)&puStack_403e != (longlong)(int)ppuVar49[0x19] * 0x53100002) {
code_r0x012c38b7:
      pbVar16 = (byte *)((int)puVar18 + 0x65090001);
      bVar15 = *pbVar16;
      *pbVar16 = *pbVar16 + (byte)puVar18;
      bVar55 = false;
      puStack_404a = param_2;
      puStack_38 = unaff_EBX;
      if (CARRY1(bVar15,(byte)puVar18)) goto code_r0x012c3931;
code_r0x012c38bf:
      out(*(undefined4 *)pbVar51,uVar30);
      puStack_404a = param_2;
      puStack_404e = unaff_EBX;
      puStack_4056 = (uint *)ppuVar49;
      pbVar51 = pbVar51 + 4;
      puStack_38 = unaff_EBX;
      goto code_r0x012c38c0;
    }
    bVar55 = (longlong)(int)&puStack_403e != (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x6c756146;
    bVar54 = true;
    puStack_38 = puVar53;
    bVar59 = bVar55;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    if (0 < sVar35) goto code_r0x012c389e;
    if (bVar57) {
      bVar54 = *(byte *)((int)param_3 + (int)puVar18) < (byte)((uint)param_3 >> 8);
      puStack_4042._0_2_ = SUB42(&puStack_403e,0);
      in_ES = puStack_4042._0_2_;
      puStack_4042 = (uint *)&puStack_403e;
      goto code_r0x012c3855;
    }
    puStack_404a = param_2;
    puStack_38 = unaff_EBX;
    if (!bVar55) goto code_r0x012c38bf;
  }
  else {
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    bVar54 = (longlong)(int)&puStack_38 != (longlong)(int)ppuVar49[0x19] * -0x63fffffe;
    bVar11 = *pbVar16;
    bVar13 = *pbVar16;
    *pbVar16 = bVar13 + bVar14 + bVar54;
    bVar14 = bVar14 + (CARRY1(bVar11,bVar14) || CARRY1(bVar13 + bVar14,bVar54));
    *(char *)CONCAT31(uVar28,bVar14) = *(char *)CONCAT31(uVar28,bVar14) + bVar14;
    out(*(undefined4 *)pbVar19,uVar30);
    pbVar16 = pbVar19 + 8;
    out(*(undefined4 *)(pbVar19 + 4),uVar30);
    bVar14 = (bVar14 | pbVar19[0x65]) +
             *(char *)(in_GS_OFFSET + CONCAT31(uVar28,bVar14 | pbVar19[0x65]));
    pbVar51 = (byte *)CONCAT31(uVar28,bVar14);
    bVar11 = *pbVar51;
    *pbVar51 = *pbVar51 + bVar14;
    bVar13 = *pbVar51;
    bVar29 = *pbVar51;
    *pbVar51 = bVar29 + bVar14 + CARRY1(bVar11,bVar14);
    *pbVar51 = (*pbVar51 - bVar14) -
               (CARRY1(bVar13,bVar14) || CARRY1(bVar29 + bVar14,CARRY1(bVar11,bVar14)));
    bVar54 = CARRY1(*pbVar51,bVar14);
    *pbVar51 = *pbVar51 + bVar14;
    bVar11 = bVar14 + 0x46;
    bVar13 = bVar11 + bVar54;
    puVar18 = (uint *)CONCAT31(uVar28,bVar13);
    if (bVar14 < 0xba && !CARRY1(bVar11,bVar54)) {
      out(*(undefined4 *)pbVar16,uVar30);
      pbVar51 = pbVar19 + 0x10;
      out(*(undefined4 *)(pbVar19 + 0xc),uVar30);
      puVar53 = puStack_38;
      puVar17 = unaff_EBX;
      if (SCARRY1(bVar14,'F') != SCARRY1(bVar11,bVar54)) goto code_r0x012c3834;
      puVar1 = (ushort *)((int)param_3 + 0x66);
      sVar35 = (uVar48 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      bVar54 = (longlong)(int)apuStack_4032 != (longlong)(int)ppuVar49[0x19] * -0x37fffffe;
      bVar11 = bVar13 + (byte)*puVar18;
      bVar11 = (bVar11 + bVar54) - (CARRY1(bVar13,(byte)*puVar18) || CARRY1(bVar11,bVar54));
      *(char *)CONCAT31(uVar28,bVar11) = *(char *)CONCAT31(uVar28,bVar11) + bVar11;
      puVar18 = (uint *)CONCAT31(uVar28,bVar11 + 0x46);
      uVar20 = in(uVar30);
      *puStack_38 = uVar20;
      bVar54 = false;
      puVar53 = puStack_38 + 1;
      if (0xb9 < bVar11) {
        bVar11 = bVar11 + 0x46 + (byte)*puVar18;
        puVar18 = (uint *)CONCAT31(uVar28,bVar11);
        uVar20 = *puVar18;
        *(byte *)puVar18 = (byte)*puVar18 + bVar11;
        *(byte *)puVar18 = (byte)*puVar18 + bVar11 + CARRY1((byte)uVar20,bVar11);
        *(byte *)puVar18 = (byte)*puVar18 & bVar11;
        uVar31 = *puVar18;
        *(byte *)puVar18 = (byte)*puVar18 + bVar11;
        bVar54 = SCARRY4((int)pbVar51,1);
        puVar53 = puStack_38 + 2;
        uVar20 = in(uVar30);
        puStack_38[1] = uVar20;
        if (CARRY1((byte)uVar31,bVar11)) {
          pbVar51 = pbVar19 + 0x11;
          in_stack_ffffffe8 = unaff_EBX;
          puVar53 = unaff_EBX;
          puStack_38 = unaff_EBX;
          if (!bVar54) goto code_r0x012c3802;
        }
        else {
code_r0x012c3865:
          puVar18 = (uint *)((int)puVar18 + -1);
        }
        in_AF = 9 < ((byte)puVar18 & 0xf) | in_AF;
        uVar20 = CONCAT31((int3)((uint)puVar18 >> 8),(byte)puVar18 + in_AF * '\x06') & 0xffffff0f;
        cVar9 = (char)uVar20;
        uVar27 = (undefined3)
                 (CONCAT22((short)(uVar20 >> 0x10),
                           CONCAT11((char)((uint)puVar18 >> 8) + in_AF,cVar9)) >> 8);
        cVar9 = cVar9 + -1;
        pbStack_403a = (byte *)CONCAT31(uVar27,cVar9);
        bVar58 = 1;
        *pbStack_403a = *pbStack_403a << 1 | (char)*pbStack_403a < '\0';
        pbVar16 = (byte *)CONCAT31(uVar27,cVar9);
        puStack_38 = puVar53;
        puStack_403e = unaff_EBX;
        goto code_r0x012c3878;
      }
code_r0x012c3855:
      pbVar16 = (byte *)((int)unaff_EBX + 0x65);
      bVar11 = *pbVar16;
      bVar13 = *pbVar16;
      *pbVar16 = bVar13 + bVar15 + bVar54;
      if (CARRY1(bVar11,bVar15) || CARRY1(bVar13 + bVar15,bVar54)) {
        *(int *)((int)puVar18 * 3) = (int)(*(int *)((int)puVar18 * 3) + (int)param_3);
        puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),(char)puVar18 + -1);
      }
      else {
        if (*pbVar16 == 0) goto code_r0x012c38b7;
        if ((char)*pbVar16 < '\0') goto code_r0x012c3865;
      }
      *puVar18 = *puVar18 | (uint)puVar18;
      bVar11 = (byte)puVar18;
      *(byte *)puVar18 = (byte)*puVar18 + bVar11;
      *(byte *)puVar18 = (byte)*puVar18 + bVar11;
      pbVar16 = (byte *)((int)puVar18 + 0x6d030002);
      bVar15 = *pbVar16;
      *pbVar16 = *pbVar16 + bVar11;
      puVar17 = puVar53;
      puStack_38 = unaff_EBX;
      if (!CARRY1(bVar15,bVar11)) goto code_r0x012c394a;
      ppuVar49 = (undefined1 **)&stack0x00003fda;
      puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),CARRY1(bVar12,bVar12) + '@');
      puVar17 = (uint *)CONCAT22(uVar34,CONCAT11(bVar12 * '\x02',(char)unaff_EBX));
      goto code_r0x012c38ea;
    }
code_r0x012c38ab:
    puStack_3c = (uint *)&UNK_012c38b2;
    puVar18 = (uint *)func_0x0a2d64f1(CONCAT31((int3)((uint)puVar18 >> 8),(char)puVar18 + -1));
    cVar9 = (char)puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + cVar9;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    *(byte *)puVar18 = (byte)*puVar18 + cVar9;
    *(byte *)puVar18 = (byte)*puVar18 + cVar9;
    *(byte *)extraout_ECX = (byte)*extraout_ECX;
    bVar55 = false;
    *(uint *)((int)ppuVar49 + 0x72) = *(uint *)((int)ppuVar49 + 0x72) | (uint)&puStack_403e;
    param_3 = extraout_ECX;
    puStack_404a = extraout_EDX;
    puStack_404e = unaff_EBX;
    puStack_4056 = (uint *)ppuVar49;
    pbVar51 = pbVar16;
code_r0x012c38c0:
    cVar9 = (char)puVar18;
    if (!bVar55) {
      out(*(undefined4 *)pbVar51,(short)puStack_404a);
                    /* WARNING: Bad instruction - Truncating control flow here */
      halt_baddata();
    }
code_r0x012c3907:
    *(byte *)puStack_404e = (byte)*puStack_404e + cVar9 + (char)puStack_404a[0x804b0e];
    *(byte *)puStack_404e = (byte)*puStack_404e - 0x16;
    puVar53 = (uint *)uRam310130ea;
    cVar9 = cRam310130e9 + -0x17 + *(char *)CONCAT31(0x310130,cRam310130e9 + -0x17);
    cVar9 = cVar9 + *(char *)CONCAT31(0x310130,cVar9);
    puVar18 = (uint *)CONCAT31(0x310130,cVar9);
    *puVar18 = (uint)(*puVar18 + (int)puVar18);
    *(byte *)puVar18 = (byte)*puVar18 + cVar9;
    *(byte *)puVar18 = (byte)*puVar18 + cVar9;
    unaff_EBX = puStack_404e;
    ppuVar49 = (undefined1 **)puStack_4056;
  }
code_r0x012c3931:
  do {
    cVar9 = (char)puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + cVar9;
    *(byte *)((int)puVar18 + -0x6ffed3c7) =
         *(byte *)((int)puVar18 + -0x6ffed3c7) + (char)puStack_404a;
    param_2 = (uint *)CONCAT31((int3)((uint)puStack_404a >> 8),0x39);
    uVar27 = (undefined3)((uint)puVar18 >> 8);
    bVar15 = cVar9 - 1;
    puVar18 = (uint *)CONCAT31(uVar27,bVar15);
    *(byte *)puVar18 = (byte)*puVar18 + bVar15;
    *(byte *)puVar18 = (byte)*puVar18 + bVar15;
    *(byte *)puVar18 = (byte)*puVar18 + bVar15;
    uVar20 = *puVar18;
    *(byte *)puVar18 = (byte)*puVar18 + bVar15;
    puVar17 = puVar53;
    if ((char)(byte)*puVar18 < '\0') {
      puVar18 = (uint *)CONCAT31(uVar27,cVar9 + '{' + CARRY1((byte)uVar20,bVar15));
    }
    else {
code_r0x012c394a:
      cVar9 = (char)puVar18 + -1;
      pcVar25 = (char *)CONCAT31((int3)((uint)puVar18 >> 8),cVar9);
      *pcVar25 = *pcVar25 + cVar9;
      pcVar25[-0x27ff2efe] = pcVar25[-0x27ff2efe] + (char)((uint)param_2 >> 8);
      cVar26 = (char)((uint)puVar18 >> 8);
      bVar15 = cVar9 + cVar26;
      bVar12 = (byte)param_3;
      iVar21 = CONCAT22((short)((uint)puVar18 >> 0x10),CONCAT11(cVar26 + bVar12,bVar15));
      if (SCARRY1(cVar26,bVar12) != (char)(cVar26 + bVar12) < '\0') {
        uVar27 = (undefined3)((uint)iVar21 >> 8);
        puVar18 = (uint *)CONCAT31(uVar27,bVar15 + bVar12 +
                                          *(char *)CONCAT31(uVar27,bVar15 + bVar12) +
                                          CARRY1(bVar15,bVar12));
        puStack_404a = param_2;
        break;
      }
      *(char *)(iVar21 + 0x6d) = *(char *)(iVar21 + 0x6d) + (char)unaff_EBX;
      cVar9 = (char)((uint)unaff_EBX >> 8);
      *(char *)(iVar21 + 0x6e) = *(char *)(iVar21 + 0x6e) + cVar9;
      pcVar25 = (char *)(iVar21 + 2);
      pcVar50 = (char *)((int)ppuVar49 * 3 + 0x40);
      *pcVar50 = *pcVar50 + cVar9;
      *(char *)(iVar21 + 0x7400406f) = *(char *)(iVar21 + 0x7400406f) + (char)pcVar25;
      puVar53 = puVar17 + (uint)bVar58 * -2 + 1;
      uVar20 = in((short)param_2);
      *puVar17 = uVar20;
      uStack_4062 = in_ES;
code_r0x012c3972:
      pbVar16 = (byte *)((int)param_3 + (int)ppuVar49 * 2 + 0x69d00040);
      *pbVar16 = *pbVar16 + (char)((uint)param_2 >> 8);
      cVar9 = (char)(pcVar25 + 2) + (char)param_2;
      puVar18 = (uint *)CONCAT31((int3)((uint)(pcVar25 + 2) >> 8),cVar9);
      in_ES = uStack_4062;
      if ((POPCOUNT(cVar9) & 1U) != 0) goto code_r0x012c39c1;
    }
    (&stack0x00004014)[(int)puVar53 * 2] =
         (&stack0x00004014)[(int)puVar53 * 2] + (char)((uint)param_2 >> 8);
    (&stack0x00003fd2)[(int)puVar53 * 2] = (&stack0x00003fd2)[(int)puVar53 * 2] + (char)param_2;
    puStack_404a = (uint *)((int)param_2 + 1);
    pbVar16 = (byte *)((int)puVar18 + -0x59);
    *pbVar16 = *pbVar16 + (char)puVar18;
    *puVar18 = *puVar18 << 1 | (uint)((int)*puVar18 < 0);
  } while ((char)*pbVar16 < '\0');
  *puVar18 = *puVar18 << 1 | (uint)((int)*puVar18 < 0);
  bVar15 = (byte)puVar18;
  *(byte *)puVar18 = (byte)*puVar18 + bVar15;
  *(byte *)puVar18 = (byte)*puVar18 + bVar15;
  *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar15;
  *(byte *)puVar18 = (byte)*puVar18 + bVar15;
  bVar12 = (byte)param_3;
  uVar27 = (undefined3)((uint)puVar18 >> 8);
  bVar15 = bVar15 + bVar12 + *(char *)CONCAT31(uVar27,bVar15 + bVar12) + CARRY1(bVar15,bVar12);
  pbVar16 = (byte *)CONCAT31(uVar27,bVar15);
  *pbVar16 = *pbVar16 ^ bVar15;
  *pbVar16 = *pbVar16 + bVar15;
  apuStack_4c[0] = &stack0x00003fca;
  pbVar16 = pbVar16 + 1;
  bVar15 = (byte)pbVar16;
  *pbVar16 = *pbVar16 + bVar15;
  uVar27 = (undefined3)((uint)pbVar16 >> 8);
  puVar18 = (uint *)(CONCAT31(uVar27,bVar15 + bVar12 + *(char *)CONCAT31(uVar27,bVar15 + bVar12) +
                                     CARRY1(bVar15,bVar12)) + -1);
  bVar15 = (byte)puVar18;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar15;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar15;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar15;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar15;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar12;
  *(byte *)puVar18 = *(byte *)puVar18 + bVar15;
  ppuVar49 = apuStack_4c;
  *(byte *)puVar18 = *(byte *)puVar18 ^ bVar15;
  param_2 = puStack_404a;
code_r0x012c39c1:
  *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18;
  pbVar16 = (byte *)((int)puVar18 + 0x646f6346);
  uVar27 = (undefined3)((uint)pbVar16 >> 8);
  bVar12 = (char)pbVar16 + pbVar16[in_GS_OFFSET];
  pbVar16 = (byte *)CONCAT31(uVar27,bVar12);
  bVar15 = *pbVar16;
  *pbVar16 = *pbVar16 + bVar12;
  *pbVar16 = *pbVar16 + bVar12 + CARRY1(bVar15,bVar12);
  pcVar25 = (char *)CONCAT31(uVar27,bVar12);
  cVar9 = *pcVar25;
  *pcVar25 = *pcVar25 + bVar12;
  bVar15 = (byte)param_3;
  uVar48 = (ushort)ppuVar49;
  if (SCARRY1(cVar9,bVar12)) {
    puVar18 = (uint *)CONCAT31(uVar27,bVar12 + *(char *)((int)in_FS_OFFSET + (int)pcVar25) + bVar15)
    ;
code_r0x012c3a3e:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar40 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * -0x37fffffe);
    pbVar16 = (byte *)(CONCAT31((int3)((uint)puVar18 >> 8),
                                (char)puVar18 + (byte)*puVar18 +
                                ((longlong)(int)puVar40 !=
                                (longlong)(int)ppuVar49[0x19] * -0x37fffffe)) + -1);
    *pbVar16 = *pbVar16 + (char)pbVar16;
    *pbVar16 = *pbVar16 + bVar15;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    bVar54 = pbVar51 == (byte *)0xffffffff;
    pbVar51 = (byte *)0x0;
    if (bVar54) {
code_r0x012c3ac5:
      unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                   CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
      piVar22 = (int *)((int)pbVar16 * 3 + 0x2c);
      *piVar22 = (int)(*piVar22 + (int)param_2);
      *param_3 = (uint)(*param_3 + (int)param_3);
      cVar9 = (char)pbVar16;
      *pbVar16 = *pbVar16 + cVar9;
      *pbVar16 = *pbVar16 + cVar9;
      *pbVar16 = *pbVar16 + cVar9;
      *pbVar16 = *pbVar16;
      puVar23 = (undefined1 *)puVar40;
code_r0x012c3ad9:
      bVar15 = (byte)pbVar16;
      bVar59 = 0x9c < bVar15;
      cVar9 = bVar15 + 99;
      puVar18 = (uint *)CONCAT31((int3)((uint)pbVar16 >> 8),cVar9);
      bVar55 = cVar9 < '\0';
      bVar57 = cVar9 == '\0';
      bVar54 = (POPCOUNT(cVar9) & 1U) == 0;
      bVar56 = SCARRY1(bVar15,'c');
    }
    else {
      puStack_405e = (uint *)*puVar40;
      iVar52 = puVar40[1];
      ppuVar49 = (undefined1 **)puVar40[2];
      unaff_EBX = (uint *)puVar40[4];
      param_2 = (uint *)puVar40[5];
      param_3 = (uint *)puVar40[6];
      iVar21 = puVar40[7];
      puVar1 = (ushort *)((int)ppuVar49 + 0x49);
      sVar35 = ((ushort)(puVar40 + 8) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      bVar12 = (char)iVar21 + *(char *)((int)in_FS_OFFSET + iVar21);
      pbVar16 = (byte *)CONCAT31((int3)((uint)iVar21 >> 8),bVar12);
      bVar15 = *pbVar16;
      *pbVar16 = *pbVar16 + bVar12;
      *pbVar16 = *pbVar16 + bVar12 + CARRY1(bVar15,bVar12);
      *pbVar16 = *pbVar16 + bVar12;
      *(byte *)param_2 = (byte)*param_2 + (char)param_2;
      uVar20 = iVar52 + 1;
      bVar55 = (int)uVar20 < 0;
      bVar11 = POPCOUNT(uVar20 & 0xff);
      pbVar51 = (byte *)0x0;
      puVar23 = (undefined1 *)((int)puVar40 + 0x1f);
      if (uVar20 == 0) goto code_r0x012c3ad9;
      pbVar51 = *(byte **)((int)puVar40 + 0x23);
      ppuVar49 = *(undefined1 ***)((int)puVar40 + 0x27);
      unaff_EBX = *(uint **)((int)puVar40 + 0x2f);
      param_2 = *(uint **)((int)puVar40 + 0x33);
      param_3 = *(uint **)((int)puVar40 + 0x37);
      puVar18 = *(uint **)((int)puVar40 + 0x3b);
      puVar23 = (undefined1 *)((int)puVar40 + 0x3f);
      puVar1 = (ushort *)((int)ppuVar49 + 0x49);
      sVar35 = ((ushort)((int)puVar40 + 0x3f) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      puStack_405e = *(uint **)((int)puVar40 + 0x3f);
      *(uint **)((int)puVar40 + 0x3f) = unaff_EBX;
      if (!SCARRY4(iVar52,1)) goto code_r0x012c3a70;
      puVar53 = puVar18 + 0x18c10000;
      bVar15 = (byte)puVar18;
      bVar59 = CARRY1((byte)*puVar53,bVar15);
      bVar56 = SCARRY1((byte)*puVar53,bVar15);
      *(byte *)puVar53 = (byte)*puVar53 + bVar15;
      bVar55 = (char)(byte)*puVar53 < '\0';
      bVar57 = (byte)*puVar53 == 0;
      bVar54 = (POPCOUNT((byte)*puVar53) & 1U) == 0;
    }
code_r0x012c3adb:
    pbVar19 = pbVar51 + (uint)bVar58 * -8 + 4;
    out(*(undefined4 *)pbVar51,(short)param_2);
    *(uint *)(puVar23 + -4) =
         (uint)(in_NT & 1) * 0x4000 | (uint)bVar56 * 0x800 | (uint)(bVar58 & 1) * 0x400 |
         (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar55 * 0x80 |
         (uint)bVar57 * 0x40 | (uint)(in_AF & 1) * 0x10 | (uint)bVar54 * 4 | (uint)bVar59 |
         (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 | (uint)(in_VIF & 1) * 0x80000
         | (uint)(in_AC & 1) * 0x40000;
    *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18 + bVar59;
    unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                 CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
    puVar36 = *(undefined4 **)(puVar23 + -4);
    puVar53 = (uint *)ppuVar49;
code_r0x012c3ae7:
    iVar21 = CONCAT31((int3)((uint)((int)puVar18 + 1) >> 8),(char)(byte *)((int)puVar18 + 1) + -1) +
             1;
    bVar12 = (char)iVar21 - 1;
    puVar18 = (uint *)CONCAT31((int3)((uint)iVar21 >> 8),bVar12);
    *puVar18 = *puVar18 | (uint)puVar18;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    *(byte *)puVar18 = (byte)*puVar18 + bVar12;
    *(byte *)puVar18 = (byte)*puVar18 + bVar12;
    pbVar16 = (byte *)((int)puVar18 + 0x65090001);
    bVar15 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar12;
    bVar54 = (char)*pbVar16 < '\0';
    puVar17 = unaff_EBX;
    pbVar51 = pbVar19;
    if (!CARRY1(bVar15,bVar12)) {
      pbVar51 = pbVar19 + (uint)bVar58 * -8 + 4;
      out(*(undefined4 *)pbVar19,(short)param_2);
      ppuVar49 = (undefined1 **)puVar53;
code_r0x012c3afd:
      out(*(undefined4 *)pbVar51,(short)param_2);
      *(undefined1 ***)((int)puVar36 + -4) = ppuVar49;
      pbVar16 = (byte *)((int)puVar18 + 1);
      *pbVar16 = *pbVar16 + (char)pbVar16;
                    /* WARNING: Could not recover jumptable at 0x012c3b09. Too many branches */
                    /* WARNING: Treating indirect jump as call */
      (**(code **)((int)puVar18 + (int)pbVar16 * 2 + 0x2d))();
      return;
    }
code_r0x012c3b6e:
    *(undefined4 *)((int)puVar36 + -4) = 0x76726553;
    puVar43 = (undefined1 *)(*(int *)((int)puVar17 + 0x65) * 0x74726f50);
    *(undefined1 **)(puVar43 + -4) = puVar43;
    if (bVar54) {
      *(byte *)(in_GS_OFFSET + 0x6d090040) = *(byte *)(in_GS_OFFSET + 0x6d090040) | (byte)puVar17;
      bVar15 = in((short)param_2);
      unaff_EBX = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),bVar15 + 0x7b);
      *puStack_405e = *puStack_405e << 1 | (uint)(bVar15 < 0x85);
      *(undefined2 *)(puVar43 + -8) = in_CS;
      puVar44 = puVar43 + -0xc;
      *(undefined **)(puVar43 + -0xc) = &UNK_012c3b90;
      puVar18 = (uint *)(*(code *)(puVar53 + -0x357b642))(puVar17);
      param_3 = (uint *)CONCAT31((int3)((uint)extraout_ECX_02 >> 8),
                                 (byte)extraout_ECX_02 ^ *(byte *)((int)extraout_EDX_02 + 0x72));
      puVar45 = puVar44 + -4;
      *(uint **)(puVar44 + -4) = unaff_EBX;
      param_2 = extraout_EDX_02;
code_r0x012c3b9b:
      iVar21 = *(int *)((int)unaff_EBX + 0x5f);
      pwVar47 = (word *)(puVar45 + -4);
      *(uint **)(puVar45 + -4) = param_2;
      *puVar18 = (uint)(*puVar18 + (int)puVar18);
      *puVar18 = (uint)(*puVar18 + (int)puVar18);
      puVar18 = puVar18 + 0x1a59dbd3;
      out(*(undefined1 *)(iVar21 * 0x45505553),(short)param_2);
      *unaff_EBX = (uint)(*unaff_EBX + (int)puVar18);
      uVar20 = *puVar18;
      bVar15 = (byte)puVar18;
      uVar3 = in((short)param_2);
      *(undefined1 *)puStack_405e = uVar3;
      if (CONCAT31((int3)((uint)param_3 >> 8),(char)param_3 + (char)uVar20) == -1) {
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
        FUN_0040964c(puVar53 + -1,
                     L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc?singleWsdl");
        puVar18 = unaff_EBX;
        puVar60 = (uint *)puVar46;
      }
      else {
        puVar18 = (uint *)(uint)(byte)(bVar15 + 0x9c + (0xac < bVar15) + -1 +
                                      (0xb6 < (byte)(bVar15 + 0x53) ||
                                      CARRY1(bVar15 + 0x9c,0xac < bVar15)));
code_r0x012c3c11:
        uVar20 = puVar53[-1];
        *(undefined **)((int)pwVar47 + -4) = &UNK_012c3c1b;
        thunk_FUN_004089f4(uVar20);
        *(uint **)((int)pwVar47 + -4) = puVar53;
        *(undefined **)((int)pwVar47 + -8) = &UNK_012c3d15;
        puVar46 = (undefined1 *)((int)pwVar47 + -0xc);
        *(undefined4 *)((int)pwVar47 + -0xc) = *in_FS_OFFSET;
        *in_FS_OFFSET = (undefined1 *)((int)pwVar47 + -0xc);
        uVar20 = puVar53[2];
        *(undefined **)((int)pwVar47 + -0x10) = &UNK_012c3c31;
        FUN_0040cad0(uVar20);
        puVar60 = (uint *)((int)pwVar47 + -0xc);
        if (puVar53[-1] == 0) {
          unaff_EBX = puVar18;
          if ((char)puVar18 != '\0') goto code_r0x012c3c3b;
          *(undefined **)((int)pwVar47 + -0x10) = &UNK_012c3c57;
          FUN_0040964c(puVar53 + -1,L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc");
          puVar60 = (uint *)((int)pwVar47 + -0xc);
        }
      }
      puVar17 = puVar18;
      unaff_EBX = puVar18;
      puVar18 = puVar53;
      if (puVar53[-2] == 0) goto code_r0x012c3c61;
    }
    else {
      bVar54 = CARRY4((uint)pbRam69676f6c,(uint)param_3);
      pbRam69676f6c = pbRam69676f6c + (int)param_3;
code_r0x012c3bf3:
      uVar30 = SUB42(param_2,0);
      out(*pbVar51,uVar30);
      *(uint **)(puVar43 + -8) = param_2;
      if (bVar54) {
        out(*(undefined4 *)(pbVar51 + (uint)bVar58 * -2 + 1),uVar30);
        out((pbVar51 + (uint)bVar58 * -2 + 1)[(uint)bVar58 * -8 + 4],uVar30);
        *(byte *)(puVar17 + -0x4dd2a90) = (byte)puVar17[-0x4dd2a90] + (char)param_3;
                    /* WARNING (jumptable): Read-only address (ram,0x02012c26) is written */
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
        pwVar47 = &WORD_02012c26;
        puVar53[-2] = (uint)param_3;
        puVar53[-1] = (uint)param_2;
        _WORD_02012c26 = puVar17;
        goto code_r0x012c3c11;
      }
      iVar21 = *(int *)((int)puStack_405e * 9 + -0x140bba77);
      puVar60 = (uint *)(puVar43 + iVar21 + -0xc);
      *(undefined2 *)(puVar43 + iVar21 + -0xc) = in_ES;
    }
    cVar9 = (char)puVar17;
    puVar53[-3] = puVar53[-2];
  }
  else {
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar36 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * -0x63fffffe);
    *pcVar25 = *pcVar25 + bVar12 +
               ((longlong)(int)puVar36 != (longlong)(int)ppuVar49[0x19] * -0x63fffffe);
    *pcVar25 = *pcVar25 + bVar12;
    uVar30 = SUB42(param_2,0);
    out(*(undefined4 *)pbVar51,uVar30);
    pbVar19 = pbVar51 + (uint)bVar58 * -8 + 4 + (uint)bVar58 * -8 + 4;
    out(*(undefined4 *)(pbVar51 + (uint)bVar58 * -8 + 4),uVar30);
    bVar13 = (bVar12 | pbVar51[0x65]) +
             *(char *)(in_GS_OFFSET + CONCAT31(uVar27,bVar12 | pbVar51[0x65]));
    pbVar16 = (byte *)CONCAT31(uVar27,bVar13);
    bVar12 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar13;
    *pbVar16 = *pbVar16 + bVar13 + CARRY1(bVar12,bVar13);
    bVar54 = CARRY1(*pbVar16,bVar13);
    *pbVar16 = *pbVar16 + bVar13;
    bVar12 = bVar13 + 0x46;
    cVar9 = bVar12 + bVar54;
    puVar18 = (uint *)CONCAT31(uVar27,cVar9);
    bVar55 = cVar9 < '\0';
    bVar11 = POPCOUNT(cVar9);
    puVar53 = (uint *)ppuVar49;
    if (0xb9 < bVar13 || CARRY1(bVar12,bVar54)) goto code_r0x012c3ae7;
    out(*(undefined4 *)pbVar19,uVar30);
    pbVar51 = pbVar19 + (uint)bVar58 * -8 + 4 + (uint)bVar58 * -8 + 4;
    out(*(undefined4 *)(pbVar19 + (uint)bVar58 * -8 + 4),uVar30);
    puStack_405e = (uint *)*puVar36;
    *puVar36 = unaff_EBX;
    if (SCARRY1(bVar13,'F') != SCARRY1(bVar12,bVar54)) {
      puVar36[-1] = unaff_EBX;
code_r0x012c3a70:
      bVar54 = (bVar11 & 1) == 0;
      puVar1 = (ushort *)((int)param_3 + 0x66);
      sVar35 = ((ushort)ppuVar49 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
      puVar36 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * 0x53110002);
      if ((longlong)(int)puVar36 == (longlong)(int)ppuVar49[0x19] * 0x53110002) {
        lVar6 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x6c756146;
        puVar36 = (undefined4 *)lVar6;
        bVar59 = (int)puVar36 != lVar6;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
        if (0 < sVar35) {
          puVar53 = puStack_405e + 0x19;
          sVar35 = ((ushort)ppuVar49 & 3) - ((ushort)*puVar53 & 3);
          bVar57 = 0 < sVar35;
          *(ushort *)puVar53 = (short)*puVar53 + (ushort)bVar57 * sVar35;
          puVar23 = (undefined1 *)((int)puVar36 + -4);
          *(uint *)((int)puVar36 + -4) =
               (uint)(in_NT & 1) * 0x4000 | (uint)bVar59 * 0x800 | (uint)(bVar58 & 1) * 0x400 |
               (uint)(in_IF & 1) * 0x200 | (uint)(in_TF & 1) * 0x100 | (uint)bVar55 * 0x80 |
               (uint)bVar57 * 0x40 | (uint)(in_AF & 1) * 0x10 | (uint)bVar54 * 4 | (uint)bVar59 |
               (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 |
               (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
          bVar56 = bVar59;
          goto code_r0x012c3adb;
        }
        if (bVar55) {
          param_3 = (uint *)CONCAT31((int3)((uint)param_3 >> 8),
                                     (byte)param_3 ^
                                     *(byte *)((int)unaff_EBX + in_GS_OFFSET + 0x2c3a90c0));
          bVar54 = CARRY4(*puStack_405e,(uint)puVar18);
          *puStack_405e = (uint)(*puStack_405e + (int)puVar18);
          goto code_r0x012c3a91;
        }
      }
      else {
code_r0x012c3af3:
        *(byte *)puVar18 = (byte)*puVar18 + (char)puVar18;
        *(byte *)param_3 = (byte)*param_3;
      }
      *(uint *)((int)ppuVar49 + 0x72) = *(uint *)((int)ppuVar49 + 0x72) | (uint)puVar36;
      goto code_r0x012c3afd;
    }
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar35 = (uVar48 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puVar36 = (undefined4 *)((longlong)(int)ppuVar49[0x19] * -0x37fffffe);
    puVar18 = (uint *)(CONCAT31(uVar27,cVar9 + (byte)*puVar18 +
                                       ((longlong)(int)puVar36 !=
                                       (longlong)(int)ppuVar49[0x19] * -0x37fffffe)) + 1);
    bVar11 = (byte)puVar18;
    *(byte *)puVar18 = *(byte *)puVar18 + bVar11;
    pbVar16 = pbVar51 + (int)puVar18 * 2;
    bVar12 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar11;
    puVar17 = puStack_405e + (uint)bVar58 * -2 + 1;
    uVar20 = in(uVar30);
    *puStack_405e = uVar20;
    bVar54 = false;
    puStack_405e = puVar17;
    if (CARRY1(bVar12,bVar11)) {
      bVar11 = bVar11 + *(byte *)puVar18;
      puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),bVar11);
      uVar20 = *puVar18;
      *(byte *)puVar18 = (byte)*puVar18 + bVar11;
      *(byte *)puVar18 = (byte)*puVar18 + bVar11 + CARRY1((byte)uVar20,bVar11);
      puVar37 = (undefined4 *)((int)puVar36 + 1);
      puVar38 = (undefined4 *)((int)puVar36 + 1);
      puVar39 = (undefined1 *)((int)puVar36 + 1);
      puVar36 = (undefined4 *)((int)puVar36 + 1);
      *(byte *)puVar18 = (byte)*puVar18 + bVar11;
      bVar12 = *pbVar51;
      *pbVar51 = *pbVar51 + bVar15;
      bVar54 = SCARRY4((int)pbVar51,1);
      pbVar51 = pbVar51 + 1;
      puStack_405e = puVar17 + (uint)bVar58 * -2 + 1;
      uVar20 = in(uVar30);
      *puVar17 = uVar20;
      if (CARRY1(bVar12,bVar15)) {
        puStack_405e = (uint *)*puVar37;
        *puVar38 = unaff_EBX;
        if (!bVar54) goto code_r0x012c3a3e;
        puVar36 = (undefined4 *)(puVar39 + (int)param_2);
      }
code_r0x012c3aa1:
      uVar27 = (undefined3)((uint)puVar18 >> 8);
      bVar11 = ((byte)puVar18 ^ *(byte *)((int)puVar18 + in_GS_OFFSET + -0x2bfed3c7)) - 0x2f;
      puVar18 = (uint *)CONCAT31(uVar27,bVar11);
      pbVar16 = (byte *)((int)puVar18 * 2);
      bVar12 = *pbVar16;
      bVar15 = *pbVar16;
      *pbVar16 = *pbVar16 + bVar11;
      if (!SCARRY1(bVar15,bVar11)) {
        pbVar51 = (byte *)puVar53[0x1d];
      }
      puVar42 = (undefined1 *)((int)puVar36 + -4);
      *(uint **)((int)puVar36 + -4) = unaff_EBX;
      if (!CARRY1(bVar12,bVar11)) {
        pbVar51 = (byte *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
        *(uint **)((int)puVar36 + -8) = param_2;
        pbVar16 = (byte *)CONCAT31(uVar27,bVar11);
        ppuVar49 = (undefined1 **)((int)puVar36 + -0xc);
        *(uint **)((int)puVar36 + -0xc) = puVar53;
        puVar40 = (undefined4 *)((int)puVar36 + -0x401e);
        *pbVar16 = *pbVar16 ^ bVar11;
        goto code_r0x012c3ac5;
      }
    }
    else {
code_r0x012c3a91:
      puVar17 = (uint *)((int)unaff_EBX + 0x65);
      uVar31 = *puVar17;
      uVar20 = *puVar17;
      *puVar17 = (uint)((byte *)(uVar20 + (int)param_2) + bVar54);
      if (CARRY4(uVar31,(uint)param_2) || CARRY4(uVar20 + (int)param_2,(uint)bVar54)) {
        bVar15 = (char)puVar18 - 1;
        puVar18 = (uint *)CONCAT31((int3)((uint)puVar18 >> 8),bVar15);
        *(byte *)(puVar18 + 0xb) = bVar15;
      }
      else {
        puVar36 = (undefined4 *)(*(int *)((int)unaff_EBX + 0x65) * 0x6c756146);
        if (*puVar17 == 0) goto code_r0x012c3af3;
        puVar53 = (uint *)ppuVar49;
        if ((int)*puVar17 < 0) goto code_r0x012c3aa1;
      }
      *param_3 = (uint)(*param_3 + (int)param_3);
      cVar9 = (char)puVar18;
      *(byte *)puVar18 = (byte)*puVar18 + cVar9;
      *(byte *)puVar18 = (byte)*puVar18 + cVar9;
      *(byte *)puVar18 = (byte)*puVar18 + cVar9;
      *(byte *)param_2 = (byte)*param_2;
      pbVar16 = (byte *)((int)ppuVar49 + *(int *)((int)ppuVar49 + 0x73));
      sVar35 = (short)puVar36 + -2;
      puVar5 = (undefined2 *)segment(in_SS,sVar35);
      *puVar5 = (short)pbVar16;
      puVar53 = (uint *)CONCAT22((short)((uint)pbVar16 >> 0x10),sVar35);
      iVar41 = CONCAT22((short)((uint)puVar36 >> 0x10),(short)puVar36 + -0x4014);
      pbVar16 = (byte *)((int)puVar18 + -1);
      *pbVar16 = *pbVar16 + (char)pbVar16;
      pcVar4 = *(code **)((int)puVar18 + -0x53fed3c1);
      puVar42 = (undefined1 *)(iVar41 + -4);
      *(undefined **)(iVar41 + -4) = &UNK_012c3b2d;
      iVar21 = (*pcVar4)();
      puVar18 = (uint *)CONCAT31((int3)((uint)(iVar21 + 1) >> 8),(char)(iVar21 + 1) + -1);
      *puVar18 = *puVar18 | (uint)puVar18;
      param_3 = extraout_ECX_01;
      param_2 = extraout_EDX_01;
    }
    piVar22 = (int *)((int)puVar18 * 3 + 0x9012c);
    *piVar22 = (int)(*piVar22 + (int)puVar53);
    bVar12 = (byte)puVar18;
    *(byte *)puVar18 = (char)*puVar18 + bVar12;
    *(byte *)puVar18 = (char)*puVar18 + bVar12;
    pbVar16 = (byte *)((int)puVar18 + 0x74070003);
    bVar15 = *pbVar16;
    *pbVar16 = *pbVar16 + bVar12;
    if (CARRY1(bVar15,bVar12)) {
      *(uint **)(puVar42 + -4) = puVar53;
      puVar45 = puVar42 + -8;
      *(uint **)(puVar42 + -8) = puVar18;
      puVar53 = (uint *)((int)puVar53 + 1);
      goto code_r0x012c3b9b;
    }
    puVar1 = (ushort *)((int)puVar53 + 0x49);
    sVar35 = ((ushort)puVar42 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar35) * sVar35;
    puStack_405e = (uint *)((int)puStack_405e + *(int *)((int)puStack_405e + 0x2012c3a));
    *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar12;
    uVar27 = (undefined3)((uint)puVar18 >> 8);
    pcVar25 = (char *)(CONCAT31(uVar27,(bVar12 - 1) + *(char *)CONCAT31(uVar27,bVar12 - 1)) +
                      *param_2);
    uVar27 = (undefined3)((uint)pcVar25 >> 8);
    cVar9 = (char)pcVar25 + *pcVar25;
    piVar22 = (int *)CONCAT31(uVar27,cVar9);
    iVar21 = *piVar22;
    bVar12 = cVar9 + (char)*piVar22;
    bVar54 = CARRY1(bVar12,*(byte *)CONCAT31(uVar27,bVar12));
    bVar12 = bVar12 + *(byte *)CONCAT31(uVar27,bVar12);
    puVar36 = (undefined4 *)(puVar42 + iVar21 + -4);
    puVar43 = puVar42 + iVar21 + -4;
    *(undefined4 *)(puVar42 + iVar21 + -4) = 0xf012c3b;
    bVar15 = bVar12 + 0x49;
    bVar55 = CARRY1(bVar15,bVar54);
    cVar9 = bVar15 + bVar54;
    puVar18 = (uint *)CONCAT31(uVar27,cVar9);
    bVar59 = SCARRY4((int)param_3,1);
    param_3 = (uint *)((int)param_3 + 1);
    bVar54 = (int)param_3 < 0;
    puVar17 = unaff_EBX;
    if (param_3 == (uint *)0x0) goto code_r0x012c3b6e;
    out(*pbVar51,(short)param_2);
    *(uint **)(puVar42 + iVar21 + -8) = param_2;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    if ((bVar59) && (0xb6 < bVar12 || bVar55)) {
      bVar54 = false;
      puVar18 = (uint *)((byte)(cVar9 + (0xb6 < bVar12 || bVar55) + 0x35) | 0x69676f6c);
      pbVar51 = pbVar51 + (uint)bVar58 * -2 + 1;
      goto code_r0x012c3bf3;
    }
    puVar18 = (uint *)*puVar53;
    puVar60 = puVar53 + 1;
code_r0x012c3c61:
    cVar9 = (char)unaff_EBX;
    *(undefined **)((int)puVar60 + -4) = &UNK_012c3c6b;
    uVar20 = FUN_00d03fd8(&PTR_FUN_00d03c94);
    puVar18[-3] = uVar20;
    puVar53 = puVar18;
  }
  *(uint **)((int)puVar60 + -4) = puVar53;
  *(undefined **)((int)puVar60 + -8) = &UNK_012c3cf8;
  *(undefined4 *)((int)puVar60 + -0xc) = *in_FS_OFFSET;
  *in_FS_OFFSET = (undefined1 *)((int)puVar60 + -0xc);
  uVar20 = puVar53[2];
  uVar31 = puVar53[-3];
  if (uVar31 != 0) {
    uVar31 = uVar31 + 0xe0;
  }
  *(undefined **)((int)puVar60 + -0x10) = &UNK_012c3c9e;
  FUN_0040cb14(uVar20,uVar31,&UNK_012c3e44);
  if (cVar9 == '\0') {
    uVar20 = puVar53[-1];
    uVar31 = puVar53[-3];
    *(undefined **)((int)puVar60 + -0x10) = &UNK_012c3cd4;
    FUN_00d043b8(uVar31,uVar20);
  }
  else {
    uVar20 = puVar53[-1];
    uVar31 = puVar53[-3];
    *(undefined **)((int)puVar60 + -0x10) = &UNK_012c3cad;
    FUN_00d04424(uVar31,uVar20);
    uVar20 = puVar53[-3];
    *(undefined **)((int)puVar60 + -0x10) = &UNK_012c3cba;
    FUN_00d04360(uVar20,L"AuthService");
    uVar20 = puVar53[-3];
    *(undefined **)((int)puVar60 + -0x10) = &UNK_012c3cc7;
    FUN_00d04308(uVar20,L"HttpSoap12");
  }
  uVar24 = *(undefined4 *)((int)puVar60 + -0xc);
  uVar7 = *(undefined4 *)((int)puVar60 + -4);
  *in_FS_OFFSET = uVar24;
  *(undefined **)((int)puVar60 + -4) = &UNK_012c3cff;
  if ((*(int *)puVar53[2] == 0) && (puVar53[-2] == 0)) {
    uVar20 = puVar53[-3];
    *(undefined **)((int)puVar60 + -8) = &UNK_012c3cf7;
    FUN_00406a1c(uVar20,uVar24,uVar7);
  }
  return;
}

