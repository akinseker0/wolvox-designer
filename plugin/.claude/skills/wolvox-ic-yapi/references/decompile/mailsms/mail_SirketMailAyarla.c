// TAsMailer_SirketMailAyarla  entry=015a88c4  body=228 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x15a88c4  AsMailer.TAsMailer.SirketMailAyarla
//   0xb56094  sGroupBox.TsRadioGroup.SetItemIndex
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x4fbfc8  Controls.TControl.SetText
//   0x41d948  SysUtils.FileExists
//   0x617e34  DB.TDataSet.Append
//   0x4094d4  System.@LStrFromUStr
//   0x407e34  System.@LStrClr



void TAsMailer_SirketMailAyarla(int param_1)

{
  undefined *puVar1;
  undefined1 *puVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_8;
  
  puVar1 = PTR_DAT_026cce58;
  puStack_14 = &stack0xfffffffc;
  local_8 = 0;
  puStack_18 = &DAT_015a89a8;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  TsRadioGroup_SetItemIndex(*(undefined4 *)(*(int *)puVar1 + 0x4cc),2);
  TControl_SetVisible(*(undefined4 *)(*(int *)puVar1 + 0x454),1);
  TControl_SetVisible(*(undefined4 *)(*(int *)puVar1 + 0x424),0);
  if (*(int *)(param_1 + 0x68) != 0) {
    TControl_SetText(*(undefined4 *)(*(int *)puVar1 + 0x4d8),*(undefined4 *)(param_1 + 0x68));
  }
  TControl_SetText(*(undefined4 *)(*(int *)puVar1 + 0x45c),*(undefined4 *)(param_1 + 100));
  if (*(int *)(param_1 + 0x6c) != 0) {
    cVar3 = SysUtils_FileExists(*(undefined4 *)(param_1 + 0x6c));
    if (cVar3 != '\0') {
      TDataSet_Append(*(undefined4 *)(*(int *)puVar1 + 0x3b4));
      System__LStrFromUStr(&local_8,*(undefined4 *)(param_1 + 0x6c),0);
      (**(code **)(**(int **)(*(int *)puVar1 + 0x3b8) + 0xec))
                (*(int **)(*(int *)puVar1 + 0x3b8),local_8);
      (**(code **)(**(int **)(*(int *)puVar1 + 0x3b4) + 0x2a4))();
    }
  }
  puVar2 = puStack_14;
  *(undefined1 *)(*(int *)puVar1 + 0x564) = 1;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_015a89af;
  puStack_18 = (undefined *)0x15a89a7;
  System__LStrClr(&local_8,uStack_1c,puVar2);
  return;
}

