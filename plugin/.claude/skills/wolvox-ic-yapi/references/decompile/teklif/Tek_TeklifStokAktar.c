// TD_Teklif_TeklifStokAktar  entry=01a191fc  body=354 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a191fc  D_TeklifU.TD_Teklif.TeklifStokAktar
//   0x40867c  System.@LStrAddRef
//   0x1d39264  K_TeklifU.TK_TeklifF.VerilenTeklifMi
//   0x1d2c284  K_TeklifU.TK_TeklifF.GetFormDurumu
//   0x6163b0  DB.TDataSet.FieldByName
//   0x260eb3c  DmGenelU.FaturayaStokAktarTemelBilg
//   0x17a8214  AsGenelU.TAsGenelCmp.GriddeAlanBulCol
//   0x260d78c  DmGenelU.PickListStokBirimleriYukle
//   0x1d31b24  K_TeklifU.TK_TeklifF.TekHr_DsBIRIMI_2Change
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr



void TD_Teklif_TeklifStokAktar(undefined4 param_1,int param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined2 param_8)

{
  char cVar1;
  int iVar2;
  undefined4 uVar3;
  int *piVar4;
  undefined4 uVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_c;
  int local_8;
  
  puStack_14 = (undefined1 *)0x1a19211;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_3);
  puStack_14 = (undefined1 *)0x1a19219;
  System__LStrAddRef(param_5);
  puStack_14 = (undefined1 *)0x1a19221;
  System__LStrAddRef(param_4);
  puStack_18 = &DAT_01a1935e;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  puStack_14 = &stack0xfffffffc;
  TK_TeklifF_VerilenTeklifMi(local_8);
  cVar1 = TK_TeklifF_VerilenTeklifMi(local_8);
  if (cVar1 == '\0') {
LAB_01a19267:
    cVar1 = TK_TeklifF_VerilenTeklifMi(local_8);
    if (cVar1 == '\0') {
      iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x778) + 100))();
      if (iVar2 == 3) goto LAB_01a1928d;
    }
    uVar3 = 0;
  }
  else {
    iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x774) + 100))();
    if (iVar2 != 3) goto LAB_01a19267;
LAB_01a1928d:
    uVar3 = 1;
  }
  iVar2 = TK_TeklifF_GetFormDurumu(local_8);
  uVar9 = CONCAT31((int3)((uint)(iVar2 + -1) >> 8),(byte)(iVar2 + -1) < 2);
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xce8),L"ALICI_GRUBU");
  uVar5 = (**(code **)(*piVar4 + 100))();
  uVar8 = *(undefined4 *)(local_8 + 0xd34);
  iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0xbfc) + 100))();
  uVar6 = param_4;
  uVar7 = param_6;
  DmGenelU_FaturayaStokAktarTemelBilg(2,*(undefined4 *)(local_8 + 0xb4c),*(undefined4 *)(local_8 + 0xcec),param_4,param_5,
               param_6,param_7,param_8,local_c,
               CONCAT31((int3)((uint)(iVar2 + -1) >> 8),iVar2 + -1 == 0),uVar8,uVar5,uVar9,uVar3);
  uVar3 = TAsGenelCmp_GriddeAlanBulCol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_8 + 0x710),L"BIRIMI_2")
  ;
  DmGenelU_PickListStokBirimleriYukle(*(undefined4 *)(local_8 + 0xd34),uVar3);
  TK_TeklifF_TekHr_DsBIRIMI_2Change(local_8,*(undefined4 *)(local_8 + 0xb68));
  *in_FS_OFFSET = uVar6;
  System__LStrClr(&local_c,uVar6,uVar7,&LAB_01a19365);
  System__LStrArrayClr(&param_4,2);
  return;
}

