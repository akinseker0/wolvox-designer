// KGmYev_SetState  entry=01980b4c  body=390 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x4fbeb0  Controls.TControl.SetVisible
//   0xc56898  JvDBCombobox.TJvCustomDBComboBox.GetValues
//   0x1795808  AsGenelU.TAsGenelCmp.ComboVeriAktar
//   0xc55bf8  JvDBCombobox.TJvCustomDBComboBox.SetDataSource
//   0x25ed27c  AnaFormU.EDefterKullan
//   0x19688e0  WolvoxGMGenel.TWolvoxGMGenel.FillComboEDefter_BT
//   0x92a58c  DBCtrls.TDBComboBox.SetDataSource
//   0x928eb4  DBCtrls.TDBEdit.SetDataSource
//   0x416370  Math.IfThen
//   0x4d7180  Forms.TCustomForm.SetClientHeight



void KGmYev_SetState(int param_1,undefined4 param_2,undefined4 param_3,char param_4,char param_5,
                    uint param_6)

{
  char cVar1;
  undefined4 uVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  uint uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 *puVar9;
  undefined4 uStack_c;
  undefined1 *puStack_8;
  
  if (-1 < (int)param_6) {
    uVar6 = param_6 >> 2;
    do {
      uVar6 = uVar6 - 1;
    } while (-1 < (int)uVar6);
  }
  puStack_8 = &stack0xffffffe8;
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x3c4),param_4);
  if (param_4 != '\0') {
    uStack_c = *(undefined4 *)(param_1 + 0x3cc);
    puVar9 = &uStack_c;
    uVar8 = 0;
    uVar7 = 1;
    uVar2 = TJvCustomDBComboBox_GetValues(uStack_c);
    TAsGenelCmp_ComboVeriAktar(*(undefined4 *)PTR_DAT_026cdad8,
                 *(undefined4 *)(*(int *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0xd8) + 0x60)
                 ,L"SELECT BELGETURU_ADI, BELGETURU_KODU FROM BELGE_TURU ORDER BY 1",uVar2,uVar7,
                 uVar8,puVar9);
    TJvCustomDBComboBox_SetDataSource(*(undefined4 *)(param_1 + 0x3cc),param_2);
  }
  uVar2 = AnaFormU_EDefterKullan();
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x38c),uVar2);
  cVar1 = AnaFormU_EDefterKullan();
  if (cVar1 != '\0') {
    TWolvoxGMGenel_FillComboEDefter_BT(&DAT_0196864c,*(undefined4 *)(param_1 + 0x398),puStack_8,param_6);
    TJvCustomDBComboBox_SetDataSource(*(undefined4 *)(param_1 + 0x398),param_2);
    TDBComboBox_SetDataSource(*(undefined4 *)(param_1 + 0x39c),param_2);
    KGmYev_SetObjED_Diger(param_1);
  }
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x3a4),param_5);
  if (param_5 != '\0') {
    TDBEdit_SetDataSource(*(undefined4 *)(param_1 + 0x3b8),param_2);
    TDBEdit_SetDataSource(*(undefined4 *)(param_1 + 0x3bc),param_2);
    TDBEdit_SetDataSource(*(undefined4 *)(param_1 + 0x3c0),param_2);
  }
  iVar3 = Math_IfThen(*(undefined1 *)(*(int *)(param_1 + 0x3c4) + 0x59),
                       *(undefined4 *)(*(int *)(param_1 + 0x3c4) + 0x4c),0);
  iVar4 = Math_IfThen(*(undefined1 *)(*(int *)(param_1 + 0x38c) + 0x59),
                       *(undefined4 *)(*(int *)(param_1 + 0x38c) + 0x4c),0);
  iVar5 = Math_IfThen(*(undefined1 *)(*(int *)(param_1 + 0x3a4) + 0x59),
                       *(undefined4 *)(*(int *)(param_1 + 0x3a4) + 0x4c),0);
  TCustomForm_SetClientHeight(param_1,iVar3 + iVar4 + iVar5 + *(int *)(*(int *)(param_1 + 0x3a0) + 0x4c) + 0x2d);
  return;
}

