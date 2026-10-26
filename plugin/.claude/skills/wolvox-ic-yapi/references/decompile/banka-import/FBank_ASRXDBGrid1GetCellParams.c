// FBank_ASRXDBGrid1GetCellParams  entry=02160ec0  body=160 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x47d65c  Graphics.TFont.SetColor
//   0x407e34  System.@LStrClr



void FBank_ASRXDBGrid1GetCellParams
               (int param_1,undefined4 param_2,undefined4 param_3,char param_4,undefined4 *param_5,
               undefined4 param_6)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  int iStack_8;
  
  puStack_14 = &stack0xfffffffc;
  iStack_8 = 0;
  puStack_18 = &UNK_02160f60;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  (**(code **)(**(int **)(param_1 + 0x3f8) + 0x74))(*(int **)(param_1 + 0x3f8),&iStack_8);
  if (iStack_8 == 0) {
    cVar2 = (**(code **)(**(int **)(param_1 + 0x408) + 100))();
    if (cVar2 != '\x03') {
      iVar3 = (**(code **)(**(int **)(param_1 + 0x40c) + 0x68))();
      if (extraout_EDX == 0) {
        if (iVar3 != 0) goto LAB_02160f31;
      }
      else if (-1 < extraout_EDX) goto LAB_02160f31;
      *param_5 = 0xff;
      TFont_SetColor(param_6,0xffffff);
    }
  }
  else {
    *param_5 = &DAT_00ccffcc;
  }
LAB_02160f31:
  if (param_4 != '\0') {
    TFont_SetColor(param_6,0xff00000e);
    *param_5 = 0xff00000d;
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &UNK_02160f67;
  puStack_18 = (undefined *)0x2160f5f;
  System__LStrClr(&iStack_8,uStack_1c,puVar1);
  return;
}

