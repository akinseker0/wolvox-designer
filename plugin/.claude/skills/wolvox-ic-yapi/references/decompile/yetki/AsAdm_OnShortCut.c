// TAsAdminUser_OnShortCut  entry=017656f8  body=82 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17656f8  AsAdminUserU.TAsAdminUser.OnShortCut
//   0x4d469c  Forms.KeyDataToShiftState
//   0x4e5510  Menus.ShortCut
//   0x4e5900  Menus.TextToShortCut



void TAsAdminUser_OnShortCut(int param_1,int param_2)

{
  short sVar1;
  short sVar2;
  undefined4 uVar3;
  
  if (*(short *)(param_1 + 0x3a) != 0) {
    (**(code **)(param_1 + 0x38))(*(undefined4 *)(param_1 + 0x3c),param_2);
  }
  uVar3 = Forms_KeyDataToShiftState(*(undefined4 *)(param_2 + 8));
  sVar1 = Menus_ShortCut(*(undefined2 *)(param_2 + 4),uVar3);
  sVar2 = Menus_TextToShortCut(L"Shift+Ctrl+Alt+A");
  if (sVar1 == sVar2) {
    PostMessageW(*(HWND *)(param_1 + 100),0x1401,0,0);
  }
  return;
}

