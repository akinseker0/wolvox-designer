// FUN_01716c74  entry=01716c74  body=300 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_01716c74(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,int param_5)

{
  undefined1 *puVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  undefined4 *in_FS_OFFSET;
  bool bVar6;
  undefined4 uVar7;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  int local_28;
  undefined4 local_24;
  undefined4 local_20;
  int local_1c;
  int local_18;
  int local_14;
  int local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_28 = 0;
  local_20 = 0;
  local_24 = 0;
  local_1c = 0;
  puStack_34 = (undefined1 *)0x1716c9b;
  local_10 = param_1;
  local_c = param_3;
  local_8 = param_2;
  thunk_FUN_0040867c(param_2);
  puStack_34 = (undefined1 *)0x1716ca3;
  thunk_FUN_0040867c(local_c);
  puStack_38 = &DAT_01716da0;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_3c;
  local_14 = 0;
  puStack_34 = &stack0xfffffffc;
  FUN_0041c2c0(local_8,&local_1c);
  if (local_1c != 0) {
    FUN_004094d4(&local_24,local_8,0);
    FUN_00b633d4(local_24,&local_20);
    FUN_004094ac(&local_8,local_20);
  }
  if (-1 < *(int *)(DAT_027a8f14 + 8) + -1) {
    iVar5 = 0;
    local_18 = *(int *)(DAT_027a8f14 + 8);
    do {
      iVar2 = FUN_017190cc(DAT_027a8f14,iVar5);
      if ((iVar2 != local_10) && (*(short *)(iVar2 + 0x7a) != 0)) {
        FUN_0041c2c0(local_8,&local_28);
        bVar6 = local_28 == 0;
        if (!bVar6) {
          FUN_00409a08(*(undefined4 *)(iVar2 + 0x58),local_8);
          if (!bVar6) goto LAB_01716d62;
        }
        iVar4 = param_5 >> 0x1f;
        uVar7 = param_4;
        iVar2 = param_5;
        iVar3 = FUN_017190cc(DAT_027a8f14,iVar5);
        (**(code **)(iVar3 + 0x78))
                  (*(undefined4 *)(iVar3 + 0x7c),*(undefined4 *)(local_10 + 0x58),local_c,uVar7,
                   iVar2,iVar4);
        local_14 = local_14 + 1;
      }
LAB_01716d62:
      iVar5 = iVar5 + 1;
      local_18 = local_18 + -1;
    } while (local_18 != 0);
  }
  puVar1 = puStack_34;
  *in_FS_OFFSET = uStack_3c;
  puStack_34 = &LAB_01716da7;
  puStack_38 = (undefined *)0x1716d7d;
  thunk_FUN_00407e34(&local_28,uStack_3c,puVar1);
  puStack_38 = (undefined *)0x1716d8a;
  FUN_00407e58(&local_24,2);
  puStack_38 = (undefined *)0x1716d92;
  thunk_FUN_00407e34(&local_1c);
  puStack_38 = (undefined *)0x1716d9f;
  thunk_FUN_00407e58(&local_c,2);
  return;
}

