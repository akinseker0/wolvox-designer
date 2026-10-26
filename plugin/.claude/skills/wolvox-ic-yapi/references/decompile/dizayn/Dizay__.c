// TDizaynAnaF__  entry=0161a25c  body=105 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x161a25c  DizaynAnaU.TDizaynAnaF._
//   0x40867c  System.@LStrAddRef
//   0x409280  System.@UStrAsg
//   0x17bce04  AsGenelU.TAsGenelCmp._
//   0x407e34  System.@LStrClr



void TDizaynAnaF__(int param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  undefined1 *puVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_8;
  
  puStack_18 = (undefined1 *)0x161a272;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_1c = &DAT_0161a2c5;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iVar1 = *(int *)(param_1 + 0x664);
  if ((iVar1 == 0) || (*(int *)(iVar1 + 0xe8) == 0)) {
    puStack_18 = &stack0xfffffffc;
    System__UStrAsg(param_3,local_8);
  }
  else {
    puStack_18 = &stack0xfffffffc;
    TAsGenelCmp__(*(undefined4 *)(iVar1 + 0xe8),local_8,param_3);
  }
  puVar2 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_0161a2cc;
  puStack_1c = (undefined *)0x161a2c4;
  System__LStrClr(&local_8,uStack_20,puVar2);
  return;
}

