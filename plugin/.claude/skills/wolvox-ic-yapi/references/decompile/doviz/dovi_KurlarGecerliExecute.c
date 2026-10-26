// TK_DovizKurGirisiF_KurlarGecerliExecute  entry=01a7e718  body=50 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a7e718  K_DovizKurGirisiU.TK_DovizKurGirisiF.KurlarGecerliExecute
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x4dbae8  Forms.TCustomForm.Close



void TK_DovizKurGirisiF_KurlarGecerliExecute(int param_1)

{
  char cVar1;
  
  cVar1 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x43c),0);
  if (cVar1 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x43c) + 0x2a4))();
  }
  TCustomForm_Close(param_1);
  return;
}

