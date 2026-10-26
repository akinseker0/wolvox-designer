// DizaynAnaU_Line  entry=0161abb8  body=66 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x161abb8  DizaynAnaU.Line
//   0x485248  Graphics.TBitmap.GetCanvas



void DizaynAnaU_Line(int param_1,int param_2,int param_3,int param_4)

{
  int *piVar1;
  
  piVar1 = (int *)TBitmap_GetCanvas(DAT_027a7bc8);
  (**(code **)(*piVar1 + 0x5c))(piVar1,param_1,param_2);
  piVar1 = (int *)TBitmap_GetCanvas(DAT_027a7bc8);
  (**(code **)(*piVar1 + 0x58))(piVar1,param_3 + param_1,param_4 + param_2);
  return;
}

