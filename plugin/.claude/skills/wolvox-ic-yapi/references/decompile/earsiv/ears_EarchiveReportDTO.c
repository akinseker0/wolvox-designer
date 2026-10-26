// ears_EarchiveReportDTO  entry=00d23ee8  body=39 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




/* WARNING: Control flow encountered bad instruction data */
/* WARNING: Instruction at (ram,0x00d24344) overlaps instruction at (ram,0x00d24343)
    */
/* WARNING (jumptable): Unable to track spacebase fully for stack */
/* WARNING: Unable to track spacebase fully for stack */
/* WARNING: Removing unreachable block (ram,0x00d23fcb) */
/* WARNING: Removing unreachable block (ram,0x00d24033) */
/* WARNING: Removing unreachable block (ram,0x00d23fce) */
/* WARNING: Removing unreachable block (ram,0x00d23fe4) */
/* WARNING: Removing unreachable block (ram,0x00d2405b) */
/* WARNING: Removing unreachable block (ram,0x00d23fe6) */
/* WARNING: Removing unreachable block (ram,0x00d23fe8) */
/* WARNING: Removing unreachable block (ram,0x00d23feb) */
/* WARNING: Removing unreachable block (ram,0x00d23fec) */
/* WARNING: Removing unreachable block (ram,0x00d24055) */
/* WARNING: Removing unreachable block (ram,0x00d24058) */
/* WARNING: Removing unreachable block (ram,0x00d24045) */
/* WARNING: Removing unreachable block (ram,0x00d24047) */
/* WARNING: Removing unreachable block (ram,0x00d23ff3) */
/* WARNING: Removing unreachable block (ram,0x00d23ff0) */
/* WARNING: Removing unreachable block (ram,0x00d24061) */
/* WARNING: Removing unreachable block (ram,0x00d24000) */
/* WARNING: Removing unreachable block (ram,0x00d24002) */
/* WARNING: Removing unreachable block (ram,0x00d24049) */
/* WARNING: Removing unreachable block (ram,0x00d24007) */
/* WARNING: Removing unreachable block (ram,0x00d24003) */
/* WARNING: Removing unreachable block (ram,0x00d2403e) */
/* WARNING: Removing unreachable block (ram,0x00d2402b) */
/* WARNING: Removing unreachable block (ram,0x00d2402d) */
/* WARNING: Removing unreachable block (ram,0x00d24098) */
/* WARNING: Removing unreachable block (ram,0x00d2402f) */
/* WARNING: Removing unreachable block (ram,0x00d24031) */
/* WARNING: Removing unreachable block (ram,0x00d24041) */
/* WARNING: Removing unreachable block (ram,0x00d24044) */
/* WARNING: Removing unreachable block (ram,0x00d24046) */
/* WARNING: Removing unreachable block (ram,0x00d24048) */
/* WARNING: Removing unreachable block (ram,0x00d240ae) */
/* WARNING: Removing unreachable block (ram,0x00d2404b) */
/* WARNING: Removing unreachable block (ram,0x00d2404d) */
/* WARNING: Removing unreachable block (ram,0x00d2404f) */
/* WARNING: Removing unreachable block (ram,0x00d240c3) */
/* WARNING: Removing unreachable block (ram,0x00d24254) */
/* WARNING: Removing unreachable block (ram,0x00d24076) */
/* WARNING: Heritage AFTER dead removal. Example location: r0x66005226 : 0x00d2400c */
/* WARNING: Removing unreachable block (ram,0x00d24231) */
/* WARNING: Removing unreachable block (ram,0x00d242a7) */
/* WARNING: Removing unreachable block (ram,0x00d24233) */
/* WARNING: Restarted to delay deadcode elimination for space: ram */

void ears_EarchiveReportDTO(int param_1,undefined4 param_2,char *param_3)

