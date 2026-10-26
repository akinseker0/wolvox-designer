// bonu_FaturayiAcExecute  entry=02451cfc  body=305 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x61517c  DB.TDataSet.GetActive
//   0x409a70  System.@UStrCopy
//   0x17b2580  AsGenelU.TAsGenelCmp.AsIn
//   0x41d13c  SysUtils.StrToInt64
//   0x24f55b4  Genel.OpenOldInvoice
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x2451e48  "FTO"
//   0x2451e5c  "FTK"



void bonu_FaturayiAcExecute(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined *puStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_2c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_10 = (undefined *)0x0;
  puStack_14 = (undefined *)0x0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  uStack_24 = 0;
  puStack_30 = &UNK_02451e2d;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  iVar3 = (**(code **)(**(int **)(param_1 + 0x3c0) + 0x17c))();
  if (0 < iVar3) {
    cVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x3c0));
    if (cVar2 != '\0') {
      uStack_38 = 1;
      iVar3 = **(int **)(param_1 + 0x5c0);
      (**(code **)(iVar3 + 0x74))(*(int **)(param_1 + 0x5c0),&uStack_c,iVar3,&uStack_8);
      System__UStrCopy(uStack_c,1,3);
      puStack_14 = &UNK_02451e48;
      puStack_10 = &UNK_02451e5c;
      cVar2 = TAsGenelCmp_AsIn(*(undefined4 *)PTR_DAT_026cdad8,uStack_8,&puStack_14);
      if (cVar2 != '\0') {
        iVar3 = **(int **)(param_1 + 0x5c0);
        (**(code **)(iVar3 + 0x74))(*(int **)(param_1 + 0x5c0),&uStack_1c,iVar3,&uStack_18);
        uStack_34 = 0x2451db5;
        System__UStrCopy(uStack_1c,5,0x7fffffff);
        uStack_34 = 0x2451dbd;
        uStack_38 = SysUtils_StrToInt64(uStack_18);
        Genel_OpenOldInvoice(0,0,1);
      }
      goto LAB_02451e05;
    }
  }
  uStack_38 = *(undefined4 *)(param_1 + 0x4e8);
  System_LoadResString(PTR_PTR_026cdb58,&uStack_24);
  Genel__(uStack_24,&uStack_20);
  TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,uStack_20,
               *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
LAB_02451e05:
  puVar1 = puStack_30;
  *in_FS_OFFSET = uStack_38;
  puStack_30 = &UNK_02451e34;
  uStack_34 = 0x2451e1f;
  System__LStrArrayClr(&uStack_24,4,puVar1);
  uStack_34 = 0x2451e2c;
  System__LStrArrayClr(&uStack_c,2);
  return;
}

