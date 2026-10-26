// D_C_GetTahsilTipi  entry=01bb9d7c  body=61 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409280  System.@UStrAsg
//   0x1bb9d3c  D_CekSenU.GetEvrakTuru
// --- Referans verilen string'ler ---
//   0x1bb9dc8  "tahsili"



void D_C_GetTahsilTipi(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  int iVar1;
  
  System__UStrAsg(param_1,0);
  iVar1 = D_CekSenU_GetEvrakTuru();
  if (iVar1 - 1U < 2) {
    System__UStrAsg(param_1,&UNK_01bb9dc8,param_4);
    return;
  }
  System__UStrAsg(param_1,L"tediyesi",param_4);
  return;
}