{
  ushort *puVar1;
  uint *puVar2;
  int iVar3;
  uint uVar4;
  short sVar5;
  char *pcVar6;
  byte bVar7;
  byte bVar8;
  undefined1 uVar9;
  byte bVar10;
  char cVar18;
  byte *pbVar11;
  int iVar12;
  uint3 uVar19;
  undefined4 *puVar13;
  undefined1 *puVar14;
  char *pcVar15;
  uint *puVar16;
  undefined3 uVar20;
  undefined2 uVar21;
  uint uVar17;
  byte bVar22;
  byte *pbVar23;
  int extraout_ECX;
  char cVar24;
  int *piVar25;
  int *extraout_EDX;
  int unaff_EBX;
  byte *pbVar26;
  undefined4 uVar27;
  int iVar28;
  undefined1 *puVar29;
  undefined1 *puVar30;
  undefined1 *puVar31;
  undefined1 *puVar32;
  undefined1 *puVar33;
  undefined1 *puVar34;
  undefined1 *puVar35;
  undefined1 *puVar36;
  int unaff_EBP;
  char *pcVar37;
  undefined4 uVar38;
  byte *pbVar39;
  byte *pbVar40;
  byte *pbVar41;
  int unaff_EDI;
  byte *pbVar42;
  undefined2 in_ES;
  undefined2 in_CS;
  undefined2 in_GS;
  int in_GS_OFFSET;
  byte in_AF;
  byte bVar43;
  bool bVar44;
  bool bVar45;
  undefined1 in_XMM6 [16];
  
  param_1 = param_1 + 1;
  bVar43 = 9 < ((byte)param_1 & 0xf) | in_AF;
  uVar17 = CONCAT31((int3)((uint)param_1 >> 8),(byte)param_1 + bVar43 * -6) & 0xffffff0f;
  bVar10 = (byte)uVar17;
  cVar18 = (char)((uint)param_1 >> 8) - bVar43;
  pbVar11 = (byte *)CONCAT22((short)(uVar17 >> 0x10),CONCAT11(cVar18,bVar10));
  bVar22 = (byte)param_3;
  *pbVar11 = *pbVar11 << (bVar22 & 7) | *pbVar11 >> 8 - (bVar22 & 7);
  *pbVar11 = *pbVar11 + bVar10;
  *pbVar11 = *pbVar11 + bVar10;
  *pbVar11 = *pbVar11 + bVar10;
  *pbVar11 = *pbVar11 + bVar10;
  bVar43 = 9 < bVar10 | bVar43;
  uVar17 = CONCAT31((int3)((uint)pbVar11 >> 8),bVar10 + bVar43 * -6) & 0xffffff0f;
  bVar10 = (byte)uVar17;
  cVar18 = cVar18 - bVar43;
  pbVar11 = (byte *)CONCAT22((short)(uVar17 >> 0x10),CONCAT11(cVar18,bVar10));
  *pbVar11 = *pbVar11 << (bVar22 & 7) | *pbVar11 >> 8 - (bVar22 & 7);
  bVar43 = 9 < bVar10 | bVar43;
  uVar17 = CONCAT31((int3)((uint)pbVar11 >> 8),bVar10 + bVar43 * -6) & 0xffffff0f;
  pbVar11 = (byte *)CONCAT22((short)(uVar17 >> 0x10),CONCAT11(cVar18 - bVar43,(char)uVar17));
  *pbVar11 = *pbVar11 << (bVar22 & 7) | *pbVar11 >> 8 - (bVar22 & 7);
  bVar45 = ((uint)param_3 & 0x1f) == 0;
  pbVar11 = pbVar11 + (-0xd241 - (uint)(byte)(bVar45 * bVar43 | !bVar45 * ((*pbVar11 & 1) != 0)));
  cVar18 = (char)pbVar11;
  *pbVar11 = *pbVar11 + cVar18;
  *param_3 = *param_3 + (char)((uint)param_3 >> 8);
  bVar22 = bVar22 + 1;
  *pbVar11 = *pbVar11 << (bVar22 & 7) | *pbVar11 >> 8 - (bVar22 & 7);
  *pbVar11 = *pbVar11 + cVar18;
  pcVar15 = (char *)(unaff_EDI + -0x30 + unaff_EBX * 8);
  *pcVar15 = *pcVar15 + bVar22;
  pcRam6600d23d = (char *)0x40;
  cVar24 = (char)param_2;
  iVar12 = CONCAT31((int3)((uint)pbVar11 >> 8),cVar18 + bVar22 + cVar24);
  pbRam6600d239 = (byte *)0x40;
  pcVar15 = (char *)(unaff_EBP * 2 + 0x6d2c0040);
  *pcVar15 = *pcVar15 + (char)((uint)param_2 >> 8);
  pcVar15 = (char *)(unaff_EBP * 3 + 0x40);
  *pcVar15 = *pcVar15 + bVar22;
  *(char *)(iVar12 + 0x6e) = *(char *)(iVar12 + 0x6e) + cVar24;
  pcVar15 = (char *)(unaff_EBP * 3 + 0x40);
  *pcVar15 = *pcVar15 + cVar24;
  *(char *)(iVar12 + 0x6f) = *(char *)(iVar12 + 0x6f) + bVar22;
  param_3[unaff_EBP * 2 + 0x69c00041] =
       param_3[unaff_EBP * 2 + 0x69c00041] + (char)((uint)(iVar12 + 3) >> 8);
  *(char *)(unaff_EBP + -0x2e) = *(char *)(unaff_EBP + -0x2e) + (char)((uint)unaff_EBX >> 8);
  iVar12 = iRam6600d251;
  piVar25 = piRam6600d24d;
  pbVar26 = pbRam6600d249;
  uVar27 = uRam6600d241;
  pcVar6 = pcRam6600d23d;
  pbVar11 = pbRam6600d239;
  *puRam6600d255 = *puRam6600d255 << 1 | (uint)((int)*puRam6600d255 < 0);
  pbVar26[-0x2f] = pbVar26[-0x2f] + (char)((uint)iVar12 >> 8);
  bVar22 = (byte)iVar12;
  *pcVar6 = *pcVar6 + bVar22;
  bVar10 = (byte)puRam6600d255;
  *(byte *)puRam6600d255 = (char)*puRam6600d255 + bVar10;
  *(byte *)puRam6600d255 = (char)*puRam6600d255 + bVar10;
  *(byte *)piVar25 = (char)*piVar25 + bVar10;
  *(byte *)puRam6600d255 = (char)*puRam6600d255 + bVar10;
  uVar19 = (uint3)((uint)puRam6600d255 >> 8);
  cVar18 = bVar10 + bVar22 + *(char *)CONCAT31(uVar19,bVar10 + bVar22) + CARRY1(bVar10,bVar22);
  pcVar15 = (char *)CONCAT31(uVar19,cVar18);
  *pcVar15 = *pcVar15 + cVar18;
  puRam6600d255 = (uint *)uVar27;
  puVar13 = (undefined4 *)((uint)uVar19 << 8);
  *(undefined1 *)puVar13 = *(undefined1 *)puVar13;
  *(undefined1 *)puVar13 = *(undefined1 *)puVar13;
  *(undefined1 *)puVar13 = *(undefined1 *)puVar13;
  *(undefined1 *)puVar13 = *(undefined1 *)puVar13;
  uVar27 = LocalDescriptorTableRegister();
  *puVar13 = uVar27;
  pcVar37 = (char *)&uRam6600923f;
  uRam6600923f = &puRam6600d255;
  puVar14 = (undefined1 *)((uint)uVar19 << 8);
  *puVar14 = *puVar14;
  pcVar15 = (char *)((uint)puVar14 | *(uint *)(pcVar6 + 0x52));
  uRam66005229 = &uRam6600923f;
  uRam66005225 = &uRam6600923f;
  pbVar23 = (byte *)(iVar12 + -1);
  bVar7 = (char)*(uint *)(pcVar6 + 0x52) + *pcVar15;
  pbVar40 = (byte *)CONCAT31((int3)((uint)pcVar15 >> 8),bVar7);
  bVar10 = *pbVar40;
  *pbVar40 = *pbVar40 + bVar7;
  bVar22 = *pbVar40;
  bVar8 = *pbVar40;
  *pbVar40 = bVar8 + bVar7 + CARRY1(bVar10,bVar7);
  *pbVar40 = *pbVar40 + bVar7 + (CARRY1(bVar22,bVar7) || CARRY1(bVar8 + bVar7,CARRY1(bVar10,bVar7)))
  ;
  bVar10 = *pbVar40;
  *pbVar40 = *pbVar40 + bVar7;
  uVar17 = (uint)CARRY1(bVar10,bVar7);
  pbVar39 = pbVar40 + 0x70655246;
  bVar45 = SCARRY4((int)pbVar40,0x70655246) != SCARRY4((int)pbVar39,uVar17);
  puVar16 = (uint *)(pbVar39 + uVar17);
  bVar44 = puVar16 == (uint *)0x0;
  pcVar15 = pcVar6 + 4;
  out(*(undefined4 *)pcVar6,(short)piVar25);
  bVar10 = (byte)puVar16;
  if (pbVar40 < (byte *)0x8f9aadba && !CARRY4((uint)pbVar39,uVar17)) {
    uRam66005223 = 0x92;
    uRam66005225 = (undefined4 *)CONCAT31(uRam66005225._1_3_,0x66);
    pbVar23 = (byte *)(iVar12 + -2);
    pbVar11 = &bRam3f660092;
    uRam6600521e = CONCAT31((int3)pbVar26,0x3f);
    uRam66005222 = (undefined1)((uint)pbVar26 >> 0x18);
    puVar1 = (ushort *)(iVar12 + 100);
    sVar5 = 3 - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
    iVar28 = iRam660092a3 * 0x2c000002;
    piVar25 = (int *)((uint)piVar25 & 0xffffff00);
    *pbVar23 = *pbVar23;
    *(byte *)puVar16 = (byte)*puVar16 + bVar10;
    bVar45 = CARRY1(bRam3f660092,bVar10);
    bRam3f660092 = bRam3f660092 + bVar10;
    *(byte **)(iVar28 + -4) = pbVar26;
    if (pcVar6 == (char *)0xfffffffb) {
      puVar14 = (undefined1 *)((uint)puVar16 & 0xffffff00);
      pcVar15 = (char *)0x0;
code_r0x00d24010:
      puVar1 = (ushort *)(pbVar23 + 0x66);
      sVar5 = 3 - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
      puVar29 = (undefined1 *)(iRam660092a3 * -0x37fffffe);
      *puVar14 = *puVar14;
      bVar44 = false;
      bVar45 = false;
      puVar16 = (uint *)CONCAT31((int3)((uint)puVar14 >> 8),pcVar15[0x53]);
      if (pcVar15[0x53] == '\0') {
        out(*(undefined4 *)pcVar15,(short)piVar25);
        puVar30 = puVar29;
        pcVar15 = pcVar15 + 4;
        goto code_r0x00d24083;
      }
code_r0x00d24028:
      sVar5 = ((ushort)puVar29 & 3) - (uRam66009282 & 3);
      bVar44 = 0 < sVar5;
      uRam66009282 = uRam66009282 + (ushort)bVar44 * sVar5;
      goto code_r0x00d24071;
    }
    if (bVar45) {
      *(byte *)puVar16 = (byte)*puVar16 + bVar10;
    }
    *(byte *)puVar16 = (byte)*puVar16;
    puVar16 = (uint *)((int)puVar16 + 1);
    *(char *)piVar25 = (char)*piVar25;
    *(byte *)puVar16 = *(byte *)puVar16 + (char)puVar16;
    *pbVar23 = *pbVar23;
    bVar45 = SCARRY4((int)(pcVar6 + 5),1);
    pbVar39 = (byte *)(pcVar6 + 6);
    puVar29 = (undefined1 *)(iVar28 + -8);
    puVar30 = (undefined1 *)(iVar28 + -8);
    *(byte **)(iVar28 + -8) = pbVar26;
    pcVar15 = (char *)0x0;
    if (pbVar39 == (byte *)0x0) goto code_r0x00d24028;
    bVar45 = false;
code_r0x00d24090:
    if (bVar45) goto code_r0x00d240f7;
    bVar22 = (char)puVar16 + (byte)*puVar16;
    pbVar11 = (byte *)CONCAT31((int3)((uint)puVar16 >> 8),bVar22);
    puVar30[(int)pcVar37 * 4 + 0x3c00d1] = puVar30[(int)pcVar37 * 4 + 0x3c00d1] + (char)pbVar23;
    bVar10 = *pbVar11;
    *pbVar11 = *pbVar11 + bVar22;
    if (CARRY1(bVar10,bVar22) || *pbVar11 == 0) {
      piVar25 = *(int **)(pbVar26 + 0x65);
    }
    puVar1 = (ushort *)(pbVar23 + (int)pcVar37 * 2 + 0x6f);
    sVar5 = ((ushort)pbVar39 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
    out(*pbVar39,(short)piVar25);
    out(pbVar39[1],(short)piVar25);
    bVar45 = SCARRY4((int)puVar30,1);
    pbVar11 = *(byte **)(puVar30 + 1);
    pbVar39 = *(byte **)(puVar30 + 5);
    pcVar37 = *(char **)(puVar30 + 9);
    pbVar26 = *(byte **)(puVar30 + 0x11);
    piVar25 = *(int **)(puVar30 + 0x15);
    pbVar23 = *(byte **)(puVar30 + 0x19);
    puVar16 = *(uint **)(puVar30 + 0x1d);
    puVar14 = puVar30 + 0x21;
    if (puVar30 == (undefined1 *)0xffffffff) goto code_r0x00d24112;
    uVar17 = *puVar16;
    pbVar23[(int)piVar25] = pbVar23[(int)piVar25] + (char)piVar25;
    puVar16 = (uint *)(CONCAT31((int3)((uint)puVar16 >> 8),(char)puVar16 + (byte)uVar17) + 1);
    bVar22 = (byte)puVar16;
    *(byte *)puVar16 = *(byte *)puVar16 + bVar22;
    bVar10 = *(byte *)puVar16;
    *(byte *)puVar16 = *(byte *)puVar16 + bVar22;
    *(undefined2 *)(puVar30 + 0x1d) = in_CS;
    pbVar40 = pbVar39 + 1;
    puVar29 = puVar30 + 0x19;
    *(byte **)(puVar30 + 0x19) = pbVar26;
    puVar1 = (ushort *)(pbVar23 + in_GS_OFFSET + (int)pcVar37 * 2 + 0x6f);
    sVar5 = ((ushort)pbVar40 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
    out(*pbVar40,(short)piVar25);
    uVar20 = (undefined3)((uint)puVar16 >> 8);
    if (pbVar40 == (byte *)0x0) {
      bVar22 = bVar22 + *(byte *)puVar16;
      pbVar40 = (byte *)CONCAT31(uVar20,bVar22);
      bVar10 = *pbVar40;
      *pbVar40 = *pbVar40 + bVar22;
      *pbVar40 = *pbVar40 + bVar22 + CARRY1(bVar10,bVar22);
      puVar16 = (uint *)(pbVar40 + -1);
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + (char)pbVar26;
      puVar31 = puVar30 + 0x15;
      *(byte **)(puVar30 + 0x15) = pbVar26;
      puVar1 = (ushort *)(pbVar23 + in_GS_OFFSET + (int)pcVar37 * 2 + 0x6f);
      sVar5 = ((ushort)(pbVar39 + 2) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
      out(pbVar39[2],(short)piVar25);
      bVar45 = SBORROW4((int)(pbVar39 + 3),1);
      pbVar40 = pbVar39 + 2;
      if (pbVar40 == (byte *)0x0) {
        pbVar11 = *(byte **)(puVar30 + 0x15);
        goto code_r0x00d240e2;
      }
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
code_r0x00d2414d:
      bVar22 = (byte)puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + bVar22;
      *(byte *)puVar16 = (byte)*puVar16 | bVar22;
      *puVar16 = (uint)(pbVar23 + *puVar16);
      pbVar23 = pbVar23 + 1;
      bVar10 = (byte)pbVar23 & 7;
      *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
      *(byte *)puVar16 = (byte)*puVar16 + bVar22;
      puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),bVar22 + 0x53);
      puVar14 = puVar31;
      pbVar41 = pbVar40;
      goto code_r0x00d2414a;
    }
    puVar32 = puVar30 + 0x15;
    puVar33 = puVar30 + 0x15;
    *(int **)(puVar30 + 0x15) = piVar25;
    if (SBORROW4((int)(pbVar39 + 2),1)) {
      puVar16 = (uint *)CONCAT22((short)((uint)puVar16 >> 0x10),
                                 CONCAT11((char)((uint)puVar16 >> 8) + (char)((uint)pbVar23 >> 8),
                                          bVar22));
      goto code_r0x00d241a7;
    }
    if (CARRY1(bVar10,bVar22)) goto code_r0x00d241ac;
    *(undefined1 **)(puVar30 + 0x12) = puVar30 + 0x16;
    pbVar11 = pbVar11 + -1;
    bVar43 = 9 < (bVar22 & 0xf) | bVar43;
    bVar10 = bVar22 + bVar43 * '\x06' + (0x99 < bVar22) * '`';
    puVar16 = (uint *)CONCAT31(uVar20,bVar10);
    pcVar37[-0x2e] = pcVar37[-0x2e] + (char)((uint)pbVar26 >> 8);
    bVar44 = CARRY1(*pbVar11,bVar10);
    *pbVar11 = *pbVar11 + bVar10;
    puVar34 = puVar30 + 0x13;
    puVar33 = puVar30 + 0x13;
    puVar35 = puVar30 + 0x13;
    puVar14 = puVar30 + 0x13;
    puVar31 = puVar30 + 0x13;
    bVar45 = puVar30 == (undefined1 *)0xffffffed;
    if (!bVar44) {
      if (bVar45) {
                    /* WARNING: Could not recover jumptable at 0x00d24211. Too many branches */
                    /* WARNING: Treating indirect jump as call */
        (**(code **)pbVar40)();
        return;
      }
      goto code_r0x00d241bc;
    }
    if (!bVar44) {
      pbVar41 = pbVar40;
      if (-1 < (int)(puVar30 + 0x13)) goto code_r0x00d2414d;
      goto code_r0x00d2414a;
    }
    pcVar15 = pcVar37;
    if (!SCARRY4((int)(puVar30 + 0x12),1)) goto code_r0x00d241b9;
code_r0x00d24228:
    pcVar37 = pcVar15;
    if (bVar45) {
      *pbVar40 = *pbVar40;
      *(undefined2 *)(puVar35 + -4) = in_CS;
      puVar35 = puVar35 + -4;
    }
    else {
      puVar13 = (undefined4 *)puVar35;
      pbVar41 = pbVar40;
      pbVar42 = pbVar11;
      if (!bVar44) goto code_r0x00d24270;
      puVar14 = puVar35;
      if (bVar44) goto code_r0x00d2429a;
code_r0x00d24292:
      pbVar26 = (byte *)CONCAT22((short)((uint)pbVar26 >> 0x10),
                                 CONCAT11((char)((uint)pbVar26 >> 8) * '\x02',(char)pbVar26));
      *puVar16 = (uint)(*puVar16 + (int)puVar16);
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
      puVar35 = puVar14;
    }
code_r0x00d2429a:
    *(byte *)(puVar16 + -0x20000000) = (byte)puVar16[-0x20000000] + (char)puVar16;
    *(undefined2 *)(puVar35 + -4) = in_ES;
    bVar10 = *pbVar40;
    bVar22 = (byte)pbVar23;
    *pbVar40 = *pbVar40 + bVar22;
    *(byte **)(puVar35 + -8) = pbVar26;
    puVar1 = (ushort *)(pbVar23 + in_GS_OFFSET + (int)pcVar37 * 2 + 0x6f);
    sVar5 = ((ushort)pbVar40 & 3) - (*puVar1 & 3);
    *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
    out(*pbVar40,(short)piVar25);
    out(pbVar40[1],(short)piVar25);
    pbVar40 = *(byte **)(puVar35 + -7);
    pbVar11 = *(byte **)(puVar35 + -3);
    pcVar37 = *(char **)(puVar35 + 1);
    pbVar26 = *(byte **)(puVar35 + 9);
    piVar25 = *(int **)(puVar35 + 0xd);
    pbVar23 = *(byte **)(puVar35 + 0x11);
    pbVar39 = *(byte **)(puVar35 + 0x15);
    if (puVar35 != &DAT_00000007) {
      iVar12 = CONCAT31((int3)((uint)pbVar39 >> 8),(char)pbVar39 + '\x11' + CARRY1(bVar10,bVar22));
      pbVar39 = (byte *)(iVar12 + 1);
      cVar18 = (char)pbVar39;
      *pbVar39 = *pbVar39 + cVar18;
      pbVar26 = (byte *)CONCAT22((short)((uint)pbVar26 >> 0x10),
                                 CONCAT11((char)((uint)pbVar26 >> 8) * '\x02',(char)pbVar26));
      bVar10 = (byte)pbVar23 & 7;
      *pbVar39 = *pbVar39 << bVar10 | *pbVar39 >> 8 - bVar10;
      bVar10 = (byte)pbVar23 & 7;
      *pbVar39 = *pbVar39 << bVar10 | *pbVar39 >> 8 - bVar10;
      *(byte **)pbVar39 = pbVar39 + *(int *)pbVar39;
      *pbVar39 = *pbVar39 + cVar18;
      *pbVar39 = *pbVar39 + cVar18;
      pcVar15 = (char *)(iVar12 + 0x530d0008);
      *pcVar15 = *pcVar15 + cVar18;
      puVar1 = (ushort *)(pbVar23 + in_GS_OFFSET + (int)pcVar37 * 2 + 0x6f);
      sVar5 = ((ushort)(pbVar11 + 2) & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
      out(pbVar11[2],(short)piVar25);
      pbVar41 = (byte *)0x0;
      if (pbVar11 == (byte *)0xfffffffe) {
code_r0x00d242d6:
        *(undefined2 *)(pbVar23 + (int)piVar25 * 8 + 0x4c00) = in_GS;
                    /* WARNING: Could not recover jumptable at 0x00d242e0. Too many branches */
                    /* WARNING: Treating indirect jump as call */
        (**(code **)(pbVar41 + -0x2e))();
        return;
      }
      goto code_r0x00d24343;
    }
code_r0x00d24316:
    uVar20 = (undefined3)((uint)pbVar39 >> 8);
    cVar18 = (char)pbVar39 + *pbVar39;
    pbVar39 = (byte *)CONCAT31(uVar20,cVar18);
    iVar12 = *(int *)pbVar11;
    bVar10 = (byte)pbVar23 & 7;
    *pbVar39 = *pbVar39 << bVar10 | *pbVar39 >> 8 - bVar10;
    cVar18 = cVar18 + *pbVar39;
    pbVar39 = (byte *)CONCAT31(uVar20,cVar18);
    pbVar26 = pbVar26 + *(int *)(pcVar37 + 0x42);
    bVar10 = (byte)pbVar23 & 7;
    *pbVar39 = *pbVar39 << bVar10 | *pbVar39 >> 8 - bVar10;
    cVar18 = cVar18 + *pbVar39;
    pbVar39 = (byte *)CONCAT31(uVar20,cVar18);
    iVar3 = *(int *)(pbVar39 + 0x200d242);
    *pbVar26 = *pbVar26 + cVar18;
    pbVar23 = (byte *)CONCAT31((int3)((uint)(pbVar23 + iVar3) >> 8),0x42);
    *pbVar39 = *pbVar39 << 2 | *pbVar39 >> 6;
    bVar10 = *pbVar39;
    pbVar39 = (byte *)CONCAT31(uVar20,cVar18 + bVar10);
    *pbVar39 = *pbVar39 << 2 | *pbVar39 >> 6;
    cVar18 = cVar18 + bVar10 + *pbVar39;
    bVar10 = cVar18 + *(char *)CONCAT31(uVar20,cVar18);
    puVar16 = (uint *)(int)(short)CONCAT31(uVar20,bVar10);
    *(byte *)puVar16 = (byte)*puVar16 << 2 | (byte)*puVar16 >> 6;
    *(byte *)puVar16 = (byte)*puVar16 + bVar10;
    *(byte *)puVar16 = (byte)*puVar16 + bVar10;
    *(byte *)puVar16 = (byte)*puVar16 + bVar10;
    bVar45 = CARRY1((byte)*puVar16,bVar10);
    *(byte *)puVar16 = (byte)*puVar16 + bVar10;
    *pbVar40 = pbVar11[iVar12];
    pbVar26 = pbVar26 + (int)pbVar23 + 2;
  }
  else {
    puVar29 = (undefined1 *)((int)&uRam66005225 + 1);
    puVar30 = (undefined1 *)((int)&uRam66005225 + 1);
    if (bVar44) {
      pbVar11 = (byte *)CONCAT13((undefined1)uRam66005229,uRam66005225._1_3_);
      puVar14 = (undefined1 *)0x0;
      if (!bVar45) goto code_r0x00d24010;
      puVar16 = (uint *)(uint)ImgDelayDescr_Module_Handle_00000000;
      cRamfe3a9bf3 = cRamfe3a9bf3 + (char)pbVar23;
      bVar45 = CARRY1((byte)*puVar16,ImgDelayDescr_Module_Handle_00000000);
      *(byte *)puVar16 = (byte)*puVar16 + ImgDelayDescr_Module_Handle_00000000;
      puVar2 = (uint *)(pcVar6 + 0x57);
      uVar17 = (uint)bVar45;
      bVar44 = CARRY4(*puVar2,(uint)puVar16) || CARRY4(*puVar2 + (int)puVar16,uVar17);
      *puVar2 = (uint)((byte *)(*puVar2 + (int)puVar16) + uVar17);
code_r0x00d24083:
      pcVar37 = (char *)&uRam6600923f;
      puVar1 = (ushort *)(pbVar23 + in_GS_OFFSET + -0x33fedb13);
      sVar5 = ((ushort)pcVar15 & 3) - (*puVar1 & 3);
      *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
      pbVar39 = (byte *)(pcVar15 + 1);
      out(*pcVar15,(short)piVar25);
      *(byte **)(puVar30 + -4) = pbVar26;
      cVar18 = (char)puVar16;
      if (0 < sVar5) {
        puVar30[-0x67b1b637] = puVar30[-0x67b1b637] + (char)pbVar23;
        *(byte *)puVar16 = (byte)*puVar16 + cVar18;
        in_ES = *(undefined2 *)(puVar30 + -4);
        goto code_r0x00d240f7;
      }
      pcVar37 = (char *)&uRam6600923f;
      if (!bVar44) {
        bVar45 = puVar30 == (undefined1 *)0x3;
        pbVar11 = *(byte **)(puVar30 + -3);
        pbVar39 = *(byte **)(puVar30 + 1);
        pcVar37 = *(char **)(puVar30 + 5);
        pbVar26 = *(byte **)(puVar30 + 0xd);
        piVar25 = *(int **)(puVar30 + 0x11);
        pbVar23 = *(byte **)(puVar30 + 0x15);
        puVar16 = *(uint **)(puVar30 + 0x19);
        puVar30 = puVar30 + 0x1d;
        goto code_r0x00d24090;
      }
      *(byte *)puVar16 = (byte)*puVar16 + cVar18 + 1;
      *(uint **)(puVar30 + -8) = puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      *pbVar23 = *pbVar23 + (char)piVar25;
      pbVar40 = (byte *)(pcVar15 + 2);
      puVar14 = puVar30 + -0xc;
      *(byte **)(puVar30 + -0xc) = pbVar26;
code_r0x00d24101:
      *(byte *)puVar16 = (byte)*puVar16 + (char)piVar25;
      puVar16 = (uint *)((int)puVar16 + 1);
      *(byte *)puVar16 = *(byte *)puVar16 + (char)piVar25;
      bVar10 = *(byte *)puVar16;
      *(byte *)puVar16 = *(byte *)puVar16 + (byte)puVar16;
      puVar2 = (uint *)(pbVar40 + 0x53);
      uVar17 = (uint)CARRY1(bVar10,(byte)puVar16);
      bVar44 = CARRY4(*puVar2,(uint)puVar16) || CARRY4(*puVar2 + (int)puVar16,uVar17);
      *puVar2 = (uint)((byte *)(*puVar2 + (int)puVar16) + uVar17);
      pbVar39 = pbVar40 + 1;
      out(*pbVar40,(short)piVar25);
      bVar45 = SCARRY4((int)pbVar23,1);
      pbVar23 = pbVar23 + 1;
      if (pbVar23 != (byte *)0x0) {
code_r0x00d24112:
        puVar13 = (undefined4 *)(puVar14 + -4);
        *(byte **)(puVar14 + -4) = pbVar26;
        pbVar42 = pbVar11;
        if (!bVar45) {
          puVar1 = (ushort *)(pbVar23 + 0x66);
          sVar5 = ((ushort)pcVar37 & 3) - (*puVar1 & 3);
          *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
          *puVar16 = (uint)(*puVar16 + (int)puVar16);
          *pcVar37 = *pcVar37 + (char)pbVar23;
                    /* WARNING: Bad instruction - Truncating control flow here */
          halt_baddata();
        }
code_r0x00d2417a:
        pbVar42 = pbVar42 + -1;
        pbVar11 = (byte *)((int)puVar16 + 1);
        bVar43 = 9 < ((byte)pbVar11 & 0xf) | bVar43;
        uVar17 = CONCAT31((int3)((uint)pbVar11 >> 8),(byte)pbVar11 + bVar43 * -6) & 0xffffff0f;
        uVar21 = (undefined2)(uVar17 >> 0x10);
        bVar22 = (byte)uVar17;
        puVar16 = (uint *)CONCAT22(uVar21,CONCAT11((char)((uint)pbVar11 >> 8) - bVar43,bVar22));
        bVar10 = (byte)pbVar23 & 7;
        *(byte *)puVar16 = (char)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
        *(char *)puVar16 = (char)*puVar16 << 1 | (char)*puVar16 < '\0';
        *puVar16 = *puVar16 | (uint)puVar16;
        bVar10 = bVar22 + pcVar37[0x41];
        puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),bVar10);
        bVar45 = bVar10 == 0;
        if (CARRY1(bVar22,pcVar37[0x41])) {
          pbVar42 = (byte *)*puVar13;
          pbVar41 = (byte *)puVar13[1];
          pcVar37 = (char *)puVar13[2];
          pbVar26 = (byte *)puVar13[4];
          piVar25 = (int *)puVar13[5];
          pbVar23 = (byte *)puVar13[6];
          puVar16 = (uint *)puVar13[7];
          puVar13 = puVar13 + 8;
          bVar44 = true;
code_r0x00d241fe:
          if (!bVar45) {
            bVar45 = false;
            if (!bVar44) {
              bVar10 = (byte)puVar16;
              *(byte *)puVar16 = (byte)*puVar16 + bVar10;
              *(byte *)puVar16 = (byte)*puVar16;
              puVar2 = puVar16 + 0x12430001;
              bVar45 = CARRY1((byte)*puVar2,bVar10);
              *(byte *)puVar2 = (byte)*puVar2 + bVar10;
              bVar10 = (byte)*puVar2;
              goto code_r0x00d24252;
            }
            goto code_r0x00d24202;
          }
        }
        else {
          pbVar41 = (byte *)((longlong)*(int *)(pbVar39 + 0x53) * 0x69767265);
          if ((longlong)(int)pbVar41 != (longlong)*(int *)(pbVar39 + 0x53) * 0x69767265) {
            puVar13[-1] = pbVar26;
            puVar13[-2] = pcVar37;
            puVar13[-3] = puVar16;
            pcVar15 = pcVar37 + 1;
            puVar13[-4] = piVar25;
            *puVar16 = *puVar16 | (uint)puVar16;
            pcVar37 = (char *)(puVar13 + -5);
            puVar13[-5] = pcVar15;
            puVar32 = (undefined1 *)((int)puVar13 + -0x4026);
            pbVar26 = (byte *)CONCAT22((short)((uint)pbVar26 >> 0x10),
                                       CONCAT11((char)((uint)pbVar26 >> 8) * '\x02',(char)pbVar26));
            uVar20 = (undefined3)(CONCAT22(uVar21,CONCAT11(bVar10 / 0xa5,bVar10)) >> 8);
            pbVar11 = (byte *)CONCAT31(uVar20,bVar10 % 0xa5);
            bVar10 = (byte)pbVar23 & 7;
            *pbVar11 = *pbVar11 << bVar10 | *pbVar11 >> 8 - bVar10;
            uVar9 = in((short)piVar25);
            puVar16 = (uint *)CONCAT31(uVar20,uVar9);
            pbVar40 = pbVar41;
            pbVar11 = pbVar42;
code_r0x00d241a7:
            *(undefined4 *)pbVar11 = *(undefined4 *)pbVar40;
            bVar10 = (byte)pbVar23 & 7;
            *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
            *puVar16 = (uint)(*puVar16 + (int)puVar16);
            puVar33 = puVar32;
            pbVar40 = pbVar40 + 4;
            pbVar11 = pbVar11 + 4;
code_r0x00d241ac:
            bVar10 = (byte)puVar16;
            *(byte *)puVar16 = (byte)*puVar16 + bVar10;
            *(byte *)puVar16 = (byte)*puVar16 + bVar10;
            puVar2 = puVar16 + 0x14828000;
            bVar44 = CARRY1((byte)*puVar2,bVar10);
            uVar17 = *puVar2;
            *(byte *)puVar2 = (byte)*puVar2 + bVar10;
            bVar45 = (byte)*puVar2 == 0;
            puVar35 = puVar33;
            pcVar15 = pcVar37;
            if (SCARRY1((byte)uVar17,bVar10)) goto code_r0x00d24228;
code_r0x00d241b9:
            puVar35 = puVar33;
            if (!bVar44) {
              puVar34 = puVar33 + -4;
              *(char **)(puVar33 + -4) = pcVar37;
code_r0x00d241bc:
              *(char **)(puVar34 + -4) = pcVar37;
              pbVar11 = (byte *)CONCAT31((int3)((uint)puVar16 >> 8),(byte)puVar16 - 0x28);
              bVar10 = (byte)(pbVar23 + -1) & 7;
              *pbVar11 = *pbVar11 << bVar10 | *pbVar11 >> 8 - bVar10;
              bVar45 = ((uint)(pbVar23 + -1) & 0x1f) == 0;
              *(byte **)pbVar11 =
                   pbVar11 + (uint)(byte)(bVar45 * ((byte)puVar16 < 0x28) |
                                         !bVar45 * ((*pbVar11 & 1) != 0)) + *(int *)pbVar11;
              do {
                    /* WARNING: Do nothing block with infinite loop */
              } while( true );
            }
            goto code_r0x00d2429a;
          }
          *(byte *)puVar16 = (byte)*puVar16 + bVar10;
          *(byte *)puVar16 = (byte)*puVar16 + bVar10;
          pbVar11 = (byte *)((int)puVar16 + 0x530f0002);
          bVar44 = CARRY1(*pbVar11,bVar10);
          *pbVar11 = *pbVar11 + bVar10;
          bVar45 = *pbVar11 == 0;
          if (!bVar45) goto code_r0x00d241fe;
code_r0x00d2425f:
          *puVar16 = *puVar16 << 1 | (uint)((int)*puVar16 < 0);
          pbVar26 = (byte *)CONCAT22((short)((uint)pbVar26 >> 0x10),
                                     CONCAT11((char)((uint)pbVar26 >> 8) << 2,(char)pbVar26));
          *puVar16 = (uint)(*puVar16 + (int)puVar16);
          cVar18 = (char)puVar16;
          *(byte *)puVar16 = (byte)*puVar16 + cVar18;
          *(byte *)puVar16 = (byte)*puVar16 + cVar18;
          *(byte *)(puVar16 + -0x20000000) = (byte)puVar16[-0x20000000] + cVar18;
        }
        bVar44 = (uint *)0x9aacefff < puVar16;
        puVar16 = puVar16 + 0x1954c400;
        puVar1 = (ushort *)(pbVar23 + (int)pcVar37 * 2 + 0x6f);
        sVar5 = ((ushort)pbVar41 & 3) - (*puVar1 & 3);
        bVar45 = 0 < sVar5;
        *puVar1 = *puVar1 + (ushort)bVar45 * sVar5;
        puVar14 = (undefined1 *)puVar13;
        goto code_r0x00d2427e;
      }
      puVar36 = puVar14 + -4;
      *(int **)(puVar14 + -4) = piVar25;
      pbVar42 = pbVar11;
code_r0x00d24173:
      if (bVar45) {
        bVar45 = CARRY1((byte)*puVar16,(byte)puVar16);
        *(byte *)puVar16 = (byte)*puVar16 + (byte)puVar16;
        *(int *)pbVar39 = *(int *)pbVar39 + 1;
code_r0x00d241ea:
        bVar10 = (byte)pbVar23 & 7;
        *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
        bVar44 = ((uint)pbVar23 & 0x1f) == 0;
        bVar10 = bVar44 * bVar45 | !bVar44 * ((*puVar16 & 1) != 0);
      }
      else {
        bVar10 = 1;
        if (!bVar44) {
          puVar13 = (undefined4 *)(puVar36 + -3);
          *(undefined1 **)(puVar36 + -3) = puVar36 + 1;
          goto code_r0x00d2417a;
        }
      }
      puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),((char)puVar16 + 'Z') - bVar10);
      bVar10 = (byte)pbVar23 & 7;
      *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
      puVar13 = (undefined4 *)puVar36;
      pbVar41 = pbVar39;
code_r0x00d241f5:
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
      *(char *)piVar25 = (char)*piVar25;
      rcpps(in_XMM6,*(undefined1 (*) [16])(pbVar23 + 0x74));
      pbVar40 = pbVar41;
      if ((char)*piVar25 == '\0') {
        pcVar37 = pcVar37 + 1;
        bVar45 = pcVar37 == (char *)0x0;
code_r0x00d24202:
        pbVar40 = pbVar41 + 1;
        out(*pbVar41,(short)piVar25);
        if (bVar45) {
          puVar13[-1] = pbVar40;
          pbVar41 = (byte *)*puVar13;
          uVar38 = puVar13[1];
          uVar27 = puVar13[3];
          piVar25 = (int *)puVar13[4];
          pbVar23 = (byte *)puVar13[5];
          uVar17 = puVar13[6];
          pbVar11 = (undefined1 *)puVar13[-1] + 1;
          uVar9 = in((short)piVar25);
          *(undefined1 *)puVar13[-1] = uVar9;
          pcVar37 = (char *)(puVar13 + 6);
          puVar13[6] = uVar38;
          puVar35 = (undefined1 *)((int)puVar13 + -0x3ffa);
          puVar14 = (undefined1 *)((int)puVar13 + -0x3ffa);
          cVar18 = (char)((uint)uVar27 >> 8);
          uVar21 = (undefined2)((uint)uVar27 >> 0x10);
          pbVar26 = (byte *)CONCAT22(uVar21,CONCAT11(cVar18 * '\x02',(char)uVar27));
          puVar16 = (uint *)(uVar17 & 0xffffff00);
          bVar10 = (byte)pbVar23 & 7;
          *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
          bVar10 = (byte)pbVar23 & 7;
          *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
          *puVar16 = (uint)(*puVar16 + (int)puVar16);
          *(byte *)puVar16 = (byte)*puVar16;
          *(byte *)puVar16 = (byte)*puVar16;
          pbVar39 = (byte *)((int)puVar16 + 0x53110003);
          bVar44 = false;
          *pbVar39 = *pbVar39;
          bVar45 = false;
          pcVar15 = (char *)(puVar13 + 6);
          pbVar40 = pbVar41;
          if (*pbVar39 != 0) goto code_r0x00d24228;
          pbVar40 = pbVar41 + 1;
          puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),*pbVar41);
          *puVar16 = *puVar16 << 1 | (uint)((int)*puVar16 < 0);
          pbVar26 = (byte *)CONCAT22(uVar21,CONCAT11(cVar18 << 2,(char)uVar27));
          goto code_r0x00d24292;
        }
        *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
      }
      bVar44 = 0x9c < bRam65531000;
      bRam65531000 = bRam65531000 + 99;
      if (bRam65531000 != 0) {
        pbVar41 = pbVar40 + 4;
        out(*(undefined4 *)pbVar40,(short)piVar25);
        bVar45 = false;
        puVar14 = (undefined1 *)puVar13;
        goto code_r0x00d2427e;
      }
