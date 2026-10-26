// ASOzel_Create  entry=01650a2c  body=340 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x406f88  System.@ClassCreate
//   0x67b938  sPageControl.TsPageControl.Create
//   0x11852f0  AsEvaluator.TAsEvaluator.Create
//   0x756ac4  ASAlphaControl.TsBitBtnAS.Create
//   0x4fbfc8  Controls.TControl.SetText
//   0x4fb59c  Controls.TControl.SetTop
//   0x4fb568  Controls.TControl.SetLeft
//   0x1651ae0  ASOzelAlan.TASOzelAlan.FayarButonClick
//   0x4fb238  Controls.TControl.SetAlign
//   0x47d65c  Graphics.TFont.SetColor
//   0x4611a4  Classes.TComponent.SetSubComponent
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x454f28  Classes.TStringList.Create
//   0x4069dc  System.TObject.Create
//   0x406fe0  System.@AfterConstruction
// --- Referans verilen string'ler ---
//   0x1650bb0  "Ayar"



int ASOzel_Create(int param_1,char param_2)

{
  int iVar1;
  undefined4 uVar2;
  int *piVar3;
  char extraout_DL;
  char cVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  
  cVar4 = '\0';
  if (param_2 != '\0') {
    param_1 = System__ClassCreate();
    cVar4 = extraout_DL;
  }
  TsPageControl_Create(param_1,0);
  uVar2 = TAsEvaluator_Create(&PTR_FUN_01184054,1,param_1);
  *(undefined4 *)(param_1 + 0x3b0) = uVar2;
  *(undefined1 *)(param_1 + 0x374) = 0;
  *(undefined1 *)(param_1 + 0x375) = 0;
  *(undefined1 *)(param_1 + 0x3a0) = 1;
  *(undefined1 *)(param_1 + 0x3a1) = 1;
  piVar3 = (int *)TsBitBtnAS_Create(&PTR_FUN_0075682c,1,param_1);
  *(int **)(param_1 + 0x378) = piVar3;
  (**(code **)(*piVar3 + 0x18))(piVar3,L"AyarButton");
  (**(code **)(**(int **)(param_1 + 0x378) + 0x78))(*(int **)(param_1 + 0x378),param_1);
  TControl_SetText(*(undefined4 *)(param_1 + 0x378),&UNK_01650bb0);
  TControl_SetTop(*(undefined4 *)(param_1 + 0x378),0);
  TControl_SetLeft(*(int *)(param_1 + 0x378),
               *(int *)(param_1 + 0x48) - *(int *)(*(int *)(param_1 + 0x378) + 0x48));
  iVar1 = *(int *)(param_1 + 0x378);
  *(int *)(iVar1 + 0x114) = param_1;
  *(code **)(iVar1 + 0x110) = TASOzelAlan_FayarButonClick;
  TControl_SetAlign(iVar1,2);
  TFont_SetColor(*(undefined4 *)(*(int *)(param_1 + 0x378) + 100),0);
  TComponent_SetSubComponent(*(undefined4 *)(param_1 + 0x378),1);
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x378),*(undefined1 *)(param_1 + 0x37c));
  uVar2 = TStringList_Create(&PTR_FUN_00447384,1);
  *(undefined4 *)(param_1 + 0x3ac) = uVar2;
  *(undefined1 *)(param_1 + 0x3c0) = 0;
  uVar2 = TObject_Create(&PTR_LAB_004442a0,1);
  *(undefined4 *)(param_1 + 0x3b8) = uVar2;
  uVar2 = TObject_Create(&PTR_LAB_004442a0,1);
  *(undefined4 *)(param_1 + 0x3bc) = uVar2;
  if (cVar4 != '\0') {
    System__AfterConstruction(param_1);
    *in_FS_OFFSET = uStack_20;
  }
  return param_1;
}

