// AutServi_ServiceFaultType2  entry=012c3928  body=39 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Instruction at (ram,0x012c3c68) overlaps instruction at (ram,0x012c3c66)
    */
/* WARNING: Control flow encountered bad instruction data */
/* WARNING (jumptable): Unable to track spacebase fully for stack */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Removing unreachable block (ram,0x012c3a66) */
/* WARNING: Removing unreachable block (ram,0x012c3ac9) */
/* WARNING: Removing unreachable block (ram,0x012c3bca) */
/* WARNING: Removing unreachable block (ram,0x012c3bdd) */
/* WARNING: Removing unreachable block (ram,0x012c3c51) */
/* WARNING: Removing unreachable block (ram,0x012c3a7e) */
/* WARNING: Type propagation algorithm not settling */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void AutServi_ServiceFaultType2(uint *param_1,int *param_2,int *param_3)

{
  ushort *puVar1;
  uint uVar2;
  undefined1 uVar3;
  code *pcVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined2 *puVar7;
  longlong lVar8;
  byte bVar9;
  char cVar10;
  byte bVar11;
  byte bVar12;
  byte bVar13;
  byte bVar14;
  char cVar21;
  undefined3 uVar22;
  byte *pbVar15;
  uint *puVar16;
  int iVar17;
  char *pcVar18;
  int *piVar19;
  undefined4 uVar20;
  int *extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined2 uVar23;
  char cVar25;
  int *piVar24;
  int *extraout_EDX;
  int *extraout_EDX_00;
  uint *unaff_EBX;
  uint *puVar26;
  short sVar27;
  undefined4 *puVar28;
  undefined4 *puVar29;
  undefined4 *puVar32;
  undefined1 *puVar33;
  undefined1 *puVar35;
  undefined1 *puVar36;
  undefined1 *puVar37;
  undefined1 *puVar38;
  undefined1 *puVar39;
  word *pwVar40;
  ushort uVar41;
  undefined1 **unaff_EBP;
  undefined4 *puVar42;
  undefined4 *puVar43;
  byte *unaff_ESI;
  byte *pbVar44;
  int iVar45;
  uint uVar46;
  undefined4 *unaff_EDI;
  undefined2 in_ES;
  undefined2 in_CS;
  undefined2 in_SS;
  undefined4 *in_FS_OFFSET;
  int in_GS_OFFSET;
  bool bVar47;
  bool bVar48;
  byte in_AF;
  bool bVar49;
  bool bVar50;
  byte in_TF;
  byte in_IF;
  bool bVar51;
  byte in_NT;
  byte in_AC;
  byte in_VIF;
  byte in_VIP;
  byte in_ID;
  undefined1 *apuStack_402a [4101];
  uint *in_stack_fffffff4;
  undefined4 *puVar30;
  undefined1 *puVar31;
  int iVar34;
  
  bVar14 = 0;
  do {
    *param_1 = (uint)(*param_1 + (int)param_1);
    cVar10 = (char)param_1;
    *(byte *)param_1 = (byte)*param_1 + cVar10;
    *(byte *)param_1 = (byte)*param_1 + cVar10;
    *(byte *)param_1 = (byte)*param_1 + cVar10;
    *(byte *)((int)param_1 + -0x6ffed3c7) = *(byte *)((int)param_1 + -0x6ffed3c7) + (char)param_2;
    piVar24 = (int *)CONCAT31((int3)((uint)param_2 >> 8),0x39);
    uVar22 = (undefined3)((uint)param_1 >> 8);
    bVar9 = cVar10 - 1;
    pbVar15 = (byte *)CONCAT31(uVar22,bVar9);
    *pbVar15 = *pbVar15 + bVar9;
    *pbVar15 = *pbVar15 + bVar9;
    *pbVar15 = *pbVar15 + bVar9;
    bVar11 = *pbVar15;
    *pbVar15 = *pbVar15 + bVar9;
    bVar13 = (byte)param_3;
    cVar25 = (char)((uint)param_2 >> 8);
    if ((char)*pbVar15 < '\0') {
      param_1 = (uint *)CONCAT31(uVar22,cVar10 + '{' + CARRY1(bVar11,bVar9));
    }
    else {
      cVar10 = cVar10 + -2;
      pcVar18 = (char *)CONCAT31(uVar22,cVar10);
      *pcVar18 = *pcVar18 + cVar10;
      pcVar18[-0x27ff2efe] = pcVar18[-0x27ff2efe] + cVar25;
      cVar21 = (char)((uint)param_1 >> 8);
      bVar11 = cVar10 + cVar21;
      in_stack_fffffff4 = (uint *)0x40;
      iVar17 = CONCAT22((short)((uint)param_1 >> 0x10),CONCAT11(cVar21 + bVar13,bVar11));
      if (SCARRY1(cVar21,bVar13) != (char)(cVar21 + bVar13) < '\0') {
        uVar22 = (undefined3)((uint)iVar17 >> 8);
        param_1 = (uint *)CONCAT31(uVar22,bVar11 + bVar13 +
                                          *(char *)CONCAT31(uVar22,bVar11 + bVar13) +
                                          CARRY1(bVar11,bVar13));
        break;
      }
      *(char *)(iVar17 + 0x6d) = *(char *)(iVar17 + 0x6d) + (char)unaff_EBX;
      cVar10 = (char)((uint)unaff_EBX >> 8);
      *(char *)(iVar17 + 0x6e) = *(char *)(iVar17 + 0x6e) + cVar10;
      pcVar18 = (char *)((int)unaff_EBP * 3 + 0x40);
      *pcVar18 = *pcVar18 + cVar10;
      *(char *)(iVar17 + 0x7400406f) = *(char *)(iVar17 + 0x7400406f) + bVar11 + 2;
      uVar20 = in((short)piVar24);
      *unaff_EDI = uVar20;
      pcVar18 = (char *)((int)param_3 + (int)unaff_EBP * 2 + 0x69d00040);
      *pcVar18 = *pcVar18 + cVar25;
      cVar10 = (char)(iVar17 + 4) + '9';
      param_1 = (uint *)CONCAT31((int3)((uint)(iVar17 + 4) >> 8),cVar10);
      unaff_EDI = unaff_EDI + 1;
      if ((POPCOUNT(cVar10) & 1U) != 0) goto code_r0x012c39c1;
    }
    (&stack0x00000042)[(int)unaff_EDI * 2] = (&stack0x00000042)[(int)unaff_EDI * 2] + cVar25;
    (&stack0x00000000)[(int)unaff_EDI * 2] = (&stack0x00000000)[(int)unaff_EDI * 2] + '9';
    piVar24 = (int *)((int)piVar24 + 1);
    pbVar15 = (byte *)((int)param_1 + -0x59);
    *pbVar15 = *pbVar15 + (char)param_1;
    *param_1 = *param_1 << 1 | (uint)((int)*param_1 < 0);
    param_2 = piVar24;
  } while ((char)*pbVar15 < '\0');
  *param_1 = *param_1 << 1 | (uint)((int)*param_1 < 0);
  bVar11 = (byte)param_1;
  *(byte *)param_1 = (byte)*param_1 + bVar11;
  *(byte *)param_1 = (byte)*param_1 + bVar11;
  *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar11;
  *(byte *)param_1 = (byte)*param_1 + bVar11;
  uVar22 = (undefined3)((uint)param_1 >> 8);
  bVar11 = bVar11 + bVar13 + *(char *)CONCAT31(uVar22,bVar11 + bVar13) + CARRY1(bVar11,bVar13);
  pbVar15 = (byte *)CONCAT31(uVar22,bVar11);
  *pbVar15 = *pbVar15 ^ bVar11;
  *pbVar15 = *pbVar15 + bVar11;
  pbVar15 = pbVar15 + 1;
  bVar11 = (byte)pbVar15;
  *pbVar15 = *pbVar15 + bVar11;
  uVar22 = (undefined3)((uint)pbVar15 >> 8);
  param_1 = (uint *)(CONCAT31(uVar22,bVar11 + bVar13 + *(char *)CONCAT31(uVar22,bVar11 + bVar13) +
                                     CARRY1(bVar11,bVar13)) + -1);
  bVar11 = (byte)param_1;
  *(byte *)param_1 = *(byte *)param_1 + bVar11;
  *(byte *)param_1 = *(byte *)param_1 + bVar11;
  *(byte *)param_1 = *(byte *)param_1 + bVar11;
  *(byte *)param_1 = *(byte *)param_1 + bVar11;
  *(byte *)param_1 = *(byte *)param_1 + bVar13;
  *(byte *)param_1 = *(byte *)param_1 + bVar11;
  unaff_EBP = apuStack_402a;
  apuStack_402a[0] = &stack0xffffffec;
  *(byte *)param_1 = *(byte *)param_1 ^ bVar11;
code_r0x012c39c1:
  *(byte *)param_1 = (byte)*param_1 + (char)param_1;
  pbVar15 = (byte *)((int)param_1 + 0x646f6346);
  uVar22 = (undefined3)((uint)pbVar15 >> 8);
  bVar9 = (char)pbVar15 + pbVar15[in_GS_OFFSET];
  pbVar15 = (byte *)CONCAT31(uVar22,bVar9);
  bVar11 = *pbVar15;
  *pbVar15 = *pbVar15 + bVar9;
  *pbVar15 = *pbVar15 + bVar9 + CARRY1(bVar11,bVar9);
  pcVar18 = (char *)CONCAT31(uVar22,bVar9);
  cVar10 = *pcVar18;
  *pcVar18 = *pcVar18 + bVar9;
  uVar41 = (ushort)unaff_EBP;
  if (SCARRY1(cVar10,bVar9)) {
    puVar16 = (uint *)CONCAT31(uVar22,bVar9 + *(char *)((int)in_FS_OFFSET + (int)pcVar18) + bVar13);
code_r0x012c3a3e:
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar27 = (uVar41 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar27) * sVar27;
    puVar32 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * -0x37fffffe);
    pbVar15 = (byte *)(CONCAT31((int3)((uint)puVar16 >> 8),
                                (char)puVar16 + (byte)*puVar16 +
                                ((longlong)(int)puVar32 !=
                                (longlong)(int)unaff_EBP[0x19] * -0x37fffffe)) + -1);
    *pbVar15 = *pbVar15 + (char)pbVar15;
    *pbVar15 = *pbVar15 + bVar13;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    pbVar44 = (byte *)0x0;
    if (unaff_ESI == (byte *)0xffffffff) {
code_r0x012c3ac5:
      unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                   CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
      piVar19 = (int *)((int)pbVar15 * 3 + 0x2c);
      *piVar19 = (int)(*piVar19 + (int)piVar24);
      *param_3 = (int)(*param_3 + (int)param_3);
      cVar10 = (char)pbVar15;
      *pbVar15 = *pbVar15 + cVar10;
      *pbVar15 = *pbVar15 + cVar10;
      *pbVar15 = *pbVar15 + cVar10;
      *pbVar15 = *pbVar15;
      puVar33 = (undefined1 *)puVar32;
code_r0x012c3ad9:
      bVar11 = (byte)pbVar15;
      bVar48 = 0x9c < bVar11;
      cVar10 = bVar11 + 99;
      puVar16 = (uint *)CONCAT31((int3)((uint)pbVar15 >> 8),cVar10);
      bVar50 = cVar10 < '\0';
      bVar49 = cVar10 == '\0';
      bVar47 = (POPCOUNT(cVar10) & 1U) == 0;
      bVar51 = SCARRY1(bVar11,'c');
    }
    else {
      in_stack_fffffff4 = (uint *)*puVar32;
      iVar45 = puVar32[1];
      unaff_EBP = (undefined1 **)puVar32[2];
      unaff_EBX = (uint *)puVar32[4];
      piVar24 = (int *)puVar32[5];
      param_3 = (int *)puVar32[6];
      iVar17 = puVar32[7];
      puVar1 = (ushort *)((int)unaff_EBP + 0x49);
      sVar27 = ((ushort)(puVar32 + 8) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar27) * sVar27;
      bVar9 = (char)iVar17 + *(char *)((int)in_FS_OFFSET + iVar17);
      pbVar15 = (byte *)CONCAT31((int3)((uint)iVar17 >> 8),bVar9);
      bVar11 = *pbVar15;
      *pbVar15 = *pbVar15 + bVar9;
      *pbVar15 = *pbVar15 + bVar9 + CARRY1(bVar11,bVar9);
      *pbVar15 = *pbVar15 + bVar9;
      *(char *)piVar24 = (char)*piVar24 + (char)piVar24;
      uVar46 = iVar45 + 1;
      bVar50 = (int)uVar46 < 0;
      bVar9 = POPCOUNT(uVar46 & 0xff);
      pbVar44 = (byte *)0x0;
      puVar33 = (undefined1 *)((int)puVar32 + 0x1f);
      if (uVar46 == 0) goto code_r0x012c3ad9;
      pbVar44 = *(byte **)((int)puVar32 + 0x23);
      unaff_EBP = *(undefined1 ***)((int)puVar32 + 0x27);
      unaff_EBX = *(uint **)((int)puVar32 + 0x2f);
      piVar24 = *(int **)((int)puVar32 + 0x33);
      param_3 = *(int **)((int)puVar32 + 0x37);
      puVar16 = *(uint **)((int)puVar32 + 0x3b);
      puVar33 = (undefined1 *)((int)puVar32 + 0x3f);
      puVar1 = (ushort *)((int)unaff_EBP + 0x49);
      sVar27 = ((ushort)((int)puVar32 + 0x3f) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar27) * sVar27;
      in_stack_fffffff4 = *(uint **)((int)puVar32 + 0x3f);
      *(uint **)((int)puVar32 + 0x3f) = unaff_EBX;
      if (!SCARRY4(iVar45,1)) goto code_r0x012c3a70;
      puVar26 = puVar16 + 0x18c10000;
      bVar11 = (byte)puVar16;
      bVar48 = CARRY1((byte)*puVar26,bVar11);
      bVar51 = SCARRY1((byte)*puVar26,bVar11);
      *(byte *)puVar26 = (byte)*puVar26 + bVar11;
      bVar50 = (char)(byte)*puVar26 < '\0';
      bVar49 = (byte)*puVar26 == 0;
      bVar47 = (POPCOUNT((byte)*puVar26) & 1U) == 0;
    }
code_r0x012c3adb:
    pbVar15 = pbVar44 + 4;
    out(*(undefined4 *)pbVar44,(short)piVar24);
    *(uint *)(puVar33 + -4) =
         (uint)(in_NT & 1) * 0x4000 | (uint)bVar51 * 0x800 | (uint)(in_IF & 1) * 0x200 |
         (uint)(in_TF & 1) * 0x100 | (uint)bVar50 * 0x80 | (uint)bVar49 * 0x40 |
         (uint)(in_AF & 1) * 0x10 | (uint)bVar47 * 4 | (uint)bVar48 | (uint)(in_ID & 1) * 0x200000 |
         (uint)(in_VIP & 1) * 0x100000 | (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
    *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16 + bVar48;
    unaff_EBX = (uint *)CONCAT22((short)((uint)unaff_EBX >> 0x10),
                                 CONCAT11((char)((uint)unaff_EBX >> 8) * '\x02',(char)unaff_EBX));
    puVar28 = *(undefined4 **)(puVar33 + -4);
    puVar42 = unaff_EBP;
code_r0x012c3ae7:
    iVar17 = CONCAT31((int3)((uint)((int)puVar16 + 1) >> 8),(char)(byte *)((int)puVar16 + 1) + -1) +
             1;
    bVar9 = (char)iVar17 - 1;
    puVar16 = (uint *)CONCAT31((int3)((uint)iVar17 >> 8),bVar9);
    *puVar16 = *puVar16 | (uint)puVar16;
    *(byte *)puVar16 = (byte)*puVar16 + bVar9;
    *(byte *)puVar16 = (byte)*puVar16 + bVar9;
    pbVar44 = (byte *)((int)puVar16 + 0x65090001);
    bVar11 = *pbVar44;
    *pbVar44 = *pbVar44 + bVar9;
    bVar47 = (char)*pbVar44 < '\0';
    puVar26 = unaff_EBX;
    pbVar44 = pbVar15;
    if (!CARRY1(bVar11,bVar9)) {
      pbVar44 = pbVar15 + 4;
      out(*(undefined4 *)pbVar15,(short)piVar24);
      unaff_EBP = (undefined1 **)puVar42;
code_r0x012c3afd:
      out(*(undefined4 *)pbVar44,(short)piVar24);
      *(undefined1 ***)((int)puVar28 + -4) = unaff_EBP;
      pbVar15 = (byte *)((int)puVar16 + 1);
      *pbVar15 = *pbVar15 + (char)pbVar15;
                    /* WARNING: Could not recover jumptable at 0x012c3b09. Too many branches */
                    /* WARNING: Treating indirect jump as call */
      (**(code **)((int)puVar16 + (int)pbVar15 * 2 + 0x2d))();
      return;
    }
code_r0x012c3b6e:
    *(undefined4 *)((int)puVar28 + -4) = 0x76726553;
    puVar36 = (undefined1 *)(*(int *)((int)puVar26 + 0x65) * 0x74726f50);
    *(undefined1 **)(puVar36 + -4) = puVar36;
    if (bVar47) {
      *(byte *)(in_GS_OFFSET + 0x6d090040) = *(byte *)(in_GS_OFFSET + 0x6d090040) | (byte)puVar26;
      bVar14 = in((short)piVar24);
      unaff_EBX = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),bVar14 + 0x7b);
      *in_stack_fffffff4 = *in_stack_fffffff4 << 1 | (uint)(bVar14 < 0x85);
      *(undefined2 *)(puVar36 + -8) = in_CS;
      puVar37 = puVar36 + -0xc;
      *(undefined **)(puVar36 + -0xc) = &UNK_012c3b90;
      puVar16 = (uint *)(*(code *)(puVar42 + -0x357b642))(puVar26);
      param_3 = (int *)CONCAT31((int3)((uint)extraout_ECX_00 >> 8),
                                (byte)extraout_ECX_00 ^ *(byte *)((int)extraout_EDX_00 + 0x72));
      puVar38 = puVar37 + -4;
      *(uint **)(puVar37 + -4) = unaff_EBX;
      piVar24 = extraout_EDX_00;
code_r0x012c3b9b:
      iVar17 = *(int *)((int)unaff_EBX + 0x5f);
      pwVar40 = (word *)(puVar38 + -4);
      *(int **)(puVar38 + -4) = piVar24;
      *puVar16 = (uint)(*puVar16 + (int)puVar16);
      *puVar16 = (uint)(*puVar16 + (int)puVar16);
      puVar16 = puVar16 + 0x1a59dbd3;
      out(*(undefined1 *)(iVar17 * 0x45505553),(short)piVar24);
      *unaff_EBX = (uint)(*unaff_EBX + (int)puVar16);
      uVar46 = *puVar16;
      bVar14 = (byte)puVar16;
      uVar3 = in((short)piVar24);
      *(undefined1 *)in_stack_fffffff4 = uVar3;
      if (CONCAT31((int3)((uint)param_3 >> 8),(char)param_3 + (char)uVar46) == -1) {
        *(undefined4 *)(puVar38 + -8) = 0x76726553;
        lVar8 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x74726f50;
        puVar39 = (undefined1 *)lVar8;
        *(undefined1 **)(puVar39 + -4) = puVar39;
        if ((int)puVar39 == lVar8) {
                    /* WARNING: Bad instruction - Truncating control flow here */
          halt_baddata();
        }
code_r0x012c3c3b:
        *(undefined **)(puVar39 + -4) = &UNK_012c3c48;
        FUN_0040964c(puVar42 + -1,
                     L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc?singleWsdl");
        puVar16 = unaff_EBX;
        puVar28 = (undefined4 *)puVar39;
      }
      else {
        puVar16 = (uint *)(uint)(byte)(bVar14 + 0x9c + (0xac < bVar14) + -1 +
                                      (0xb6 < (byte)(bVar14 + 0x53) ||
                                      CARRY1(bVar14 + 0x9c,0xac < bVar14)));
code_r0x012c3c11:
        uVar20 = puVar42[-1];
        *(undefined **)((int)pwVar40 + -4) = &UNK_012c3c1b;
        thunk_FUN_004089f4(uVar20);
        *(undefined4 **)((int)pwVar40 + -4) = puVar42;
        *(undefined **)((int)pwVar40 + -8) = &UNK_012c3d15;
        puVar39 = (undefined1 *)((int)pwVar40 + -0xc);
        *(undefined4 *)((int)pwVar40 + -0xc) = *in_FS_OFFSET;
        *in_FS_OFFSET = (undefined1 *)((int)pwVar40 + -0xc);
        uVar20 = puVar42[2];
        *(undefined **)((int)pwVar40 + -0x10) = &UNK_012c3c31;
        FUN_0040cad0(uVar20);
        puVar28 = (undefined4 *)((int)pwVar40 + -0xc);
        if (puVar42[-1] == 0) {
          unaff_EBX = puVar16;
          if ((char)puVar16 != '\0') goto code_r0x012c3c3b;
          *(undefined **)((int)pwVar40 + -0x10) = &UNK_012c3c57;
          FUN_0040964c(puVar42 + -1,L"https://authsoapapi.superentegrator.com/AuthServiceNoNS.svc");
          puVar28 = (undefined4 *)((int)pwVar40 + -0xc);
        }
      }
      puVar26 = puVar16;
      unaff_EBX = puVar16;
      puVar43 = puVar42;
      if (puVar42[-2] == 0) goto code_r0x012c3c61;
    }
    else {
      bVar47 = CARRY4((uint)puRam69676f6c,(uint)param_3);
      puRam69676f6c = puRam69676f6c + (int)param_3;
code_r0x012c3bf3:
      uVar23 = SUB42(piVar24,0);
      out(*pbVar44,uVar23);
      *(int **)(puVar36 + -8) = piVar24;
      if (bVar47) {
        out(*(undefined4 *)(pbVar44 + (uint)bVar14 * -2 + 1),uVar23);
        out((pbVar44 + (uint)bVar14 * -2 + 1)[(uint)bVar14 * -8 + 4],uVar23);
        *(byte *)(puVar26 + -0x4dd2a90) = (byte)puVar26[-0x4dd2a90] + (char)param_3;
                    /* WARNING (jumptable): Read-only address (ram,0x02012c26) is written */
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
        pwVar40 = &WORD_02012c26;
        puVar42[-2] = param_3;
        puVar42[-1] = piVar24;
        _WORD_02012c26 = puVar26;
        goto code_r0x012c3c11;
      }
      iVar17 = *(int *)((int)in_stack_fffffff4 * 9 + -0x140bba77);
      puVar28 = (undefined4 *)(puVar36 + iVar17 + -0xc);
      *(undefined2 *)(puVar36 + iVar17 + -0xc) = in_ES;
    }
    cVar10 = (char)puVar26;
    puVar42[-3] = puVar42[-2];
  }
  else {
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar27 = (uVar41 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar27) * sVar27;
    puVar28 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * -0x63fffffe);
    *pcVar18 = *pcVar18 + bVar9 +
               ((longlong)(int)puVar28 != (longlong)(int)unaff_EBP[0x19] * -0x63fffffe);
    *pcVar18 = *pcVar18 + bVar9;
    uVar23 = SUB42(piVar24,0);
    out(*(undefined4 *)unaff_ESI,uVar23);
    pbVar15 = unaff_ESI + 8;
    out(*(undefined4 *)(unaff_ESI + 4),uVar23);
    bVar12 = (bVar9 | unaff_ESI[0x65]) +
             *(char *)(in_GS_OFFSET + CONCAT31(uVar22,bVar9 | unaff_ESI[0x65]));
    pbVar44 = (byte *)CONCAT31(uVar22,bVar12);
    bVar11 = *pbVar44;
    *pbVar44 = *pbVar44 + bVar12;
    *pbVar44 = *pbVar44 + bVar12 + CARRY1(bVar11,bVar12);
    bVar47 = CARRY1(*pbVar44,bVar12);
    *pbVar44 = *pbVar44 + bVar12;
    bVar11 = bVar12 + 0x46;
    cVar10 = bVar11 + bVar47;
    puVar16 = (uint *)CONCAT31(uVar22,cVar10);
    bVar50 = cVar10 < '\0';
    bVar9 = POPCOUNT(cVar10);
    puVar42 = unaff_EBP;
    if (0xb9 < bVar12 || CARRY1(bVar11,bVar47)) goto code_r0x012c3ae7;
    out(*(undefined4 *)pbVar15,uVar23);
    pbVar44 = unaff_ESI + 0x10;
    out(*(undefined4 *)(unaff_ESI + 0xc),uVar23);
    puVar26 = (uint *)*puVar28;
    *puVar28 = unaff_EBX;
    if (SCARRY1(bVar12,'F') != SCARRY1(bVar11,bVar47)) {
      puVar28[-1] = unaff_EBX;
      in_stack_fffffff4 = puVar26;
code_r0x012c3a70:
      bVar47 = (bVar9 & 1) == 0;
      puVar1 = (ushort *)((int)param_3 + 0x66);
      sVar27 = ((ushort)unaff_EBP & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar27) * sVar27;
      puVar28 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * 0x53110002);
      if ((longlong)(int)puVar28 == (longlong)(int)unaff_EBP[0x19] * 0x53110002) {
        lVar8 = (longlong)*(int *)((int)unaff_EBX + 0x65) * 0x6c756146;
        puVar28 = (undefined4 *)lVar8;
        bVar48 = (int)puVar28 != lVar8;
        if (0 < sVar27) {
          puVar26 = in_stack_fffffff4 + 0x19;
          sVar27 = ((ushort)unaff_EBP & 3) - ((ushort)*puVar26 & 3);
          bVar49 = 0 < sVar27;
          *(ushort *)puVar26 = (short)*puVar26 + (ushort)bVar49 * sVar27;
          puVar33 = (undefined1 *)((int)puVar28 + -4);
          *(uint *)((int)puVar28 + -4) =
               (uint)(in_NT & 1) * 0x4000 | (uint)bVar48 * 0x800 | (uint)(in_IF & 1) * 0x200 |
               (uint)(in_TF & 1) * 0x100 | (uint)bVar50 * 0x80 | (uint)bVar49 * 0x40 |
               (uint)(in_AF & 1) * 0x10 | (uint)bVar47 * 4 | (uint)bVar48 |
               (uint)(in_ID & 1) * 0x200000 | (uint)(in_VIP & 1) * 0x100000 |
               (uint)(in_VIF & 1) * 0x80000 | (uint)(in_AC & 1) * 0x40000;
          bVar51 = bVar48;
          goto code_r0x012c3adb;
        }
        if (bVar50) {
          param_3 = (int *)CONCAT31((int3)((uint)param_3 >> 8),
                                    (byte)param_3 ^
                                    *(byte *)((int)unaff_EBX + in_GS_OFFSET + 0x2c3a90c0));
          bVar47 = CARRY4(*in_stack_fffffff4,(uint)puVar16);
          *in_stack_fffffff4 = (uint)(*in_stack_fffffff4 + (int)puVar16);
          goto code_r0x012c3a91;
        }
      }
      else {
code_r0x012c3af3:
        *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
        *(char *)param_3 = (char)*param_3;
      }
      *(uint *)((int)unaff_EBP + 0x72) = *(uint *)((int)unaff_EBP + 0x72) | (uint)puVar28;
      goto code_r0x012c3afd;
    }
    puVar1 = (ushort *)((int)param_3 + 0x66);
    sVar27 = (uVar41 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar27) * sVar27;
    puVar28 = (undefined4 *)((longlong)(int)unaff_EBP[0x19] * -0x37fffffe);
    puVar16 = (uint *)(CONCAT31(uVar22,cVar10 + (byte)*puVar16 +
                                       ((longlong)(int)puVar28 !=
                                       (longlong)(int)unaff_EBP[0x19] * -0x37fffffe)) + 1);
    bVar9 = (byte)puVar16;
    *(byte *)puVar16 = *(byte *)puVar16 + bVar9;
    pbVar15 = pbVar44 + (int)puVar16 * 2;
    bVar11 = *pbVar15;
    *pbVar15 = *pbVar15 + bVar9;
    uVar46 = in(uVar23);
    *puVar26 = uVar46;
    bVar47 = false;
    in_stack_fffffff4 = puVar26 + 1;
    if (CARRY1(bVar11,bVar9)) {
      bVar9 = bVar9 + *(byte *)puVar16;
      puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),bVar9);
      uVar46 = *puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + bVar9;
      *(byte *)puVar16 = (byte)*puVar16 + bVar9 + CARRY1((byte)uVar46,bVar9);
      puVar29 = (undefined4 *)((int)puVar28 + 1);
      puVar30 = (undefined4 *)((int)puVar28 + 1);
      puVar31 = (undefined1 *)((int)puVar28 + 1);
      puVar28 = (undefined4 *)((int)puVar28 + 1);
      *(byte *)puVar16 = (byte)*puVar16 + bVar9;
      bVar11 = *pbVar44;
      *pbVar44 = *pbVar44 + bVar13;
      bVar47 = SCARRY4((int)pbVar44,1);
      pbVar44 = unaff_ESI + 0x11;
      in_stack_fffffff4 = puVar26 + 2;
      uVar46 = in(uVar23);
      puVar26[1] = uVar46;
      if (CARRY1(bVar11,bVar13)) {
        in_stack_fffffff4 = (uint *)*puVar29;
        *puVar30 = unaff_EBX;
        unaff_ESI = pbVar44;
        if (!bVar47) goto code_r0x012c3a3e;
        puVar28 = (undefined4 *)(puVar31 + (int)piVar24);
      }
