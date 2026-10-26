// AsAdm_WndProc  entry=01765354  body=310 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1765548  AsAdminUserU.TAsAdminUser.CompLoaded
//   0x4dd98c  Forms.TScreen.GetForm
//   0x504f98  Controls.TWinControl.GetHandle
//   0x1766c18  AsAdminUserU.TList<AsAdminUserU.TAsAdminUser>.Clear
//   0x1766704  AsAdminUserU.TList<AsAdminUserU.TAsAdminUser>.Add
//   0x176566c  AsAdminUserU.TAsAdminUser.Execute
//   0x41c2c0  SysUtils.Trim
//   0x176640c  AsAdminUserU.TList<AsAdminUserU.TAsAdminUser>.GetItem
//   0x41b9d8  SysUtils.LowerCase
//   0x409a08  System.@UStrEqual
//   0x407e58  System.@LStrArrayClr



void AsAdm_WndProc(undefined4 param_1,int *param_2)

{
  undefined1 *puVar1;
  HWND pHVar2;
  int iVar3;
  undefined4 uVar4;
  int iVar5;
  int iVar6;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar7;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_20 = &DAT_0176548a;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puVar1 = &stack0xfffffffc;
  if (*param_2 == 0x1400) {
    TAsAdminUser_CompLoaded(param_1);
    puVar1 = puStack_1c;
  }
  puStack_1c = puVar1;
  if (*param_2 == 0x1402) {
    TScreen_GetForm(*(undefined4 *)PTR_DAT_026d0b38,0);
    pHVar2 = (HWND)TWinControl_GetHandle();
    if (pHVar2 != (HWND)0x0) {
      pHVar2 = FindWindowExW(pHVar2,(HWND)0x0,L"TEdit",(LPCWSTR)0x0);
      SendMessageW(pHVar2,0xcc,0x2a,0);
    }
  }
  if (*param_2 == 0x1401) {
    if (DAT_026cafc0 == '\0') {
      TAsAdminUser__Clear(DAT_027a8f7c);
      TAsAdminUser__Add(DAT_027a8f7c,param_1);
      TAsAdminUser_Execute(param_1,1);
      SysUtils_Trim(DAT_027a8f78,&iStack_8);
      if ((iStack_8 != 0) && (iVar6 = *(int *)(DAT_027a8f7c + 8), -1 < iVar6 + -1)) {
        iVar5 = 0;
        uVar7 = true;
        do {
          iVar3 = TAsAdminUser__GetItem(DAT_027a8f7c,iVar5);
          SysUtils_LowerCase(*(undefined4 *)(iVar3 + 0x60),&uStack_c);
          uVar4 = uStack_c;
          SysUtils_LowerCase(DAT_027a8f78,&uStack_10);
          System__UStrEqual(uVar4,uStack_10);
          if ((bool)uVar7) {
            uVar4 = TAsAdminUser__GetItem(DAT_027a8f7c,iVar5);
            TAsAdminUser_Execute(uVar4,0);
          }
          iVar5 = iVar5 + 1;
          iVar6 = iVar6 + -1;
          uVar7 = iVar6 == 0;
        } while (!(bool)uVar7);
      }
    }
    else {
      TAsAdminUser__Add(DAT_027a8f7c,param_1);
    }
  }
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &LAB_01765491;
  puStack_20 = (undefined *)0x1765489;
  System__LStrArrayClr(&uStack_10,3,puVar1);
  return;
}

