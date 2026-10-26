// AsEFatura_WolvoxU_GetEfaturaTipi  entry=018b93d8  body=324 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b93d8  AsEFatura_WolvoxU.GetEfaturaTipi
//   0x40867c  System.@LStrAddRef
//   0x409a08  System.@UStrEqual
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x18b95b4  "SGK"



void AsEFatura_WolvoxU_GetEfaturaTipi(undefined4 param_1)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = (undefined1 *)0x18b93e8;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_14 = &DAT_018b951c;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puStack_10 = &stack0xfffffffc;
  System__UStrEqual(local_8,L"SATIS");
  System__UStrEqual(local_8,L"TEVKIFAT");
  System__UStrEqual(local_8,L"ISTISNA");
  System__UStrEqual(local_8,L"IHRACKAYITLI");
  System__UStrEqual(local_8,&DAT_018b95b4);
  System__UStrEqual(local_8,L"IADE");
  System__UStrEqual(local_8,L"OZELMATRAH");
  System__UStrEqual(local_8,L"TEVKIFATIADE");
  System__UStrEqual(local_8,L"TEKNOLOJIDESTEK");
  System__UStrEqual(local_8,L"SARJ");
  System__UStrEqual(local_8,L"SARJANLIK");
  System__UStrEqual(local_8,L"YTBSATIS");
  System__UStrEqual(local_8,L"YTBISTISNA");
  System__UStrEqual(local_8,L"YTBIADE");
  System__UStrEqual(local_8,L"YTBTEVKIFAT");
  System__UStrEqual(local_8,L"YTBTEVKIFATIADE");
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_018b9523;
  puStack_14 = (undefined *)0x18b951b;
  System__LStrClr(&local_8,uStack_18,puVar1);
  return;
}

