// AsFormCreate  entry=017379b4  body=226 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Referans verilen string'ler ---
//   0x1737abc  "Form Tasarımı Bulunamadı"



void AsFormCreate(int param_1,undefined4 param_2)

{
  undefined4 *puVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_44;
  undefined *puStack_40;
  undefined4 *puStack_3c;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined1 uStack_1c;
  undefined4 uStack_18;
  undefined1 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uStack_10 = 0;
  uStack_24 = 0;
  puStack_30 = (undefined1 *)0x17379d1;
  uStack_8 = param_2;
  thunk_FUN_0040867c(param_2);
  puStack_34 = &DAT_01737a9d;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  uStack_c = 0;
  puStack_3c = (undefined4 *)0x17379ee;
  puStack_30 = &stack0xfffffffc;
  iVar3 = FUN_017386d0(param_1,uStack_8);
  *(int *)(param_1 + 0x6c) = iVar3;
  if (iVar3 != 0) {
    puStack_3c = (undefined4 *)0x17379fc;
    FUN_01722828();
    puStack_40 = &DAT_01737a2e;
    uStack_44 = *in_FS_OFFSET;
    *in_FS_OFFSET = &uStack_44;
    puStack_3c = (undefined4 *)&stack0xfffffffc;
    uStack_c = FUN_010e9bc0(&PTR_FUN_010e9620,1,param_1);
    puVar1 = puStack_3c;
    *in_FS_OFFSET = uStack_44;
    puStack_3c = (undefined4 *)0x1737a77;
    puStack_40 = (undefined *)0x1737a2d;
    FUN_0172283c(0,uStack_44,puVar1);
    return;
  }
  puStack_3c = &uStack_10;
  uStack_20 = uStack_8;
  uStack_1c = 0x11;
  puStack_40 = (undefined *)0x1737a53;
  FUN_017bce04(*(undefined4 *)(param_1 + 0x38),&DAT_01737abc,&uStack_24);
  uStack_18 = uStack_24;
  uStack_14 = 0x11;
  puStack_40 = (undefined *)0x1737a6f;
  FUN_0041ff84(L"\"%s\" %s",&uStack_20,1);
  puStack_3c = (undefined4 *)0x1737a77;
  FUN_00569590(uStack_10);
  puVar2 = puStack_30;
  *in_FS_OFFSET = uStack_38;
  puStack_30 = &LAB_01737aa4;
  puStack_34 = (undefined *)0x1737a8c;
  thunk_FUN_00407e34(&uStack_24,uStack_38,puVar2);
  puStack_34 = (undefined *)0x1737a94;
  thunk_FUN_00407e34(&uStack_10);
  puStack_34 = (undefined *)0x1737a9c;
  thunk_FUN_00407e34(&uStack_8);
  return;
}

