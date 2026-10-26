// TK_BasitUretimF_MaliyetHesapla  entry=01b0bcc0  body=40 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b0bcc0  K_BasitUretimU.TK_BasitUretimF.MaliyetHesapla
//   0x1796a40  AsGenelU.TAsGenelCmp.ControlExitMessage
//   0x26180c0  DmGenelU.CalcCostBstUretimNormal



void TK_BasitUretimF_MaliyetHesapla(int param_1)

{
  TAsGenelCmp_ControlExitMessage(*(undefined4 *)PTR_DAT_026cdad8);
  DmGenelU_CalcCostBstUretimNormal(*(undefined4 *)(param_1 + 0x610),*(undefined4 *)(param_1 + 0x654),
               *(undefined4 *)(param_1 + 0x71c));
  return;
}

