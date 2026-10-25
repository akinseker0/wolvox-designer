// AsFormCreateMDI  entry=01737b0c  body=277 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Referans verilen string'ler ---
//   0x1737c44  "Script MDI form ayarı yapılandırılmamış."
//   0x1737ca4  "Form Tasarımı Bulunamadı"



void AsFormCreateMDI(int param_1,undefined4 param_2)

{
  undefined *puVar1;
  undefined1 *puVar2;
  int iVar3;
  int *in_FS_OFFSET;
  int iStack_48;
  undefined *puStack_44;
  undefined4 *puStack_40;
  int iStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined1 uStack_20;
  undefined4 uStack_1c;
  undefined1 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uStack_14 = 0;
  uStack_28 = 0;
  uStack_10 = 0;
  puStack_34 = (undefined1 *)0x1737b2c;
  uStack_8 = param_2;
  thunk_FUN_0040867c(param_2);
  puStack_38 = &DAT_01737c28;
  iStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_3c;
  uStack_c = 0;
  if (*(short *)(*(int *)(param_1 + 0x60) + 0x5a) == 0) {
    puStack_40 = (undefined4 *)0x1737b59;
    puStack_34 = &stack0xfffffffc;
    FUN_017bce04(*(undefined4 *)(param_1 + 0x38),&DAT_01737c44,&uStack_10);
    puStack_40 = (undefined4 *)0x1737b61;
    FUN_00569590(uStack_10);
  }
  else {
    puStack_40 = (undefined4 *)0x1737b70;
    puStack_34 = &stack0xfffffffc;
    iVar3 = FUN_017386d0(param_1,uStack_8);
    *(int *)(param_1 + 0x6c) = iVar3;
    if (iVar3 != 0) {
      puStack_40 = (undefined4 *)0x1737b7e;
      FUN_01722828();
      puStack_44 = &DAT_01737bb4;
      iStack_48 = *in_FS_OFFSET;
      *in_FS_OFFSET = (int)&iStack_48;
      puStack_40 = (undefined4 *)&stack0xfffffffc;
      (**(code **)(*(int *)(param_1 + 0x60) + 0x58))
                (*(undefined4 *)(*(int *)(param_1 + 0x60) + 0x5c),param_1,&PTR_FUN_010e9620);
      puVar1 = puStack_44;
      *in_FS_OFFSET = (int)&uStack_c;
      puStack_44 = (undefined *)0x1737bfd;
      iStack_48 = 0x1737bb3;
      FUN_0172283c(0,&uStack_c,puVar1);
      return;
    }
    puStack_40 = &uStack_14;
    uStack_24 = uStack_8;
    uStack_20 = 0x11;
    puStack_44 = (undefined *)0x1737bd9;
    FUN_017bce04(*(undefined4 *)(param_1 + 0x38),&DAT_01737ca4,&uStack_28);
    uStack_1c = uStack_28;
    uStack_18 = 0x11;
    puStack_44 = (undefined *)0x1737bf5;
    FUN_0041ff84(L"\"%s\" %s",&uStack_24,1);
    puStack_40 = (undefined4 *)0x1737bfd;
    FUN_00569590(uStack_14);
  }
  puVar2 = puStack_34;
  *in_FS_OFFSET = iStack_3c;
  puStack_34 = &LAB_01737c2f;
  puStack_38 = (undefined *)0x1737c12;
  thunk_FUN_00407e34(&uStack_28,iStack_3c,puVar2);
  puStack_38 = (undefined *)0x1737c1f;
  thunk_FUN_00407e58(&uStack_14,2);
  puStack_38 = (undefined *)0x1737c27;
  thunk_FUN_00407e34(&uStack_8);
  return;
}

