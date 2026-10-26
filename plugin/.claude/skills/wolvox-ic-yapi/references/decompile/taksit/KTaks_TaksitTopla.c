// KTaks_TaksitTopla  entry=01bf5968  body=502 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x617be8  DB.TDataSet.Next
//   0x42233c  SysUtils.FormatFloat
//   0x4fbfc8  Controls.TControl.SetText
//   0x618880  DB.TDataSet.GotoBookmark
//   0x616e34  DB.TDataSet.EnableControls
//   0x407e58  System.@LStrArrayClr
//   0x40b2f0  System.@DynArrayClear



void KTaks_TaksitTopla(int param_1)

{
  undefined4 uVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 fVar3;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined2 uVar6;
  undefined4 uStack_54;
  undefined *puStack_50;
  undefined1 *puStack_4c;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  double dStack_38;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  float10 fStack_24;
  
  puStack_4c = &stack0xfffffffc;
  uStack_40 = 0;
  uStack_3c = 0;
  uStack_30 = 0;
  uStack_2c = 0;
  uStack_28 = 0;
  puStack_50 = &UNK_01bf5b5e;
  uStack_54 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_54;
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x5b8));
  (**(code **)(**(int **)(param_1 + 0x5b8) + 0x26c))(*(int **)(param_1 + 0x5b8),&uStack_28);
  uVar1 = uStack_28;
  fStack_24 = (float10)(unkuint10)0;
  TDataSet_First(*(undefined4 *)(param_1 + 0x5b8));
  while (*(char *)(*(int *)(param_1 + 0x5b8) + 0xa5) == '\0') {
    iVar2 = (**(code **)(**(int **)(param_1 + 0x7ec) + 100))();
    if (iVar2 == 0) {
      (**(code **)(**(int **)(param_1 + 0x5cc) + 0x5c))();
      fStack_24 = fStack_24 + in_ST0;
      in_ST0 = in_ST1;
      in_ST1 = in_ST2;
      in_ST2 = in_ST3;
      in_ST3 = in_ST4;
      in_ST4 = in_ST5;
      in_ST5 = in_ST6;
    }
    TDataSet_Next(*(undefined4 *)(param_1 + 0x5b8));
  }
  iVar2 = (**(code **)(**(int **)(param_1 + 0x498) + 100))();
  if (iVar2 == 1) {
    iVar2 = (**(code **)(**(int **)(param_1 + 0x4ac) + 100))();
    if (iVar2 == 1) {
      SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cce64,&uStack_2c);
      TControl_SetText(*(undefined4 *)(param_1 + 0x7d8),uStack_2c);
      (**(code **)(**(int **)(param_1 + 0x500) + 0x5c))();
      dStack_38 = (double)in_ST0;
      (**(code **)(**(int **)(param_1 + 0x504) + 0x5c))();
      fVar3 = (in_ST1 + (float10)dStack_38) - fStack_24;
      uVar4 = SUB104(fVar3,0);
      uVar5 = (undefined4)((unkuint10)fVar3 >> 0x20);
      uVar6 = (undefined2)((unkuint10)fVar3 >> 0x40);
      SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cce64,&uStack_30);
      TControl_SetText(*(undefined4 *)(param_1 + 0x7e0),uStack_30);
      goto LAB_01bf5b00;
    }
  }
  SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026ce6c0,&uStack_3c);
  TControl_SetText(*(undefined4 *)(param_1 + 0x7d8),uStack_3c);
  (**(code **)(**(int **)(param_1 + 0x500) + 0x5c))();
  dStack_38 = (double)in_ST0;
  (**(code **)(**(int **)(param_1 + 0x504) + 0x5c))();
  fVar3 = (in_ST1 + (float10)dStack_38) - fStack_24;
  uVar4 = SUB104(fVar3,0);
  uVar5 = (undefined4)((unkuint10)fVar3 >> 0x20);
  uVar6 = (undefined2)((unkuint10)fVar3 >> 0x40);
  SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026ce6c0,&uStack_40);
  TControl_SetText(*(undefined4 *)(param_1 + 0x7e0),uStack_40);
LAB_01bf5b00:
  TDataSet_GotoBookmark(*(undefined4 *)(param_1 + 0x5b8),uVar1);
  iVar2 = **(int **)(param_1 + 0x5b8);
  (**(code **)(iVar2 + 0x268))(*(int **)(param_1 + 0x5b8),uVar1,iVar2,uVar4,uVar5);
  TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x5b8));
  *in_FS_OFFSET = uVar4;
  System__LStrArrayClr(&uStack_40,2,CONCAT22(0x1bf,uVar6),0x5b65);
  System__LStrArrayClr(&uStack_30,2);
  System__DynArrayClear(&uStack_28,&DAT_0041648c);
  return;
}

