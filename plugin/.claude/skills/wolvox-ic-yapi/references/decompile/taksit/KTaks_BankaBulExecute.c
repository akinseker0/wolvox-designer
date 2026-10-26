// KTaks_BankaBulExecute  entry=01beb784  body=18 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1becddc  K_TaksitOdeU.TK_TaksitOdeF.EditBANKABtnClick



void KTaks_BankaBulExecute(int param_1)

{
  if (*(char *)(*(int *)(param_1 + 0x650) + 0x59) != '\0') {
    TK_TaksitOdeF_EditBANKABtnClick();
  }
  return;
}

