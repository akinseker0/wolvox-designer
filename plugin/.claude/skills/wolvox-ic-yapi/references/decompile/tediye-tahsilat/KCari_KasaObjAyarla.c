// TK_CariHrkF_KasaObjAyarla  entry=01ff11a4  body=354 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1ff11a4  K_CariHrkU.TK_CariHrkF.KasaObjAyarla
//   0x61517c  DB.TDataSet.GetActive
//   0xc55cc8  JvDBCombobox.TJvCustomDBComboBox.GetField
//   0x43a294  Variants.@VarFromInt
//   0x43f270  Variants.@VarCmpEQ
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray



void TK_CariHrkF_KasaObjAyarla(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  short sVar3;
  int *piVar4;
  int iVar5;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar6;
  undefined1 *local_28;
  undefined4 local_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  
  puStack_1c = &stack0xfffffffc;
  iVar5 = 4;
  do {
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  puStack_20 = &DAT_01ff1306;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_28 = (undefined1 *)0x1ff11d1;
  cVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x550));
  uVar6 = cVar2 == '\0';
  if (!(bool)uVar6) {
    local_28 = (undefined1 *)0x1ff11e0;
    piVar4 = (int *)TJvCustomDBComboBox_GetField(*(undefined4 *)(param_1 + 0x468));
    local_28 = (undefined1 *)0x1ff11eb;
    (**(code **)(*piVar4 + 0x84))(piVar4,&stack0xffffffec);
    local_28 = &stack0xffffffec;
    Variants__VarFromInt(&local_24,3,1);
    puVar1 = local_28;
    local_28 = (undefined1 *)0x1ff1207;
    Variants__VarCmpEQ(puVar1,&local_24);
    if ((bool)uVar6) {
      local_28 = (undefined1 *)0x1ff121a;
      cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,3);
      if (cVar2 != '\0') {
        sVar3 = 1;
        goto LAB_01ff1228;
      }
    }
  }
  sVar3 = 2;
LAB_01ff1228:
  if (sVar3 == 1) {
    local_28 = (undefined1 *)0x1ff124b;
    cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x550),0);
    if (cVar2 != '\0') {
      local_28 = (undefined1 *)0x1ff1260;
      iVar5 = (**(code **)(**(int **)(*(int *)(param_1 + 0x490) + 0x2ac) + 0x14))();
      if (iVar5 < 1) {
        local_28 = (undefined1 *)0x1ff129b;
        (**(code **)(**(int **)(param_1 + 0x594) + 0x118))();
      }
      else {
        piVar4 = *(int **)(*(int *)(param_1 + 0x490) + 0x2ac);
        local_28 = (undefined1 *)0x1ff127a;
        (**(code **)(*piVar4 + 0xc))(piVar4,0,&local_28);
        puVar1 = local_28;
        local_28 = (undefined1 *)0x1ff128b;
        (**(code **)(**(int **)(param_1 + 0x594) + 0xe4))(*(int **)(param_1 + 0x594),puVar1);
      }
    }
    local_28 = (undefined1 *)0x1ff12a8;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x48c),1);
  }
  else if (sVar3 == 2) {
    local_28 = (undefined1 *)0x1ff12be;
    cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x550),0);
    if (cVar2 != '\0') {
      local_28 = (undefined1 *)0x1ff12d0;
      (**(code **)(**(int **)(param_1 + 0x594) + 0x118))();
    }
    local_28 = (undefined1 *)0x1ff12dd;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x48c),0);
  }
  puVar1 = puStack_1c;
  *in_FS_OFFSET = local_24;
  puStack_1c = &LAB_01ff130d;
  puStack_20 = (undefined *)0x1ff12f2;
  System__LStrClr(&local_28,local_24,puVar1);
  puStack_20 = (undefined *)0x1ff1305;
  System__FinalizeArray(&local_24,&DAT_00401304,2);
  return;
}

