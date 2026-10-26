// F_GunSonuRaporuU_SartEkle  entry=023a610c  body=585 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x23a610c  F_GunSonuRaporuU.SartEkle
//   0x40867c  System.@LStrAddRef
//   0x41ff84  SysUtils.Format
//   0xc9cacc  AsFiltreEdit.TAsFiltreDateEdit.GetFilterCode
//   0x4096a4  System.@UStrCat
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x4fbf90  Controls.TControl.GetText
//   0x17b8a28  AsGenelU.TAsGenelCmp.SQLFiltreKodOlustur
//   0x409764  System.@UStrCat3
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr



/* WARNING: Removing unreachable block (ram,0x023a62a2) */
/* WARNING: Removing unreachable block (ram,0x023a62f2) */
/* WARNING: Removing unreachable block (ram,0x023a62e6) */
/* WARNING: Removing unreachable block (ram,0x023a62fd) */

void F_GunSonuRaporuU_SartEkle(undefined4 *param_1,undefined4 *param_2,undefined4 param_3,int param_4)

{
  undefined4 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 unaff_EBX;
  int *in_FS_OFFSET;
  undefined1 local_50 [4];
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  undefined4 *local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 *local_34;
  undefined4 *local_30;
  undefined4 *local_2c;
  undefined4 *local_28;
  undefined4 *local_24;
  undefined *local_20;
  undefined1 *local_1c;
  
  iVar3 = 9;
  do {
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  LOCK();
  UNLOCK();
  local_1c = (undefined1 *)0x23a6132;
  System__LStrAddRef(param_1);
  local_1c = (undefined1 *)0x23a613a;
  System__LStrAddRef(param_2);
  local_1c = (undefined1 *)0x23a6142;
  System__LStrAddRef(0);
  local_20 = &DAT_023a6355;
  local_24 = (undefined4 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_24;
  local_28 = (undefined4 *)0x23a6164;
  local_1c = &stack0xfffffffc;
  iVar3 = (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x57c) + 0xec))();
  if (iVar3 == 0) {
    local_28 = (undefined4 *)CONCAT31((int3)((uint)&stack0xffffffec >> 8),0x11);
    local_20 = (undefined *)CONCAT31(local_20._1_3_,0x11);
    local_2c = (undefined4 *)0x23a6192;
    local_24 = param_1;
    SysUtils_Format(L"COALESCE(%sKAYIT_TARIHI, %sTARIHI)",&local_2c,1);
  }
  else {
    local_28 = (undefined4 *)&stack0xffffffec;
    local_30 = (undefined4 *)CONCAT31(local_30._1_3_,0x11);
    local_2c = (undefined4 *)0x23a61b1;
    local_34 = param_1;
    SysUtils_Format(L"%sTARIHI",&local_34,0);
  }
  local_28 = &local_38;
  local_2c = (undefined4 *)0x23a61cb;
  TAsFiltreDateEdit_GetFilterCode(*(undefined4 *)(*(int *)(param_4 + -4) + 0x3f4),unaff_EBX,0);
  local_2c = &local_38;
  local_30 = &local_3c;
  local_34 = (undefined4 *)0x23a61e9;
  TAsFiltreDateEdit_GetFilterCode(*(undefined4 *)(*(int *)(param_4 + -4) + 0x3f8),unaff_EBX,0);
  puVar1 = local_30;
  local_30 = (undefined4 *)0x23a61f2;
  System__UStrCat(puVar1,local_3c);
  local_30 = (undefined4 *)local_38;
  local_34 = (undefined4 *)0x23a6207;
  piVar2 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(*(int *)(param_4 + -4) + 0x3b4));
  puVar1 = local_30;
  local_30 = (undefined4 *)0x23a620d;
  (**(code **)(*piVar2 + 0x38))(piVar2,puVar1);
  local_30 = (undefined4 *)0x23a6221;
  iVar3 = (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x4cc) + 0xec))();
  if ((0 < iVar3) && (param_2 != (undefined4 *)0x0)) {
    local_30 = &local_40;
    local_34 = &local_48;
    local_38 = 0x23a6247;
    TControl_GetText(*(undefined4 *)(*(int *)(param_4 + -4) + 0x4cc),&local_4c);
    local_38 = 0x23a6258;
    TAsGenelCmp_SQLFiltreKodOlustur(*(undefined4 *)PTR_DAT_026cdad8,local_4c,0);
    local_38 = 0x23a6268;
    System__UStrCat3(&local_44,L" AND %sKAYDEDEN",local_48);
    local_30 = (undefined4 *)CONCAT31(local_30._1_3_,0x11);
    local_38 = 0x23a6281;
    local_34 = param_2;
    SysUtils_Format(local_44,&local_34,0);
    local_34 = local_40;
    local_38 = 0x23a6296;
    piVar2 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(*(int *)(param_4 + -4) + 0x3b4));
    puVar1 = local_34;
    local_34 = (undefined4 *)0x23a629c;
    (**(code **)(*piVar2 + 0x38))(piVar2,puVar1);
  }
  puVar1 = local_24;
  *in_FS_OFFSET = (int)local_2c;
  local_24 = (undefined4 *)&LAB_023a635c;
  local_28 = (undefined4 *)0x23a6332;
  System__LStrClr(local_50,local_2c,puVar1);
  local_28 = (undefined4 *)0x23a633a;
  System__LStrClr(&local_4c);
  local_28 = (undefined4 *)0x23a6347;
  System__LStrArrayClr(&local_48,5);
  local_28 = (undefined4 *)0x23a6354;
  System__LStrArrayClr(&local_1c,6);
  return;
}

