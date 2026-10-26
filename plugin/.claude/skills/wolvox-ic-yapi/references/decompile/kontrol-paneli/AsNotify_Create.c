// AsNotify_Create  entry=01a74bc4  body=318 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


int AsNotify_Create(int param_1,char param_2)

{
  undefined4 uVar1;
  int iVar2;
  char extraout_DL;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  
  cVar3 = '\0';
  if (param_2 != '\0') {
    param_1 = FUN_00406fb4();
    cVar3 = extraout_DL;
  }
  FUN_0047ce0c(param_1,0);
  *(undefined4 *)(param_1 + 0x78) = 0;
  *(undefined4 *)(param_1 + 0x7c) = 0;
  *(undefined4 *)(param_1 + 0x80) = 0;
  *(undefined4 *)(param_1 + 0x88) = 0;
  *(undefined4 *)(param_1 + 0x8c) = 0;
  *(undefined4 *)(param_1 + 0x90) = 0;
  *(undefined4 *)(param_1 + 0x58) = 0;
  uVar1 = FUN_0047ec5c();
  *(undefined4 *)(param_1 + 0x70) = uVar1;
  iVar2 = FUN_007454bc(&PTR_FUN_007441f0,1,param_1);
  *(int *)(param_1 + 0x68) = iVar2;
  *(int *)(iVar2 + 0x74) = param_1;
  *(undefined **)(iVar2 + 0x70) = &UNK_01a75b84;
  uVar1 = FUN_004f1a6c(&PTR_FUN_004e5dd8,1,param_1);
  *(undefined4 *)(param_1 + 0x94) = uVar1;
  FUN_004f1c08(uVar1,0);
  FUN_004f1c18(*(undefined4 *)(param_1 + 0x94),10000);
  FUN_004f1c28(*(undefined4 *)(param_1 + 0x94));
  iVar2 = FUN_007454bc(&PTR_FUN_007441f0,1,param_1);
  *(int *)(param_1 + 0x6c) = iVar2;
  *(int *)(iVar2 + 0x74) = param_1;
  *(undefined **)(iVar2 + 0x70) = &UNK_01a76698;
  uVar1 = FUN_007467c8(&PTR_FUN_007465a8,1,param_1);
  *(undefined4 *)(param_1 + 0x98) = uVar1;
  uVar1 = FUN_00691f30(&PTR_FUN_00682cc4,1,param_1);
  *(undefined4 *)(param_1 + 0x50) = uVar1;
  FUN_00692030(uVar1,*(undefined4 *)(param_1 + 0x98));
  (**(code **)(**(int **)(param_1 + 0x98) + 0x6c))
            (*(int **)(param_1 + 0x98),*(undefined4 *)(param_1 + 0x50));
  *(undefined1 *)(param_1 + 0x74) = 0;
  *(undefined1 *)(param_1 + 0x9c) = 0;
  if (cVar3 != '\0') {
    FUN_0040700c(param_1);
    *in_FS_OFFSET = uStack_20;
  }
  return param_1;
}

