// ik_ParentKontrolAyarla  entry=015505a0  body=387 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x538f08  ComCtrls.TTabSheet.SetTabVisible
//   0x68188c  sPageControl.TsPageControl.SetActivePageIndex
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x5199c4  ActnList.TCustomAction.SetVisible
//   0x5196b8  ActnList.TCustomAction.SetEnabled
//   0x17aaa1c  AsGenelU.TAsGenelCmp.IniDizini
//   0x41ce04  SysUtils.IntToStr
//   0x409764  System.@UStrCat3
//   0x4092d4  System.@UStrLAsg
//   0x4d4800  Forms.GetParentForm
//   0x4068e4  System.TObject.ClassName
//   0x409848  System.@UStrCatN
//   0x41ff84  SysUtils.Format
//   0x5e72ec  JvAppStorage.TJvCustomAppMemoryFileStorage.SetFileName
//   0xc64370  JvFormPlacement.TJvFormPlacement.RestoreFormPlacement
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1550750  ".ini"
//   0x1550768  "%s%s"



void ik_ParentKontrolAyarla(int param_1,int param_2)

{
  undefined4 uVar1;
  undefined4 *puVar2;
  int iVar3;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  undefined *puVar4;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar3 = 6;
  do {
    uStack_8 = 0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_20 = &UNK_01550723;
  puStack_24 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_24;
  *(undefined1 *)(param_1 + 0x4cc) = 1;
  uStack_28 = 0x15505d8;
  TTabSheet_SetTabVisible(*(undefined4 *)(param_1 + 0x3f4),0);
  uStack_28 = 0x15505e5;
  TTabSheet_SetTabVisible(*(undefined4 *)(param_1 + 0x400),0);
  uStack_28 = 0x15505f2;
  TsPageControl_SetActivePageIndex(*(undefined4 *)(param_1 + 0x3f0),0);
  uStack_28 = 0x15505ff;
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x408),1);
  uStack_28 = 0x155060c;
  TCustomAction_SetVisible(*(undefined4 *)(param_1 + 0x3b8),0);
  uStack_28 = 0x1550619;
  TCustomAction_SetEnabled(*(undefined4 *)(param_1 + 0x3b8),0);
  *(undefined1 *)(*(int *)(param_1 + 0x430) + 0x38) = 1;
  uStack_28 = 0x1550632;
  TAsGenelCmp_IniDizini(*(undefined4 *)PTR_DAT_026cf788,auStack_c);
  uStack_28 = 0x155063d;
  SysUtils_IntToStr(*(undefined4 *)(param_2 + 0xc),&stack0xffffffec);
  uStack_28 = 0x155064d;
  System__UStrCat3(&stack0xfffffff0,&UNK_01550740,unaff_ESI);
  if (*(int *)(param_2 + 0xc) == 0) {
    uStack_28 = 0x1550670;
    System__UStrLAsg(&uStack_8,0);
  }
  else {
    uStack_28 = 0x1550664;
    System__UStrLAsg(&uStack_8,unaff_EBX);
  }
  uStack_28 = CONCAT31((int3)((uint)&puStack_1c >> 8),0x11);
  uStack_2c = 0x1550687;
  puVar2 = (undefined4 *)Forms_GetParentForm(param_2,1);
  uStack_2c = 0x1550691;
  TObject_ClassName(*puVar2,&uStack_34);
  uVar1 = uStack_8;
  uStack_2c = uStack_34;
  puStack_30 = &UNK_01550740;
  uStack_34 = *(undefined4 *)(param_2 + 8);
  puVar4 = &UNK_01550750;
  System__UStrCatN(&puStack_30,5);
  puStack_24 = puStack_30;
  puStack_20 = (undefined *)CONCAT31(puStack_20._1_3_,0x11);
  SysUtils_Format(&UNK_01550768,&uStack_2c,1,puVar4);
  TJvCustomAppMemoryFileStorage_SetFileName(*(undefined4 *)(param_1 + 0x434),puStack_1c);
  TJvFormPlacement_RestoreFormPlacement(*(undefined4 *)(param_1 + 0x430));
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x494),1);
  puVar4 = puStack_30;
  *in_FS_OFFSET = uVar1;
  puStack_30 = &UNK_0155072a;
  uStack_34 = 0x155070d;
  System__LStrArrayClr(&uStack_34,2,puVar4);
  uStack_34 = 0x1550715;
  System__LStrClr(&puStack_1c);
  uStack_34 = 0x1550722;
  System__LStrArrayClr(&stack0xffffffec,4);
  return;
}

