// FSqlRa_FiltreCustomizeExecute  entry=0165f8d8  body=61 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x16611b0  F_SqlRaporFormU.TF_SqlRaporFormF.AsGenel
//   0x17b23ec  AsGenelU.TAsGenelCmp.AsFiltreCompCustomized
//   0xf12614  AsProjeGenelForm.TAsProjeGenelForm.ExecuteFiltreCustomizeForm



void FSqlRa_FiltreCustomizeExecute(int param_1)

{
  char cVar1;
  undefined4 uVar2;
  
  if (*(int *)(*(int *)PTR_DAT_026cea20 + 0xb8) != 0) {
    uVar2 = TF_SqlRaporFormF_AsGenel(param_1);
    cVar1 = TAsGenelCmp_AsFiltreCompCustomized(uVar2,*(undefined4 *)(param_1 + 0x290));
    if (cVar1 != '\0') {
      TAsProjeGenelForm_ExecuteFiltreCustomizeForm(*(undefined4 *)(*(int *)PTR_DAT_026cea20 + 0xb8));
    }
  }
  return;
}

