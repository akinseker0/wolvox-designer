// TF_Fin_Banka_Import_FindBankaHesap  entry=020982ac  body=313 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x20982ac  F_Fin_BankaImportU.TF_Fin_Banka_Import.FindBankaHesap
//   0x2097cec  F_Fin_BankaImportU.TF_Fin_Banka_Import.DovizKontrol
//   0x24ed260  Genel.FormGosterModal
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x406a0c  System.TObject.Free
//   0x407e34  System.@LStrClr



void TF_Fin_Banka_Import_FindBankaHesap(undefined4 param_1)

{
  int *piVar1;
  undefined1 *puVar2;
  undefined4 uVar3;
  undefined4 *in_FS_OFFSET;
  bool bVar4;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 uStack_c;
  int local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  uStack_c = 0;
  local_10 = 0;
  puStack_1c = &DAT_020983ec;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_24 = (undefined1 *)0x20982d2;
  TF_Fin_Banka_Import_DovizKontrol(param_1,1,&local_8);
  puVar2 = puStack_18;
  if (local_8 != 0) {
    puStack_28 = &DAT_020983c3;
    uStack_2c = *in_FS_OFFSET;
    *in_FS_OFFSET = &uStack_2c;
    puStack_24 = &stack0xfffffffc;
    Genel_FormGosterModal(&PTR_FUN_01ad1d08,PTR_DAT_026cde90,0,0,0xffffffff,0);
    *(undefined4 *)(*(int *)PTR_DAT_026cde90 + 0x458) = 1;
    piVar1 = *(int **)(*(int *)PTR_DAT_026cde90 + 0x424);
    uVar3 = (**(code **)(*(int *)piVar1[0xab] + 0x54))((int *)piVar1[0xab],local_8);
    (**(code **)(*piVar1 + 0xf0))(piVar1,uVar3);
    (**(code **)(**(int **)(*(int *)PTR_DAT_026cde90 + 0x424) + 0x74))
              (*(int **)(*(int *)PTR_DAT_026cde90 + 0x424),0);
    SysUtils_QuotedStr(local_8,&local_10);
    System__UStrCat3(*(int *)PTR_DAT_026cde90 + 0x454,L" AND HESAP_TURU=",local_10);
    (**(code **)(**(int **)PTR_DAT_026cde90 + 0x110))();
    if (*(int *)(PTR_DAT_026cd740 + 4) == 0) {
      bVar4 = *(int *)PTR_DAT_026cd740 != 0;
    }
    else {
      bVar4 = 0 < *(int *)(PTR_DAT_026cd740 + 4);
    }
    uStack_c = CONCAT13(bVar4,(undefined3)uStack_c);
    *in_FS_OFFSET = uStack_2c;
    puStack_24 = (undefined1 *)0x20983ce;
    uVar3 = *(undefined4 *)PTR_DAT_026cde90;
    *(undefined4 *)PTR_DAT_026cde90 = 0;
    puStack_28 = (undefined *)0x20983c2;
    TObject_Free(uVar3);
    return;
  }
  uStack_c = uStack_c & 0xffffff;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_020983f3;
  puStack_1c = (undefined *)0x20983e3;
  System__LStrClr(&local_10,uStack_20,puVar2);
  puStack_1c = (undefined *)0x20983eb;
  System__LStrClr(&local_8);
  return;
}

