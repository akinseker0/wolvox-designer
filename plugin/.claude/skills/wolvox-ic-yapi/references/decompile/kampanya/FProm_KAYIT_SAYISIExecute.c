// TF_PromosyonAnalizF_KAYIT_SAYISIExecute  entry=021fe03c  body=98 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x21fe03c  F_PromosyonAnalizU.TF_PromosyonAnalizF.KAYIT_SAYISIExecute
//   0x41ce04  SysUtils.IntToStr
//   0x53a350  ComCtrls.TStatusPanels.GetItem
//   0x53a2ac  ComCtrls.TStatusPanel.SetText
//   0x407e34  System.@LStrClr



void TF_PromosyonAnalizF_KAYIT_SAYISIExecute(int param_1)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = &stack0xfffffffc;
  local_8 = 0;
  puStack_14 = &DAT_021fe09e;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  uVar2 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0x17c))();
  SysUtils_IntToStr(uVar2,&local_8);
  uVar2 = local_8;
  uVar3 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x398) + 0x270),1);
  TStatusPanel_SetText(uVar3,uVar2);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_021fe0a5;
  puStack_14 = (undefined *)0x21fe09d;
  System__LStrClr(&local_8,uStack_18,puVar1);
  return;
}

