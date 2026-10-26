// KYevmi_FormClose  entry=0246f0d0  body=33 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xc68f44  JvBalloonHint.TJvBalloonHint.CancelHint



void KYevmi_FormClose(undefined4 param_1,undefined4 param_2,undefined1 *param_3)

{
  TJvBalloonHint_CancelHint(*(undefined4 *)(*(int *)PTR_DAT_026d0c60 + 0x3b0));
  *param_3 = 2;
  DAT_027aa634 = 0;
  return;
}

