
/* WARNING: Removing unreachable block (ram,0x01f700ea) */
/* WARNING: Removing unreachable block (ram,0x01f700f7) */
/* WARNING: Removing unreachable block (ram,0x01f70111) */
/* WARNING: Removing unreachable block (ram,0x01f70120) */
/* WARNING: Removing unreachable block (ram,0x01f7013a) */
/* WARNING: Removing unreachable block (ram,0x01f70149) */
/* WARNING: Removing unreachable block (ram,0x01f7014e) */
/* WARNING: Removing unreachable block (ram,0x01f70168) */
/* WARNING: Removing unreachable block (ram,0x01f7017b) */
/* WARNING: Type propagation algorithm not settling */

void FUN_01f6fc74(undefined4 param_1,short param_2,undefined4 param_3,byte param_4,
                 undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8,
                 undefined2 param_9,ushort param_10,undefined4 param_11,undefined4 param_12,
                 ushort param_13,int param_14)

{
  bool bVar1;
  ushort uVar2;
  uint uVar3;
  char cVar4;
  int *piVar5;
  int iVar6;
  undefined4 uVar7;
  undefined2 extraout_var;
  byte bVar8;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar9;
  float10 fVar10;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 fVar11;
  undefined4 uStack_84;
  undefined4 uStack_80;
  undefined4 uStack_7c;
  undefined4 uStack_78;
  undefined4 uStack_74;
  undefined4 uStack_70;
  undefined1 *puStack_6c;
  undefined4 uStack_68;
  undefined4 uStack_64;
  uint uStack_60;
  undefined *puStack_5c;
  undefined *puStack_58;
  undefined1 *puStack_54;
  uint uStack_50;
  undefined4 uStack_4c;
  undefined4 uStack_48;
  uint uStack_44;
  undefined4 uStack_40;
  int iStack_3c;
  undefined2 uStack_38;
  undefined1 uStack_36;
  char cStack_35;
  undefined4 uStack_34;
  undefined4 uStack_30;
  ushort uStack_2c;
  undefined2 uStack_2a;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  ushort uStack_1c;
  undefined2 uStack_1a;
  uint auStack_14 [4];
  
  uVar2 = param_10;
  puStack_20 = &stack0xfffffffc;
  auStack_14[0] = 0xf;
  do {
    auStack_14[2] = 0;
    auStack_14[0] = auStack_14[0] - 1;
  } while (auStack_14[0] != 0);
  LOCK();
  UNLOCK();
  uStack_1c = (ushort)unaff_ESI;
  uStack_1a = (undefined2)((uint)unaff_ESI >> 0x10);
  puStack_24 = &DAT_01f7050e;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  uStack_2c = param_13;
  uStack_2a = 0;
  uStack_30 = param_12;
  uStack_34 = param_11;
  fVar9 = (float10)*(short *)PTR_DAT_026d0dd4;
  uStack_40 = SUB104(fVar9,0);
  iStack_3c = (int)((unkuint10)fVar9 >> 0x20);
  uStack_38 = (undefined2)((unkuint10)fVar9 >> 0x40);
  uStack_44 = 0x1f6fcc6;
  fVar9 = in_ST6;
  auStack_14[3] = auStack_14[0];
  FUN_017b56ac(*(undefined4 *)PTR_DAT_026cdad8,0);
  if (in_ST0 == (float10)0.0) goto LAB_01f704d9;
  uStack_44 = 0x1f6fce0;
  fVar11 = fVar9;
  FUN_004092d4(auStack_14 + 1,0);
  cStack_35 = '\x01';
  uStack_44 = 0x1f6fcf4;
  piVar5 = (int *)FUN_006163b0(*(undefined4 *)(param_14 + -0x1c),L"KDV_ORANI");
  uStack_44 = 0x1f6fcf9;
  (**(code **)(*piVar5 + 0x5c))();
  param_14._0_2_ = param_10;
  param_10 = (ushort)param_6;
  iVar6 = FUN_01f6d908();
  if (((iVar6 == 2) || (iVar6 == 4)) || (iVar6 == 6)) {
    uVar7 = 1;
  }
  else {
    uVar7 = 0;
  }
  cVar4 = FUN_0197c7dc(uVar7,param_1,uVar2);
  bVar8 = (byte)param_1;
  if (cVar4 == '\0') {
    iVar6 = FUN_01f6d908();
    if (iVar6 - 1U < 4) {
      FUN_004092d4(auStack_14 + 2,&DAT_01f70550,uVar2);
      fVar10 = in_ST3;
    }
    else {
      FUN_004092d4(auStack_14 + 2,&DAT_01f70564,uVar2);
      fVar10 = in_ST3;
    }
    if (bVar8 != 0) {
      cStack_35 = '\0';
    }
  }
  else {
    iVar6 = FUN_01f6d908();
    if (iVar6 - 1U < 4) {
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x1cc) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026cf018 + 0x1cc),auStack_14 + 2);
    }
    else {
      if ((param_4 & bVar8) != 0) {
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x264) + 0x74))
                  (*(int **)(*(int *)PTR_DAT_026cf018 + 0x264),&uStack_40);
        FUN_0041c2c0(uStack_40,&iStack_3c);
        if (iStack_3c != 0) {
          (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x264) + 0x74))
                    (*(int **)(*(int *)PTR_DAT_026cf018 + 0x264),auStack_14 + 2);
          goto LAB_01f6fdc2;
        }
      }
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x1c8) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026cf018 + 0x1c8),auStack_14 + 2);
    }
