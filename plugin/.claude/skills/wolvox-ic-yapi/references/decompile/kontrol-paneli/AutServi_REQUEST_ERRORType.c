// AutServi_REQUEST_ERRORType  entry=01286a70  body=39 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Instruction at (ram,0x01286cfd) overlaps instruction at (ram,0x01286cfc)
    */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* WARNING: Restarted to delay deadcode elimination for space: stack */

void AutServi_REQUEST_ERRORType(char *param_1,byte *param_2,char *param_3)

{
  ushort *puVar1;
  undefined4 *puVar2;
  undefined4 uVar3;
  uint uVar4;
  short sVar5;
  code *pcVar6;
  uint uVar7;
  undefined2 uVar8;
  undefined4 uVar9;
  undefined1 **ppuVar10;
  byte bVar11;
  byte bVar12;
  char cVar13;
  byte bVar14;
  byte bVar15;
  byte bVar16;
  char cVar17;
  uint3 uVar22;
  uint *puVar19;
  undefined3 uVar23;
  undefined3 uVar24;
  byte *pbVar20;
  int *piVar21;
  byte bVar25;
  char *pcVar26;
  int *extraout_ECX;
  byte *extraout_EDX;
  byte *pbVar27;
  char cVar29;
  int unaff_EBX;
  byte *pbVar28;
  undefined4 *puVar30;
  undefined1 *puVar31;
  undefined1 *puVar32;
  undefined1 **ppuVar33;
  char *unaff_ESI;
  char *pcVar34;
  undefined4 *unaff_EDI;
  undefined2 in_FS;
  bool bVar35;
  byte in_AF;
  byte in_TF;
  byte bVar36;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  char cStack_128da;
  char cStack_128d6;
  undefined2 uStack_128d5;
  undefined1 uStack_128d3;
  byte bStack_128d2;
  undefined4 uStack_128d1;
  byte *pbStack_128cd;
  byte *pbStack_128c9;
  undefined4 uStack_128c5;
  byte *pbStack_128c1;
  undefined4 uStack_128bd;
  undefined4 uStack_128b9;
  undefined2 uStack_128b5;
  char cStack_128b3;
  undefined3 uStack_128b2;
  char cStack_128af;
  undefined3 uStack_128ae;
  byte *pbStack_128ab;
  undefined1 *puStack_10067;
  undefined1 *apuStack_10063 [2];
  byte *pbStack_1005b;
  byte *pbStack_10057;
  undefined4 uStack_10053;
  byte *pbStack_1004f;
  undefined1 *puStack_1004b;
  char *pcStack_10047;
  undefined4 uStack_10043;
  byte *pbStack_1003f;
  undefined1 *puStack_1003b;
  byte *pbStack_10037;
  undefined1 *puStack_10033;
  undefined1 *puStack_1002f;
  undefined1 auStack_1002b [5992];
  undefined4 uStack_e8c3;
  undefined3 uStack_e8bf;
  undefined1 uStack_e8bc;
  undefined1 *apuStack_e8bb [4099];
  undefined1 *apuStack_a8ad [4101];
  undefined1 *apuStack_6897 [4095];
  uint *puStack_2881;
  uint uStack_287a;
  undefined1 uStack_2876;
  undefined3 uStack_2875;
  undefined1 *puStack_8;
  int iVar18;
  
  uVar9 = _cStack_128af;
  uVar8 = uStack_128b5;
  puVar32 = uStack_128bd;
  bVar36 = 0;
  puVar30 = (undefined4 *)&stack0xfffffffc;
  puStack_8 = &stack0xfffffffc;
  bVar11 = (byte)param_1;
  *param_1 = *param_1 + bVar11;
  *param_1 = *param_1 + bVar11;
  *param_1 = *param_1 + bVar11;
  *param_1 = *param_1 + bVar11;
  bVar12 = bVar11 % 0x6a;
  puVar19 = (uint *)CONCAT31((int3)(CONCAT22((short)((uint)param_1 >> 0x10),
                                             CONCAT11(bVar11 / 0x6a,bVar11)) >> 8),bVar12);
  *param_3 = *param_3 - bVar12;
  uStack_2875 = 0xfe0128;
  uStack_287a = 0x28;
  *puVar19 = (uint)(*puVar19 + (int)puVar19);
  *(byte *)puVar19 = (byte)*puVar19 + bVar12;
  *(byte *)puVar19 = (byte)*puVar19 + bVar12;
  *(byte *)puVar19 = (byte)*puVar19 + bVar12;
  bVar11 = (byte)param_2;
  param_3[0x6c] = param_3[0x6c] + bVar11;
  *param_3 = *param_3 - bVar12;
  *(byte *)puVar19 = (byte)*puVar19 + bVar12;
  *(byte *)puVar19 = (byte)*puVar19 + (char)unaff_EBX;
  bVar12 = 1;
  while( true ) {
    while( true ) {
      while( true ) {
        uVar7 = uStack_287a;
        *(byte *)puVar19 = (byte)*puVar19 << 1 | (char)(byte)*puVar19 < '\0';
        cVar17 = (char)((uint)puVar19 >> 8);
        cVar13 = (char)puVar19 + cVar17;
        iVar18 = CONCAT31((int3)((uint)puVar19 >> 8),cVar13);
        uStack_287a = CONCAT31(0x40,(undefined1)uStack_287a);
        uStack_2876 = 0;
        *(char *)(iVar18 + 0x6d) = *(char *)(iVar18 + 0x6d) + cVar17;
        bVar15 = (byte)unaff_EBX;
        *(char *)(iVar18 + 0x6e) = *(char *)(iVar18 + 0x6e) + bVar15;
        cVar29 = (char)((uint)unaff_EBX >> 8);
        *(char *)(iVar18 + 0x6f) = *(char *)(iVar18 + 0x6f) + cVar29;
        pcVar26 = (char *)((int)&stack0xfffffffc * 3 + 0x40);
        *pcVar26 = *pcVar26 + cVar29;
        *(char *)(iVar18 + 0x74004070) = *(char *)(iVar18 + 0x74004070) + cVar13 + '\x03';
        puVar2 = unaff_EDI + 1;
        uVar3 = in((short)param_2);
        *unaff_EDI = uVar3;
        cVar17 = (char)((uint)param_2 >> 8);
        param_3[(int)&stack0xfffffffc * 2 + 0x69d00040] =
             param_3[(int)&stack0xfffffffc * 2 + 0x69d00040] + cVar17;
        bVar14 = (byte)(iVar18 + 5);
        uVar22 = (uint3)((uint)(iVar18 + 5) >> 8);
        cVar13 = bVar14 + bVar15;
        puVar19 = (uint *)CONCAT31(uVar22,cVar13);
        if (SCARRY1(bVar14,bVar15) != cVar13 < '\0') break;
        unaff_EBX = CONCAT31((int3)((uint)unaff_EBX >> 8),(bVar15 - cVar29) - CARRY1(bVar14,bVar15))
        ;
        unaff_EDI = puVar2;
      }
      pbVar20 = (byte *)((int)puVar19 + 0x7d);
      *pbVar20 = *pbVar20 + cVar17;
      uVar4 = *puVar19;
      *puVar19 = *puVar19 << 1 | (uint)((int)uVar4 < 0);
      if (*pbVar20 != 0 && ((int)uVar4 < 0 != (int)*puVar19 < 0) == (char)*pbVar20 < '\0') break;
      param_3 = param_3 + -1;
      if (param_3 != (char *)0x0 && *pbVar20 != 0) goto code_r0x01286b0c;
      puVar19 = (uint *)((int)puVar19 + 1);
      unaff_EDI = puVar2;
    }
    bVar14 = cVar13 + cVar29;
    puVar19 = (uint *)CONCAT31(uVar22,bVar14);
    if (bVar14 != 0 && SCARRY1(cVar13,cVar29) == (char)bVar14 < '\0') break;
    puStack_2881 = puVar19;
    uStack_287a = uVar7 & 0xff;
    uVar3 = in((short)param_2);
    *puVar2 = uVar3;
    unaff_EDI = unaff_EDI + 2;
  }
  *unaff_ESI = *unaff_ESI + (char)param_3;
  *(byte *)puVar19 = (byte)*puVar19 + bVar14;
  *(byte *)puVar19 = (byte)*puVar19 + bVar14;
  *(char *)((int)puVar19 * 2) = *(char *)((int)puVar19 * 2) + bVar14;
  uVar7 = *puVar19;
  *(byte *)puVar19 = (byte)*puVar19 + bVar14;
  puStack_2881 = (uint *)&stack0xfffffffc;
  *(byte *)puVar19 = ((byte)*puVar19 - bVar14) - CARRY1((byte)uVar7,bVar14);
  *(byte *)puVar19 = (byte)*puVar19 + bVar14;
  apuStack_6897[0] = (undefined1 *)&puStack_2881;
  puVar19 = (uint *)((uint)uVar22 << 8);
  *(char *)puVar19 = (char)*puVar19;
  uStack_e8c3 = apuStack_a8ad;
  apuStack_a8ad[0] = (undefined1 *)apuStack_6897;
  *(char *)puVar19 = (char)*puVar19;
  *(char *)puVar19 = (char)*puVar19;
  puVar30 = &uStack_e8c3;
  *(char *)puVar19 = (char)*puVar19;
  *(char *)puVar19 = (char)*puVar19;
  *(char *)puVar19 = (char)*puVar19;
  *(char *)puVar19 = (char)*puVar19;
  *(char *)puVar19 = (char)*puVar19;
  uVar7 = *puVar19;
  param_3[(int)param_2] = param_3[(int)param_2] + bVar11;
  puVar19 = (uint *)(((uint)puVar19 | uVar7) + 1);
  *(byte *)puVar19 = *(byte *)puVar19 + bVar11;
code_r0x01286b0c:
  *(byte *)puVar19 = (byte)*puVar19 + (char)puVar19;
  unaff_ESI[(int)puVar19 * 2] = unaff_ESI[(int)puVar19 * 2] + (char)param_3;
  cStack_128d6 = (char)((uint)&uStack_128d5 >> 0x18);
  cStack_128da = (char)&cStack_128d6;
  bVar25 = (char)param_3 - 2;
  uVar23 = (undefined3)((uint)&cStack_128d6 >> 8);
  bVar15 = cStack_128da + cStack_128d6;
  bVar16 = bVar15 + bVar25;
  pbVar20 = (byte *)CONCAT31(uVar23,bVar16);
  bVar14 = bVar16 + *pbVar20;
  cVar13 = bVar14 + CARRY1(bVar15,bVar25);
  pcVar26 = (char *)CONCAT31(uVar23,cVar13);
  *pcVar26 = (*pcVar26 - cVar13) - (CARRY1(bVar16,*pbVar20) || CARRY1(bVar14,CARRY1(bVar15,bVar25)))
  ;
  *pcVar26 = *pcVar26 + cVar13;
  pbStack_128cd = (byte *)(unaff_EBX + 1);
  cStack_128da = (char)&cStack_128d6;
  uVar23 = (undefined3)((uint)&cStack_128d6 >> 8);
  bVar25 = cStack_128da + cStack_128d6;
  pbVar20 = (byte *)CONCAT31(uVar23,bVar25);
  bVar14 = *pbVar20;
  *pbVar20 = *pbVar20 + bVar25;
  bVar15 = *pbVar20;
  bVar16 = *pbVar20;
  *pbVar20 = bVar16 + bVar25 + CARRY1(bVar14,bVar25);
  bVar25 = bVar25 - (CARRY1(bVar15,bVar25) || CARRY1(bVar16 + bVar25,CARRY1(bVar14,bVar25)));
  pbVar20 = (byte *)CONCAT31(uVar23,bVar25);
  bVar14 = *pbVar20;
  *pbVar20 = *pbVar20 + bVar25;
  unaff_ESI[0x40] = (unaff_ESI[0x40] - bVar25) - CARRY1(bVar14,bVar25);
  pbVar20 = &bStack_128d2;
  puVar31 = (undefined1 *)((int)puVar30 + 2);
  cStack_128d6 = (char)&bStack_128d2;
  pcVar34 = unaff_ESI + -5;
  pcVar26 = param_3 + -6;
  uStack_128b5 = (undefined2)((uint)param_2 >> 8);
  uStack_128bd._0_3_ = (undefined3)((uint)param_2 >> 8);
  uVar23 = (undefined3)uStack_128bd;
  cStack_128af = (char)((uint)param_2 >> 0x18);
  cVar13 = cStack_128af;
  if (!SCARRY4((int)&uStack_128d1 + 3,1)) {
    puVar1 = (ushort *)(param_3 + 0x60);
    sVar5 = ((ushort)puVar31 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
    pbStack_128cd = (byte *)(unaff_EBX + 2);
    puVar32 = (undefined1 *)
              ((uint)(uint3)((uint3)((uint)&bStack_128d2 >> 8) |
                            (uint3)((uint)*(undefined4 *)(unaff_ESI + 0x40) >> 8)) * 0x100);
    *puVar32 = *puVar32;
    unaff_ESI[0x40] = unaff_ESI[0x40];
    _cStack_128af = CONCAT31((undefined3)uStack_128bd,cStack_128af);
    _cStack_128b3 = CONCAT31((int3)param_2,cStack_128af);
    uStack_128bd._3_1_ = SUB41(pbStack_128cd,0);
    uStack_128b9 = (char *)CONCAT13(bVar11,(int3)((uint)pbStack_128cd >> 8));
    pcVar34 = puVar32 + -1;
    uVar24 = (undefined3)((uint)pcVar34 >> 8);
    bVar14 = (char)pcVar34 + *pcVar34;
    cVar17 = bVar14 + (byte)pcVar26;
    bVar15 = cVar17 + *(char *)CONCAT31(uVar24,cVar17) + CARRY1(bVar14,(byte)pcVar26);
    pbVar20 = (byte *)CONCAT31(uVar24,bVar15);
    *pbVar20 = *pbVar20 - bVar15;
    bVar14 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar15;
    if (CARRY1(bVar14,bVar15) || *pbVar20 == 0) {
      pbVar20 = *(byte **)((int)puVar30 + 0x56);
    }
    pcVar34 = unaff_ESI + -6;
    puVar31 = (undefined1 *)((int)puVar30 + 5);
    uVar24 = (undefined3)((uint)pbVar20 >> 8);
    bVar15 = (char)pbVar20 + *pbVar20;
    pbVar20 = (byte *)CONCAT31(uVar24,bVar15);
    bVar14 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar15;
    *pbVar20 = *pbVar20 + bVar15 + CARRY1(bVar14,bVar15);
    pbVar20 = (byte *)CONCAT31(uVar24,bVar15);
    bVar14 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar15;
    *(uint *)(unaff_ESI + 0x3f) =
         (*(int *)(unaff_ESI + 0x3f) - (int)pbVar20) - (uint)CARRY1(bVar14,bVar15);
    pbStack_128c9 = param_2;
    uStack_128c5 = pbStack_128cd;
    pbStack_128c1 = pbStack_128cd;
    puVar32 = uStack_128bd;
    uVar8 = uStack_128b5;
    uVar9 = _cStack_128af;
    pbStack_128ab = param_2;
  }
  _cStack_128af = uVar9;
  uStack_128b5 = uVar8;
  uStack_128bd = puVar32;
  puVar32 = puVar31 + 1;
  pbVar28 = pbStack_128cd;
  pbVar27 = param_2;
  if (SCARRY4((int)puVar31,1)) {
code_r0x01286c2c:
    *pbVar20 = *pbVar20 + (char)pbVar20;
    pcVar34 = pcVar26 + -1;
    ppuVar33 = (undefined1 **)(puVar32 + 4);
    uStack_128d5 = SUB42(pbVar28,0);
    uStack_128d3 = (undefined1)((uint)pbVar28 >> 0x10);
    bStack_128d2 = (byte)((uint)pbVar28 >> 0x18);
    pbVar20 = param_2;
    cStack_128d6 = cVar13;
    if (SCARRY4((int)(puVar32 + 3),1)) {
      param_2[0x490b0000] = param_2[0x490b0000] + bVar11;
      goto code_r0x01286c8d;
    }
    puVar1 = (ushort *)(pcVar26 + 0x65);
    sVar5 = ((ushort)ppuVar33 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
    bVar35 = (longlong)(int)&uStack_128b5 != (longlong)*(int *)(puVar32 + 0x68) * 0x52110002;
    uStack_128bd = puVar32 + 5;
    puVar32 = puVar32 + 7;
    pcVar26 = pcVar34;
    pbStack_128cd = param_2;
    pbStack_128c9 = param_2;
    uStack_128c5 = param_2;
    pbStack_128c1 = pbVar28;
    uStack_128b9 = pcVar34;
    if ((int)&uStack_128c5 + 3 < 0) goto PTR_DAT_01286c64;
code_r0x01286cd2:
    bVar14 = (byte)param_2;
    *param_2 = *param_2 + bVar14;
    param_2 = param_2 + 0x430d0001;
    bVar11 = *param_2;
    *param_2 = *param_2 + bVar14;
    pbVar20 = &bStack_128d2;
    pcVar26 = pcVar34 + -2;
    uStack_128d1 = (byte **)((uint)(in_NT & 1) * 0x4000 |
                             (uint)SCARRY4((int)&uStack_128d1 + 3,1) * 0x800 |
                             (uint)(bVar36 & 1) * 0x400 | (uint)(bVar12 & 1) * 0x200 |
                             (uint)(in_TF & 1) * 0x100 | (uint)((int)&pbStack_128cd < 0) * 0x80 |
                             (uint)(&stack0x00000000 == (undefined1 *)0x128cd) * 0x40 |
                             (uint)(in_AF & 1) * 0x10 |
                             (uint)((POPCOUNT((uint)&pbStack_128cd & 0xff) & 1U) == 0) * 4 |
                             (uint)CARRY1(bVar11,bVar14) | (uint)(in_ID & 1) * 0x200000 |
                             (uint)(in_VIP & 1) * 0x100000 | (uint)(in_VIF & 1) * 0x80000 |
                            (uint)(in_AC & 1) * 0x40000);
  }
  else {
    puVar1 = (ushort *)(param_3 + 0x60);
    sVar5 = ((ushort)puVar32 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
    puStack_1002f = auStack_1002b;
    bVar14 = (char)pbVar20 + *pbVar20 +
             ((longlong)(int)auStack_1002b != (longlong)*(int *)(puVar31 + 0x65) * -0x37fffffe);
    pbVar20 = (byte *)CONCAT31((int3)((uint)pbVar20 >> 8),bVar14);
    *pbVar20 = *pbVar20 ^ bVar14;
    *pbVar20 = *pbVar20 + bVar14;
    pcVar26 = (char *)((uint)pbVar20 | *(uint *)(pcVar34 + 0x52));
    puStack_10033 = (undefined1 *)&puStack_1002f;
    puStack_1003b = (undefined1 *)&pbStack_10037;
    uVar24 = (undefined3)((uint)pcVar26 >> 8);
    bVar15 = (char)pcVar26 + *pcVar26;
    pbVar20 = (byte *)CONCAT31(uVar24,bVar15);
    bVar14 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar15;
    *pbVar20 = *pbVar20 + bVar15 + CARRY1(bVar14,bVar15);
    pbVar20 = (byte *)CONCAT31(uVar24,bVar15);
    bVar14 = *pbVar20;
    *pbVar20 = *pbVar20 + bVar15;
    bVar35 = (byte *)0xbeabacb9 < pbVar20 ||
             CARRY4((uint)(pbVar20 + 0x41545346),(uint)CARRY1(bVar14,bVar15));
    pbVar20 = pbVar20 + 0x41545346 + CARRY1(bVar14,bVar15);
    pbVar28 = pbStack_128cd + 2;
    puVar32 = puVar31 + 3;
    pcVar26 = param_3 + -3;
    pbStack_1003f = pbVar28;
    pbStack_10037 = param_2;
    if (!SCARRY4((int)(puVar31 + 2),1)) {
      puVar1 = (ushort *)(param_3 + 99);
      sVar5 = ((ushort)puVar32 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
      *pbVar20 = *pbVar20 + (char)pbVar20 +
                 ((longlong)(int)&pbStack_128c9 != (longlong)*(int *)(puVar31 + 0x67) * -0x63fffffe)
      ;
      *pbVar20 = *pbVar20 + (char)pbVar20;
      pcVar26 = param_3 + -4;
      puVar32 = puVar31 + 7;
      bVar15 = bVar11 + *param_2;
      pbVar20 = (byte *)CONCAT31(uVar23,bVar15);
      bVar14 = *pbVar20;
      *pbVar20 = *pbVar20 + bVar15;
      *pbVar20 = *pbVar20 + bVar15 + CARRY1(bVar14,bVar15);
      pbStack_128cd = param_2;
      puStack_1003b = (undefined1 *)&pbStack_10037;
      puStack_10033 = (undefined1 *)&puStack_1002f;
      puStack_1002f = auStack_1002b;
      goto code_r0x01286c2c;
    }
PTR_DAT_01286c64:
    uStack_10043 = 0x701286c;
    *(byte **)(param_2 + 0x45) = param_2 + (uint)bVar35 + *(int *)(param_2 + 0x45);
    puVar31 = puVar32 + 2;
    uStack_128d1 = &pbStack_1005b;
    pbStack_1005b = param_2;
    pbStack_10057 = param_2;
    uStack_10053 = param_2;
    pbStack_1004f = pbVar28;
    puStack_1004b = puVar32;
    pcStack_10047 = pcVar26;
    if ((int)&uStack_10053 + 3 < 0) {
      puStack_10067 = (undefined1 *)apuStack_10063;
      ppuVar33 = apuStack_10063;
      uStack_128d5 = SUB42(pbVar20,0);
      uStack_128d3 = (undefined1)((uint)pbVar20 >> 0x10);
      bStack_128d2 = (byte)((uint)pbVar20 >> 0x18);
      bVar36 = 1;
      *pbVar20 = *pbVar20 << 1 | (char)*pbVar20 < '\0';
      bVar14 = *pbVar20;
      *pbVar20 = *pbVar20 + bVar11;
      pcVar26 = pcVar26 + 1;
      apuStack_10063[0] = puVar31;
      if (pcVar26 != (char *)0x0) {
        *param_2 = *param_2;
        pbVar20 = (byte *)((uint)pbVar20 & 0xffffff00);
        uStack_128d1 = &pbStack_1005b;
        ppuVar10 = apuStack_10063;
        goto code_r0x01286d03;
      }
      uStack_128d5 = SUB42(pbVar28,0);
      uStack_128d3 = (undefined1)((uint)pbVar28 >> 0x10);
      bStack_128d2 = (byte)((uint)pbVar28 >> 0x18);
      pcVar34 = (char *)0x0;
      uStack_128d1 = &pbStack_1005b;
      ppuVar10 = apuStack_10063;
      if (CARRY1(bVar14,bVar11)) goto code_r0x01286d03;
code_r0x01286c8d:
      pcVar34[CONCAT13(bStack_128d2,CONCAT12(uStack_128d3,uStack_128d5)) + -1] =
           pcVar34[CONCAT13(bStack_128d2,CONCAT12(uStack_128d3,uStack_128d5)) + -1] +
           (char)uStack_128d5;
      pbVar20 = pbVar20 + 1;
      *pbVar20 = *pbVar20 + (char)uStack_128d5;
      *pbVar20 = *pbVar20 + (char)pbVar20;
      uStack_128d1 = (byte **)&UNK_01286ca1;
      pcVar26 = (char *)(**(code **)pbVar20)();
      cVar13 = (char)pcVar26;
      *pcVar26 = *pcVar26 + cVar13;
      *extraout_ECX = *extraout_ECX + 1;
      *pcVar26 = *pcVar26 + cVar13;
      *pcVar26 = *pcVar26 + (char)extraout_ECX;
      *pcVar26 = *pcVar26 + cVar13;
      *pcVar26 = *pcVar26 + cVar13;
      *pcVar26 = *pcVar26 + cVar13;
      *pcVar26 = *pcVar26;
      param_2 = _DAT_00090128;
      uStack_e8c3._3_1_ = SUB41(&uStack_e8bc,0);
      uStack_e8bc = (undefined1)((uint)apuStack_e8bb >> 0x18);
      uStack_e8bf = (undefined3)((uint)&uStack_e8bc >> 8);
      pcVar34 = (char *)(((uint)extraout_ECX | *(uint *)((int)extraout_ECX + 0x4e)) - 1);
      *_DAT_00090128 = *_DAT_00090128 + (char)_DAT_00090128;
      pbVar27 = extraout_EDX;
      apuStack_e8bb[0] = (undefined1 *)ppuVar33;
      goto code_r0x01286cd2;
    }
  }
  bVar11 = (byte)pbVar20;
  *pbVar20 = *pbVar20 & bVar11;
  *pbVar20 = *pbVar20 & bVar11;
  *(byte **)pbVar20 = pbVar20 + *(int *)pbVar20;
  *pbVar20 = *pbVar20 + bVar11;
  *pbVar20 = *pbVar20 | bVar11;
  *pbVar20 = *pbVar20 + bVar11;
  *pbVar20 = *pbVar20 + bVar11;
  pbVar20[0x450a0002] = pbVar20[0x450a0002] + bVar11;
  uStack_128d5 = SUB42(pbVar27,0);
  uStack_128d3 = (undefined1)((uint)pbVar27 >> 0x10);
  bStack_128d2 = (byte)((uint)pbVar27 >> 0x18);
  param_2 = pbVar27;
  ppuVar10 = (undefined1 **)puStack_10067;
code_r0x01286d03:
  puStack_10067 = (undefined1 *)ppuVar10;
  cStack_128d6 = (char)((uint)param_2 >> 0x18);
  piVar21 = (int *)((uint)pbVar20 & 0xffffff00);
  *piVar21 = (int)(*piVar21 + (int)piVar21);
  *(char *)piVar21 = (char)*piVar21;
  *(char *)piVar21 = (char)*piVar21;
  *(char *)piVar21 = (char)*piVar21;
  *(char *)piVar21 = (char)*piVar21;
  *(undefined1 *)((int)piVar21 + 0x450f0003) = *(undefined1 *)((int)piVar21 + 0x450f0003);
  puVar19 = (uint *)((int)piVar21 + -1);
  bVar11 = (byte)puVar19;
  *(byte *)puVar19 = *(byte *)puVar19 - bVar11;
  *(undefined2 *)(pcVar26 + -0x5e57fed8) = in_FS;
  *pcVar26 = *pcVar26 - bVar11;
  *puVar19 = *puVar19 | (uint)puVar19;
  *(byte *)puVar19 = *(byte *)puVar19 + bVar11;
  *(byte *)puVar19 = *(byte *)puVar19 + bVar11;
  *(char *)((int)piVar21 + 0x450e0003) = *(char *)((int)piVar21 + 0x450e0003) + bVar11;
  *(byte *)puVar19 = *(byte *)puVar19 ^ bVar11;
  *pcVar26 = *pcVar26 + '_';
  pcVar6 = (code *)swi(3);
  (*pcVar6)();
  return;
}

