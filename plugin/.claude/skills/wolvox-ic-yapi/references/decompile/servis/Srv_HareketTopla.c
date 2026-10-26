// TK_ServisF_HareketTopla  entry=01e83f9c  body=57 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e83f9c  K_ServisU.TK_ServisF.HareketTopla
//   0x1e98f28  D_ServisU.TD_Servis.FisHareketIslemleri
//   0x1e994dc  D_ServisU.TD_Servis.FisHareketTopla



void TK_ServisF_HareketTopla(int param_1,undefined4 param_2)

{
  if ((char)param_2 == '\0') {
    *(undefined1 *)(param_1 + 0x1282) = 1;
    TD_Servis_FisHareketIslemleri(*(undefined4 *)PTR_DAT_026cde8c,param_1);
    *(undefined1 *)(param_1 + 0x1282) = 0;
  }
  TD_Servis_FisHareketTopla(*(undefined4 *)PTR_DAT_026cde8c,param_1,param_2);
  return;
}

