// TK_TeklifF_HrkFormulHesaplaExecute  entry=01d2f840  body=187 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d2f840  K_TeklifU.TK_TeklifF.HrkFormulHesaplaExecute
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x1d2f788  K_TeklifU.HrkSatirFormulHesapla
//   0x1d2f7f4  K_TeklifU.GenelFormulHesapla
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls



void TK_TeklifF_HrkFormulHesaplaExecute(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_14;
  undefined *puStack_10;
  undefined1 *puStack_c;
  int local_8;
  
  puStack_c = &stack0xfffffffc;
  puStack_10 = &DAT_01d2f8fb;
  uStack_14 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_14;
  local_8 = param_1;
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0xb4c));
  TDataSet_First(*(undefined4 *)(local_8 + 0xb4c));
  while( true ) {
    puVar1 = puStack_c;
    if (*(char *)(*(int *)(local_8 + 0xb4c) + 0xa5) != '\0') break;
    cVar2 = K_TeklifU_HrkSatirFormulHesapla();
    if (cVar2 == '\0') {
      iVar3 = **(int **)(local_8 + 0xff8);
      iVar3 = (**(code **)(iVar3 + 0x14))(*(int **)(local_8 + 0xff8),iVar3,&stack0xfffffffc);
      if (0 < iVar3) {
        K_TeklifU_GenelFormulHesapla();
      }
    }
    TDataSet_Next(*(undefined4 *)(local_8 + 0xb4c));
  }
  *in_FS_OFFSET = uStack_14;
  puStack_c = &LAB_01d2f902;
  puStack_10 = (undefined *)0x1d2f8d2;
  TDataSet_First(*(undefined4 *)(local_8 + 0xb4c),uStack_14,puVar1);
  puStack_10 = (undefined *)0x1d2f8e0;
  TDataSet_EnableControls(*(undefined4 *)(local_8 + 0xb4c));
  *(undefined1 *)(*(int *)(local_8 + 0xe94) + 0x34) = 1;
  *(undefined1 *)(*(int *)(local_8 + 0xef4) + 0x34) = 0;
  return;
}

