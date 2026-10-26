// TF_GunSonuRaporu2F_PersonelListesiDuzenle  entry=02332cdc  body=493 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2332cdc  F_GunSonuRaporu2U.TF_GunSonuRaporu2F.PersonelListesiDuzenle
//   0x40867c  System.@LStrAddRef
//   0x41c4b4  SysUtils.QuotedStr
//   0x409848  System.@UStrCatN
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x617e34  DB.TDataSet.Append
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409764  System.@UStrCat3
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x6178cc  DB.TDataSet.First
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x2332f7c  "ADI"



void TF_GunSonuRaporu2F_PersonelListesiDuzenle(int param_1,undefined4 param_2)

{
  int iVar1;
  int *piVar2;
  int iVar3;
  undefined4 uVar4;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  undefined1 *puVar5;
  undefined *puVar6;
  wchar_t *pwVar7;
  undefined *puVar8;
  wchar_t *local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined *local_20;
  undefined1 *local_1c;
  int local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_10 = 5;
  do {
    local_10 = local_10 + -1;
  } while (local_10 != 0);
  local_1c = (undefined1 *)0x2332cfb;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  local_20 = &DAT_02332ec9;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  *(undefined4 *)(*(int *)(param_1 + 0x514) + 0xc) = 1;
  local_28 = 0;
  local_2c = 0;
  local_30 = L"SELECT * FROM CARI WHERE ";
  puVar8 = &DAT_02332f24;
  uVar4 = local_8;
  local_1c = &stack0xfffffffc;
  SysUtils_QuotedStr(&DAT_02332f34,&local_10);
  pwVar7 = L" ORDER BY ADI,SOYADI";
  iVar1 = local_10;
  System__UStrCatN(&local_c,5);
  iVar1 = TAsGenelCmp_QueryCreate(*(undefined4 *)PTR_DAT_026cdad8,
                       *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),local_c,pwVar7,iVar1,puVar8,
                       uVar4);
  while (*(char *)(iVar1 + 0xa5) == '\0') {
    TDataSet_Append(*(undefined4 *)(param_1 + 0x514));
    piVar2 = (int *)TDataSet_FieldByName(iVar1,&DAT_02332f7c);
    (**(code **)(*piVar2 + 0x74))(piVar2,&stack0xffffffe8);
    puVar6 = &DAT_02332f90;
    uVar4 = unaff_ESI;
    piVar2 = (int *)TDataSet_FieldByName(iVar1,L"SOYADI");
    (**(code **)(*piVar2 + 0x74))(piVar2,&local_1c,*piVar2,puVar6,uVar4);
    puVar5 = local_1c;
    System__UStrCatN(&stack0xffffffec,3);
    iVar3 = **(int **)(param_1 + 0x520);
    (**(code **)(iVar3 + 0xe4))(*(int **)(param_1 + 0x520),unaff_EBX,iVar3,puVar5);
    piVar2 = (int *)TDataSet_FieldByName(iVar1,L"BLKODU");
    (**(code **)(*piVar2 + 0x74))(piVar2,&local_24);
    System__UStrCat3(&local_20,L"PAZARLAMACI_",local_24);
    (**(code **)(**(int **)(param_1 + 0x51c) + 0xe4))(*(int **)(param_1 + 0x51c),local_20);
    (**(code **)(**(int **)(param_1 + 0x514) + 0x2a4))();
    (**(code **)(**(int **)(param_1 + 0x51c) + 0x74))(*(int **)(param_1 + 0x51c),&local_28);
    piVar2 = *(int **)(*(int *)(param_1 + 0x508) + 0x2ac);
    iVar3 = (**(code **)(*piVar2 + 0x54))(piVar2,local_28);
    if (iVar3 == -1) {
      (**(code **)(**(int **)(param_1 + 0x51c) + 0x74))(*(int **)(param_1 + 0x51c),&local_2c);
      piVar2 = *(int **)(*(int *)(param_1 + 0x508) + 0x2ac);
      (**(code **)(*piVar2 + 0x38))(piVar2,local_2c);
    }
    TDataSet_Next(iVar1);
  }
  TObject_Free(iVar1);
  TDataSet_First(*(undefined4 *)(param_1 + 0x514));
  (**(code **)(**(int **)(param_1 + 0x51c) + 0x74))(*(int **)(param_1 + 0x51c),&local_30);
  piVar2 = *(int **)(param_1 + 0x508);
  uVar4 = (**(code **)(*(int *)piVar2[0xab] + 0x54))((int *)piVar2[0xab],local_30);
  (**(code **)(*piVar2 + 0xf0))(piVar2,uVar4);
  *(undefined4 *)(*(int *)(param_1 + 0x514) + 0xc) = 0;
  *in_FS_OFFSET = pwVar7;
  System__LStrArrayClr(&local_30,0xb,puVar8,&LAB_02332ed0);
  return;
}

