// KStok_WMLokasyonNext  entry=01deaf78  body=66 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17b3628  AsGenelU.TAsGenelCmp.AsDelay
//   0x617be8  DB.TDataSet.Next
//   0x1de9e58  K_StokDepoSayimiU.TK_StokDepoSayimiF.ActLokasyonExecute



void KStok_WMLokasyonNext(int param_1)

{
  int iVar1;
  
  iVar1 = *(int *)PTR_DAT_026cd5a8;
  while (iVar1 != 0) {
    TAsGenelCmp_AsDelay(*(undefined4 *)PTR_DAT_026cdad8,10);
    iVar1 = *(int *)PTR_DAT_026cd5a8;
  }
  TDataSet_Next(*(undefined4 *)(param_1 + 0x454));
  TK_StokDepoSayimiF_ActLokasyonExecute(param_1,*(undefined4 *)(param_1 + 0x650));
  return;
}