code_r0x012c3aa1:
      uVar22 = (undefined3)((uint)puVar16 >> 8);
      bVar13 = ((byte)puVar16 ^ *(byte *)((int)puVar16 + in_GS_OFFSET + -0x2bfed3c7)) - 0x2f;
      puVar16 = (uint *)CONCAT31(uVar22,bVar13);
      pbVar15 = (byte *)((int)puVar16 * 2);
      bVar9 = *pbVar15;
      bVar11 = *pbVar15;
      *pbVar15 = *pbVar15 + bVar13;
      if (!SCARRY1(bVar11,bVar13)) {
        pbVar44 = (byte *)puVar42[0x1d];
      }
      puVar35 = (undefined1 *)((int)puVar28 + -4);
      *(uint **)((int)puVar28 + -4) = unaff_EBX;
      if (!CARRY1(bVar9,bVar13)) {
        pbVar44 = (byte *)(*(int *)((int)unaff_EBX + 0x5f) * 0x45505553);
        *(int **)((int)puVar28 + -8) = piVar24;
        pbVar15 = (byte *)CONCAT31(uVar22,bVar13);
        unaff_EBP = (undefined1 **)((int)puVar28 + -0xc);
        *(undefined4 **)((int)puVar28 + -0xc) = puVar42;
        puVar32 = (undefined4 *)((int)puVar28 + -0x401e);
        *pbVar15 = *pbVar15 ^ bVar13;
        goto code_r0x012c3ac5;
      }
    }
    else {
code_r0x012c3a91:
      puVar26 = (uint *)((int)unaff_EBX + 0x65);
      uVar46 = *puVar26;
      uVar2 = *puVar26;
      *puVar26 = (uint)((char *)(uVar2 + (int)piVar24) + bVar47);
      if (CARRY4(uVar46,(uint)piVar24) || CARRY4(uVar2 + (int)piVar24,(uint)bVar47)) {
        bVar11 = (char)puVar16 - 1;
        puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),bVar11);
        *(byte *)(puVar16 + 0xb) = bVar11;
      }
      else {
        puVar28 = (undefined4 *)(*(int *)((int)unaff_EBX + 0x65) * 0x6c756146);
        if (*puVar26 == 0) goto code_r0x012c3af3;
        puVar42 = unaff_EBP;
        if ((int)*puVar26 < 0) goto code_r0x012c3aa1;
      }
      *param_3 = *param_3 + (int)param_3;
      cVar10 = (char)puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + cVar10;
      *(byte *)puVar16 = (byte)*puVar16 + cVar10;
      *(byte *)puVar16 = (byte)*puVar16 + cVar10;
      *(char *)piVar24 = (char)*piVar24;
      iVar17 = (int)unaff_EBP + *(int *)((int)unaff_EBP + 0x73);
      sVar27 = (short)puVar28 + -2;
      puVar7 = (undefined2 *)segment(in_SS,sVar27);
      *puVar7 = (short)iVar17;
      puVar42 = (undefined4 *)CONCAT22((short)((uint)iVar17 >> 0x10),sVar27);
      iVar34 = CONCAT22((short)((uint)puVar28 >> 0x10),(short)puVar28 + -0x4014);
      pbVar15 = (byte *)((int)puVar16 + -1);
      *pbVar15 = *pbVar15 + (char)pbVar15;
      pcVar4 = *(code **)((int)puVar16 + -0x53fed3c1);
      puVar35 = (undefined1 *)(iVar34 + -4);
      *(undefined **)(iVar34 + -4) = &UNK_012c3b2d;
      iVar17 = (*pcVar4)();
      puVar16 = (uint *)CONCAT31((int3)((uint)(iVar17 + 1) >> 8),(char)(iVar17 + 1) + -1);
      *puVar16 = *puVar16 | (uint)puVar16;
      param_3 = extraout_ECX;
      piVar24 = extraout_EDX;
    }
    piVar19 = (int *)((int)puVar16 * 3 + 0x9012c);
    *piVar19 = (int)(*piVar19 + (int)puVar42);
    bVar9 = (byte)puVar16;
    *(byte *)puVar16 = (char)*puVar16 + bVar9;
    *(byte *)puVar16 = (char)*puVar16 + bVar9;
    pbVar15 = (byte *)((int)puVar16 + 0x74070003);
    bVar11 = *pbVar15;
    *pbVar15 = *pbVar15 + bVar9;
    if (CARRY1(bVar11,bVar9)) {
      *(undefined4 **)(puVar35 + -4) = puVar42;
      puVar38 = puVar35 + -8;
      *(uint **)(puVar35 + -8) = puVar16;
      puVar42 = (undefined4 *)((int)puVar42 + 1);
      goto code_r0x012c3b9b;
    }
    puVar1 = (ushort *)((int)puVar42 + 0x49);
    sVar27 = ((ushort)puVar35 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar27) * sVar27;
    in_stack_fffffff4 =
         (uint *)((int)in_stack_fffffff4 + *(int *)((int)in_stack_fffffff4 + 0x2012c3a));
    *(byte *)unaff_EBX = (byte)*unaff_EBX + bVar9;
    uVar22 = (undefined3)((uint)puVar16 >> 8);
    pcVar18 = (char *)(CONCAT31(uVar22,(bVar9 - 1) + *(char *)CONCAT31(uVar22,bVar9 - 1)) + *piVar24
                      );
    uVar22 = (undefined3)((uint)pcVar18 >> 8);
    cVar10 = (char)pcVar18 + *pcVar18;
    piVar19 = (int *)CONCAT31(uVar22,cVar10);
    iVar17 = *piVar19;
    bVar9 = cVar10 + (char)*piVar19;
    bVar47 = CARRY1(bVar9,*(byte *)CONCAT31(uVar22,bVar9));
    bVar9 = bVar9 + *(byte *)CONCAT31(uVar22,bVar9);
    puVar28 = (undefined4 *)(puVar35 + iVar17 + -4);
    puVar36 = puVar35 + iVar17 + -4;
    *(undefined4 *)(puVar35 + iVar17 + -4) = 0xf012c3b;
    bVar11 = bVar9 + 0x49;
    bVar50 = CARRY1(bVar11,bVar47);
    cVar10 = bVar11 + bVar47;
    puVar16 = (uint *)CONCAT31(uVar22,cVar10);
    bVar48 = SCARRY4((int)param_3,1);
    param_3 = (int *)((int)param_3 + 1);
    bVar47 = (int)param_3 < 0;
    puVar26 = unaff_EBX;
    if (param_3 == (int *)0x0) goto code_r0x012c3b6e;
    out(*pbVar44,(short)piVar24);
    *(int **)(puVar35 + iVar17 + -8) = piVar24;
                    /* WARNING: Read-only address (ram,0x02012c26) is written */
    if ((bVar48) && (0xb6 < bVar9 || bVar50)) {
      bVar47 = false;
      puVar16 = (uint *)((byte)(cVar10 + (0xb6 < bVar9 || bVar50) + 0x35) | 0x69676f6c);
      pbVar44 = pbVar44 + (uint)bVar14 * -2 + 1;
      goto code_r0x012c3bf3;
    }
    puVar43 = (undefined4 *)*puVar42;
    puVar28 = puVar42 + 1;
