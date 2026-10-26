// TK_CrmF_ProjeSatisDestekDataSetAc  entry=01d9b960  body=267 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d9b960  K_CrmU.TK_CrmF.ProjeSatisDestekDataSetAc
//   0x67c8a4  sPageControl.TsPageControl.GetActivePage
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x41d048  SysUtils.IntToStr
//   0x409764  System.@UStrCat3
//   0x17a1a28  AsGenelU.TAsGenelCmp.FFormSQLKodAktar
//   0x615030  DB.TDataSet.Open
//   0x407e58  System.@LStrArrayClr



void TK_CrmF_ProjeSatisDestekDataSetAc(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  int iVar3;
  int *piVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar5;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_1c = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_20 = &DAT_01d9ba6b;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  iVar3 = TsPageControl_GetActivePage(*(undefined4 *)(param_1 + 0x1038));
  if (iVar3 == *(int *)(param_1 + 0x17a8)) {
    uVar1 = *(undefined4 *)(param_1 + 0x17bc);
    TDataSet_Close(uVar1);
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x44))();
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x38))(piVar4,L"SELECT * FROM TEKNIKDESTEK");
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x38))(piVar4,L"LEFT JOIN STOK ON(STOK.BLKODU=TEKNIKDESTEK.BLSTKODU)");
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x38))
              (piVar4,L"LEFT JOIN CARI_SERVIS ON(CARI_SERVIS.BLKODU=TEKNIKDESTEK.BLCRSRKODU)");
    (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x2f8) + 0x68))();
    SysUtils_IntToStr(&local_c);
    System__UStrCat3(&local_8,L"WHERE TEKNIKDESTEK.BLCRKODU=",local_c);
    uVar5 = local_8;
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x38))(piVar4,uVar5);
    TAsGenelCmp_FFormSQLKodAktar(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x17bc),param_1,&local_10
                 ,L"FIRSAT_DESTEK");
    piVar4 = (int *)TADCustomQuery_GetSQL(uVar1);
    (**(code **)(*piVar4 + 0x38))(piVar4,L"ORDER BY TEKNIKDESTEK.KAYITTARIHI DESC");
    TDataSet_Open(uVar1);
  }
  puVar2 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &LAB_01d9ba72;
  puStack_20 = (undefined *)0x1d9ba6a;
  System__LStrArrayClr(&local_10,3,puVar2);
  return;
}

