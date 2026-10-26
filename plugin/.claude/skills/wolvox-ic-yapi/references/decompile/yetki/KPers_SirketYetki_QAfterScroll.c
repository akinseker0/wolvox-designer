// TK_PersonelYetkiF_SirketYetki_QAfterScroll  entry=0256b334  body=454 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x256b334  K_PersonelYetkiU.TK_PersonelYetkiF.SirketYetki_QAfterScroll
//   0x41ff84  SysUtils.Format
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x409764  System.@UStrCat3
//   0x25669e0  FR_AsPersonelYetkiU.TFR_AsPersonelYetki.SetSelectedRights
//   0x61503c  DB.TDataSet.Close
//   0x256d7ec  K_PersonelYetkiU.TK_PersonelYetkiF.YilDataSetAc
//   0x256d248  K_PersonelYetkiU.TK_PersonelYetkiF.PersonelEkYetkiAktar
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void TK_PersonelYetkiF_SirketYetki_QAfterScroll(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 *puVar3;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 local_24;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined1 local_14;
  undefined4 local_10;
  undefined1 local_c;
  undefined4 local_8;
  
  puStack_30 = &stack0xfffffffc;
  local_24 = 0;
  local_1c = 0;
  local_20 = 0;
  local_8 = 0;
  puStack_34 = &DAT_0256b4fa;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  iVar2 = (**(code **)(**(int **)(param_1 + 0x52c) + 0x17c))();
  if (0 < iVar2) {
    iVar2 = (**(code **)(**(int **)(param_1 + 0x4d4) + 0x17c))();
    if (0 < iVar2) {
      puVar3 = &local_8;
      local_18 = (**(code **)(**(int **)(param_1 + 0x4d8) + 100))();
      local_14 = 0;
      local_10 = (**(code **)(**(int **)(param_1 + 0x530) + 100))();
      local_c = 0;
      SysUtils_Format(L"SELECT * FROM PERSONEL_YETKI WHERE BLPERSONELKODU=%d  AND BLSIRKETKODU=%d",
                   &local_18,1,puVar3);
      TAsGenelCmp_SQLCalistir2(*(undefined4 *)(param_1 + 0x600),*(undefined4 *)(param_1 + 0x4b8),local_8);
      (**(code **)(**(int **)(param_1 + 0x4d8) + 0x74))(*(int **)(param_1 + 0x4d8),&local_20);
      System__UStrCat3(&local_1c,
                   L"SELECT * FROM CRM_YETKI CY  LEFT JOIN PERSONEL PR ON (PR.BLKODU = CY.BLALTPERSONELKODU) WHERE BLPERSONELKODU="
                   ,local_20);
      TAsGenelCmp_SQLCalistir2(*(undefined4 *)(param_1 + 0x600),*(undefined4 *)(param_1 + 0x55c),local_1c);
      (**(code **)(**(int **)(DAT_027aa6d4 + 0x5d0) + 0x74))(*(int **)(DAT_027aa6d4 + 0x5d0),1);
      iVar2 = (**(code **)(**(int **)(param_1 + 0x55c) + 0x17c))();
      (**(code **)(**(int **)(DAT_027aa6d4 + 0x5d4) + 0x74))
                (*(int **)(DAT_027aa6d4 + 0x5d4),0 < iVar2);
      iVar2 = *(int *)(param_1 + 0x5d8);
      *(undefined4 *)(*(int *)(iVar2 + 0x294) + 0xc) = 1;
      (**(code **)(**(int **)(param_1 + 0x4c8) + 0x74))(*(int **)(param_1 + 0x4c8),&local_24);
      TFR_AsPersonelYetki_SetSelectedRights(iVar2,local_24);
      *(undefined4 *)(*(int *)(*(int *)(param_1 + 0x5d8) + 0x294) + 0xc) = 0;
      goto LAB_0256b4c9;
    }
  }
  iVar2 = *(int *)(param_1 + 0x5d8);
  *(undefined4 *)(*(int *)(iVar2 + 0x294) + 0xc) = 1;
  TFR_AsPersonelYetki_SetSelectedRights(iVar2,0);
  *(undefined4 *)(*(int *)(*(int *)(param_1 + 0x5d8) + 0x294) + 0xc) = 0;
  TDataSet_Close(*(undefined4 *)(param_1 + 0x55c));
  (**(code **)(**(int **)(param_1 + 0x5d0) + 0x74))(*(int **)(param_1 + 0x5d0),0);
  (**(code **)(**(int **)(param_1 + 0x5d4) + 0x74))(*(int **)(param_1 + 0x5d4),0);
LAB_0256b4c9:
  TK_PersonelYetkiF_YilDataSetAc(param_1);
  TK_PersonelYetkiF_PersonelEkYetkiAktar(param_1);
  puVar1 = puStack_30;
  *in_FS_OFFSET = uStack_38;
  puStack_30 = &LAB_0256b501;
  puStack_34 = (undefined *)0x256b4f1;
  System__LStrArrayClr(&local_24,3,puVar1);
  puStack_34 = (undefined *)0x256b4f9;
  System__LStrClr(&local_8);
  return;
}

