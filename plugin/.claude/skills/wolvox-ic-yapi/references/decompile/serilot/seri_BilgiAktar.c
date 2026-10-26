// seri_BilgiAktar  entry=019d16c8  body=794 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x6163b0  DB.TDataSet.FieldByName
//   0x605310  DB.TFields.GetCount
//   0x6052b8  DB.TFields.GetField
//   0x409a70  System.@UStrCopy
//   0x409a08  System.@UStrEqual
//   0x616438  DB.TDataSet.FindField
//   0x406c28  System.@IsClass
//   0x17995b0  AsGenelU.TAsGenelCmp.DBDateValueAktar2
//   0x1813724  WolvoxGenel.TSeriLot.GetIzlemeTipi
//   0x43a4d8  Variants.@VarFromReal
//   0x4fbf90  Controls.TControl.GetText
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr



void seri_BilgiAktar(void)

{
  undefined1 **ppuVar1;
  undefined1 *puVar2;
  char cVar3;
  int *piVar4;
  undefined4 uVar5;
  int iVar6;
  undefined4 unaff_EBX;
  int iVar7;
  int *piVar8;
  int *in_FS_OFFSET;
  undefined1 uVar9;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  float10 fVar10;
  int in_stack_00000004;
  undefined1 auStack_38 [12];
  undefined4 uStack_2c;
  undefined8 uStack_28;
  undefined1 *puStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iVar6 = 6;
  do {
    iStack_8 = 0;
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  piVar8 = (int *)(in_stack_00000004 + -4);
  puStack_1c = &UNK_019d19e2;
  puStack_20 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_20;
  uStack_28 = (double)CONCAT44(0x19d16fd,(undefined4)uStack_28);
  (**(code **)(**(int **)(*piVar8 + 0x3f0) + 0x74))(*(int **)(*piVar8 + 0x3f0),&uStack_c);
  uStack_28._4_4_ = (undefined1 **)uStack_c;
  uStack_28._0_4_ = 0x19d1713;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x458),L"SERINO");
  uVar5 = uStack_28._4_4_;
  uStack_28 = (double)CONCAT44(0x19d171c,(undefined4)uStack_28);
  (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
  uStack_28 = (double)CONCAT44(0x19d172c,(undefined4)uStack_28);
  iVar6 = TFields_GetCount(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34));
  if (-1 < iVar6 + -1) {
    iVar7 = 0;
    iStack_8 = iVar6;
    do {
      uStack_28 = (double)CONCAT44(0x19d174d,(undefined4)uStack_28);
      iVar6 = TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
      uStack_28 = (double)CONCAT44(0x19d1755,(undefined4)uStack_28);
      cVar3 = seri_IsTransfer(*(undefined4 *)(iVar6 + 0x3c));
      uVar9 = cVar3 == '\0';
      if ((bool)uVar9) {
        puStack_20 = &stack0xfffffff0;
        uStack_28._0_4_ = 0x19d176f;
        iVar6 = TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
        uStack_28._0_4_ = 0x19d1781;
        System__UStrCopy(*(undefined4 *)(iVar6 + 0x3c),1,0xe);
        uStack_28 = (double)CONCAT44(uStack_28._4_4_,0x19d178e);
        System__UStrEqual(unaff_EBX,L"OZELALANTANIM_");
        if ((bool)uVar9) goto LAB_019d1794;
      }
      else {
LAB_019d1794:
        uStack_28 = (double)CONCAT44(0x19d17a6,(undefined4)uStack_28);
        iVar6 = TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
        uStack_28 = (double)CONCAT44(0x19d17b6,(undefined4)uStack_28);
        iVar6 = TDataSet_FindField(*(undefined4 *)(*piVar8 + 0x458),*(undefined4 *)(iVar6 + 0x3c));
        if (iVar6 != 0) {
          uStack_28 = (double)CONCAT44(0x19d17d0,(undefined4)uStack_28);
          uVar5 = TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
          uStack_28 = (double)CONCAT44(0x19d17db,(undefined4)uStack_28);
          cVar3 = System__IsClass(uVar5,&PTR_FUN_005f954c);
          if (cVar3 == '\0') {
            uStack_28 = (double)CONCAT44(0x19d1841,(undefined4)uStack_28);
            piVar4 = (int *)TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
            uStack_28 = (double)CONCAT44(0x19d184c,(undefined4)uStack_28);
            (**(code **)(*piVar4 + 0x84))(piVar4,&puStack_20);
            uStack_28._4_4_ = &puStack_20;
            uStack_28._0_4_ = 0x19d1862;
            iVar6 = TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
            uStack_28._0_4_ = 0x19d1872;
            piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x458),
                                         *(undefined4 *)(iVar6 + 0x3c));
            ppuVar1 = uStack_28._4_4_;
            uStack_28 = (double)CONCAT44(0x19d187b,(undefined4)uStack_28);
            (**(code **)(*piVar4 + 0xf4))(piVar4,ppuVar1);
          }
          else {
            uStack_28 = (double)CONCAT44(0x19d17f1,(undefined4)uStack_28);
            piVar4 = (int *)TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
            uStack_28 = (double)CONCAT44(0x19d17f6,(undefined4)uStack_28);
            (**(code **)(*piVar4 + 0x54))();
            uStack_28 = (double)in_ST0;
            uStack_2c = 0x19d180f;
            fVar10 = in_ST7;
            iVar6 = TFields_GetField(*(undefined4 *)(*(int *)(*piVar8 + 0x3cc) + 0x34),iVar7);
            uStack_2c = 0x19d181f;
            uVar5 = TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x458),*(undefined4 *)(iVar6 + 0x3c));
            uStack_2c = 0x19d182d;
            TAsGenelCmp_DBDateValueAktar2(*(undefined4 *)PTR_DAT_026cdad8,uVar5);
            in_ST0 = in_ST1;
            in_ST1 = in_ST2;
            in_ST2 = in_ST3;
            in_ST3 = in_ST4;
            in_ST4 = in_ST5;
            in_ST5 = in_ST6;
            in_ST6 = in_ST7;
            in_ST7 = fVar10;
          }
        }
      }
      iVar7 = iVar7 + 1;
      iStack_8 = iStack_8 + -1;
    } while (iStack_8 != 0);
  }
  if (*(char *)(*piVar8 + 0x45c) == '\0') {
    uStack_28 = (double)CONCAT44(0x19d18d3,(undefined4)uStack_28);
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x454),L"SERINO_KULLAN");
    uStack_28 = (double)CONCAT44(0x19d18d8,(undefined4)uStack_28);
    uVar5 = (**(code **)(*piVar4 + 100))();
    uStack_28 = (double)CONCAT44(0x19d18e4,(undefined4)uStack_28);
    cVar3 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar5);
    if (cVar3 == '\x02') {
      uStack_28 = (double)CONCAT44(0x19d18f5,(undefined4)uStack_28);
      (**(code **)(**(int **)(*piVar8 + 0x3f4) + 0x5c))();
      uStack_28 = (double)CONCAT44(0x19d18fd,(undefined4)uStack_28);
      Variants__VarFromReal(auStack_38 + 4);
      uStack_28._4_4_ = (undefined1 **)(auStack_38 + 4);
      uStack_28._0_4_ = 0x19d1913;
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x458),L"MIKTARI");
      puVar2 = (undefined1 *)uStack_28._4_4_;
      uStack_28 = (double)CONCAT44(0x19d191c,(undefined4)uStack_28);
      (**(code **)(*piVar4 + 0xf4))(piVar4,puVar2);
    }
  }
  else {
    uStack_28._4_4_ = (undefined1 **)0x19d18a0;
    TControl_GetText(*(undefined4 *)(*piVar8 + 0x3d8),(int)&uStack_28 + 4);
    uStack_28._0_4_ = 0x19d18b6;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x458),L"DEPO_ADI");
    uVar5 = uStack_28._4_4_;
    uStack_28 = (double)CONCAT44(0x19d18bf,(undefined4)uStack_28);
    (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
  }
  if (*(char *)(*piVar8 + 0x45c) == '\0') {
    uStack_28 = (double)CONCAT44(0x19d193d,(undefined4)uStack_28);
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x454),L"SERINO_KULLAN");
    uStack_28 = (double)CONCAT44(0x19d1942,(undefined4)uStack_28);
    uVar5 = (**(code **)(*piVar4 + 100))();
    uStack_28 = (double)CONCAT44(0x19d194e,(undefined4)uStack_28);
    cVar3 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar5);
    if ((cVar3 == '\x02') && ((float10)0.0 < *(float10 *)(in_stack_00000004 + 8))) {
      uStack_28 = (double)(ulonglong)*(uint6 *)(in_stack_00000004 + 0xc);
      uStack_2c = *(undefined4 *)(in_stack_00000004 + 8);
      auStack_38._0_10_ = (unkbyte10)*(short *)PTR_DAT_026cdad4;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar8 + 0x458),L"MIKTARI");
      (**(code **)(*piVar4 + 0xcc))();
    }
  }
  puVar2 = puStack_18;
  *in_FS_OFFSET = (int)puStack_20;
  puStack_18 = &UNK_019d19e9;
  puStack_1c = (undefined *)0x19d19c4;
  Variants__VarClr(auStack_38 + 4,puStack_20,puVar2);
  puStack_1c = (undefined *)0x19d19cc;
  System__LStrClr((int)&uStack_28 + 4);
  puStack_1c = (undefined *)0x19d19d4;
  Variants__VarClr(&puStack_20);
  puStack_1c = (undefined *)0x19d19e1;
  System__LStrArrayClr(&stack0xfffffff0,2);
  return;
}

