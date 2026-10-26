// TF_PromosyonAnalizF_Filtrele  entry=021fd778  body=400 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x21fd778  F_PromosyonAnalizU.TF_PromosyonAnalizF.Filtrele
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x4fc238  Controls.TControl.BringToFront
//   0x61503c  DB.TDataSet.Close
//   0x616e14  DB.TDataSet.DisableControls
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x4528f8  Classes.TCollection.Clear
//   0x17a1a28  AsGenelU.TAsGenelCmp.FFormSQLKodAktar
//   0x17a0d40  AsGenelU.TAsGenelCmp.FFormSiralamaSQLAktar
//   0x1793230  AsGenelU.TAsGenelCmp.AliasReplace
//   0x615030  DB.TDataSet.Open
//   0x616e34  DB.TDataSet.EnableControls
//   0x25c9408  AnaFormU.Performans_KSY
//   0x53a350  ComCtrls.TStatusPanels.GetItem
//   0x53a2ac  ComCtrls.TStatusPanel.SetText
//   0x21fe03c  F_PromosyonAnalizU.TF_PromosyonAnalizF.KAYIT_SAYISIExecute
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x21fdd84  "PT"



void TF_PromosyonAnalizF_Filtrele(int param_1)

{
  int *piVar1;
  char cVar2;
  int *piVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  wchar_t *local_1c;
  wchar_t *local_18;
  undefined *local_14;
  wchar_t *local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_28 = &stack0xfffffffc;
  local_c = 0;
  local_8 = 0;
  puStack_2c = &DAT_021fd908;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x3ac),0);
  TControl_BringToFront(*(undefined4 *)(param_1 + 1000));
  piVar1 = *(int **)(param_1 + 0x3c4);
  TDataSet_Close(piVar1);
  TDataSet_DisableControls(piVar1);
  piVar3 = (int *)TADCustomQuery_GetSQL(piVar1);
  (**(code **)(*piVar3 + 0x44))();
  (**(code **)(*piVar1 + 0x360))();
  TCollection_Clear();
  piVar3 = (int *)TADCustomQuery_GetSQL(piVar1);
  (**(code **)(*piVar3 + 0x38))(piVar3,L"SELECT * FROM PROMOSYON_TANIM PT, ");
  piVar3 = (int *)TADCustomQuery_GetSQL(piVar1);
  (**(code **)(*piVar3 + 0x38))
            (piVar3,
             L"(SELECT BLPRMKODU, CAST(SUM(PS.KAZANILAN_ADET) AS BIGINT) KAZANILAN_ADET, CAST(SUM(PS.HARCANAN_ADET) AS BIGINT) HARCANAN_ADET,CAST(SUM(PS.KALAN_ADET) AS BIGINT) KALAN_ADET, SUM(INDIRIM_TUTARI) INDIRIM_TUTARI, CAST(SUM(PS.HARCANAN_ADET) AS FLOAT) / SUM(PS.KAZANILAN_ADET) * 100 KULLANIM_ORANI FROM PROMOSYON_SATIS PS JOIN FATURA F ON (F.BLKODU = SUBSTRING(PS.BAG_KODU FROM 5 FOR 30)) WHERE F.SILINDI = 0 AND F.IPTAL = 0 AND PS.KAZANILAN_ADET > 0 GROUP BY BLPRMKODU) PRMAN"
            );
  piVar3 = (int *)TADCustomQuery_GetSQL(piVar1);
  (**(code **)(*piVar3 + 0x38))(piVar3,L"WHERE PT.BLKODU = PRMAN.BLPRMKODU");
  TAsGenelCmp_FFormSQLKodAktar(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3c4),param_1,&local_8,0);
  TAsGenelCmp_FFormSiralamaSQLAktar(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x3c4),&local_c,0);
  uVar6 = 1;
  local_14 = &DAT_021fdd84;
  local_10 = L"PRMAN";
  uVar5 = 1;
  local_1c = L"PROMOSYON_TANIM";
  local_18 = L"PROMOSYON_ANALIZ";
  TAsGenelCmp_AliasReplace(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3c4),&local_1c,1,
               &local_14);
  TDataSet_Open(piVar1);
  TDataSet_EnableControls(piVar1);
  cVar2 = AnaFormU_Performans_KSY();
  if (cVar2 == '\0') {
    uVar4 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x398) + 0x270),1);
    TStatusPanel_SetText(uVar4,0);
  }
  else {
    TF_PromosyonAnalizF_KAYIT_SAYISIExecute(param_1,param_1);
  }
  TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x3ac));
  (**(code **)(**(int **)(param_1 + 1000) + 0xe8))();
  *in_FS_OFFSET = uVar5;
  System__LStrArrayClr(&local_c,2,uVar6,&LAB_021fd90f);
  return;
}

