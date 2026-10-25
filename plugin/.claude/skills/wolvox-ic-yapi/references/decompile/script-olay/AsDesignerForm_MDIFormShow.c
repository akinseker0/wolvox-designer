// FUN_010e9ae8  entry=010e9ae8  body=111 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_010e9ae8(undefined4 param_1)

{
  HWND hWnd;
  BOOL BVar1;
  WPARAM WVar2;
  LPARAM LVar3;
  
  if (*(int *)(*(int *)PTR_DAT_026cf3f4 + 0x44) != 0) {
    hWnd = (HWND)FUN_00504f98(param_1);
    BVar1 = IsIconic(hWnd);
    if (BVar1 == 0) {
      LVar3 = 0;
      WVar2 = FUN_00504f98(param_1);
      PostMessageW(*(HWND *)(*(int *)(*(int *)PTR_DAT_026cf3f4 + 0x44) + 0x37c),0x222,WVar2,LVar3);
    }
    else {
      LVar3 = 0;
      WVar2 = FUN_00504f98(param_1);
      PostMessageW(*(HWND *)(*(int *)(*(int *)PTR_DAT_026cf3f4 + 0x44) + 0x37c),0x223,WVar2,LVar3);
    }
  }
  return;
}

