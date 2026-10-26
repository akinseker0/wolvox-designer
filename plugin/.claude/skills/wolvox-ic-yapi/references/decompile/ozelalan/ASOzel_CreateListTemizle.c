// ASOzel_CreateListTemizle  entry=01651938  body=57 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x450c58  Classes.TList.Get
//   0x406a0c  System.TObject.Free



void ASOzel_CreateListTemizle(int param_1)

{
  int iVar1;
  
  iVar1 = *(int *)(*(int *)(param_1 + 0x3b8) + 8) + -1;
  if (-1 < iVar1) {
    do {
      TList_Get(*(undefined4 *)(param_1 + 0x3b8),iVar1);
      TObject_Free();
      iVar1 = iVar1 + -1;
    } while (iVar1 != -1);
  }
  (**(code **)(**(int **)(param_1 + 0x3b8) + 8))();
  return;
}

