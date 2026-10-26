// K_MRPEmirleriU_FasonMaliyetiAl  entry=01c4c508  body=132 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1c4c508  K_MRPEmirleriU.FasonMaliyetiAl
//   0x1c56c40  K_MRPEmirleriU.TK_MRPEmirleriF.GetFasonMaliyet
//   0x25fd6f0  DmGenelU.BirimleCarpBol



void K_MRPEmirleriU_FasonMaliyetiAl(void)

{
  undefined4 uVar1;
  undefined4 uVar2;
  int in_stack_00000004;
  undefined4 uVar3;
  
  uVar3 = 1;
  uVar1 = (**(code **)(**(int **)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xb20) + 0x464) + 0x68
                      ))();
  uVar2 = (**(code **)(**(int **)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xb20) + 0x4b0) + 0x68
                      ))();
  TK_MRPEmirleriF_GetFasonMaliyet(*(undefined4 *)(in_stack_00000004 + -4),uVar2,uVar1,uVar3);
  (**(code **)(**(int **)(*(int *)(*(int *)(in_stack_00000004 + -4) + 0xb20) + 0x4bc) + 0x5c))();
  DmGenelU_BirimleCarpBol(0);
  return;
}

