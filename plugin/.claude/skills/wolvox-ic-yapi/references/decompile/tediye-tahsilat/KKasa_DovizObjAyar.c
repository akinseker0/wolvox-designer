// KKasa_DovizObjAyar  entry=019fae64  body=287 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x4fbeb0  Controls.TControl.SetVisible



void KKasa_DovizObjAyar(int param_1)

{
  char cVar1;
  short sVar2;
  int iVar3;
  
  cVar1 = AnaFormU_DovizKullan();
  if (cVar1 == '\0') {
    sVar2 = 3;
  }
  else {
    iVar3 = (**(code **)(**(int **)(param_1 + 0x4d8) + 100))();
    if (iVar3 == 1) {
      sVar2 = 1;
    }
    else {
      sVar2 = 2;
    }
  }
  if (sVar2 == 1) {
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x430),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x3d4),1);
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x404),1);
    if (*(int *)(*(int *)(param_1 + 0x3d4) + 0x2a8) != 1) {
      (**(code **)(**(int **)(param_1 + 0x41c) + 0x74))(*(int **)(param_1 + 0x41c),1);
      (**(code **)(**(int **)(param_1 + 0x40c) + 0x74))(*(int **)(param_1 + 0x40c),0);
      return;
    }
    (**(code **)(**(int **)(param_1 + 0x41c) + 0x74))(*(int **)(param_1 + 0x41c),0);
    (**(code **)(**(int **)(param_1 + 0x40c) + 0x74))(*(int **)(param_1 + 0x40c),1);
  }
  else {
    if (sVar2 == 2) {
      (**(code **)(**(int **)(param_1 + 0x41c) + 0x74))(*(int **)(param_1 + 0x41c),1);
      TControl_SetVisible(*(undefined4 *)(param_1 + 0x430),1);
      TControl_SetVisible(*(undefined4 *)(param_1 + 0x3d4),0);
      TControl_SetVisible(*(undefined4 *)(param_1 + 0x404),0);
      return;
    }
    if (sVar2 == 3) {
      (**(code **)(**(int **)(param_1 + 0x41c) + 0x74))(*(int **)(param_1 + 0x41c),1);
      TControl_SetVisible(*(undefined4 *)(param_1 + 0x430),0);
      TControl_SetVisible(*(undefined4 *)(param_1 + 0x3d4),0);
      TControl_SetVisible(*(undefined4 *)(param_1 + 0x404),0);
    }
  }
  return;
}

