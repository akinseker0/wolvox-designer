// seri_EtiketYazdir  entry=01a675cc  body=189 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x41d048  SysUtils.IntToStr
//   0x5aa468  Mask.TCustomMaskEdit.SetText
//   0x1a66b50  F_SeriNoHareketU.TF_SeriNoHareketF.Filtrele
//   0x550ab0  ComCtrls.TToolButton.SetDown
//   0x1a675a0  F_SeriNoHareketU.TF_SeriNoHareketF.EtiketExecute
//   0x1a688d8  F_SeriNoHareketU.TF_SeriNoHareketF.ToolButton5Click
//   0x1a68b88  F_SeriNoHareketU.TF_SeriNoHareketF.BarkodYazClick
//   0x407e58  System.@LStrArrayClr



void seri_EtiketYazdir(int param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uStack_c = 0;
  puStack_14 = (undefined1 *)0x1a675e5;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = &UNK_01a67689;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  if (param_5 == 0) {
    puStack_14 = &stack0xfffffffc;
    if (param_4 == 0) goto LAB_01a6761f;
  }
  else {
    puStack_14 = &stack0xfffffffc;
    if (param_5 < 1) goto LAB_01a6761f;
  }
  puStack_14 = &stack0xfffffffc;
  SysUtils_IntToStr(&uStack_c);
  TCustomMaskEdit_SetText(*(undefined4 *)(param_1 + 0x758),uStack_c);
LAB_01a6761f:
  TCustomMaskEdit_SetText(*(undefined4 *)(param_1 + 0x760),uStack_8);
  TF_SeriNoHareketF_Filtrele(param_1);
  TToolButton_SetDown(*(undefined4 *)(param_1 + 0x688),1);
  TF_SeriNoHareketF_EtiketExecute(param_1,param_1);
  TF_SeriNoHareketF_ToolButton5Click(param_1,0);
  iVar2 = (**(code **)(**(int **)(param_1 + 0x554) + 0x17c))();
  if (0 < iVar2) {
    TF_SeriNoHareketF_BarkodYazClick(param_1,param_1);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &UNK_01a67690;
  puStack_18 = (undefined *)0x1a67688;
  System__LStrArrayClr(&uStack_c,2,puVar1);
  return;
}

