// Dizay_DsnStage1DeleteQuery  entry=0161ab6c  body=73 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x504f98  Controls.TWinControl.GetHandle



void Dizay_DsnStage1DeleteQuery(int param_1,undefined4 param_2,int param_3,undefined1 *param_4)

{
  HWND hWnd;
  UINT Msg;
  WPARAM wParam;
  LPARAM lParam;
  
  if (((param_3 == *(int *)(param_1 + 0x668)) || (param_3 == *(int *)(param_1 + 0x66c))) &&
     (DAT_026c8be4 != '\0')) {
    *param_4 = 0;
  }
  if (DAT_026c8bf0 == '\0') {
    lParam = 0;
    wParam = 0;
    Msg = 0x1401;
    hWnd = (HWND)TWinControl_GetHandle(param_1);
    PostMessageW(hWnd,Msg,wParam,lParam);
  }
  return;
}

