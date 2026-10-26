// Tek_KapatExecute  entry=01d3406c  body=40 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x16bc7ec  AsDBSearchPanel.TAsDBSearchPanel.Showing
//   0x16ba988  AsDBSearchPanel.TAsDBSearchPanel.Close
//   0x4dbae8  Forms.TCustomForm.Close



void Tek_KapatExecute(int param_1)

{
  char cVar1;
  
  cVar1 = TAsDBSearchPanel_Showing(*(undefined4 *)(param_1 + 0xdac));
  if (cVar1 != '\0') {
    TAsDBSearchPanel_Close(*(undefined4 *)(param_1 + 0xdac));
    return;
  }
  TCustomForm_Close(param_1);
  return;
}

