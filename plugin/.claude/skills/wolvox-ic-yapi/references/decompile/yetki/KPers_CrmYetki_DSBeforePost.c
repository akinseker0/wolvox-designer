// KPers_CrmYetki_DSBeforePost  entry=0256c5f0  body=29 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17affe8  AsGenelU.TAsGenelCmp.NewKoduField



void KPers_CrmYetki_DSBeforePost(int param_1)

{
  TAsGenelCmp_NewKoduField(*(undefined4 *)(param_1 + 0x600),*(undefined4 *)(param_1 + 0x608),
               *(undefined4 *)(param_1 + 0x59c),L"CRM_YETKI_GEN");
  return;
}

