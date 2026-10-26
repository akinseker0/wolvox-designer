// TF_BankaApiImportF_Filtrele  entry=0215f2f4  body=275 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x215f2f4  F_BankaApiImportU.TF_BankaApiImportF.Filtrele
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x17a1a28  AsGenelU.TAsGenelCmp.FFormSQLKodAktar
//   0x17a0d40  AsGenelU.TAsGenelCmp.FFormSiralamaSQLAktar
//   0x615030  DB.TDataSet.Open
//   0x25c9408  AnaFormU.Performans_KSY
//   0x53a350  ComCtrls.TStatusPanels.GetItem
//   0x53a2ac  ComCtrls.TStatusPanel.SetText
//   0x21618b4  F_BankaApiImportU.TF_BankaApiImportF.KAYIT_SAYISIExecute
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
//   0x407e58  System.@LStrArrayClr



void TF_BankaApiImportF_Filtrele(int param_1)

{
  char cVar1;
  int *piVar2;
  undefined4 uVar3;
  int *in_FS_OFFSET;
  undefined4 *puVar4;
  undefined4 *puVar5;
  int iStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  puStack_1c = &DAT_0215f407;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x398),0);
  uVar3 = *(undefined4 *)(param_1 + 0x3c4);
  TDataSet_Close(uVar3);
  piVar2 = (int *)TADCustomQuery_GetSQL(uVar3);
  (**(code **)(*piVar2 + 0x44))();
  piVar2 = (int *)TADCustomQuery_GetSQL(uVar3);
  (**(code **)(*piVar2 + 0x38))(piVar2,L"SELECT * FROM BANKAHR_IMPORT");
  piVar2 = (int *)TADCustomQuery_GetSQL(uVar3);
  (**(code **)(*piVar2 + 0x38))(piVar2,L"WHERE BLKODU>0");
  puVar5 = &local_8;
  TAsGenelCmp_FFormSQLKodAktar(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3c4),param_1,puVar5,0);
  puVar4 = &local_c;
  TAsGenelCmp_FFormSiralamaSQLAktar(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x3c4),puVar4,0);
  TDataSet_Open(uVar3);
  cVar1 = AnaFormU_Performans_KSY();
  if (cVar1 == '\0') {
    uVar3 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x3a4) + 0x270),1);
    TStatusPanel_SetText(uVar3,0);
  }
  else {
    TF_BankaApiImportF_KAYIT_SAYISIExecute(param_1,param_1);
  }
  TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x398));
  (**(code **)(**(int **)(param_1 + 0x460) + 0xe8))();
  *in_FS_OFFSET = (int)puVar4;
  System__LStrArrayClr(&local_c,2,puVar5,&LAB_0215f40e);
  return;
}

