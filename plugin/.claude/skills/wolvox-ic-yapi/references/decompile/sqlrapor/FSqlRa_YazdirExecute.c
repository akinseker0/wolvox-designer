// FSqlRa_YazdirExecute  entry=0165f858  body=38 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x16611b0  F_SqlRaporFormU.TF_SqlRaporFormF.AsGenel
//   0x17b59b0  AsGenelU.TAsGenelCmp.SendDropdownMsg



void FSqlRa_YazdirExecute(int param_1)

{
  undefined4 uVar1;
  
  if (*(char *)(*(int *)(param_1 + 0x41c) + 0x86) != '\0') {
    uVar1 = TF_SqlRaporFormF_AsGenel(param_1);
    TAsGenelCmp_SendDropdownMsg(uVar1,*(undefined4 *)(param_1 + 0x418));
  }
  return;
}