code_r0x00d242e6:
      pbVar40 = pbVar40 + 1;
      bVar10 = (byte)pbVar23 & 7;
      *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
      *puVar16 = (uint)(*puVar16 + (int)puVar16);
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
    }
    else {
code_r0x00d24071:
      pcVar37 = (char *)&uRam6600923f;
      pbVar40 = (byte *)(pcVar15 + 4);
      out(*(undefined4 *)pcVar15,(short)piVar25);
      if (bVar44) {
        *(undefined2 *)(pbVar23 + (int)piVar25 * 8 + 0x3800) = in_GS;
        bVar44 = CARRY1(*pbVar23,(byte)piVar25);
        *pbVar23 = *pbVar23 + (byte)piVar25;
        *(byte **)(puVar29 + -4) = pbVar26;
        puVar30 = puVar29 + -4;
        pcVar15 = pcVar15 + 5;
        goto code_r0x00d24083;
      }
code_r0x00d240e2:
      *(byte **)(puVar29 + -4) = pbVar26;
      puVar14 = puVar29 + -4;
      pbVar41 = pbVar40;
      if (!bVar45) {
        puVar1 = (ushort *)(pbVar23 + 0x66);
        sVar5 = ((ushort)pcVar37 & 3) - (*puVar1 & 3);
        *puVar1 = *puVar1 + (ushort)(0 < sVar5) * sVar5;
        iVar12 = *(int *)(pcVar37 + 100);
        pbVar39 = pbVar40 + 1;
        bVar10 = *pbVar40;
        puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),bVar10);
        *puVar16 = *puVar16 << 1 | (uint)((int)*puVar16 < 0);
        puVar30 = (undefined1 *)(iVar12 * -0x73fffffe + -1);
        *(byte *)puVar16 = (byte)*puVar16 + bVar10;
        *pbVar11 = *pbVar11 + bVar10;
