// GMGene_GMHesapKoduAktarEdit  entry=01977c14  body=431 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x406c28  System.@IsClass
//   0x938fd0  DBGrids.TCustomDBGrid.GetSelectedField
//   0x197738c  GMGenelU.GMPlanAra
//   0x938da4  DBGrids.TCustomDBGrid.GetDataSource
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x617ce8  DB.TDataSet.Edit
//   0x5aa3d4  Mask.TCustomMaskEdit.GetText
//   0x5aa468  Mask.TCustomMaskEdit.SetText
//   0x928ea8  DBCtrls.TDBEdit.GetDataSource
//   0x928f3c  DBCtrls.TDBEdit.GetField
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void GMGene_GMHesapKoduAktarEdit(undefined4 param_1)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  char cVar3;
  int iVar4;
  int *piVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_28 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_2c = &UNK_01977dc3;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  cVar3 = System__IsClass(param_1,&PTR_FUN_00b48590);
  if (cVar3 == '\0') {
    cVar3 = System__IsClass(param_1,&PTR_FUN_007597ac);
    if (cVar3 == '\0') {
      cVar3 = System__IsClass(param_1,&PTR_FUN_017542b4);
      if (cVar3 != '\0') {
        piVar5 = (int *)TCustomDBGrid_GetSelectedField(param_1);
        (**(code **)(*piVar5 + 0x74))(piVar5,&uStack_18);
        cVar3 = GMGenelU_GMPlanAra(1,uStack_18);
        if (cVar3 != '\0') {
          iVar4 = TCustomDBGrid_GetDataSource(param_1);
          cVar3 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iVar4 + 0x34),0);
          if (cVar3 == '\0') {
            iVar4 = TCustomDBGrid_GetDataSource(param_1);
            TDataSet_Edit(*(undefined4 *)(iVar4 + 0x34));
          }
          (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 400) + 0x74))
                    (*(int **)(*(int *)PTR_DAT_026cf018 + 400),&uStack_1c);
          uVar2 = uStack_1c;
          piVar5 = (int *)TCustomDBGrid_GetSelectedField(param_1);
          (**(code **)(*piVar5 + 0xe4))(piVar5,uVar2);
        }
      }
    }
    else {
      TCustomMaskEdit_GetText(param_1,&uStack_10);
      cVar3 = GMGenelU_GMPlanAra(1,uStack_10);
      if (cVar3 != '\0') {
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 400) + 0x74))
                  (*(int **)(*(int *)PTR_DAT_026cf018 + 400),&uStack_14);
        TCustomMaskEdit_SetText(param_1,uStack_14);
      }
    }
  }
  else {
    TCustomMaskEdit_GetText(param_1,&uStack_8);
    cVar3 = GMGenelU_GMPlanAra(1,uStack_8);
    if (cVar3 != '\0') {
      iVar4 = TDBEdit_GetDataSource(param_1);
      cVar3 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iVar4 + 0x34),0);
      if (cVar3 == '\0') {
        iVar4 = TDBEdit_GetDataSource(param_1);
        TDataSet_Edit(*(undefined4 *)(iVar4 + 0x34));
      }
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 400) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026cf018 + 400),&uStack_c);
      uVar2 = uStack_c;
      piVar5 = (int *)TDBEdit_GetField(param_1);
      (**(code **)(*piVar5 + 0xe4))(piVar5,uVar2);
    }
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &UNK_01977dca;
  puStack_2c = (undefined *)0x1977daa;
  System__LStrArrayClr(&uStack_1c,3,puVar1);
  puStack_2c = (undefined *)0x1977db2;
  System__LStrClr(&uStack_10);
  puStack_2c = (undefined *)0x1977dba;
  System__LStrClr(&uStack_c);
  puStack_2c = (undefined *)0x1977dc2;
  System__LStrClr(&uStack_8);
  return;
}

