// K_K_TransferObjAyar  entry=019fc3a4  body=58 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void K_K_TransferObjAyar(int param_1)

{
  int iVar1;
  int extraout_EDX;
  
  iVar1 = (**(code **)(**(int **)(param_1 + 0x504) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar1 == 0) {
LAB_019fc3cf:
      (**(code **)(**(int **)(param_1 + 0x54c) + 0x74))(*(int **)(param_1 + 0x54c),1);
      return;
    }
  }
  else if (extraout_EDX < 1) goto LAB_019fc3cf;
  (**(code **)(**(int **)(param_1 + 0x54c) + 0x74))(*(int **)(param_1 + 0x54c),0);
  return;
}

