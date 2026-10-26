// bark_Finalization  entry=019906f0  body=49 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x407e34  System.@LStrClr



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void bark_Finalization(void)

{
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_10;
  undefined *puStack_c;
  undefined1 *puStack_8;
  
  puStack_8 = &stack0xfffffffc;
  puStack_c = &UNK_01990721;
  uStack_10 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_10;
  _DAT_027a9418 = _DAT_027a9418 + 1;
  if (_DAT_027a9418 == 0) {
    System__LStrClr(&PTR_u_0123456789ABCDEFGHIJKLMNOPQRSTUV_026cb804);
  }
  *in_FS_OFFSET = uStack_10;
  return;
}

