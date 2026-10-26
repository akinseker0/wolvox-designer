// TK_FiyatListeF_StokListedenAktarExecute  entry=020f374c  body=725 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x20f374c  K_FiyatListeU.TK_FiyatListeF.StokListedenAktarExecute
//   0x20f4310  K_FiyatListeU.TK_FiyatListeF.ListeEnable
//   0x24ed260  Genel.FormGosterModal
//   0x1aa8428  F_StokKartlarU.TF_StokKartlarF.AktarmaDurumAyarla2
//   0xb56094  sGroupBox.TsRadioGroup.SetItemIndex
//   0x20f4678  K_FiyatListeU.TK_FiyatListeF.RadioTOPLUBRMClick
//   0x24ed69c  Genel._
//   0x17b02b0  AsGenelU.TAsGenelCmp.PanelFormGoster
//   0x4092d4  System.@UStrLAsg
//   0x4fbf90  Controls.TControl.GetText
//   0x4fbeb0  Controls.TControl.SetVisible
//   0xc59fec  sGauge.TsGauge.SetProgress
//   0x24f468c  Genel.GetFiltreFormRecordCnt
//   0xc59ed8  sGauge.TsGauge.SetMaxValue
//   0x616e14  DB.TDataSet.DisableControls
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x20f6ac8  K_FiyatListeU.TK_FiyatListeF.CreateStokQuery
//   0x20f5924  K_FiyatListeU.TK_FiyatListeF.BirimPanelAyalarla
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x17b7e74  AsGenelU.TAsGenelCmp.SQLCalistirScr
//   0x616e34  DB.TDataSet.EnableControls
//   0x617c24  DB.TDataSet.Refresh
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x20f3a44  "Birim Seçiniz"
//   0x20f3a6c  "ALL"



void TK_FiyatListeF_StokListedenAktarExecute(int param_1)

