// TF_SeriNoHareketF_ShowLabelImportPanel  entry=01a67990  body=418 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a67990  F_SeriNoHareketU.TF_SeriNoHareketF.ShowLabelImportPanel
//   0x6178cc  DB.TDataSet.First
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x17a8388  AsGenelU.TAsGenelCmp.GriddeAlanSakla
//   0xb56094  sGroupBox.TsRadioGroup.SetItemIndex
//   0xbd9a64  sSpinEdit.TsSpinEdit.SetValue
//   0x25f79f4  DmGenelU.GridParentYukseklikAyarla
//   0x24ed69c  Genel._
//   0x17b02b0  AsGenelU.TAsGenelCmp.PanelFormGoster
//   0x179a9c8  AsGenelU.TAsGenelCmp.DsPost
//   0x4052b4  System.@TRUNC
//   0x5aa468  Mask.TCustomMaskEdit.SetText
//   0x1a66b50  F_SeriNoHareketU.TF_SeriNoHareketF.Filtrele
//   0x1a69158  F_SeriNoHareketU.TF_SeriNoHareketF.AddLabelFromActiveRecord
//   0x617be8  DB.TDataSet.Next
//   0x407e58  System.@LStrArrayClr



void TF_SeriNoHareketF_ShowLabelImportPanel(int param_1,undefined1 param_2)

{
  bool bVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  float10 fVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined3 uStack_8;
  undefined1 local_5;
  
  puStack_24 = &stack0xfffffffc;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  uStack_8 = 0;
  puStack_28 = &DAT_01a67b32;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  local_5 = param_2;
  TDataSet_First(*(undefined4 *)(param_1 + 0x848));
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x8d0),local_5);
  TAsGenelCmp_GriddeAlanSakla(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x83c),L"MIKTARI",local_5);
  TsRadioGroup_SetItemIndex(*(undefined4 *)(param_1 + 0x8d4),0);
  TsSpinEdit_SetValue(*(undefined4 *)(param_1 + 0x8dc),1);
  DmGenelU_GridParentYukseklikAyarla(*(undefined4 *)(param_1 + 0x83c),1,0x28,0,0x28a);
  uVar6 = 1;
  uVar5 = 1;
  uVar4 = 1;
  Genel__(L"Seri Etiket",&local_c);
  iVar2 = TAsGenelCmp_PanelFormGoster(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x838),local_c,
                       uVar4,uVar5);
  if (iVar2 == 1) {
    TAsGenelCmp_DsPost(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x848));
    TDataSet_First(*(undefined4 *)(param_1 + 0x848));
    while (*(char *)(*(int *)(param_1 + 0x848) + 0xa5) == '\0') {
      (**(code **)(**(int **)(param_1 + 0x84c) + 0x5c))();
      bVar1 = (float10)0.0 < in_ST0;
      in_ST0 = in_ST1;
      fVar3 = in_ST7;
      if (bVar1) {
        in_ST0 = in_ST2;
        in_ST2 = in_ST3;
        in_ST3 = in_ST4;
        in_ST4 = in_ST5;
        in_ST5 = in_ST6;
        in_ST6 = in_ST7;
        (**(code **)(**(int **)(param_1 + 0x8c8) + 0x5c))();
        fVar3 = in_ST7;
        if ((float10)1.0 <= in_ST1) {
          (**(code **)(**(int **)(param_1 + 0x8c8) + 0x5c))();
          iVar2 = System__TRUNC();
          if (0 < iVar2) {
            do {
              (**(code **)(**(int **)(param_1 + 0x850) + 0x74))
                        (*(int **)(param_1 + 0x850),&local_10);
              TCustomMaskEdit_SetText(*(undefined4 *)(param_1 + 0x7bc),local_10);
              (**(code **)(**(int **)(param_1 + 0x85c) + 0x74))
                        (*(int **)(param_1 + 0x85c),&local_14);
              TCustomMaskEdit_SetText(*(undefined4 *)(param_1 + 0x788),local_14);
              TF_SeriNoHareketF_Filtrele(param_1);
              TF_SeriNoHareketF_AddLabelFromActiveRecord(param_1);
              iVar2 = iVar2 + -1;
            } while (iVar2 != 0);
          }
        }
      }
      TDataSet_Next(*(undefined4 *)(param_1 + 0x848));
      in_ST1 = in_ST2;
      in_ST2 = in_ST3;
      in_ST3 = in_ST4;
      in_ST4 = in_ST5;
      in_ST5 = in_ST6;
      in_ST6 = in_ST7;
      in_ST7 = fVar3;
    }
  }
  *in_FS_OFFSET = uVar4;
  System__LStrArrayClr(&local_14,3,uVar6,&LAB_01a67b39);
  return;
}

