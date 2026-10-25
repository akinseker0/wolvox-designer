// FUN_010b561c  entry=010b561c  body=202 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Referans verilen string'ler ---
//   0x10b5718  "%s"



void FUN_010b561c(int param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_14;
  undefined1 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_c = 0;
  puStack_1c = (undefined1 *)0x10b5635;
  local_8 = param_2;
  thunk_FUN_0040867c(param_2);
  puStack_20 = &DAT_010b56e6;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puStack_1c = &stack0xfffffffc;
  FUN_00fb7a4c(*(undefined4 *)(param_1 + 0x72c),L"\r\n\r\n");
  local_14 = local_8;
  local_10 = 0x11;
  FUN_0041ff84(&DAT_010b5718,&local_14,0,&local_c);
  FUN_00fb7a4c(*(undefined4 *)(param_1 + 0x72c),local_c);
  FUN_00fb7a4c(*(undefined4 *)(param_1 + 0x72c),L"begin");
  FUN_00fb7a4c(*(undefined4 *)(param_1 + 0x72c),L"\r\n\r\n");
  FUN_00fb7a4c(*(undefined4 *)(param_1 + 0x72c),L"end;");
  FUN_00fb7a4c(*(undefined4 *)(param_1 + 0x72c),L"\r\n\r\n");
  FUN_010aaf44(param_1,*(undefined4 *)(param_1 + 0x72c));
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &LAB_010b56ed;
  puStack_20 = (undefined *)0x10b56e5;
  thunk_FUN_00407e58(&local_c,2,puVar1);
  return;
}

