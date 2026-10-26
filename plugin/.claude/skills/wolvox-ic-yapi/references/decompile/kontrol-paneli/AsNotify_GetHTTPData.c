// AsNotify_GetHTTPData  entry=01a756c0  body=257 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void AsNotify_GetHTTPData(undefined4 param_1,undefined4 param_2,undefined4 *param_3)

{
  undefined *puVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  int iStack_54;
  undefined *puStack_50;
  undefined1 *puStack_4c;
  int iStack_48;
  undefined *puStack_44;
  undefined1 *puStack_40;
  int iStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  int iStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_28 = (undefined1 *)0x1a756de;
  uStack_8 = param_2;
  thunk_FUN_004089f4(param_2);
  puStack_2c = &UNK_01a75829;
  iStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_30;
  puStack_34 = (undefined1 *)0x1a756f5;
  puStack_28 = &stack0xfffffffc;
  FUN_004095f8(param_3,0);
  puStack_34 = (undefined1 *)0x1a75701;
  uStack_10 = FUN_00471520(&PTR_FUN_0046308c,1);
  puStack_34 = (undefined1 *)0x1a75712;
  iStack_c = FUN_008df9e0(&PTR_FUN_00945aec,1,0);
  *(undefined1 *)(iStack_c + 0x140) = 1;
  puStack_38 = &UNK_01a757fc;
  iStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_3c;
  puStack_44 = &UNK_01a757eb;
  iStack_48 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_48;
  puStack_50 = &UNK_01a75771;
  iStack_54 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_54;
  puStack_4c = &stack0xfffffffc;
  puStack_40 = &stack0xfffffffc;
  puStack_34 = &stack0xfffffffc;
  FUN_008ee968(iStack_c,10000);
  puVar2 = param_3;
  FUN_00946f58(iStack_c,uStack_8,uStack_10,param_3,0);
  *in_FS_OFFSET = (int)puVar2;
  iStack_54 = 1;
  puVar2 = &uStack_18;
  FUN_0042a4d4(*param_3,&UNK_01a75858,&UNK_01a75848);
  FUN_0041ca94(uStack_18,&uStack_14);
  FUN_004095f8(param_3,uStack_14);
  puVar1 = puStack_50;
  *in_FS_OFFSET = (int)puVar2;
  puStack_50 = &UNK_01a757f2;
  iStack_54 = 0x1a757e2;
  FUN_00406a1c(uStack_10,puVar2,puVar1);
  iStack_54 = 0x1a757ea;
  FUN_00406a1c(iStack_c);
  return;
}

