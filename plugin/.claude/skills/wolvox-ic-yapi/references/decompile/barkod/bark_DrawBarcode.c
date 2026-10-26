// TQrDataMatrixBarcode_DrawBarcode  entry=00d68c0c  body=364 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xd68c0c  AsQrDatamatrixBarcode.TQrDataMatrixBarcode.DrawBarcode
//   0xa5920c  QRCtrls.TQRImage.Create
//   0x4fb5d0  Controls.TControl.SetWidth
//   0x4fb604  Controls.TControl.SetHeight
//   0xd5c01c  pBarcode2D.TBarcode2D.SetBarcodeWidth
//   0xd5c058  pBarcode2D.TBarcode2D.SetBarcodeHeight
//   0xd5bf8c  pBarcode2D.TBarcode2D.SetStretch
//   0xd5bcb0  pBarcode2D.TBarcode2D.SetImage
//   0xd5ca1c  pBarcode2D.TBarcode2D.Draw
//   0xa59ab8  QRCtrls.TQRImage.SetPicture
//   0x406a0c  System.TObject.Free
//   0x485248  Graphics.TBitmap.GetCanvas
//   0x47dddc  Graphics.TPen.SetColor
//   0x47e1b0  Graphics.TBrush.SetColor
//   0x47e330  Graphics.TBrush.SetStyle
//   0xd5cd54  pBarcode2D.TBarcode2D.DrawTo



void TQrDataMatrixBarcode_DrawBarcode(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  int *piVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  
  if (*(char *)(param_1 + 0x2b5) != '\0') {
    puStack_14 = (undefined1 *)0xd68c2f;
    iVar2 = TQRImage_Create(&PTR_FUN_00a523d8,1,0);
    puStack_18 = &DAT_00d68cd0;
    uStack_1c = *in_FS_OFFSET;
    *in_FS_OFFSET = &uStack_1c;
    puStack_14 = &stack0xfffffffc;
    TControl_SetWidth(iVar2,*(undefined4 *)(param_1 + 0x48));
    TControl_SetHeight(iVar2,*(undefined4 *)(param_1 + 0x4c));
    TBarcode2D_SetBarcodeWidth(*(undefined4 *)(param_1 + 0x2b8),*(undefined4 *)(param_1 + 0x48));
    TBarcode2D_SetBarcodeHeight(*(undefined4 *)(param_1 + 0x2b8),*(undefined4 *)(param_1 + 0x4c));
    TBarcode2D_SetStretch(*(undefined4 *)(param_1 + 0x2b8),1);
    TBarcode2D_SetImage(*(undefined4 *)(param_1 + 0x2b8),iVar2);
    TBarcode2D_Draw(*(undefined4 *)(param_1 + 0x2b8));
    TQRImage_SetPicture(param_1,0);
    (**(code **)(**(int **)(param_1 + 0x2b0) + 8))
              (*(int **)(param_1 + 0x2b0),*(undefined4 *)(iVar2 + 0x2b0));
    puVar1 = puStack_14;
    *in_FS_OFFSET = uStack_1c;
    puStack_14 = (undefined1 *)0xd68d7a;
    puStack_18 = (undefined *)0xd68ccf;
    TObject_Free(iVar2,0,puVar1);
    return;
  }
  puStack_14 = (undefined1 *)0xd68ce8;
  (**(code **)(**(int **)(param_1 + 0x2c4) + 0x6c))
            (*(int **)(param_1 + 0x2c4),*(undefined4 *)(param_1 + 0x48),
             *(undefined4 *)(param_1 + 0x4c));
  puStack_14 = (undefined1 *)0xd68cf3;
  iVar2 = TBitmap_GetCanvas(*(undefined4 *)(param_1 + 0x2c4));
  puStack_14 = (undefined1 *)0xd68d00;
  TPen_SetColor(*(undefined4 *)(iVar2 + 0x44),0xffffff);
  puStack_14 = (undefined1 *)0xd68d0b;
  iVar2 = TBitmap_GetCanvas(*(undefined4 *)(param_1 + 0x2c4));
  puStack_14 = (undefined1 *)0xd68d18;
  TBrush_SetColor(*(undefined4 *)(iVar2 + 0x48),0xffffff);
  puStack_14 = (undefined1 *)0xd68d23;
  iVar2 = TBitmap_GetCanvas(*(undefined4 *)(param_1 + 0x2c4));
  puStack_14 = (undefined1 *)0xd68d2d;
  TBrush_SetStyle(*(undefined4 *)(iVar2 + 0x48),0);
  puStack_14 = *(undefined1 **)(param_1 + 0x48);
  puStack_18 = *(undefined **)(param_1 + 0x4c);
  uStack_1c = 0xd68d40;
  piVar3 = (int *)TBitmap_GetCanvas(*(undefined4 *)(param_1 + 0x2c4));
  uStack_1c = 0xd68d49;
  (**(code **)(*piVar3 + 0x74))(piVar3,0,0);
  uStack_1c = 0;
  uVar6 = 0;
  uVar5 = 0xffffffff;
  uVar4 = TBitmap_GetCanvas(*(undefined4 *)(param_1 + 0x2c4));
  TBarcode2D_DrawTo(*(undefined4 *)(param_1 + 0x2b8),uVar4,0,uVar5,uVar6);
  uStack_1c = 0xd68d7a;
  (**(code **)(**(int **)(param_1 + 0x2b0) + 8))
            (*(int **)(param_1 + 0x2b0),*(undefined4 *)(param_1 + 0x2c4));
  return;
}

