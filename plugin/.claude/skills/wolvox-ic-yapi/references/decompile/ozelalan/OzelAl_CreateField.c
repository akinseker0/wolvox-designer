// OzelAl_CreateField  entry=0164f2e8  body=150 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x407e34  System.@LStrClr



void OzelAl_CreateField(int param_1)

{
  int *piVar1;
  int iVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 *puVar4;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_20 = &stack0xfffffffc;
  puVar4 = &stack0xfffffffc;
  uStack_10 = 0;
  puStack_24 = &UNK_0164f37e;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  uStack_c = *(undefined4 *)(param_1 + 0x410);
  iStack_8 = param_1;
  OzelAl_CreateNewField(*(undefined4 *)(param_1 + 0x498));
  piVar1 = *(int **)(*(int *)(iStack_8 + 0x4a8) + 0x3ac);
  iVar2 = *piVar1;
  iVar2 = (**(code **)(iVar2 + 0x14))(piVar1,iVar2,puVar4);
  if (-1 < iVar2 + -1) {
    iVar3 = 0;
    do {
      piVar1 = *(int **)(*(int *)(iStack_8 + 0x4a8) + 0x3ac);
      (**(code **)(*piVar1 + 0xc))(piVar1,iVar3,&uStack_10,&stack0xfffffffc);
      OzelAl_CreateNewField(uStack_10);
      iVar3 = iVar3 + 1;
      iVar2 = iVar2 + -1;
    } while (iVar2 != 0);
  }
  puVar4 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_0164f385;
  puStack_24 = (undefined *)0x164f37d;
  System__LStrClr(&uStack_10,uStack_28,puVar4);
  return;
}

