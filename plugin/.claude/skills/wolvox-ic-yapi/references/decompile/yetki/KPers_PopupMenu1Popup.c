// KPers_PopupMenu1Popup  entry=0256b2d0  body=100 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x540968  ComCtrls.TCustomTreeView.GetSelected
//   0x4e92ec  Menus.TMenuItem.SetEnabled
//   0x53d8bc  ComCtrls.TTreeNode.GetCount



void KPers_PopupMenu1Popup(int param_1)

{
  int iVar1;
  
  iVar1 = TCustomTreeView_GetSelected(*(undefined4 *)(*(int *)(param_1 + 0x5d8) + 0x294));
  if (iVar1 == 0) {
    TMenuItem_SetEnabled(*(undefined4 *)(param_1 + 0x3b0),0);
  }
  else {
    TCustomTreeView_GetSelected(*(undefined4 *)(*(int *)(param_1 + 0x5d8) + 0x294));
    iVar1 = TTreeNode_GetCount();
    TMenuItem_SetEnabled(*(undefined4 *)(param_1 + 0x3b0),0 < iVar1);
  }
  TMenuItem_SetEnabled(*(undefined4 *)(param_1 + 0x3ac),*(int *)(param_1 + 0x5f4) != 0);
  return;
}