{
  int iVar1;
  undefined1 *puVar2;
  char cVar3;
  int iVar4;
  int *piVar5;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  int *local_10;
  int local_c;
  undefined *local_8;
  
  puStack_28 = &stack0xfffffffc;
  local_18 = 0;
  local_14 = 0;
  local_8 = (undefined *)0x0;
  puStack_2c = &DAT_020f3a28;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  puStack_34 = (undefined1 *)0x20f3778;
  local_c = param_1;
  cVar3 = TK_FiyatListeF_ListeEnable(param_1);
  if (cVar3 != '\0') {
    local_10 = (int *)0x0;
    puStack_34 = (undefined1 *)0x1;
    puStack_38 = (undefined *)0x1;
    uStack_3c = 1;
    Genel_FormGosterModal(&PTR_FUN_01a991b4,&local_10,0);
    if (local_10 != (int *)0x0) {
      puStack_34 = (undefined1 *)0x20f37ac;
      TF_StokKartlarF_AktarmaDurumAyarla2(local_10);
      puStack_34 = (undefined1 *)0x20f37bf;
      (**(code **)(*(int *)local_10[0x1f9] + 0xf0))((int *)local_10[0x1f9],0);
      puStack_34 = (undefined1 *)0x20f37cf;
      (**(code **)(*(int *)local_10[0x1f9] + 0x74))((int *)local_10[0x1f9],0);
      puStack_38 = &DAT_020f39fe;
      uStack_3c = *in_FS_OFFSET;
      *in_FS_OFFSET = &uStack_3c;
      puStack_34 = &stack0xfffffffc;
      iVar4 = (**(code **)(*local_10 + 0x110))();
      if (iVar4 == 1) {
        TsRadioGroup_SetItemIndex(*(undefined4 *)(local_c + 0x4bc),0);
        TK_FiyatListeF_RadioTOPLUBRMClick(local_c,local_c);
        uVar8 = 1;
        uVar7 = 1;
        uVar6 = 1;
        Genel__(&DAT_020f3a44,&local_14);
        TAsGenelCmp_PanelFormGoster(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_c + 0x4b0),local_14,uVar6
                     ,uVar7,uVar8);
        iVar4 = *(int *)(*(int *)(local_c + 0x4bc) + 0x2a8);
        if (iVar4 == 0) {
          System__UStrLAsg(&local_8,0);
        }
        else if (iVar4 == 1) {
          System__UStrLAsg(&local_8,&DAT_020f3a6c);
        }
        else if (iVar4 == 2) {
          TControl_GetText(*(undefined4 *)(local_c + 0x4c0),&local_8);
        }
        TControl_SetVisible(*(undefined4 *)(local_c + 0x574),1);
        TsGauge_SetProgress(*(undefined4 *)(local_c + 0x574));
        uVar7 = Genel_GetFiltreFormRecordCnt(local_10[0xe6],local_10[0x18c]);
        uVar6 = extraout_EDX;
        TsGauge_SetMaxValue(*(undefined4 *)(local_c + 0x574));
        (**(code **)(**(int **)(local_c + 0x7bc) + 0x44))();
        TDataSet_DisableControls(*(undefined4 *)(local_c + 0x440));
        TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,local_c,*(undefined4 *)(local_c + 0x398),0,
                     uVar7,uVar6);
        piVar5 = (int *)TADCustomQuery_GetSQL(local_10[0xee]);
        (**(code **)(*piVar5 + 0x1c))(piVar5,&local_18);
        uStack_30 = 0x20f3920;
        iVar4 = TK_FiyatListeF_CreateStokQuery(local_c,local_18,1);
        while (*(char *)(iVar4 + 0xa5) == '\0') {
          puStack_2c = local_8;
          puStack_34 = (undefined1 *)0x20f3934;
          TK_FiyatListeF_BirimPanelAyalarla(local_c,iVar4,1);
          puStack_34 = (undefined1 *)0x20f393b;
          TDataSet_Next(iVar4);
          iVar1 = *(int *)(local_c + 0x574);
          puStack_38 = (undefined *)(*(uint *)(iVar1 + 0x1c0) + 1);
          puStack_34 = (undefined1 *)
                       (*(int *)(iVar1 + 0x1c4) + (uint)(0xfffffffe < *(uint *)(iVar1 + 0x1c0)));
          uStack_3c = 0x20f395f;
          TsGauge_SetProgress(iVar1);
        }
        uStack_30 = 0x20f396f;
        TObject_Free(iVar4);
        uStack_30 = 0;
        puStack_34 = (undefined1 *)0x1;
        puStack_38 = &LAB_020f3a80;
        uStack_3c = 1;
        local_1c = *(undefined4 *)(local_c + 0x7bc);
        TAsGenelCmp_SQLCalistirScr(*(undefined4 *)PTR_DAT_026cdad8,
                     *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),&local_1c);
      }
      puVar2 = puStack_34;
      *in_FS_OFFSET = uStack_3c;
      puStack_34 = (undefined1 *)0x20f3a05;
      puStack_38 = (undefined *)0x20f39bc;
      TControl_SetVisible(*(undefined4 *)(local_c + 0x574),0,puVar2);
      puStack_38 = (undefined *)0x20f39ca;
      TDataSet_EnableControls(*(undefined4 *)(local_c + 0x440));
      puStack_38 = (undefined *)0x20f39d8;
      TDataSet_Refresh(*(undefined4 *)(local_c + 0x440));
      puStack_38 = (undefined *)0x20f39f0;
      TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,local_c,*(undefined4 *)(local_c + 0x398));
      piVar5 = local_10;
      local_10 = (int *)0x0;
      puStack_38 = (undefined *)0x20f39fd;
      TObject_Free(piVar5);
      return;
    }
  }
  puVar2 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &LAB_020f3a2f;
  puStack_2c = (undefined *)0x20f3a1f;
  System__LStrArrayClr(&local_18,2,puVar2);
  puStack_2c = (undefined *)0x20f3a27;
  System__LStrClr(&local_8);
  return;
}

