// KGMTop_WriteStr  entry=02426774  body=102 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x408270  System.@LStrCat
//   0x4086a4  System.InternalUniqueString
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x24267f4  "\n"



void KGMTop_WriteStr(int param_1,int param_2)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  int iStack_8;
  
  puStack_10 = (undefined1 *)0x2426786;
  iStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_14 = &UNK_024267da;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puStack_10 = &stack0xfffffffc;
  System__LStrCat(&iStack_8,&UNK_024267f4);
  uVar2 = System_InternalUniqueString(&iStack_8);
  uVar3 = 0;
  if (iStack_8 != 0) {
    uVar3 = *(undefined4 *)(iStack_8 + -4);
  }
  (**(code **)(**(int **)(param_1 + 0x3d0) + 0x10))(*(int **)(param_1 + 0x3d0),uVar2,uVar3);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &UNK_024267e1;
  puStack_14 = (undefined *)0x24267d9;
  System__LStrClr(&iStack_8,uStack_18,puVar1);
  return;
}

