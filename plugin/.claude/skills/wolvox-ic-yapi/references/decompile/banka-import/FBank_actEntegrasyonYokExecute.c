// FBank_actEntegrasyonYokExecute  entry=0215f4c4  body=361 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x4096a4  System.@UStrCat
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x426e4c  SysUtils.Abort
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x617ce8  DB.TDataSet.Edit
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x215f648  "Listelenmiş kayıtlarda Hedef Modül "Yok" olanlar için Hedef Modül "Entegrasyon Yok" olarak"



void FBank_actEntegrasyonYokExecute(int param_1)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_24 = &UNK_0215f62d;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  uVar3 = 0;
  System_LoadResString(PTR_PTR_026cdb58,&uStack_c,0,0,1);
  Genel__(uStack_c,&uStack_8);
  uVar2 = uStack_8;
  iVar1 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0x17c))();
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,iVar1 < 1,uVar2);
  uVar2 = 0x20;
  Genel__(&UNK_0215f648,&uStack_10);
  System_LoadResString(PTR_PTR_026cdc68,&uStack_18);
  Genel__(uStack_18,&uStack_14);
  System__UStrCat(&uStack_10,uStack_14);
  iVar1 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,uStack_10,0x100,uVar2);
  if (iVar1 == 7) {
    SysUtils_Abort();
  }
  TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x398));
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x3c4));
  TDataSet_First(*(undefined4 *)(param_1 + 0x3c4));
  while (*(char *)(*(int *)(param_1 + 0x3c4) + 0xa5) == '\0') {
    iVar1 = (**(code **)(**(int **)(param_1 + 0x408) + 100))();
    if (iVar1 == 0) {
      TDataSet_Edit(*(undefined4 *)(param_1 + 0x3c4));
      (**(code **)(**(int **)(param_1 + 0x408) + 0xd4))(*(int **)(param_1 + 0x408),3);
      (**(code **)(**(int **)(param_1 + 0x3c4) + 0x2a4))();
    }
    TDataSet_Next(*(undefined4 *)(param_1 + 0x3c4));
  }
  TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x3c4));
  TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x398));
  *in_FS_OFFSET = 0;
  System__LStrArrayClr(&uStack_18,5,uVar3,&UNK_0215f634);
  return;
}

