// TF_GrafikF_CreateGraph  entry=01a32170  body=785 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a32170  F_GrafikU.TF_GrafikF.CreateGraph
//   0x1522b84  TeEngine.TCustomAxisPanel.SeriesCount
//   0x406a0c  System.TObject.Free
//   0x1523f4c  TeEngine.TCustomAxisPanel.AddSeries
//   0x1131778  TeeProcs.TTeeCustomShapeBrushPen.SetVisible
//   0x151c6f8  TeEngine.TCustomChartSeries.SetTitle
//   0x753dd4  CheckLst.TCheckListBox.SetChecked
//   0x6178cc  DB.TDataSet.First
//   0x6163b0  DB.TDataSet.FieldByName
//   0x617be8  DB.TDataSet.Next
//   0x1a324b8  F_GrafikU.TF_GrafikF.CheckListBox1ClickCheck
//   0x407e58  System.@LStrArrayClr



void TF_GrafikF_CreateGraph(int param_1)

{
  undefined4 uVar1;
  int iVar2;
  undefined1 *puVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  float10 fVar7;
  float10 fVar8;
  float10 fVar9;
  int iVar10;
  undefined4 uVar11;
  int *piVar12;
  int iVar13;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar14;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  double dVar15;
  undefined4 uStack_44;
  undefined *puStack_40;
  undefined1 *puStack_3c;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined **local_c;
  int local_8;
  
  puStack_30 = &stack0xfffffffc;
  local_c = (undefined **)0x0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  local_1c = 0;
  local_20 = 0;
  puStack_34 = &DAT_01a324a7;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  local_8 = param_1;
  while( true ) {
    puStack_3c = (undefined1 *)0x1a321bc;
    iVar10 = TCustomAxisPanel_SeriesCount(*(undefined4 *)(local_8 + 0x3b4));
    if (iVar10 < 1) break;
    puStack_3c = (undefined1 *)0x1a321ae;
    TObject_Free(**(undefined4 **)(*(int *)(*(int *)(local_8 + 0x3b4) + 0x388) + 4));
  }
  switch(*(undefined4 *)(*(int *)(local_8 + 0x3b8) + 0x2a8)) {
  case 0:
    local_c = (undefined **)&LAB_01535f8c;
    break;
  case 1:
    local_c = (undefined **)&LAB_015394a4;
    break;
  case 2:
    local_c = (undefined **)&LAB_015399cc;
    break;
  case 3:
    local_c = (undefined **)&LAB_0153722c;
    break;
  case 4:
    local_c = (undefined **)&LAB_015369b0;
    break;
  case 5:
    local_c = (undefined **)&LAB_0153bea8;
    break;
  case 6:
    local_c = &PTR_FUN_0153b250;
  }
  puStack_3c = (undefined1 *)0x1a3224c;
  (**(code **)(**(int **)(local_8 + 0x3c0) + 0xf8))();
  puStack_3c = (undefined1 *)0x1a3225a;
  iVar10 = (**(code **)(**(int **)(local_8 + 1000) + 0x14))();
  if (-1 < iVar10 + -1) {
    iVar13 = 0;
    do {
      uVar1 = *(undefined4 *)(local_8 + 0x3b4);
      puStack_3c = (undefined1 *)0x1a3227b;
      uVar11 = (*(code *)local_c[0xb])(local_c,1,uVar1);
      puStack_3c = (undefined1 *)0x1a32284;
      TCustomAxisPanel_AddSeries(uVar1,uVar11);
      iVar2 = *(int *)(*(int *)(local_8 + 0x3b4) + 0x388);
      puStack_3c = (undefined1 *)0x1a322a5;
      (**(code **)(**(int **)(*(int *)(iVar2 + 4) + (*(int *)(iVar2 + 8) + -1) * 4) + 0xe0))();
      iVar2 = *(int *)(*(int *)(local_8 + 0x3b4) + 0x388);
      puStack_3c = (undefined1 *)0x1a322cb;
      TTeeCustomShapeBrushPen_SetVisible(*(undefined4 *)
                    (*(int *)(*(int *)(iVar2 + 4) + (*(int *)(iVar2 + 8) + -1) * 4) + 0x84),0);
      puStack_3c = (undefined1 *)0x1a322de;
      (**(code **)(**(int **)(local_8 + 0x3ec) + 0xc))(*(int **)(local_8 + 0x3ec),iVar13,&local_10);
      puStack_3c = (undefined1 *)0x1a3230e;
      TCustomChartSeries_SetTitle(*(undefined4 *)
                    (*(int *)(*(int *)(*(int *)(local_8 + 0x3b4) + 0x388) + 4) +
                    (*(int *)(*(int *)(*(int *)(local_8 + 0x3b4) + 0x388) + 8) + -1) * 4),local_10);
      puStack_3c = (undefined1 *)0x1a32321;
      (**(code **)(**(int **)(local_8 + 0x3f0) + 0xc))(*(int **)(local_8 + 0x3f0),iVar13,&local_14);
      piVar12 = *(int **)(*(int *)(*(int *)(*(int *)(local_8 + 0x3b4) + 0x388) + 4) +
                         (*(int *)(*(int *)(*(int *)(local_8 + 0x3b4) + 0x388) + 8) + -1) * 4);
      puStack_3c = (undefined1 *)0x1a32354;
      (**(code **)(*piVar12 + 0xc0))(piVar12,local_14);
      puStack_3c = (undefined1 *)0x1a32367;
      (**(code **)(**(int **)(local_8 + 0x3ec) + 0xc))(*(int **)(local_8 + 0x3ec),iVar13,&local_18);
      piVar12 = *(int **)(*(int *)(local_8 + 0x3c0) + 0x280);
      puStack_3c = (undefined1 *)0x1a3237e;
      (**(code **)(*piVar12 + 0x38))(piVar12,local_18);
      puStack_3c = (undefined1 *)0x1a32390;
      TCheckListBox_SetChecked(*(undefined4 *)(local_8 + 0x3c0),iVar13,1);
      iVar13 = iVar13 + 1;
      iVar10 = iVar10 + -1;
    } while (iVar10 != 0);
  }
  puStack_40 = &DAT_01a32477;
  uStack_44 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_44;
  puStack_3c = &stack0xfffffffc;
  TDataSet_First(*(undefined4 *)(local_8 + 0x3e0));
  while (puVar3 = puStack_3c, *(char *)(*(int *)(local_8 + 0x3e0) + 0xa5) == '\0') {
    iVar10 = (**(code **)(**(int **)(local_8 + 1000) + 0x14))();
    if (-1 < iVar10 + -1) {
      iVar13 = 0;
      fVar14 = in_ST0;
      fVar4 = in_ST1;
      fVar5 = in_ST2;
      fVar6 = in_ST3;
      fVar7 = in_ST4;
      fVar8 = in_ST5;
      fVar9 = in_ST6;
      do {
        in_ST6 = in_ST7;
        in_ST5 = fVar9;
        in_ST4 = fVar8;
        in_ST3 = fVar7;
        in_ST2 = fVar6;
        in_ST1 = fVar5;
        in_ST0 = fVar4;
        (**(code **)(**(int **)(local_8 + 1000) + 0xc))(*(int **)(local_8 + 1000),iVar13,&local_1c);
        piVar12 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0x3e0),local_1c);
        (**(code **)(*piVar12 + 0x5c))();
        dVar15 = (double)fVar14;
        in_ST7 = in_ST6;
        piVar12 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0x3e0),
                                      *(undefined4 *)(local_8 + 0x3e4));
        (**(code **)(*piVar12 + 0x74))(piVar12,&local_20,*piVar12,dVar15);
        piVar12 = *(int **)(*(int *)(*(int *)(*(int *)(local_8 + 0x3b4) + 0x388) + 4) + iVar13 * 4);
        (**(code **)(*piVar12 + 0xcc))(piVar12,local_20,0x20000000);
        iVar13 = iVar13 + 1;
        iVar10 = iVar10 + -1;
        fVar14 = in_ST0;
        fVar4 = in_ST1;
        fVar5 = in_ST2;
        fVar6 = in_ST3;
        fVar7 = in_ST4;
        fVar8 = in_ST5;
        fVar9 = in_ST6;
      } while (iVar10 != 0);
    }
    TDataSet_Next(*(undefined4 *)(local_8 + 0x3e0));
  }
  *in_FS_OFFSET = uStack_44;
  puStack_3c = (undefined1 *)0x1a3248c;
  TF_GrafikF_CheckListBox1ClickCheck(local_8,local_8,puVar3);
  puVar3 = puStack_30;
  *in_FS_OFFSET = uStack_38;
  puStack_30 = &LAB_01a324ae;
  puStack_34 = (undefined *)0x1a324a6;
  System__LStrArrayClr(&local_20,5,puVar3);
  return;
}

