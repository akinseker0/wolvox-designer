// FDBUpdat_AsSpeedButtonSirketClick  entry=01b0b758  body=255 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void FDBUpdat_AsSpeedButtonSirketClick(int param_1)

{
  undefined *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_28 = &UNK_01b0b85e;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  iStack_c = param_1;
  if (*(char *)(param_1 + 0x1ea) != '\0') {
    puStack_30 = (undefined1 *)0x1b0b796;
    (**(code **)(**(int **)(param_1 + 0x3e0) + 0x108))();
    puStack_30 = (undefined1 *)0x1b0b7a4;
    FUN_005c868c(*(undefined4 *)(iStack_c + 0x38c));
    puStack_34 = &UNK_01b0b839;
    uStack_38 = *in_FS_OFFSET;
    *in_FS_OFFSET = &uStack_38;
    puStack_30 = &stack0xfffffffc;
    (**(code **)(**(int **)(iStack_c + 0x3a0) + 0x74))(*(int **)(iStack_c + 0x3a0),&uStack_8);
    (**(code **)(**(int **)(iStack_c + 0x38c) + 0x1c0))(*(int **)(iStack_c + 0x38c),0);
    (**(code **)(**(int **)(iStack_c + 0x38c) + 0x1c0))(*(int **)(iStack_c + 0x38c),1);
    FUN_004562d4(&uStack_1c,uStack_8);
    (**(code **)(**(int **)(iStack_c + 0x38c) + 0x298))
              (*(int **)(iStack_c + 0x38c),L"SURUM",&uStack_1c);
    func_0x01b0bf7c(iStack_c);
    puVar1 = puStack_34;
    *in_FS_OFFSET = 0;
    puStack_34 = (undefined *)0x1b0b840;
    uStack_38 = 0x1b0b838;
    FUN_005c86ac(*(undefined4 *)(iStack_c + 0x38c),0,puVar1);
    return;
  }
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &UNK_01b0b865;
  puStack_28 = (undefined *)0x1b0b855;
  FUN_00450c24(&uStack_1c,uStack_2c,&stack0xfffffffc);
  puStack_28 = (undefined *)0x1b0b85d;
  thunk_FUN_004081ac(&uStack_8);
  return;
}