LAB_01f6fdc2:
    fVar10 = in_ST3;
    if ((bVar8 != 0) &&
       ((fVar10 = in_ST4, in_ST4 = in_ST5, in_ST5 = in_ST6, in_ST6 = fVar9,
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x244) + 0x5c))(),
        bVar1 = (float10)CONCAT28(param_10,CONCAT44(param_5,0x1f6fdd8)) != in_ST2, in_ST2 = in_ST3,
        fVar9 = fVar11, bVar1 ||
        (in_ST2 = fVar10, fVar10 = in_ST4, in_ST4 = in_ST5, in_ST5 = in_ST6, in_ST6 = fVar11,
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x248) + 0x5c))(), fVar11 = fVar9,
        (float10)CONCAT28(0xfd4d,CONCAT44(param_6,param_5)) != in_ST3)))) {
      cStack_35 = '\0';
      fVar11 = fVar9;
    }
  }
  if (cStack_35 == '\0') {
    piVar5 = (int *)FUN_006163b0(*(undefined4 *)(uVar2 - 0x1c),L"KDV_ORANI");
    in_ST2 = fVar10;
    in_ST4 = in_ST5;
    in_ST6 = fVar9;
    fVar9 = fVar11;
    (**(code **)(*piVar5 + 0x5c))();
    FUN_00422160(&puStack_5c);
    puStack_58 = puStack_5c;
    puStack_54 = (undefined1 *)CONCAT31(puStack_54._1_3_,0x11);
    FUN_00422160(&uStack_60);
    uStack_50 = uStack_60;
    uStack_4c = CONCAT31(uStack_4c._1_3_,0x11);
    FUN_00422160(&uStack_64);
    uStack_48 = uStack_64;
    uStack_44 = CONCAT31(uStack_44._1_3_,0x11);
    FUN_024ed69c(&DAT_01f70578,&uStack_68);
    FUN_0041ff84(uStack_68,&puStack_58,2);
    iVar6 = FUN_00409e30(auStack_14[0],*(undefined4 *)(uVar2 - 0x20));
    if (iVar6 == 0) {
      FUN_00409848(uVar2 - 0x20,3);
    }
  }
  puStack_24 = (undefined *)0x0;
  puStack_20 = (undefined1 *)0x0;
  uStack_1c = 0;
  uStack_34 = 0;
  uStack_30 = 0;
  uStack_2c = 0;
  auStack_14[3] = 1;
  if (bVar8 == 0) {
    iVar6 = FUN_01f6d908();
    if (((iVar6 == 1) || (iVar6 == 3)) || (iVar6 == 6)) {
      FUN_017b56ac(*(undefined4 *)PTR_DAT_026cdad8,0,uVar2);
      uStack_34 = SUB104(in_ST2,0);
      uStack_30 = (undefined4)((unkuint10)in_ST2 >> 0x20);
      uStack_2c = (ushort)((unkuint10)in_ST2 >> 0x40);
      auStack_14[3] = 0x1f6ff82;
      piVar5 = (int *)FUN_006163b0(*(undefined4 *)(uVar2 - 0x1c),L"KDV_ORANI");
      auStack_14[3] = 0x1f6ff87;
      (**(code **)(*piVar5 + 0x5c))();
      FUN_01f6d864();
      if ((float10)0.0 < in_ST4) {
        piVar5 = (int *)FUN_006163b0(*(undefined4 *)(uVar2 - 0x1c),L"KDV_ORANI",param_9);
        (**(code **)(*piVar5 + 0x5c))();
        FUN_01f6d864();
        param_14._0_2_ =
             (ushort)((unkuint10)
                      ((float10)CONCAT28(uStack_2c,CONCAT44(uStack_30,uStack_34)) - in_ST6) >> 0x40)
        ;
        FUN_017b56ac(*(undefined4 *)PTR_DAT_026cdad8,0,uVar2);
        uStack_34 = SUB104(fVar9,0);
        uStack_30 = (undefined4)((unkuint10)fVar9 >> 0x20);
        uStack_2c = (ushort)((unkuint10)fVar9 >> 0x40);
      }
    }
    else {
      FUN_017b56ac(*(undefined4 *)PTR_DAT_026cdad8,0,uVar2);
      puStack_24 = SUB104(in_ST2,0);
      puStack_20 = (undefined1 *)((unkuint10)in_ST2 >> 0x20);
      uStack_1c = (ushort)((unkuint10)in_ST2 >> 0x40);
      auStack_14[3] = 0x1f7003a;
      piVar5 = (int *)FUN_006163b0(*(undefined4 *)(uVar2 - 0x1c),L"KDV_ORANI");
      auStack_14[3] = 0x1f7003f;
      (**(code **)(*piVar5 + 0x5c))();
      FUN_01f6d864();
      if ((float10)0.0 < in_ST4) {
        piVar5 = (int *)FUN_006163b0(*(undefined4 *)(uVar2 - 0x1c),L"KDV_ORANI",param_9);
        (**(code **)(*piVar5 + 0x5c))();
        FUN_01f6d864();
        param_14._0_2_ =
             (ushort)((unkuint10)
                      ((float10)CONCAT28(uStack_1c,CONCAT44(puStack_20,puStack_24)) - in_ST6) >>
                     0x40);
        FUN_017b56ac(*(undefined4 *)PTR_DAT_026cdad8,0,uVar2);
        puStack_24 = SUB104(fVar9,0);
        puStack_20 = (undefined1 *)((unkuint10)fVar9 >> 0x20);
        uStack_1c = (ushort)((unkuint10)fVar9 >> 0x40);
      }
    }
    iVar6 = FUN_01f6d908();
    if (((iVar6 == 1) || (iVar6 == 3)) || (iVar6 == 6)) {
      uVar7 = 1;
    }
    else {
      uVar7 = 0;
    }
    auStack_14[3] = FUN_00416370(uVar7,2,1);
  }
  else {
    iVar6 = FUN_01f6d908();
    if (iVar6 == 1) {
      FUN_01f6fc54(&uStack_34,2,uVar2);
    }
    iVar6 = FUN_01f6d908();
    if (iVar6 == 2) {
      FUN_01f6fc54(&puStack_24,1,uVar2);
    }
    iVar6 = FUN_01f6d908();
    if ((iVar6 == 5) || (iVar6 == 7)) {
      FUN_01f6fc54(&uStack_34,2,uVar2);
    }
    iVar6 = FUN_01f6d908();
    if (iVar6 == 6) {
      FUN_01f6fc54(&puStack_24,1,uVar2);
    }
  }
  FUN_0261130c(*(undefined4 *)((ushort)param_14 - 8),auStack_14 + 1);
  iVar6 = FUN_01f6d908();
  if (iVar6 - 5U < 2) {
    piVar5 = (int *)FUN_006163b0(*(undefined4 *)((ushort)param_14 - 8),L"IHRAC_KAYDI",
                                 (ushort)param_14);
    iVar6 = (**(code **)(*piVar5 + 100))();
    if (iVar6 == 1) {
      puStack_24 = (undefined *)0x0;
      uStack_34 = 0;
      uStack_30 = 0;
      uStack_2c = 0;
    }
  }
  if (param_2 == 1) {
    auStack_14[3] = 0;
    auStack_14[2] = 0;
    auStack_14[1] = 0;
    auStack_14[0] = 0;
    uStack_1c = (ushort)param_14;
    uStack_1a = 0;
    puStack_20 = (undefined1 *)0x1f702c6;
    iVar6 = FUN_01f6d908();
    if (((iVar6 == 1) || (iVar6 == 3)) || (iVar6 == 6)) {
      uVar7 = 1;
    }
    else {
      uVar7 = 0;
    }
    uStack_1c = 0x2eb;
    uStack_1a = 0x1f7;
    uVar7 = FUN_00416370(uVar7,2,1);
    uStack_1c = (ushort)uVar7;
    uStack_1a = (undefined2)((uint)uVar7 >> 0x10);
    puStack_20 = (undefined1 *)0x1f702fa;
    FUN_0261130c(*(undefined4 *)((ushort)param_14 - 8),&puStack_6c);
    puStack_20 = puStack_6c;
    puStack_24 = (undefined *)0x0;
    uStack_28 = 1;
    uStack_2c = 0;
    uStack_2a = 0;
    uStack_30 = 0;
    uStack_34 = 0;
    uStack_38 = 0;
    uStack_36 = 0;
    cStack_35 = 0;
    iStack_3c = 1;
    uStack_40 = 0;
    uStack_44 = 0x1f7031b;
    FUN_024ed69c(&DAT_01f705f8,&uStack_70);
    uStack_44 = 0x1f7032a;
    FUN_01978c44(auStack_14[2],uStack_70,auStack_14[3] & 0xffff);
  }
  else {
    auStack_14[3] = 0;
    auStack_14[2] = 0;
    auStack_14[1] = 0;
    auStack_14[0] = 0;
    uStack_1c = 0;
    uStack_1a = 0;
    puStack_20 = (undefined1 *)0x0;
    puStack_24 = (undefined *)0x0;
    uStack_28 = 1;
    uStack_2c = 0;
    uStack_2a = 0;
    uStack_30 = 0;
    uStack_34 = 0;
    uStack_38 = 0;
    uStack_36 = 0;
    cStack_35 = 0;
    iStack_3c = 1;
    uStack_40 = 0;
    uStack_44 = 0x1f70371;
    FUN_024ed69c(&DAT_01f705f8,&uStack_74);
    uStack_44 = 0x1f70380;
    FUN_01978c44(auStack_14[2],uStack_74,auStack_14[3] & 0xffff);
  }
  uStack_44 = (uint)(ushort)param_14;
  uStack_48 = 0x1f70389;
  iVar6 = FUN_01f6d908();
  uVar3 = uStack_44;
  if (iVar6 - 1U < 4) {
    uStack_44 = 0x1f703a4;
    piVar5 = (int *)FUN_006163b0(*(undefined4 *)((ushort)param_14 - 8),L"IHRAC_KAYDI",uVar3);
    uStack_44 = 0x1f703a9;
    iVar6 = (**(code **)(*piVar5 + 100))();
    if (iVar6 == 1) {
      uStack_44 = (uint)(ushort)param_14;
      uStack_48 = 0x1f703b9;
      iVar6 = FUN_01f6d908();
      if (((iVar6 == 1) || (iVar6 == 3)) || (iVar6 == 6)) {
        uVar7 = 1;
      }
      else {
        uVar7 = 0;
      }
      uStack_44 = 0x1f703de;
      uVar7 = FUN_00416370(uVar7,1,2);
      uStack_44 = (uint)uStack_2c;
      uStack_48 = uStack_30;
      uStack_4c = uStack_34;
      uStack_50 = (uint)uStack_1c;
      puStack_54 = puStack_20;
      puStack_58 = puStack_24;
      puStack_5c = (undefined *)0x0;
      uStack_60 = 0;
      uStack_64 = 0;
      uStack_68 = 0;
      puStack_6c = (undefined1 *)0x0;
      uStack_70 = 0;
      uStack_74 = 0;
      uStack_78 = 0;
      uStack_7c = 0;
      uStack_80 = 1;
      uStack_84 = 0;
      iVar6 = **(int **)(*(int *)PTR_DAT_026ccd80 + 0x7a4);
      (**(code **)(iVar6 + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccd80 + 0x7a4),&uStack_78,iVar6,0,1,0,0,0);
      uStack_44 = uStack_78;
      uStack_48 = 0x1f7043c;
      FUN_024ed69c(&DAT_01f70628,&uStack_7c);
      uVar3 = uStack_44;
      uStack_44 = 0x1f70447;
      FUN_01978c44(uVar3,uStack_7c,uVar7);
    }
  }
  uStack_44 = (uint)(ushort)param_14;
  uStack_48 = 0x1f70450;
  iVar6 = FUN_01f6d908();
  uVar3 = uStack_44;
  if ((iVar6 == 1) || (iVar6 == 3)) {
    uStack_44 = 0x1f7046c;
    cVar4 = FUN_01f83a88(*(undefined4 *)((ushort)param_14 - 4),*(undefined4 *)((ushort)param_14 - 8)
                         ,uVar3);
    if (cVar4 != '\0') {
      uStack_44 = (uint)uStack_2c;
      uStack_48 = uStack_30;
      uStack_4c = uStack_34;
      uStack_50 = (uint)uStack_1c;
      puStack_54 = puStack_20;
      puStack_58 = puStack_24;
      puStack_5c = (undefined *)0x0;
      uStack_60 = 0;
      uStack_64 = 0;
      uStack_68 = 0;
      puStack_6c = (undefined1 *)0x0;
      uStack_70 = 0;
      uStack_74 = 0;
      uStack_78 = 0;
      uStack_7c = 0;
      uStack_80 = 1;
      uStack_84 = 0;
      iVar6 = **(int **)(*(int *)PTR_DAT_026ccd80 + 0xc8c);
      (**(code **)(iVar6 + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccd80 + 0xc8c),&uStack_80,iVar6,0,1,0,0,0);
      uStack_44 = uStack_80;
      uStack_48 = 0x1f704cc;
      FUN_024ed69c(&DAT_01f70664,&uStack_84);
      uVar3 = uStack_44;
      uStack_44 = 0x1f704d9;
      FUN_01978c44(uVar3,uStack_84,CONCAT22(extraout_var,1));
    }
  }
LAB_01f704d9:
  uVar7 = CONCAT13(cStack_35,CONCAT12(uStack_36,uStack_38));
  *in_FS_OFFSET = uStack_40;
  uStack_38 = 0x515;
  uStack_36 = 0xf7;
  cStack_35 = 1;
  iStack_3c = 0x1f704f3;
  thunk_FUN_00407e58(&uStack_84,0xb,uVar7);
  iStack_3c = 0x1f70500;
  thunk_FUN_00407e58(&uStack_40,2);
  iStack_3c = 0x1f7050d;
  thunk_FUN_00407e58(auStack_14,3);
  return;
}

