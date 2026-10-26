// DizaynAnaU_InspectorLines  entry=0161ac94  body=164 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x161ac94  DizaynAnaU.InspectorLines
//   0x485248  Graphics.TBitmap.GetCanvas
//   0x47dddc  Graphics.TPen.SetColor
//   0x47d980  Graphics.TFont.SetName
//   0x161abb8  DizaynAnaU.Line



void DizaynAnaU_InspectorLines(int param_1)

{
  int iVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  
  iVar1 = TBitmap_GetCanvas(DAT_027a7bc8);
  TPen_SetColor(*(undefined4 *)(iVar1 + 0x44),0xff000010);
  iVar1 = TBitmap_GetCanvas(DAT_027a7bc8);
  TFont_SetName(*(undefined4 *)(iVar1 + 0x40),L"Tahoma");
  uVar3 = 0;
  uVar2 = (**(code **)(*DAT_027a7bc8 + 0x30))();
  DizaynAnaU_Line(0,param_1 * DAT_026c8bdc,uVar2,uVar3);
  DizaynAnaU_Line(DAT_026c8be0,(param_1 + -1) * DAT_026c8bdc,0,DAT_026c8bdc);
  iVar1 = TBitmap_GetCanvas(DAT_027a7bc8);
  TPen_SetColor(*(undefined4 *)(iVar1 + 0x44),0xff000014);
  DizaynAnaU_Line(DAT_026c8be0 + 1,(param_1 + -1) * DAT_026c8bdc,0,DAT_026c8bdc);
  return;
}

