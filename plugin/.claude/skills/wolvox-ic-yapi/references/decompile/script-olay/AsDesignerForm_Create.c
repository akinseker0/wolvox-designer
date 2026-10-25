// FUN_010e9bc0  entry=010e9bc0  body=313 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void FUN_010e9bc0(int param_1,char param_2,int param_3)

{
  undefined1 *puVar1;
  char cVar2;
  int extraout_ECX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  wchar_t *local_24;
  undefined1 local_20;
  undefined4 local_1c;
  undefined1 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = 0;
  local_14 = 0;
  local_c = 0;
  local_8 = 0;
  if (param_2 != '\0') {
    puStack_44 = (undefined1 *)0x10e9be3;
    param_1 = FUN_00406f88();
    param_3 = extraout_ECX;
  }
  puStack_48 = &DAT_010e9cf9;
  uStack_4c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_4c;
  *(undefined1 *)(param_1 + 0x399) = 0;
  *(undefined1 *)(param_1 + 0x388) = 0;
  puStack_44 = &stack0xfffffffc;
  FUN_004d6178(param_1,0,param_3);
  *(undefined1 *)(param_1 + 0x399) = 1;
  *(undefined1 *)(param_1 + 0x398) = 1;
  cVar2 = FUN_00406c28(param_3,&PTR_FUN_0172d330);
  if (cVar2 != '\0') {
    *(int *)(param_1 + 0x3a8) = param_3;
    *(undefined4 *)(param_1 + 0x3b4) = *(undefined4 *)(param_3 + 0x6c);
    FUN_0041c2c0(*(undefined4 *)(*(int *)(param_3 + 0x6c) + 0x34),&local_8);
    if (local_8 != 0) {
      FUN_0172450c(param_1,*(undefined4 *)(*(int *)(param_3 + 0x6c) + 0x34));
    }
    FUN_017247b8(*(undefined4 *)(param_1 + 0x3b4),&local_c);
    FUN_00409280(param_1 + 0x3b0,local_c);
    local_24 = L"AsDesignerFormEvent";
    local_20 = 0x11;
    local_1c = *(undefined4 *)(param_1 + 0x3b0);
    local_18 = 0x11;
    FUN_0041ff84(L"%s%s",&local_24,1,&local_14);
    FUN_0041b910(local_14,&local_10);
    FUN_00409280(param_1 + 0x3ac,local_10);
    FUN_010e9d6c(param_1,param_3);
    FUN_010e9d7c(param_1,param_3);
    FUN_00450694();
  }
  puVar1 = puStack_44;
  *in_FS_OFFSET = uStack_4c;
  puStack_44 = &LAB_010e9d00;
  puStack_48 = (undefined *)0x10e9cf8;
  thunk_FUN_00407e58(&local_14,4,puVar1);
  return;
}

