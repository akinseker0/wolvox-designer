// KTaks_DurumAyarla  entry=01be542c  body=83 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xc5e1b0  acDBTextFX.TsDBTextFX.SetDataSource



void KTaks_DurumAyarla(int param_1,int param_2)

{
  *(int *)(param_1 + 0x520) = param_2;
  TsDBTextFX_SetDataSource(*(undefined4 *)(param_1 + 0x3e0),*(undefined4 *)(param_2 + 0x45c));
  TsDBTextFX_SetDataSource(*(undefined4 *)(param_1 + 0x3e4),*(undefined4 *)(param_2 + 0x45c));
  TsDBTextFX_SetDataSource(*(undefined4 *)(param_1 + 1000),*(undefined4 *)(param_2 + 0x45c));
  TsDBTextFX_SetDataSource(*(undefined4 *)(param_1 + 0x3ec),*(undefined4 *)(param_2 + 0x45c));
  return;
}

