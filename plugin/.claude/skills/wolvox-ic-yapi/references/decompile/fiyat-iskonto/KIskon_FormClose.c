// KIskon_FormClose  entry=021f4cd4  body=65 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17a3db4  AsGenelU.TAsGenelCmp.FormClose_DsKontrol
//   0xc68f44  JvBalloonHint.TJvBalloonHint.CancelHint



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void KIskon_FormClose(int param_1,undefined4 param_2,undefined1 *param_3)

{
  char cVar1;
  
  cVar1 = TAsGenelCmp_FormClose_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3d8));
  if (cVar1 == '\0') {
    *param_3 = 0;
    return;
  }
  *param_3 = 2;
  _DAT_027aa228 = 0;
  TJvBalloonHint_CancelHint(*(undefined4 *)(*(int *)PTR_DAT_026d0c60 + 0x3b0));
  return;
}

