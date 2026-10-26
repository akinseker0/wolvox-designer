// K_TeklifU_HrkSatirFormulHesapla  entry=01d2f788  body=108 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d2f788  K_TeklifU.HrkSatirFormulHesapla
//   0x1d34b1c  K_TeklifU.TK_TeklifF.SetTHHrkFormul
//   0x11879a0  AsDBEvaluator.TAsDBEvaluator.Calc



bool K_TeklifU_HrkSatirFormulHesapla(void)

{
  int iVar1;
  int in_stack_00000004;
  
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xe94) + 0x34) = 0;
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xef4) + 0x34) = 1;
  TK_TeklifF_SetTHHrkFormul(*(undefined4 *)(in_stack_00000004 + -4));
  iVar1 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -4) + 0xffc) + 0x14))();
  if (0 < iVar1) {
    TAsDBEvaluator_Calc(*(undefined4 *)(*(int *)(in_stack_00000004 + -4) + 0xef4));
  }
  iVar1 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -4) + 0xffc) + 0x14))();
  return 0 < iVar1;
}

