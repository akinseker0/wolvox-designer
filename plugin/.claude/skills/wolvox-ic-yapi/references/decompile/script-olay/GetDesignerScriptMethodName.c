// FUN_010b5b60  entry=010b5b60  body=632 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_010b5b60(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5)

{
  undefined *puVar1;
  undefined1 *puVar2;
  char cVar3;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 local_30;
  undefined *local_2c;
  undefined4 local_28;
  undefined *local_24;
  undefined1 *local_20;
  int local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_14 = 10;
  do {
    local_14 = local_14 + -1;
  } while (local_14 != 0);
  LOCK();
  UNLOCK();
  local_c = 0;
  local_20 = (undefined1 *)0x10b5b89;
  local_8 = param_2;
  thunk_FUN_0040867c(param_2);
  local_20 = (undefined1 *)0x10b5b91;
  thunk_FUN_0040867c(local_c);
  local_20 = (undefined1 *)0x10b5b99;
  thunk_FUN_0040867c(param_5);
  local_24 = &DAT_010b5dd8;
  local_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  local_2c = (undefined *)0x10b5bb2;
  local_20 = &stack0xfffffffc;
  FUN_006178cc(*(undefined4 *)(param_1 + 0x6c8));
  do {
    if (*(char *)(*(int *)(param_1 + 0x6c8) + 0xa5) != '\0') {
LAB_010b5d54:
      puVar2 = local_20;
      *in_FS_OFFSET = local_28;
      local_20 = &LAB_010b5ddf;
      local_24 = (undefined *)0x10b5d6e;
      FUN_00407e58(&local_5c,2,puVar2);
      local_24 = (undefined *)0x10b5d76;
      thunk_FUN_00407e34(&local_54);
      local_24 = (undefined *)0x10b5d83;
      FUN_00407e58(&local_50,4);
      local_24 = (undefined *)0x10b5d8b;
      thunk_FUN_00407e34(&local_40);
      local_24 = (undefined *)0x10b5d98;
      FUN_00407e58(&local_3c,4);
      local_24 = (undefined *)0x10b5da0;
      thunk_FUN_00407e34(&local_2c);
      local_24 = (undefined *)0x10b5dad;
      FUN_00407e58(&local_28,4);
      local_24 = (undefined *)0x10b5db5;
      thunk_FUN_00407e34(&stack0xffffffe8);
      local_24 = (undefined *)0x10b5dc2;
      FUN_00407e58(&local_14,2);
      local_24 = (undefined *)0x10b5dcf;
      thunk_FUN_00407e58(&local_c,2);
      local_24 = (undefined *)0x10b5dd7;
      thunk_FUN_00407e34(&param_5);
      return;
    }
    local_2c = (undefined *)0x10b5bc2;
    cVar3 = (**(code **)(**(int **)(param_1 + 0x6f0) + 0x48))();
    uVar4 = cVar3 == '\0';
    if ((bool)uVar4) {
      local_2c = (undefined *)0x10b5bd8;
      (**(code **)(**(int **)(param_1 + 0x6d8) + 0x74))(*(int **)(param_1 + 0x6d8),&stack0xffffffe8)
      ;
      local_2c = (undefined *)0x10b5be8;
      FUN_004094d4(&local_14,unaff_EBX,0);
      local_2c = (undefined *)0x10b5bf3;
      FUN_00b633d4(local_14,&local_10);
      local_2c = local_10;
      local_30 = 0x10b5c07;
      FUN_004094d4(&local_20,local_8,0);
      local_30 = 0x10b5c12;
      FUN_00b633d4(local_20,&stack0xffffffe4);
      puVar1 = local_2c;
      local_2c = (undefined *)0x10b5c1b;
      FUN_00408608(puVar1,unaff_ESI);
      if ((bool)uVar4) {
        local_2c = (undefined *)0x10b5c2f;
        (**(code **)(**(int **)(param_1 + 0x6d4) + 0x74))(*(int **)(param_1 + 0x6d4),&local_2c);
        puVar1 = local_2c;
        local_2c = (undefined *)0x10b5c3f;
        FUN_004094d4(&local_28,puVar1,0);
        local_2c = (undefined *)0x10b5c4a;
        FUN_00b633d4(local_28,&local_24);
        local_2c = local_24;
        local_30 = 0x10b5c5e;
        FUN_004094d4(&local_34,local_c,0);
        local_30 = 0x10b5c69;
        FUN_00b633d4(local_34,&local_30);
        puVar1 = local_2c;
        local_2c = (undefined *)0x10b5c72;
        FUN_00408608(puVar1,local_30);
        if ((bool)uVar4) {
          local_2c = (undefined *)0x10b5c86;
          (**(code **)(**(int **)(param_1 + 0x6cc) + 0x74))(*(int **)(param_1 + 0x6cc),&local_40);
          local_2c = (undefined *)0x10b5c96;
          FUN_004094d4(&local_3c,local_40,0);
          local_2c = (undefined *)0x10b5ca1;
          FUN_00b633d4(local_3c,&local_38);
          local_2c = local_38;
          local_30 = 0x10b5cb5;
          FUN_004094d4(&local_48,param_5,0);
          local_30 = 0x10b5cc0;
          FUN_00b633d4(local_48,&local_44);
          puVar1 = local_2c;
          local_2c = (undefined *)0x10b5cc9;
          FUN_00408608(puVar1,local_44);
          if ((bool)uVar4) {
            local_2c = (undefined *)0x10b5cd9;
            (**(code **)(**(int **)(param_1 + 0x6dc) + 0x74))(*(int **)(param_1 + 0x6dc),&local_54);
            local_2c = (undefined *)0x10b5ce9;
            FUN_004094d4(&local_50,local_54,0);
            local_2c = (undefined *)0x10b5cf4;
            FUN_00b633d4(local_50,&local_4c);
            local_2c = local_4c;
            local_30 = 0x10b5d11;
            FUN_004094d4(&local_5c,*(undefined4 *)(*(int *)(*(int *)(param_1 + 0x53c) + 0x3c) + 8),0
                        );
            local_30 = 0x10b5d1c;
            FUN_00b633d4(local_5c,&local_58);
            puVar1 = local_2c;
            local_2c = (undefined *)0x10b5d25;
            FUN_00408608(puVar1,local_58);
            if ((bool)uVar4) {
              local_2c = (undefined *)0x10b5d34;
              (**(code **)(**(int **)(param_1 + 0x6d0) + 0x74))(*(int **)(param_1 + 0x6d0),param_4);
              goto LAB_010b5d54;
            }
          }
        }
      }
    }
    local_2c = (undefined *)0x10b5d41;
    FUN_00617be8(*(undefined4 *)(param_1 + 0x6c8));
  } while( true );
}