code_r0x012c3c61:
    cVar10 = (char)unaff_EBX;
    *(undefined **)((int)puVar28 + -4) = &UNK_012c3c6b;
    uVar20 = FUN_00d03fd8(&PTR_FUN_00d03c94);
    puVar43[-3] = uVar20;
    puVar42 = puVar43;
  }
  *(undefined4 **)((int)puVar28 + -4) = puVar42;
  *(undefined **)((int)puVar28 + -8) = &UNK_012c3cf8;
  *(undefined4 *)((int)puVar28 + -0xc) = *in_FS_OFFSET;
  *in_FS_OFFSET = (undefined1 *)((int)puVar28 + -0xc);
  uVar20 = puVar42[2];
  iVar17 = puVar42[-3];
  if (iVar17 != 0) {
    iVar17 = iVar17 + 0xe0;
  }
  *(undefined **)((int)puVar28 + -0x10) = &UNK_012c3c9e;
  FUN_0040cb14(uVar20,iVar17,&UNK_012c3e44);
  if (cVar10 == '\0') {
    uVar20 = puVar42[-1];
    uVar5 = puVar42[-3];
    *(undefined **)((int)puVar28 + -0x10) = &UNK_012c3cd4;
    FUN_00d043b8(uVar5,uVar20);
  }
  else {
    uVar20 = puVar42[-1];
    uVar5 = puVar42[-3];
    *(undefined **)((int)puVar28 + -0x10) = &UNK_012c3cad;
    FUN_00d04424(uVar5,uVar20);
    uVar20 = puVar42[-3];
    *(undefined **)((int)puVar28 + -0x10) = &UNK_012c3cba;
    FUN_00d04360(uVar20,L"AuthService");
    uVar20 = puVar42[-3];
    *(undefined **)((int)puVar28 + -0x10) = &UNK_012c3cc7;
    FUN_00d04308(uVar20,L"HttpSoap12");
  }
  uVar20 = *(undefined4 *)((int)puVar28 + -0xc);
  uVar5 = *(undefined4 *)((int)puVar28 + -4);
  *in_FS_OFFSET = uVar20;
  *(undefined **)((int)puVar28 + -4) = &UNK_012c3cff;
  if ((*(int *)puVar42[2] == 0) && (puVar42[-2] == 0)) {
    uVar6 = puVar42[-3];
    *(undefined **)((int)puVar28 + -8) = &UNK_012c3cf7;
    FUN_00406a1c(uVar6,uVar20,uVar5);
  }
  return;
}