code_r0x00d240f7:
        *(byte **)(puVar30 + -4) = pbVar26;
        pbVar40 = pbVar39 + 2;
        out(pbVar39[1],(short)piVar25);
        pbVar23 = pbVar23 + 1;
        puVar14 = puVar30 + -4;
        if (pbVar23 != (byte *)0x0) {
          *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
          puVar14 = puVar30 + -4;
        }
        goto code_r0x00d24101;
      }
code_r0x00d2414a:
      cVar18 = (char)puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      *(byte *)puVar16 = (byte)*puVar16 + (char)pbVar23;
      *pbVar23 = *pbVar23 + cVar18;
      pbVar23[(int)puVar16 * 2 + -0x2e] =
           pbVar23[(int)puVar16 * 2 + -0x2e] | (byte)((uint)puVar16 >> 8);
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      pbVar26[(int)piVar25 * 2] = pbVar26[(int)piVar25 * 2] + cVar18;
      pbVar42 = pbVar11 + 1;
      bVar10 = in((short)piVar25);
      *pbVar11 = bVar10;
      uVar20 = (undefined3)((uint)puVar16 >> 8);
      bVar8 = cVar18 + (byte)*puVar16;
      bVar22 = *(byte *)CONCAT31(uVar20,bVar8);
      bVar10 = bVar8 + *(byte *)CONCAT31(uVar20,bVar8);
      puVar16 = (uint *)CONCAT31(uVar20,bVar10);
      puVar13 = (undefined4 *)(puVar14 + -4);
      puVar36 = puVar14 + -4;
      *(undefined4 *)(puVar14 + -4) = 0x700d241;
      puVar2 = (uint *)(pcVar37 + 0x61);
      uVar4 = (uint)CARRY1(bVar8,bVar22);
      uVar17 = *puVar2;
      pbVar11 = (byte *)(*puVar2 + (int)puVar16);
      bVar45 = SCARRY4(*puVar2,(int)puVar16) != SCARRY4((int)pbVar11,uVar4);
      *puVar2 = (uint)(pbVar11 + uVar4);
      pbVar39 = pbVar41;
      if (!CARRY4(uVar17,(uint)puVar16) && !CARRY4((uint)pbVar11,uVar4)) {
        puVar36 = puVar14 + -8;
        *(undefined4 *)(puVar14 + -8) = 0x52657669;
        bVar44 = false;
        goto code_r0x00d24173;
      }
      *(byte *)puVar16 = (byte)*puVar16 + bVar10;
      *(byte *)puVar16 = (byte)*puVar16 + bVar10;
      pbVar11 = (byte *)((int)puVar16 + 0x53060001);
      bVar22 = *pbVar11;
      *pbVar11 = *pbVar11 + bVar10;
      cVar18 = (char)((uint)pbVar26 >> 8);
      uVar21 = (undefined2)((uint)pbVar26 >> 0x10);
      if (*pbVar11 != 0) {
        puVar13 = (undefined4 *)(puVar14 + -4);
        if (CARRY1(bVar22,bVar10)) {
          uVar17 = *puVar16;
          uVar4 = *puVar16;
          *puVar16 = (uint)((byte *)(uVar4 + (int)puVar16) + 1);
          *(byte *)puVar16 =
               ((byte)*puVar16 - bVar10) -
               (CARRY4(uVar17,(uint)puVar16) || (byte *)0xfffffffe < (byte *)(uVar4 + (int)puVar16))
          ;
          pbVar26 = (byte *)CONCAT22(uVar21,CONCAT11(cVar18 * '\x02',(char)pbVar26));
          bVar45 = 0x59 < bVar10;
          puVar16 = (uint *)CONCAT31(uVar20,bVar10 + 0xa6);
          goto code_r0x00d241ea;
        }
        goto code_r0x00d241f5;
      }
      *(byte *)puVar16 = (byte)*puVar16 ^ bVar10;
      pbVar26 = (byte *)CONCAT22(uVar21,CONCAT11(cVar18 * '\x02',(char)pbVar26));
      *puVar16 = (uint)(*puVar16 + (int)puVar16);
      *(byte *)puVar16 = (byte)*puVar16 + bVar10;
      *(byte *)puVar16 = (byte)*puVar16 + bVar10;
      *(byte *)(puVar16 + -0x20000000) = (byte)puVar16[-0x20000000] + bVar10;
      bVar45 = false;
      bVar10 = bVar10 | 0x49;
      puVar16 = (uint *)((uint)puVar16 | 0x49);
