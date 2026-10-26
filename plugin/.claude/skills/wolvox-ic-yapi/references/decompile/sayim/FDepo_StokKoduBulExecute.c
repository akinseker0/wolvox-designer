// FDepo_StokKoduBulExecute  entry=0222b578  body=49 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x406c28  System.@IsClass
//   0x25f8220  DmGenelU.StokBulAktar



void FDepo_StokKoduBulExecute(int param_1,undefined4 param_2)

{
  char cVar1;
  
  cVar1 = System__IsClass(param_2,&PTR_FUN_004f38d0);
  if (cVar1 == '\0') {
    param_2 = *(undefined4 *)(param_1 + 0x518);
  }
  DmGenelU_StokBulAktar(param_2,0,1,0,0);
  return;
}

