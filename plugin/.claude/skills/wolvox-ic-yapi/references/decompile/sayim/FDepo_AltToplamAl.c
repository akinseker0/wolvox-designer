// FDepo_AltToplamAl  entry=0222c078  body=756 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x616e14  DB.TDataSet.DisableControls
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x24ed69c  Genel._
//   0x41c4b4  SysUtils.QuotedStr
//   0x409848  System.@UStrCatN
//   0x615030  DB.TDataSet.Open
//   0x6178cc  DB.TDataSet.First
//   0x617e34  DB.TDataSet.Append
//   0x6052b8  DB.TFields.GetField
//   0x617be8  DB.TDataSet.Next
//   0x61fc38  JvMemoryDataset.TJvMemoryData.SortOnFields
//   0x41ce04  SysUtils.IntToStr
//   0x53a350  ComCtrls.TStatusPanels.GetItem
//   0x53a2ac  ComCtrls.TStatusPanel.SetText
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x222c570  "TÜM DEPOLAR"



void FDepo_AltToplamAl(int param_1)

{
  int iVar1;
  undefined *puVar2;
  char cVar3;
  int *piVar4;
  undefined4 uVar5;
  int iVar6;
  undefined4 uVar7;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_2c = &stack0xfffffffc;
  iStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_30 = &UNK_0222c36c;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  (**(code **)(**(int **)(param_1 + 0x3f8) + 0x1a8))(*(int **)(param_1 + 0x3f8),1);
  TJvMemoryData_EmptyTable(*(undefined4 *)(param_1 + 0x3f8));
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x3f8));
  iVar1 = *(int *)(param_1 + 0x414);
  TDataSet_Close(iVar1);
  piVar4 = (int *)TADCustomQuery_GetSQL(iVar1);
  (**(code **)(*piVar4 + 0x44))();
  uVar5 = TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x3b8));
  piVar4 = (int *)TADCustomQuery_GetSQL(iVar1);
  (**(code **)(*piVar4 + 8))(piVar4,uVar5);
  cVar3 = (**(code **)(**(int **)(param_1 + 0x418) + 0xec))();
  if (cVar3 == '\0') {
    Genel__(&UNK_0222c570,&uStack_14);
    SysUtils_QuotedStr(uStack_14,&uStack_10);
    System__UStrCatN(&uStack_c,3);
    uVar5 = uStack_c;
    piVar4 = (int *)TADCustomQuery_GetSQL(iVar1);
    (**(code **)(*piVar4 + 0x20))(piVar4,0,uVar5);
  }
  else {
    piVar4 = (int *)TADCustomQuery_GetSQL(iVar1);
    (**(code **)(*piVar4 + 0x20))
              (piVar4,0,
               L"SELECT H.DEPO_ADI,SUM(MIKTAR_DEVIR),SUM(MIKTAR_GIREN),SUM(MIKTAR_CIKAN),SUM(MIKTAR_KALAN),SUM(ENV_TUTARI),SUM(S.BIRIM_AGIRLIK_BRUT * MIKTAR_KALAN), COUNT(*), SUM((ENV_TUTARI+(ENV_TUTARI*S.KDV_ORANI)/100)) FROM STOK S"
              );
  }
  cVar3 = (**(code **)(**(int **)(param_1 + 0x418) + 0xec))();
  if (cVar3 != '\0') {
    piVar4 = (int *)TADCustomQuery_GetSQL(iVar1);
    (**(code **)(*piVar4 + 0x38))(piVar4,L"GROUP BY H.DEPO_ADI");
  }
  TDataSet_Open(iVar1);
  iStack_8 = 0;
  TDataSet_First(iVar1);
  while (*(char *)(iVar1 + 0xa5) == '\0') {
    TDataSet_Append(*(undefined4 *)(param_1 + 0x3f8));
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),0);
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_18);
    (**(code **)(**(int **)(param_1 + 0x3fc) + 0xe4))(*(int **)(param_1 + 0x3fc),uStack_18);
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),1);
    (**(code **)(*piVar4 + 0x5c))();
    (**(code **)(**(int **)(param_1 + 0x664) + 0xcc))();
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),2);
    (**(code **)(*piVar4 + 0x5c))();
    (**(code **)(**(int **)(param_1 + 0x400) + 0xcc))();
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),3);
    (**(code **)(*piVar4 + 0x5c))();
    (**(code **)(**(int **)(param_1 + 0x404) + 0xcc))();
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),4);
    (**(code **)(*piVar4 + 0x5c))();
    (**(code **)(**(int **)(param_1 + 0x408) + 0xcc))();
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),5);
    (**(code **)(*piVar4 + 0x5c))();
    (**(code **)(**(int **)(param_1 + 0x40c) + 0xcc))();
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),8);
    (**(code **)(*piVar4 + 0x5c))();
    (**(code **)(**(int **)(param_1 + 0x870) + 0xcc))();
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),6);
    (**(code **)(*piVar4 + 0x5c))();
    (**(code **)(**(int **)(param_1 + 0x758) + 0xcc))();
    piVar4 = (int *)TFields_GetField(*(undefined4 *)(iVar1 + 0x34),7);
    iVar6 = (**(code **)(*piVar4 + 100))();
    iStack_8 = iStack_8 + iVar6;
    (**(code **)(**(int **)(param_1 + 0x3f8) + 0x2a4))();
    TDataSet_Next(iVar1);
  }
  TDataSet_Close(iVar1);
  TJvMemoryData_SortOnFields(*(undefined4 *)(param_1 + 0x3f8),L"DEPO_ADI",1);
  SysUtils_IntToStr(iStack_8,&uStack_1c);
  uVar5 = uStack_1c;
  uVar7 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x398) + 0x270),1);
  TStatusPanel_SetText(uVar7,uVar5);
  puVar2 = puStack_30;
  *in_FS_OFFSET = 0;
  puStack_30 = &UNK_0222c373;
  uStack_34 = 0x222c36b;
  System__LStrArrayClr(&uStack_1c,5,puVar2);
  return;
}

