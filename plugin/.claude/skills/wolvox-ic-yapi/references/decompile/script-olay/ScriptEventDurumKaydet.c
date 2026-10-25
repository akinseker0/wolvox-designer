// ScriptEventDurumKaydet  entry=010b06c8  body=127 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void ScriptEventDurumKaydet(int param_1)

{
  int iVar1;
  undefined1 *puVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_1c = &UNK_010b0747;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iVar1 = *(int *)(param_1 + 0x7b8);
  puVar2 = &stack0xfffffffc;
  if (iVar1 != 0) {
    if (*(char *)(*(int *)(param_1 + 0x648) + 0x1b8) == '\0') {
      FUN_00fb7854(*(undefined4 *)(param_1 + 0x6f4),&uStack_c);
      FUN_017243d4(iVar1,uStack_c);
      puVar2 = puStack_18;
    }
    else {
      puStack_18 = &stack0xfffffffc;
      FUN_00fb7854(*(undefined4 *)(param_1 + 0x6f4),&uStack_8);
      FUN_017243f8(iVar1,uStack_8);
      puVar2 = puStack_18;
    }
  }
  puStack_18 = puVar2;
  puVar2 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_010b074e;
  puStack_1c = (undefined *)0x10b0746;
  thunk_FUN_00407e58(&uStack_c,2,puVar2);
  return;
}

