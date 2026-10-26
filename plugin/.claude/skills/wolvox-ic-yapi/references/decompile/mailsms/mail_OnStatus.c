// mail_OnStatus  entry=015a2eec  body=70 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40943c  System.@UStrFromPWChar
//   0x53a770  ComCtrls.TCustomStatusBar.SetSimpleText
//   0x407e34  System.@LStrClr



void mail_OnStatus(void)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  int in_stack_00000004;
  undefined4 in_stack_00000008;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_015a2f32;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  System__UStrFromPWChar(&uStack_8,in_stack_00000008);
  TCustomStatusBar_SetSimpleText(*(undefined4 *)(in_stack_00000004 + 0x464),uStack_8);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &UNK_015a2f39;
  puStack_14 = (undefined *)0x15a2f31;
  System__LStrClr(&uStack_8,uStack_18,puVar1);
  return;
}

