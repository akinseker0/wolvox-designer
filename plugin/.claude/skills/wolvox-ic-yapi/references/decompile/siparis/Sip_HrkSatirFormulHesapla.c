// K_SiparisU_HrkSatirFormulHesapla  entry=025107f0  body=108 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25107f0  K_SiparisU.HrkSatirFormulHesapla
//   0x251f4b8  K_SiparisU.TK_SiparisF.SetSHHrkFormul
//   0x11879a0  AsDBEvaluator.TAsDBEvaluator.Calc



bool K_SiparisU_HrkSatirFormulHesapla(void)

{
  int iVar1;
  int in_stack_00000004;
  
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xf2c) + 0x34) = 0;
  *(undefined1 *)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0x1064) + 0x34) = 1;
  TK_SiparisF_SetSHHrkFormul(*(undefined4 *)(in_stack_00000004 + -4));
  iVar1 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -4) + 0x1244) + 0x14))();
  if (0 < iVar1) {
    TAsDBEvaluator_Calc(*(undefined4 *)(*(int *)(in_stack_00000004 + -4) + 0x1064));
  }
  iVar1 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -4) + 0x1244) + 0x14))();
  return 0 < iVar1;
}

