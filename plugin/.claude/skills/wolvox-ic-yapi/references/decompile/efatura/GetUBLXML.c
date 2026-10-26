// TAsEFatura_Wolvox_GetUBLXML  entry=018c901c  body=37 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18c901c  AsEFatura_WolvoxU.TAsEFatura_Wolvox.GetUBLXML
//   0x13224bc  AsUBL.TAsUBL.XMLHazirla
//   0x130fb74  AsUBL.TAsUBL.GetXML



void TAsEFatura_Wolvox_GetUBLXML(int param_1,undefined4 param_2)

{
  if (*(int *)(param_1 + 0x11c) != 0) {
    TAsUBL_XMLHazirla();
    TAsUBL_GetXML(*(undefined4 *)(param_1 + 0x11c),param_2);
  }
  return;
}

