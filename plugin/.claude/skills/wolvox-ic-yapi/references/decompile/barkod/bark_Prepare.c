// TQrDataMatrixBarcode_Prepare  entry=00d68ec4  body=176 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xd68ec4  AsQrDatamatrixBarcode.TQrDataMatrixBarcode.Prepare
//   0xa4e340  QuickRpt.TQRPrintable.Prepare
//   0x9dd4f0  QRExpr.TQREvaluator.SetDatasets
//   0x9dee28  QRExpr.TQREvaluator.Prepare
//   0x9df744  QRExpr.TQREvaluator.GetIsAggreg
//   0x406c28  System.@IsClass
//   0xa49304  QuickRpt.TQRSubDetail.AddNotifyClient
//   0xd693f0  AsQrDatamatrixBarcode.TQrDataMatrixBarcode.Reset



void TQrDataMatrixBarcode_Prepare(int param_1)

{
  int iVar1;
  int *piVar2;
  char cVar3;
  
  TQRPrintable_Prepare(param_1);
  TQREvaluator_SetDatasets(*(undefined4 *)(param_1 + 0x2c8),*(undefined4 *)(*(int *)(param_1 + 0x284) + 0x2b0));
  iVar1 = *(int *)(param_1 + 0x2c8);
  *(undefined4 *)(iVar1 + 0x14) = *(undefined4 *)(*(int *)(param_1 + 0x284) + 0x308);
  TQREvaluator_Prepare(iVar1,*(undefined4 *)(param_1 + 0x2cc));
  piVar2 = *(int **)(param_1 + 0x2d0);
  if (piVar2 == (int *)0x0) {
    cVar3 = TQREvaluator_GetIsAggreg(*(undefined4 *)(param_1 + 0x2c8));
    if (cVar3 != '\0') {
      (**(code **)(**(int **)(param_1 + 0x284) + 0x11c))(*(int **)(param_1 + 0x284),param_1);
    }
  }
  else {
    cVar3 = System__IsClass(piVar2,&PTR_FUN_00a41130);
    if (cVar3 == '\0') {
      cVar3 = System__IsClass(piVar2,&PTR_FUN_00a3dd78);
      if (cVar3 != '\0') {
        TQRSubDetail_AddNotifyClient(piVar2,param_1);
      }
    }
    else {
      (**(code **)(*piVar2 + 0x11c))(piVar2,param_1);
    }
  }
  TQrDataMatrixBarcode_Reset(param_1);
  return;
}

