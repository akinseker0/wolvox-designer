// KCrmU_GridTitleSort  entry=01d9b8e8  body=94 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409280  System.@UStrAsg
//   0x4096a4  System.@UStrCat
//   0x1da0e2c  K_CrmU.TK_CrmF.FiltreleAExecute
// --- Referans verilen string'ler ---
//   0x1d9b954  " DESC"



void KCrmU_GridTitleSort(int param_1,int param_2)

{
  *(byte *)(param_1 + 0x1990) = *(byte *)(param_1 + 0x1990) ^ 1;
  if (*(char *)(param_2 + 0x46) == '\0') {
    System__UStrAsg(param_1 + 0x198c,*(undefined4 *)(param_2 + 0x3c));
    if (*(char *)(param_1 + 0x1990) == '\0') {
      System__UStrCat(param_1 + 0x198c,&UNK_01d9b954);
    }
    TK_CrmF_FiltreleAExecute(param_1,param_1);
    return;
  }
  System__UStrAsg(param_1 + 0x198c,0);
  return;
}

