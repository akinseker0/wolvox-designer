// TK_GmYevmiyeDetayF_DBComboED_DGDropDown  entry=0198061c  body=334 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x198061c  K_GmYevmiyeDetayU.TK_GmYevmiyeDetayF.DBComboED_DGDropDown
//   0x4092d4  System.@UStrLAsg
//   0x1795808  AsGenelU.TAsGenelCmp.ComboVeriAktar
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x6178cc  DB.TDataSet.First
//   0x6163b0  DB.TDataSet.FieldByName
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void TK_GmYevmiyeDetayF_DBComboED_DGDropDown(int param_1)

{
  undefined1 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_50;
  undefined *puStack_4c;
  undefined1 *puStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  int *piStack_30;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 local_18;
  undefined4 local_14;
  int local_10;
  int local_c;
  undefined4 local_8;
  
  puStack_24 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  puStack_28 = &DAT_01980771;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  iVar3 = *(int *)(param_1 + 0x39c);
  if (*(int *)(iVar3 + 0xc) == 0) {
    *(undefined4 *)(iVar3 + 0xc) = 1;
    piStack_30 = (int *)0x198065c;
    System__UStrLAsg(&local_8,
                 L" SELECT DISTINCT(BELGE_TURU_DIGER) FROM YEVMIYE WHERE SILINDI=0 AND BELGE_TURU_DIGER IS NOT NULL"
                );
    piStack_30 = &local_10;
    uStack_34 = 0;
    uStack_38 = 0;
    uStack_3c = 0;
    uStack_40 = 0x1980682;
    local_10 = iVar3;
    TAsGenelCmp_ComboVeriAktar(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x60),
                 local_8);
    uStack_40 = 0;
    uStack_44 = 0;
    puStack_48 = (undefined1 *)0x19806ad;
    local_c = TAsGenelCmp_QueryCreate(*(undefined4 *)PTR_DAT_026cdad8,
                           *(undefined4 *)
                            (*(int *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0xd8) + 0x60),
                           L"SELECT DISTINCT(BELGETURU_ADI) AS BELGETURU_ADI FROM BELGE_TURU");
    puStack_4c = &DAT_01980747;
    uStack_50 = *in_FS_OFFSET;
    *in_FS_OFFSET = &uStack_50;
    puStack_48 = &stack0xfffffffc;
    TDataSet_First(local_c);
    while (puVar1 = puStack_48, *(char *)(local_c + 0xa5) == '\0') {
      piVar2 = (int *)TDataSet_FieldByName(local_c,L"BELGETURU_ADI");
      (**(code **)(*piVar2 + 0x74))(piVar2,&local_14);
      piVar2 = *(int **)(*(int *)(param_1 + 0x39c) + 0x2ac);
      iVar3 = (**(code **)(*piVar2 + 0x54))(piVar2,local_14);
      if (iVar3 == -1) {
        piVar2 = (int *)TDataSet_FieldByName(local_c,L"BELGETURU_ADI");
        (**(code **)(*piVar2 + 0x74))(piVar2,&local_18);
        piVar2 = *(int **)(*(int *)(param_1 + 0x39c) + 0x2ac);
        (**(code **)(*piVar2 + 0x38))(piVar2,local_18);
      }
      TDataSet_Next(local_c);
    }
    *in_FS_OFFSET = uStack_50;
    puStack_48 = (undefined1 *)0x198074e;
    puStack_4c = (undefined *)0x1980746;
    TObject_Free(local_c,uStack_50,puVar1);
    return;
  }
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &LAB_01980778;
  puStack_28 = (undefined *)0x1980768;
  System__LStrArrayClr(&local_18,2,&stack0xfffffffc);
  puStack_28 = (undefined *)0x1980770;
  System__LStrClr(&local_8);
  return;
}