code_r0x00d24252:
      pbVar39 = pbVar41 + 1;
      out(*pbVar41,(short)piVar25);
      if (!bVar45 && bVar10 != 0) {
        puVar36 = (undefined1 *)((longlong)*(int *)(pbVar26 + 0x65) * 0x6e756f43);
        bVar45 = (longlong)(int)puVar36 != (longlong)*(int *)(pbVar26 + 0x65) * 0x6e756f43;
        if (bVar10 != 0) {
          pbVar41 = pbVar41 + 2;
          puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),*pbVar39);
          puVar13 = (undefined4 *)puVar36;
          goto code_r0x00d2425f;
        }
        goto code_r0x00d241ea;
      }
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + (char)puVar16;
      *pbVar42 = *pbVar42;
      puVar16 = (uint *)((uint)puVar16 | 0x74636553);
      pcVar37 = (char *)((longlong)*(int *)(pbVar42 + 0x6e) * 0x626d754e);
      if ((longlong)(int)pcVar37 == (longlong)*(int *)(pbVar42 + 0x6e) * 0x626d754e) {
        pbVar41 = pbVar41 + 2;
        bVar10 = *pbVar39;
        puVar16 = (uint *)CONCAT31((int3)((uint)puVar16 >> 8),bVar10);
        *puVar16 = *puVar16 << 1 | (uint)((int)*puVar16 < 0);
        *(byte *)puVar16 = (char)*puVar16 + bVar10;
        goto code_r0x00d242d6;
      }
      cVar18 = (char)puVar16;
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      *(int *)pbVar23 = *(int *)pbVar23 + 1;
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      *(byte *)puVar16 = (byte)*puVar16 + cVar18;
      pbVar41 = pbVar39;
