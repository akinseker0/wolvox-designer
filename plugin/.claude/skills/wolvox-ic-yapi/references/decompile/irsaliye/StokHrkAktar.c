// irs_StokHrkAktar  entry=01a47408  body=1216 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e1a8e8  K_IrsaliyeU.TK_IrsaliyeF.GetFormDurumu
//   0x17c3ff8  AsGenelU.TAsWolvoxGenelCmp.SubeLisans
//   0x4092d4  System.@UStrLAsg
//   0x1e1ad14  K_IrsaliyeU.TK_IrsaliyeF.GidenIrsaliyeMi
//   0x25bd11c  AnaFormU.DepoKullan
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x1a470cc  D_IrsaliyeU.HareketEkle
//   0x6178cc  DB.TDataSet.First
//   0x25fd6f0  DmGenelU.BirimleCarpBol
//   0x617be8  DB.TDataSet.Next
//   0x409278  System.@UStrArrayClr



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void irs_StokHrkAktar(undefined4 param_1,int param_2)

{
  char cVar1;
  int iVar2;
  undefined4 uVar3;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  float10 fVar7;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 fVar8;
  float10 in_ST5;
  float10 fVar9;
  float10 in_ST6;
  float10 fVar10;
  float10 in_ST7;
  undefined4 uVar11;
  undefined2 uVar12;
  undefined8 uVar13;
  undefined2 uVar14;
  undefined8 uVar15;
  undefined2 uVar16;
  undefined8 uVar17;
  undefined2 uVar18;
  undefined1 *puVar19;
  undefined4 uStack_a0;
  undefined *puStack_9c;
  undefined1 *puStack_98;
  undefined4 uStack_90;
  undefined4 uStack_8c;
  undefined4 uStack_88;
  undefined8 uStack_84;
  float10 fStack_7c;
  float10 fStack_6c;
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined2 uStack_54;
  ushort uStack_52;
  undefined2 uStack_50;
  undefined2 uStack_4e;
  short sStack_4c;
  ushort uStack_4a;
  int iStack_48;
  float10 fStack_44;
  float10 fStack_34;
  float10 fStack_24;
  float10 fStack_14;
  
  puStack_98 = &stack0xfffffffc;
  puVar19 = &stack0xfffffffc;
  uStack_8c = 0;
  uStack_90 = 0;
  uStack_88 = 0;
  uStack_58 = 0;
  uStack_5c = 0;
  puStack_9c = &UNK_01a478c8;
  uStack_a0 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_a0;
  iStack_48 = param_2;
  uStack_54 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0x90c) + 100))();
  cVar1 = TK_IrsaliyeF_GetFormDurumu(iStack_48);
  if ((cVar1 == '\x03') && (cVar1 = TAsWolvoxGenelCmp_SubeLisans(*_DAT_026cdad8,1), cVar1 == '\0')) {
    uStack_54 = 0;
  }
  fStack_14 = (float10)(unkuint10)0;
  fStack_34 = (float10)(unkuint10)0;
  fStack_24 = (float10)(unkuint10)0;
  fStack_44 = (float10)(unkuint10)0;
  fStack_6c = (float10)(unkuint10)0;
  fStack_7c = (float10)(unkuint10)0;
  iVar2 = (**(code **)(**(int **)(iStack_48 + 0xa70) + 100))();
  if (iVar2 == 1) {
    sStack_4c = (**(code **)(**(int **)(iStack_48 + 0xa70) + 100))();
    uStack_4e = (**(code **)(**(int **)(iStack_48 + 0xc84) + 100))();
    (**(code **)(**(int **)(iStack_48 + 0xbd8) + 0x74))(*(int **)(iStack_48 + 0xbd8),&uStack_58);
    uStack_50 = (**(code **)(**(int **)(iStack_48 + 0xa7c) + 100))();
  }
  else {
    sStack_4c = 0;
    uStack_4e = 1;
    System__UStrLAsg(&uStack_58,0);
    uStack_50 = 0;
  }
  (**(code **)(**(int **)(iStack_48 + 3000) + 0x5c))();
  fVar9 = in_ST7;
  fStack_14 = in_ST0;
  (**(code **)(**(int **)(iStack_48 + 0xbc0) + 0x5c))();
  fVar7 = in_ST3;
  fStack_24 = in_ST1;
  if (sStack_4c == 1) {
    fVar7 = in_ST5;
    in_ST5 = in_ST7;
    in_ST7 = fVar9;
    (**(code **)(**(int **)(iStack_48 + 0xbcc) + 0x5c))();
    fVar5 = in_ST4;
    in_ST4 = in_ST6;
    in_ST6 = fVar9;
    fVar9 = in_ST7;
    fStack_34 = in_ST2;
    (**(code **)(**(int **)(iStack_48 + 0xbd4) + 0x5c))();
    in_ST2 = fVar5;
    fStack_44 = in_ST3;
  }
  fVar5 = fVar9;
  cVar1 = TK_IrsaliyeF_GidenIrsaliyeMi(iStack_48);
  uStack_4a = (ushort)(cVar1 == '\0');
  iVar2 = (**(code **)(**(int **)(iStack_48 + 0x9b8) + 100))();
  uStack_52 = (ushort)(iVar2 - 4U < 2);
  cVar1 = AnaFormU_DepoKullan(iVar2 + -6);
  if (cVar1 != '\0') {
    (**(code **)(**(int **)(iStack_48 + 0xc3c) + 0x74))(*(int **)(iStack_48 + 0xc3c),&uStack_5c);
    cVar1 = TK_IrsaliyeF_GetFormDurumu(iStack_48);
    if (cVar1 == '\x03') {
      (**(code **)(**(int **)(iStack_48 + 0xb34) + 0x74))(*(int **)(iStack_48 + 0xb34),&uStack_5c);
    }
  }
  iVar2 = (**(code **)(**(int **)(iStack_48 + 0x9b8) + 100))();
  fVar4 = in_ST2;
  fVar6 = in_ST4;
  if ((iVar2 == 2) &&
     (fVar4 = fVar7, fVar6 = in_ST5, in_ST5 = in_ST6, in_ST6 = in_ST7, in_ST7 = fVar9,
     (**(code **)(**(int **)(iStack_48 + 0xba8) + 0x5c))(), fVar7 = in_ST4, fVar9 = fVar5,
     (float10)0.0 < in_ST2)) {
    fVar8 = fVar5;
    (**(code **)(**(int **)(iStack_48 + 0x100c) + 0x5c))();
    uStack_84 = (double)fVar4;
    fVar4 = fVar6;
    fVar6 = in_ST6;
    in_ST6 = fVar5;
    fVar9 = fVar8;
    (**(code **)(**(int **)(iStack_48 + 0xba8) + 0x5c))();
    fStack_6c = (float10)uStack_84 / in_ST4;
    fVar10 = fVar9;
    cVar1 = AnaFormU_DovizKullan();
    fVar5 = in_ST5;
    fVar7 = in_ST7;
    if ((cVar1 != '\0') &&
       (iVar2 = (**(code **)(**(int **)(iStack_48 + 0xa70) + 100))(), fVar5 = in_ST5, fVar7 = in_ST7
       , iVar2 == 1)) {
      fVar5 = in_ST7;
      (**(code **)(**(int **)(iStack_48 + 0x1030) + 0x5c))();
      uStack_84 = (double)fVar4;
      fVar4 = fVar6;
      fVar6 = in_ST6;
      in_ST6 = fVar9;
      fVar9 = fVar10;
      (**(code **)(**(int **)(iStack_48 + 0xba8) + 0x5c))();
      fStack_7c = (float10)uStack_84 / in_ST5;
      fVar7 = fVar8;
      fVar8 = fVar10;
    }
    in_ST7 = fVar8;
    in_ST5 = fVar7;
    iVar2 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0xaac) + 100))();
    fVar7 = fVar5;
    if (iVar2 == 1) {
      fStack_14 = fStack_6c + fStack_14;
      fVar7 = fVar6;
      fVar6 = in_ST5;
      in_ST5 = in_ST6;
      in_ST6 = in_ST7;
      (**(code **)(**(int **)(iStack_48 + 0x100c) + 0x5c))();
      fStack_24 = fStack_24 + fVar4;
      fVar4 = fVar5;
      if (sStack_4c == 1) {
        fStack_34 = fStack_7c + fStack_34;
        fVar4 = fVar7;
        fVar7 = fVar6;
        fVar6 = in_ST5;
        in_ST5 = in_ST6;
        in_ST6 = in_ST7;
        (**(code **)(**(int **)(iStack_48 + 0x1030) + 0x5c))();
        fStack_44 = fStack_44 + fVar5;
      }
      fStack_6c = (float10)(unkuint10)0;
      fStack_7c = (float10)(unkuint10)0;
      fVar9 = in_ST7;
    }
  }
  cVar1 = TAsWolvoxGenelCmp_LisansKontrolGet(*_DAT_026cdad8,5);
  if ((cVar1 == '\0') || (iVar2 = (**(code **)(**(int **)(iStack_48 + 0xc90) + 100))(), iVar2 != 1))
  {
    uVar3 = (**(code **)(**(int **)(iStack_48 + 0xb94) + 0x68))();
    uStack_84 = (double)CONCAT44(extraout_EDX_00,uVar3);
    uVar15 = SUB108((float10)(longlong)uStack_84,0);
    uVar14 = (undefined2)((unkuint10)(float10)(longlong)uStack_84 >> 0x40);
    (**(code **)(**(int **)(iStack_48 + 0xbac) + 0x5c))();
    uVar13 = SUB108(fVar4,0);
    uVar12 = (undefined2)((unkuint10)fVar4 >> 0x40);
    (**(code **)(**(int **)(iStack_48 + 0xba8) + 0x5c))();
    iVar2 = **(int **)(iStack_48 + 0x1230);
    (**(code **)(iVar2 + 0x74))
              (*(int **)(iStack_48 + 0x1230),&uStack_8c,iVar2,SUB108(fVar7,0),
               (short)((unkuint10)fVar7 >> 0x40),uVar13,uVar12,uVar15,uVar14,puVar19);
    uVar12 = (undefined2)uStack_8c;
    (**(code **)(**(int **)(iStack_48 + 0xc88) + 0x74))(*(int **)(iStack_48 + 0xc88),&uStack_90);
    D_IrsaliyeU_HareketEkle(uStack_90,uVar12);
  }
  else {
    TDataSet_First(*(undefined4 *)(iStack_48 + 0xd4c));
    while (*(char *)(*(int *)(iStack_48 + 0xd4c) + 0xa5) == '\0') {
      (**(code **)(**(int **)(iStack_48 + 0xdec) + 0x5c))();
      fStack_24 = fStack_14 * fVar4;
      fVar5 = fVar7;
      fVar4 = in_ST7;
      if (sStack_4c == 1) {
        fVar5 = fVar6;
        fVar6 = in_ST5;
        in_ST5 = in_ST6;
        in_ST6 = in_ST7;
        fVar4 = fVar9;
        (**(code **)(**(int **)(iStack_48 + 0xdec) + 0x5c))();
        fStack_44 = fStack_34 * fVar7;
      }
      fVar7 = fVar9;
      fVar9 = fVar7;
      uVar3 = (**(code **)(**(int **)(iStack_48 + 0xde8) + 0x68))();
      uStack_84 = (double)CONCAT44(extraout_EDX,uVar3);
      uVar17 = SUB108((float10)(longlong)uStack_84,0);
      uVar18 = (undefined2)((unkuint10)(float10)(longlong)uStack_84 >> 0x40);
      fVar8 = fVar9;
      (**(code **)(**(int **)(iStack_48 + 0xdec) + 0x5c))();
      uVar15 = SUB108(fVar5,0);
      uVar16 = (undefined2)((unkuint10)fVar5 >> 0x40);
      fVar5 = fVar8;
      (**(code **)(**(int **)(iStack_48 + 0xdec) + 0x5c))();
      uVar13 = SUB108(fVar6,0);
      uVar14 = (undefined2)((unkuint10)fVar6 >> 0x40);
      fVar6 = fVar9;
      in_ST7 = fVar5;
      (**(code **)(**(int **)(iStack_48 + 0xbdc) + 0x5c))();
      uVar3 = SUB104(in_ST5,0);
      uVar11 = (undefined4)((unkuint10)in_ST5 >> 0x20);
      uVar12 = (undefined2)((unkuint10)in_ST5 >> 0x40);
      in_ST5 = fVar8;
      fVar9 = in_ST7;
      DmGenelU_BirimleCarpBol(0);
      iVar2 = **(int **)(iStack_48 + 0xb98);
      (**(code **)(iVar2 + 0x74))
                (*(int **)(iStack_48 + 0xb98),&uStack_88,iVar2,SUB104(in_ST6,0),
                 (int)((unkuint10)in_ST6 >> 0x20),(short)((unkuint10)in_ST6 >> 0x40),uVar3,uVar11,
                 uVar12,uVar13,uVar14,uVar15,uVar16,uVar17,uVar18);
      D_IrsaliyeU_HareketEkle(uStack_88,0);
      TDataSet_Next(*(undefined4 *)(iStack_48 + 0xd4c));
      in_ST6 = fVar5;
    }
  }
  puVar19 = puStack_98;
  *in_FS_OFFSET = uStack_a0;
  puStack_98 = &UNK_01a478cf;
  puStack_9c = (undefined *)0x1a478ba;
  System__UStrArrayClr(&uStack_90,3,puVar19);
  puStack_9c = (undefined *)0x1a478c7;
  System__UStrArrayClr(&uStack_5c,2);
  return;
}

