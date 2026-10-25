// AsDesignerForm_FormShow  entry=010e9acc  body=27 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




void AsDesignerForm_FormShow(undefined4 param_1)

{
  HWND hWnd;
  UINT Msg;
  WPARAM wParam;
  LPARAM lParam;
  
  lParam = 0;
  wParam = 0;
  Msg = 0x1400;
  hWnd = (HWND)FUN_00504f98(param_1);
  PostMessageW(hWnd,Msg,wParam,lParam);
  return;
}

