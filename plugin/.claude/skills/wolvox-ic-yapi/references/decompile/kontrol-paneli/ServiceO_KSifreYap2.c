// FUN_00cc6730  entry=00cc6730  body=1245 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void FUN_00cc6730(undefined4 param_1,int param_2,int param_3,undefined4 *param_4)

{
  int iVar1;
  undefined4 uVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int *in_FS_OFFSET;
  undefined1 uVar6;
  int in_stack_00000018;
  undefined4 in_stack_0000001c;
  undefined *puVar7;
  undefined4 uVar8;
  int in_stack_ffffff94;
  undefined4 uVar9;
  int iStack_60;
  undefined *puStack_5c;
  undefined1 *puStack_58;
  int local_4c;
  undefined1 local_48;
  undefined4 local_44;
  undefined1 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  int local_30;
  int local_2c;
  int local_28;
  int local_24;
  undefined4 local_20;
  int local_1c;
  undefined4 local_18;
  undefined4 local_14;
  int local_10;
  int local_c;
  undefined4 local_8;
  
  local_3c = 0;
  local_38 = 0;
  local_34 = 0;
  local_14 = 0;
  local_18 = 0;
  local_1c = 0;
  local_20 = 0;
  puStack_58 = (undefined1 *)0xcc6760;
  local_10 = param_3;
  local_c = param_2;
  local_8 = param_1;
  thunk_FUN_004089f4(param_1);
  puStack_58 = (undefined1 *)0xcc6768;
  thunk_FUN_004089f4(local_c);
  puStack_58 = (undefined1 *)0xcc6770;
  thunk_FUN_004089f4(local_10);
  puStack_58 = (undefined1 *)0xcc6778;
  thunk_FUN_004089f4(in_stack_0000001c);
  puStack_5c = &DAT_00cc6c35;
  iStack_60 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_60;
  local_28 = 0;
  if (local_c != 0) {
    local_28 = *(int *)(local_c + -4);
  }
  local_28 = local_28 / 3;
  if (local_10 == 0) {
    uVar9 = 0xcc67ca;
    puStack_58 = &stack0xfffffffc;
    FUN_0040964c(&local_18,local_8);
  }
  else {
    in_stack_ffffff94 = local_10;
    uVar9 = local_8;
    puStack_58 = &stack0xfffffffc;
    FUN_00409bc0(&local_18,3,3,local_10,&DAT_00cc6c50);
  }
  local_24 = 0;
  do {
    local_2c = 0;
    if (0 < local_28) {
      iVar3 = 1;
      iVar1 = local_28;
      do {
        local_2c = local_2c +
                   (uint)*(ushort *)(local_c + -2 + (local_24 * local_28 + iVar3) * 2) * 3;
        iVar3 = iVar3 + 1;
        iVar1 = iVar1 + -1;
      } while (iVar1 != 0);
    }
    FUN_0041d844(local_2c + 0x306,3,&local_14);
    puVar7 = &DAT_00cc6c50;
    uVar2 = local_14;
    uVar8 = local_18;
    FUN_00409bc0(&local_18,3);
    FUN_0040964c(&local_1c,local_18);
    iVar1 = 0;
    if (local_1c != 0) {
      iVar1 = *(int *)(local_1c + -4);
    }
    if (iVar1 < 0xb) {
      iVar1 = 0;
      if (local_1c != 0) {
        iVar1 = *(int *)(local_1c + -4);
      }
      iVar3 = 0;
    }
    else {
      iVar1 = 10;
      iVar3 = 0;
      if (local_1c != 0) {
        iVar3 = *(int *)(local_1c + -4);
      }
    }
    iVar5 = 0;
    if (0 < iVar1) {
      iVar4 = 1;
      do {
        iVar5 = iVar5 + (uint)*(ushort *)(local_1c + -2 + iVar4 * 2);
        iVar4 = iVar4 + 1;
        iVar1 = iVar1 + -1;
      } while (iVar1 != 0);
    }
    if (iVar3 == 0) {
      FUN_0041d844(iVar5 * 0x8ff + 99,6,&local_20,uVar2,puVar7,uVar8);
    }
    else {
      local_30 = 0;
      uVar6 = iVar3 == 0xb;
      if (10 < iVar3) {
        iVar3 = iVar3 + -10;
        iVar1 = 0xb;
        do {
          local_30 = local_30 + (uint)*(ushort *)(local_1c + -2 + iVar1 * 2);
          iVar1 = iVar1 + 1;
          iVar3 = iVar3 + -1;
          uVar6 = iVar3 == 0;
        } while (!(bool)uVar6);
      }
      FUN_00409d80(in_stack_0000001c,&DAT_00cc6c64);
      iVar1 = in_stack_00000018 >> 0x1f;
      if ((bool)uVar6) {
        FUN_004052b8();
        FUN_0040acd4(in_stack_00000018,iVar1);
        FUN_0041d86c(5,&local_20);
      }
      else {
        FUN_00409de8(in_stack_0000001c,1,1,&local_34);
        FUN_00409d80(local_34,&DAT_00cc6c78);
        if ((bool)uVar6) {
          FUN_00409de8(in_stack_0000001c,2,1,&local_38);
          uVar2 = FUN_0041d89c(local_38);
          switch(uVar2) {
          case 1:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 2:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 3:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 4:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 5:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 6:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 7:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 8:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
            break;
          case 9:
            FUN_004052b8();
            FUN_0040acd4(in_stack_00000018,iVar1);
            FUN_0041d86c(5,&local_20);
          }
        }
      }
    }
    local_24 = local_24 + 1;
  } while (local_24 != 2);
  FUN_004095f8(param_4,local_20);
  if (0 < in_stack_00000018) {
    local_4c = in_stack_00000018;
    local_48 = 0;
    local_44 = *param_4;
    local_40 = 0x11;
    FUN_00420758(L"T%d-%s",&local_4c,1,&local_3c);
    FUN_004095f8(param_4,local_3c);
  }
  *in_FS_OFFSET = in_stack_ffffff94;
  thunk_FUN_004081d0(&local_3c,3,uVar9,&LAB_00cc6c3c);
  thunk_FUN_004081d0(&local_20,7);
  thunk_FUN_004081ac(&stack0x0000001c);
  return;
}

