// TF_DepoEnvanteriF_TopluStokHrkExecute  entry=0222aee0  body=238 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x222aee0  F_DepoEnvanteriU.TF_DepoEnvanteriF.TopluStokHrkExecute
//   0x61517c  DB.TDataSet.GetActive
//   0x25bd950  AnaFormU.TAnaF.YTopluStokHareketi1Click
//   0x17a28f8  AsGenelU.TAsGenelCmp.FindFormClass
//   0x53a350  ComCtrls.TStatusPanels.GetItem
//   0x41d104  SysUtils.StrToIntDef
//   0x1a920a8  K_TopluStokGrisiU.TK_TopluStokGrisiF.FiltreAktar
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x407e58  System.@LStrArrayClr



void TF_DepoEnvanteriF_TopluStokHrkExecute(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 *in_FS_OFFSET;
  wchar_t *pwVar6;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  puStack_1c = &DAT_0222afce;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iVar3 = (**(code **)(**(int **)(param_1 + 0x3b8) + 0x17c))();
  if (0 < iVar3) {
    cVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x3b8));
    if (cVar2 != '\0') {
      TAnaF_YTopluStokHareketi1Click(*(undefined4 *)PTR_DAT_026d0c60,param_1);
      iVar3 = TAsGenelCmp_FindFormClass(*(undefined4 *)PTR_DAT_026cdad8,&PTR_FUN_01a8d9a8,1);
      if (iVar3 != 0) {
        pwVar6 = L"DEPOENV1";
        iVar4 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x398) + 0x270),1);
        uVar5 = SysUtils_StrToIntDef(*(undefined4 *)(iVar4 + 0xc),0);
        TK_TopluStokGrisiF_FiltreAktar(iVar3,*(undefined4 *)(param_1 + 0x3b8),uVar5,pwVar6);
      }
      goto LAB_0222afb3;
    }
  }
  uVar5 = *(undefined4 *)(param_1 + 0x420);
  System_LoadResString(PTR_PTR_026cdb58,&local_c);
  Genel__(local_c,&local_8);
  TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_8,
               *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a),uVar5);
LAB_0222afb3:
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_0222afd5;
  puStack_1c = (undefined *)0x222afcd;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

