// TK_KasaHrkF_GetKasaHrSubeKodu  entry=019fa7d8  body=180 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19fa7d8  K_KasaHrkU.TK_KasaHrkF.GetKasaHrSubeKodu
//   0x43a5cc  Variants.@VarFromUStr
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x439a8c  Variants.@VarToUStr
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray



void TK_KasaHrkF_GetKasaHrSubeKodu(int param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  int iVar2;
  int *in_FS_OFFSET;
  undefined4 local_30;
  undefined1 *local_2c;
  int *local_28;
  int local_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  
  puStack_1c = &stack0xfffffffc;
  iVar2 = 5;
  do {
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  puStack_20 = &DAT_019fa88c;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_24;
  local_28 = (int *)0x19fa806;
  Variants__VarFromUStr(&local_24,0);
  local_28 = &local_24;
  local_2c = (undefined1 *)0x0;
  local_30 = 0;
  (**(code **)(**(int **)(param_1 + 0x4ec) + 0x74))(*(int **)(param_1 + 0x4ec),&local_30);
  SysUtils_QuotedStr(local_30,&local_2c);
  System__UStrCat3(&local_28,L"SELECT SUBE_KODU FROM KASA WHERE KASA_ADI=",local_2c);
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
               local_28);
  Variants__VarToUStr(param_2,&stack0xffffffec);
  puVar1 = local_2c;
  *in_FS_OFFSET = (int)&stack0xffffffec;
  local_2c = &LAB_019fa893;
  local_30 = 0x19fa878;
  System__LStrArrayClr(&local_30,3,puVar1);
  local_30 = 0x19fa88b;
  System__FinalizeArray(&local_24,&DAT_00401304,2);
  return;
}

