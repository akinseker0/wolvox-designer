// FFinB_ACmd  entry=020985d8  body=699 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x81ee50  Rtti.TValue.AsInteger
//   0x24ecbd8  Genel.FormGoster
//   0x81ee74  Rtti.TValue.AsInt64
//   0x504f98  Controls.TWinControl.GetHandle
//   0x416370  Math.IfThen
//   0x41ce04  SysUtils.IntToStr
//   0x569590  Dialogs.ShowMessage
//   0x24f6c0c  Genel.OpenOldBankTrs
//   0x81ea10  Rtti.TValue.&op_Implicit
//   0x81ea44  Rtti.TValue.&op_Implicit
//   0x40a20c  System.@FinalizeArray
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr



void FFinB_ACmd(int param_1,short param_2)

{
  float10 fVar1;
  undefined *puVar2;
  undefined2 extraout_var;
  HWND pHVar3;
  int iVar4;
  undefined2 extraout_var_00;
  undefined4 uVar5;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 extraout_EDX_01;
  undefined4 extraout_EDX_02;
  undefined2 extraout_var_01;
  undefined4 *puVar6;
  undefined4 *puVar7;
  undefined **ppuVar8;
  undefined4 *in_FS_OFFSET;
  byte bVar9;
  float10 in_ST0;
  undefined4 auStackY_ac [6];
  undefined4 auStackY_94 [6];
  undefined4 auStackY_7c [6];
  undefined4 auStackY_64 [5];
  undefined4 uStackY_50;
  UINT UVar10;
  WPARAM WVar11;
  LPARAM LVar12;
  undefined4 uStack_3c;
  undefined *puStack_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_c;
  int *piStack_8;
  
  bVar9 = 0;
  puStack_24 = &stack0xfffffffc;
  piStack_8 = (int *)0x14;
  do {
    uStack_c = 0;
    piStack_8 = (int *)((int)piStack_8 + -1);
  } while (piStack_8 != (int *)0x0);
  LOCK();
  UNLOCK();
  puStack_28 = &UNK_02098893;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  if (param_2 == -2) {
    uStack_30 = 1;
    puStack_34 = (undefined *)0x2098628;
    puStack_34 = (undefined *)TValue_AsInteger(0);
    uStack_3c = 0;
    Genel_FormGoster(&PTR_FUN_01fec6d8,&piStack_8,0);
    if (piStack_8 != (int *)0x0) {
      uVar5 = TValue_AsInt64(0x18);
      puVar2 = PTR_DAT_026cfcfc;
      *(undefined4 *)PTR_DAT_026cfcfc = uVar5;
      *(undefined4 *)(puVar2 + 4) = extraout_EDX;
      uVar5 = TValue_AsInt64(0x30);
      puVar2 = PTR_DAT_026cef80;
      *(undefined4 *)PTR_DAT_026cef80 = uVar5;
      *(undefined4 *)(puVar2 + 4) = extraout_EDX_00;
      LVar12 = 0;
      WVar11 = 0;
      UVar10 = 0x1401;
      pHVar3 = (HWND)TWinControl_GetHandle(piStack_8);
      uStackY_50 = 0x2098683;
      PostMessageW(pHVar3,UVar10,WVar11,LVar12);
      (**(code **)(*piStack_8 + 0x110))();
    }
  }
  else if (param_2 == -1) {
    uStack_30 = 1;
    puStack_34 = (undefined *)0x20986a0;
    puStack_24 = &stack0xfffffffc;
    (**(code **)(**(int **)(param_1 + 0x4cc) + 0x5c))();
    fVar1 = (float10)0.0;
    puStack_34 = (undefined *)0x20986bc;
    puStack_34 = (undefined *)
                 Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var,
                                                       (ushort)(in_ST0 < fVar1) << 8 |
                                                       (ushort)(NAN(in_ST0) || NAN(fVar1)) << 10 |
                                                       (ushort)(in_ST0 == fVar1) << 0xe) >> 8),
                                       in_ST0 < fVar1 == 0 && (in_ST0 == fVar1) == 0),1,2);
    uStack_3c = 0;
    Genel_FormGoster(&PTR_FUN_01b8fdb0,&piStack_8,0);
    if (piStack_8 != (int *)0x0) {
      uVar5 = (**(code **)(**(int **)(param_1 + 0x4b8) + 0x68))();
      puVar2 = PTR_DAT_026cfcfc;
      *(undefined4 *)PTR_DAT_026cfcfc = uVar5;
      *(undefined4 *)(puVar2 + 4) = extraout_EDX_01;
      uVar5 = (**(code **)(**(int **)(param_1 + 0x50c) + 0x68))();
      puVar2 = PTR_DAT_026cef80;
      *(undefined4 *)PTR_DAT_026cef80 = uVar5;
      *(undefined4 *)(puVar2 + 4) = extraout_EDX_02;
      LVar12 = 0;
      WVar11 = 0;
      UVar10 = 0x1401;
      pHVar3 = (HWND)TWinControl_GetHandle(piStack_8);
      uStackY_50 = 0x209871d;
      PostMessageW(pHVar3,UVar10,WVar11,LVar12);
      uVar5 = (**(code **)(*(int *)piStack_8[0x13b] + 0x17c))();
      SysUtils_IntToStr(uVar5,&uStack_c);
      Dialogs_ShowMessage(uStack_c);
      (**(code **)(*piStack_8 + 0x110))();
    }
  }
  else {
    puStack_24 = &stack0xfffffffc;
    if ((param_2 == 1) &&
       (puStack_24 = &stack0xfffffffc,
       *(int *)(*(int *)(param_1 + 0x51c) + 0x2d4) == *(int *)(param_1 + 0x520))) {
      uStack_30 = 0x2098774;
      puStack_24 = &stack0xfffffffc;
      iVar4 = (**(code **)(**(int **)(param_1 + 0x49c) + 0x17c))();
      if ((0 < iVar4) && (iVar4 = (**(code **)(**(int **)(param_1 + 0x4ac) + 100))(), iVar4 == 2)) {
        iVar4 = (**(code **)(**(int **)(param_1 + 0x4b4) + 100))();
        if (iVar4 == 2) {
          (**(code **)(**(int **)(param_1 + 0x50c) + 0x68))();
          Genel_OpenOldBankTrs();
        }
        else if (iVar4 == 3) {
          (**(code **)(**(int **)(param_1 + 0x4cc) + 0x5c))();
          fVar1 = (float10)0.0;
          uVar5 = Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var_00,
                                                        (ushort)(in_ST0 < fVar1) << 8 |
                                                        (ushort)(NAN(in_ST0) || NAN(fVar1)) << 10 |
                                                        (ushort)(in_ST0 == fVar1) << 0xe) >> 8),
                                        in_ST0 < fVar1 == 0 && (in_ST0 == fVar1) == 0),1,2);
          TValue__op_Implicit(uVar5,auStackY_7c);
          puVar6 = auStackY_7c;
          puVar7 = auStackY_64;
          for (iVar4 = 6; iVar4 != 0; iVar4 = iVar4 + -1) {
            *puVar7 = *puVar6;
            puVar6 = puVar6 + (uint)bVar9 * -2 + 1;
            puVar7 = puVar7 + (uint)bVar9 * -2 + 1;
          }
          (**(code **)(**(int **)(param_1 + 0x4b0) + 0x68))();
          uStackY_50 = 0x2098819;
          TValue__op_Implicit(auStackY_94);
          puVar6 = auStackY_94;
          puVar7 = (undefined4 *)&stack0xffffffb4;
          for (iVar4 = 6; iVar4 != 0; iVar4 = iVar4 + -1) {
            *puVar7 = *puVar6;
            puVar6 = puVar6 + (uint)bVar9 * -2 + 1;
            puVar7 = puVar7 + (uint)bVar9 * -2 + 1;
          }
          (**(code **)(**(int **)(param_1 + 0x50c) + 0x68))();
          uStackY_50 = 0x2098841;
          TValue__op_Implicit(auStackY_ac);
          puVar6 = auStackY_ac;
          ppuVar8 = &puStack_34;
          for (iVar4 = 6; iVar4 != 0; iVar4 = iVar4 + -1) {
            *ppuVar8 = (undefined *)*puVar6;
            puVar6 = puVar6 + (uint)bVar9 * -2 + 1;
            ppuVar8 = ppuVar8 + (uint)bVar9 * -2 + 1;
          }
          FFinB_ACmd(param_1,CONCAT22(extraout_var_01,0xfffe),auStackY_64);
        }
      }
    }
  }
  *in_FS_OFFSET = uStack_3c;
  puStack_34 = &UNK_0209889a;
  System__FinalizeArray(auStackY_ac,&DAT_00816614,3);
  Variants__VarClr(&stack0xffffffe4);
  System__LStrClr(&uStack_c);
  return;
}

