// TK_CariHrkF_CHDovizObjAyar  entry=01ff1314  body=463 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1ff1314  K_CariHrkU.TK_CariHrkF.CHDovizObjAyar
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x61517c  DB.TDataSet.GetActive
//   0x6163b0  DB.TDataSet.FieldByName
//   0x4fbeb0  Controls.TControl.SetVisible



void TK_CariHrkF_CHDovizObjAyar(int param_1)

{
  char cVar1;
  short sVar2;
  int *piVar3;
  int iVar4;
  undefined4 uVar5;
  
  cVar1 = AnaFormU_DovizKullan();
  if ((cVar1 != '\0') && (cVar1 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x3d8)), cVar1 != '\0')) {
    piVar3 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x3d8),L"DOVIZ_KULLAN");
    iVar4 = (**(code **)(*piVar3 + 100))();
    if (iVar4 == 1) {
      iVar4 = (**(code **)(**(int **)(param_1 + 0x578) + 100))();
      if (iVar4 == 1) {
        sVar2 = 1;
      }
      else {
        sVar2 = 2;
      }
      goto LAB_01ff1365;
    }
  }
  sVar2 = 3;
LAB_01ff1365:
  if (sVar2 == 1) {
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x624),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x720),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x484),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x460),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x430),1);
    if (*(int *)(*(int *)(param_1 + 0x460) + 0x2a8) == 1) {
      (**(code **)(**(int **)(param_1 + 0x44c) + 0x74))(*(int **)(param_1 + 0x44c),0);
      (**(code **)(**(int **)(param_1 + 0x438) + 0x74))(*(int **)(param_1 + 0x438),1);
    }
    else {
      (**(code **)(**(int **)(param_1 + 0x44c) + 0x74))(*(int **)(param_1 + 0x44c),1);
      (**(code **)(**(int **)(param_1 + 0x438) + 0x74))(*(int **)(param_1 + 0x438),0);
    }
  }
  else if (sVar2 == 2) {
    (**(code **)(**(int **)(param_1 + 0x44c) + 0x74))(*(int **)(param_1 + 0x44c),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x720),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x624),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x484),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x460),0);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x430),0);
  }
  else if (sVar2 == 3) {
    (**(code **)(**(int **)(param_1 + 0x44c) + 0x74))(*(int **)(param_1 + 0x44c),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x720),0);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x624),0);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x484),0);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x460),0);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x430),0);
  }
  iVar4 = (**(code **)(**(int **)(param_1 + 0x58c) + 100))();
  if ((iVar4 == 1) &&
     (iVar4 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x638) + 100))(), iVar4 == 1)) {
    uVar5 = 1;
  }
  else {
    uVar5 = 0;
  }
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x510),uVar5);
  return;
}

