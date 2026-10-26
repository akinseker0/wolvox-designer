// AsEFatura_WolvoxU_GetTplIskontoOran  entry=018b9388  body=78 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b9388  AsEFatura_WolvoxU.GetTplIskontoOran
//   0x18b9240  AsEFatura_WolvoxU.GetIskontoValue



void AsEFatura_WolvoxU_GetTplIskontoOran(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  undefined **ppuVar1;
  undefined **ppuVar2;
  int iVar3;
  
  iVar3 = 5;
  ppuVar1 = &PTR_u_ISK_KUL_CARI_026cb714;
  ppuVar2 = &PTR_u_ISK_ORAN_CARI_026cb728;
  do {
    AsEFatura_WolvoxU_GetIskontoValue(*ppuVar1,*ppuVar2,param_3);
    ppuVar2 = ppuVar2 + 1;
    ppuVar1 = ppuVar1 + 1;
    iVar3 = iVar3 + -1;
    param_3 = param_4;
  } while (iVar3 != 0);
  return;
}

