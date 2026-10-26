// KGMTop_FormClose  entry=02427894  body=34 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xc68f44  JvBalloonHint.TJvBalloonHint.CancelHint
//   0x406a0c  System.TObject.Free



void KGMTop_FormClose(int param_1)

{
  TJvBalloonHint_CancelHint(*(undefined4 *)(*(int *)PTR_DAT_026d0c60 + 0x3b0));
  TObject_Free(*(undefined4 *)(param_1 + 0x3d4));
  return;
}