code_r0x00d24270:
      *(byte *)puVar16 = (byte)*puVar16;
      pbVar11 = (byte *)((int)puVar16 + 0x53100005);
      bVar44 = CARRY1(*pbVar11,(byte)puVar16);
      *pbVar11 = *pbVar11 + (byte)puVar16;
      puVar1 = (ushort *)(pbVar23 + in_GS_OFFSET + (int)pcVar37 * 2 + 0x6f);
      sVar5 = ((ushort)pbVar41 & 3) - (*puVar1 & 3);
      bVar45 = 0 < sVar5;
      *puVar1 = *puVar1 + (ushort)bVar45 * sVar5;
      puVar14 = (undefined1 *)puVar13;
code_r0x00d2427e:
      pbVar40 = pbVar41 + 1;
      out(*pbVar41,(short)piVar25);
      puVar13 = (undefined4 *)(puVar14 + -4);
      *(byte **)(puVar14 + -4) = pbVar26;
      if (bVar45) {
        bVar10 = (byte)pbVar23 & 7;
        *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
        bVar10 = in((short)piVar25);
        *pbVar42 = bVar10;
        puVar13 = (undefined4 *)(puVar14 + -4);
        goto code_r0x00d242e6;
      }
      if (bVar44) {
        pbVar23 = pbVar23 + 1;
      }
      else {
        pbVar40 = *(byte **)(puVar14 + 1);
        pcVar37 = *(char **)(puVar14 + 5);
        pbVar26 = *(byte **)(puVar14 + 0xd);
        piVar25 = *(int **)(puVar14 + 0x11);
        pbVar23 = *(byte **)(puVar14 + 0x15);
        puVar16 = *(uint **)(puVar14 + 0x19);
        puVar13 = (undefined4 *)(puVar14 + 0x1d);
        if (puVar14 != (undefined1 *)0x3) {
          *(undefined2 *)(pbVar23 + (int)piVar25 * 8 + 0x3c00) = in_GS;
          *(int *)((int)puVar16 * 2) = *(int *)((int)puVar16 * 2) + 1;
          puVar14 = puVar14 + 0x1d;
          goto code_r0x00d24292;
        }
      }
    }
    cVar18 = (char)puVar16;
    *(byte *)puVar16 = (byte)*puVar16 + cVar18;
    *(byte *)(puVar16 + 0x14c18002) = (byte)puVar16[0x14c18002] + cVar18;
    pbVar11 = pbVar40 + 1;
    out(*pbVar40,(short)piVar25);
    iVar12 = 0;
    if (pbVar23 != (byte *)0xffffffff) {
      *pbVar26 = *pbVar26 + cVar18;
      *(undefined2 *)((int)puVar13 + -4) = in_CS;
      *(undefined **)((int)puVar13 + -8) = &UNK_00d24304;
      puVar16 = (uint *)func_0x0200d241();
      iVar12 = extraout_ECX;
      piVar25 = extraout_EDX;
    }
    pbVar40 = &UNK_0200d241;
    bVar10 = (byte)puVar16;
    bVar45 = CARRY1(*pbVar26,bVar10);
    *pbVar26 = *pbVar26 + bVar10;
    pbVar23 = (byte *)(iVar12 + -1);
    if (pbVar23 == (byte *)0x0 || *pbVar26 == 0) {
      bVar22 = (byte)pbVar23 & 7;
      *(byte *)puVar16 = (byte)*puVar16 << bVar22 | (byte)*puVar16 >> 8 - bVar22;
      pbVar39 = (byte *)CONCAT31((int3)((uint)puVar16 >> 8),bVar10 + (byte)*puVar16);
      pbVar23 = pbVar23 + *piVar25;
      bVar10 = (byte)pbVar23 & 7;
      *pbVar39 = *pbVar39 << bVar10 | *pbVar39 >> 8 - bVar10;
      goto code_r0x00d24316;
    }
  }
  bVar10 = (byte)pbVar23 & 7;
  *(byte *)puVar16 = (byte)*puVar16 << bVar10 | (byte)*puVar16 >> 8 - bVar10;
  bVar44 = ((uint)pbVar23 & 0x1f) == 0;
  pbVar39 = (byte *)CONCAT31((int3)((uint)puVar16 >> 8),
                             ((char)puVar16 + -0x44) -
                             (bVar44 * bVar45 | !bVar44 * ((*puVar16 & 1) != 0)));
