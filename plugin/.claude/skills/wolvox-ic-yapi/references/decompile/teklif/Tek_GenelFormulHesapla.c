// K_TeklifU_GenelFormulHesapla  entry=01d2f7f4  body=75 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d2f7f4  K_TeklifU.GenelFormulHesapla
//   0x11879a0  AsDBEvaluator.TAsDBEvaluator.Calc



void K_TeklifU_GenelFormulHesapla(void)

{
  int iVar1;
  int in_stack_00000004;
  
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xe94) + 0x34) = 1;
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xef4) + 0x34) = 0;
  iVar1 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -4) + 0xff8) + 0x14))();
  if (0 < iVar1) {
    TAsDBEvaluator_Calc(*(undefined4 *)(*(int *)(in_stack_00000004 + -4) + 0xe94));
  }
  return;
}

