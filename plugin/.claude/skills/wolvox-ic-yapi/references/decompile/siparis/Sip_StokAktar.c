// TD_Siparis_SiparisStokAktar  entry=01b30ad4  body=332 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b30ad4  D_SiparisU.TD_Siparis.SiparisStokAktar
//   0x40867c  System.@LStrAddRef
//   0x251e624  K_SiparisU.TK_SiparisF.AlinanSiparisMi
//   0x250bd08  K_SiparisU.TK_SiparisF.GetFormDurumu
//   0x6163b0  DB.TDataSet.FieldByName
//   0x260eb3c  DmGenelU.FaturayaStokAktarTemelBilg
//   0x17a8214  AsGenelU.TAsGenelCmp.GriddeAlanBulCol
//   0x260d78c  DmGenelU.PickListStokBirimleriYukle
//   0x2513054  K_SiparisU.TK_SiparisF.SipHr_DsBIRIMI_2Change
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr



void TD_Siparis_SiparisStokAktar(undefined4 param_1,int param_2,undefined4 param_3,undefined4 param_4,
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
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = (undefined1 *)0x1b30ae6;
  local_8 = param_3;
  System__LStrAddRef(param_3);
  puStack_10 = (undefined1 *)0x1b30aee;
  System__LStrAddRef(param_5);
  puStack_10 = (undefined1 *)0x1b30af6;
  System__LStrAddRef(param_4);
  puStack_14 = &DAT_01b30c20;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puStack_10 = &stack0xfffffffc;
  TK_SiparisF_AlinanSiparisMi(param_2);
  cVar1 = TK_SiparisF_AlinanSiparisMi(param_2);
  if (cVar1 == '\0') {
LAB_01b30b37:
    cVar1 = TK_SiparisF_AlinanSiparisMi(param_2);
    if (cVar1 == '\0') {
      iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x780) + 100))();
      if (iVar2 == 3) goto LAB_01b30b5d;
    }
    uVar3 = 0;
  }
  else {
    iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x77c) + 100))();
    if (iVar2 != 3) goto LAB_01b30b37;
LAB_01b30b5d:
    uVar3 = 1;
  }
  iVar2 = TK_SiparisF_GetFormDurumu(param_2);
  uVar9 = CONCAT31((int3)((uint)(iVar2 + -1) >> 8),(byte)(iVar2 + -1) < 2);
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_2 + 0xcf0),L"ALICI_GRUBU");
  uVar5 = (**(code **)(*piVar4 + 100))();
  uVar8 = *(undefined4 *)(param_2 + 0xd20);
  iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0xbfc) + 100))();
  uVar6 = param_4;
  uVar7 = param_6;
  DmGenelU_FaturayaStokAktarTemelBilg(3,*(undefined4 *)(param_2 + 0xb14),*(undefined4 *)(param_2 + 0xcf4),param_4,param_5,
               param_6,param_7,param_8,local_8,
               CONCAT31((int3)((uint)(iVar2 + -1) >> 8),iVar2 + -1 == 0),uVar8,uVar5,uVar9,uVar3);
  uVar3 = TAsGenelCmp_GriddeAlanBulCol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_2 + 0x65c),L"BIRIMI_2")
  ;
  DmGenelU_PickListStokBirimleriYukle(*(undefined4 *)(param_2 + 0xd20),uVar3);
  TK_SiparisF_SipHr_DsBIRIMI_2Change(param_2,*(undefined4 *)(param_2 + 0xb30));
  *in_FS_OFFSET = uVar6;
  System__LStrClr(&local_8,uVar6,uVar7,&LAB_01b30c27);
  System__LStrArrayClr(&param_4,2);
  return;
}