code_r0x00d24343:
  cVar18 = (char)pbVar39;
  *pbVar39 = *pbVar39 + cVar18;
  *pbVar39 = *pbVar39 + cVar18;
  *pbVar39 = *pbVar39 + cVar18;
  *pbVar39 = *pbVar39 + cVar18;
  pbVar26[(int)pbVar39 * 2 + 0x441c00d2] =
       pbVar26[(int)pbVar39 * 2 + 0x441c00d2] + (char)((uint)pbVar39 >> 8);
  bVar10 = (byte)pbVar23 & 7;
  *pbVar39 = *pbVar39 << bVar10 | *pbVar39 >> 8 - bVar10;
  bVar10 = (byte)pbVar23 & 7;
  *pbVar39 = *pbVar39 << bVar10 | *pbVar39 >> 8 - bVar10;
  *pbVar39 = *pbVar39 + cVar18;
  *pbVar39 = *pbVar39 + cVar18;
  *pbVar39 = *pbVar39 + cVar18;
  *pbVar39 = *pbVar39 + cVar18;
  *(int *)(pbVar26 + -0x2e) = *(int *)(pbVar26 + -0x2e) + 1;
  *(char *)((int)pbVar39 * 2) = *(char *)((int)pbVar39 * 2) + (char)pbVar26;
  *pbVar39 = *pbVar39 + cVar18;
                    /* WARNING: Bad instruction - Truncating control flow here */
  halt_baddata();
}

