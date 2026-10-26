// madCrypt_SwapDword  entry=007ddc20  body=44 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7ddc20  madCrypt.SwapDword



uint madCrypt_SwapDword(uint param_1)

{
  return param_1 >> 0x18 | param_1 >> 8 & 0xff00 | (param_1 & 0xff00) << 8 | param_1 << 0x18;
}

