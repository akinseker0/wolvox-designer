// MRP_EmirDetayHesapla  entry=01c75130  body=719 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x61517c  DB.TDataSet.GetActive
//   0x616e14  DB.TDataSet.DisableControls
//   0x43a294  Variants.@VarFromInt
//   0x179a894  AsGenelU.TAsGenelCmp.DsLocate
//   0x617ce8  DB.TDataSet.Edit
//   0x6178cc  DB.TDataSet.First
//   0x43a3dc  Variants.@VarFromInt64
//   0x618880  DB.TDataSet.GotoBookmark
//   0x1c755c4  K_MRPEmirDsU.TK_MRPEmirDsF.EmirDt_DsAfterScroll
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x1c75448  "BLKODU"



/* WARNING: Type propagation algorithm not settling */

void MRP_EmirDetayHesapla(int param_1)

{
  char cVar1;
  int iVar2;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  byte bVar3;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 fVar4;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  float10 fVar5;
  undefined1 *apuStackY_1828 [1505];
  double dVar6;
  double dVar7;
  undefined4 uVar8;
  int *piVar9;
  undefined4 uStack_74;
  undefined *puStack_70;
  undefined1 *puStack_6c;
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined4 uStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  float10 fStack_2c;
  float10 fStack_1c;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  bVar3 = 0;
  puStack_6c = &stack0xfffffffc;
  uStack_5c = 0;
  uStack_58 = 0;
  uStack_54 = 0;
  uStack_50 = 0;
  uStack_4c = 0;
  uStack_48 = 0;
  uStack_44 = 0;
  uStack_40 = 0;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_70 = &UNK_01c753ff;
  uStack_74 = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffff8c;
  if (*(char *)(param_1 + 0xc14) == '\0') {
    *(undefined1 *)(param_1 + 0xbd6) = 1;
    cVar1 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x388),0);
    if (((cVar1 != '\0') && (cVar1 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x424)), cVar1 != '\0'))
       && (iVar2 = (**(code **)(**(int **)(param_1 + 0x424) + 0x17c))(), 0 < iVar2)) {
      piVar9 = *(int **)(param_1 + 0x424);
      (**(code **)(*piVar9 + 0x26c))(piVar9,&uStack_c);
      TDataSet_DisableControls(piVar9);
      TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x4cc));
      TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x500));
      Variants__VarFromInt(&stack0xffffffb4,0,1);
      uStack_3c = uStack_4c;
      *(undefined4 *)((int)&stack0xffffffc8 + (uint)bVar3 * 0xfffffffe * 4) =
           (&stack0xffffffb8)[(uint)bVar3 * 0xfffffffe];
      *(undefined4 *)(&stack0xffffffcc + (uint)bVar3 * -8 + (uint)bVar3 * -8) =
           *(undefined4 *)((int)&stack0xffffffbc + (uint)bVar3 * -8 + (uint)bVar3 * -8);
      *(undefined4 *)
       ((int)(&stack0xffffffcc + (uint)bVar3 * -8 + (uint)bVar3 * -8) + ((uint)bVar3 * -2 + 1) * 4)
           = ((undefined4 *)((int)&stack0xffffffbc + (uint)bVar3 * -8 + (uint)bVar3 * -8))
             [(uint)bVar3 * -2 + 1];
      TAsGenelCmp_DsLocate(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x424),L"BLPARENTKODU",
                   0,0,&stack0xffffffc4);
      TDataSet_Edit(piVar9);
      (**(code **)(**(int **)(param_1 + 0x438) + 0xcc))();
      (**(code **)(**(int **)(param_1 + 0x398) + 0x5c))();
      fVar4 = in_ST7;
      (**(code **)(**(int **)(param_1 + 0x43c) + 0xcc))();
      (**(code **)(*piVar9 + 0x2a4))();
      TDataSet_First(piVar9);
      while (*(char *)((int)piVar9 + 0xa5) == '\0') {
        iVar2 = (**(code **)(**(int **)(param_1 + 0x430) + 0x68))();
        if (extraout_EDX == 0) {
          if (iVar2 != 0) {
LAB_01c7529c:
            (**(code **)(*piVar9 + 0x26c))(piVar9,&uStack_8);
            uVar8 = 0;
            (**(code **)(**(int **)(param_1 + 0x430) + 0x68))();
            Variants__VarFromInt64(&stack0xffffffa4);
            (**(code **)(*piVar9 + 0x298))(piVar9,&UNK_01c75448,&stack0xffffffa4,uVar8);
            (**(code **)(**(int **)(param_1 + 0x450) + 0x5c))();
            fVar5 = in_ST5;
            in_ST5 = fVar4;
            fStack_1c = in_ST1;
            (**(code **)(**(int **)(param_1 + 0x438) + 0x5c))();
            in_ST1 = fVar5;
            fStack_2c = in_ST2;
            TDataSet_GotoBookmark(piVar9,uStack_8);
            TK_MRPEmirDsF_EmirDt_DsAfterScroll(param_1,*(undefined4 *)(param_1 + 0x424));
            TDataSet_Edit(piVar9);
            in_ST2 = in_ST6;
            (**(code **)(**(int **)(param_1 + 0x434) + 0x5c))();
            dVar7 = (double)(fStack_2c * in_ST3);
            in_ST6 = in_ST5;
            (**(code **)(**(int **)(param_1 + 0x438) + 0xcc))();
            in_ST3 = in_ST7;
            (**(code **)(**(int **)(param_1 + 0x434) + 0x5c))();
            dVar6 = (double)(fStack_1c * in_ST4);
            in_ST7 = in_ST6;
            fVar5 = in_ST6;
            (**(code **)(**(int **)(param_1 + 0x43c) + 0xcc))();
            (**(code **)(*piVar9 + 0x2a4))();
            (**(code **)(*piVar9 + 0x268))(piVar9,uStack_8,*piVar9,dVar6,dVar7);
            in_ST4 = fVar4;
            fVar4 = fVar5;
          }
        }
        else if (0 < extraout_EDX) goto LAB_01c7529c;
        TDataSet_Next(piVar9);
      }
      TDataSet_GotoBookmark(piVar9,uStack_c);
      (**(code **)(*piVar9 + 0x268))(piVar9,uStack_c);
      TDataSet_EnableControls(piVar9);
      TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x4cc));
      TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x500));
    }
    *(undefined1 *)(param_1 + 0xbd5) = 0;
    *(undefined1 *)(param_1 + 0xbd6) = 0;
  }
  *in_FS_OFFSET = uStack_74;
  puStack_6c = &UNK_01c75406;
  puStack_70 = (undefined *)0x1c753eb;
  System__FinalizeArray(&stack0xffffffa4,&DAT_00401304,2);
  puStack_70 = (undefined *)0x1c753fe;
  System__FinalizeArray(&uStack_c,&DAT_0041648c,2);
  return;
}

