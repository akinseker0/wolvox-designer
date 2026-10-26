// TF_SeriNoHareketF_EtiketExecute  entry=01a675a0  body=41 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a675a0  F_SeriNoHareketU.TF_SeriNoHareketF.EtiketExecute
//   0x17b59b0  AsGenelU.TAsGenelCmp.SendDropdownMsg
//   0x4fbeb0  Controls.TControl.SetVisible



void TF_SeriNoHareketF_EtiketExecute(int param_1)

{
  TAsGenelCmp_SendDropdownMsg(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x688));
  TControl_SetVisible(*(int *)(param_1 + 0x50c),*(byte *)(*(int *)(param_1 + 0x50c) + 0x59) ^ 1);
  return;
}

