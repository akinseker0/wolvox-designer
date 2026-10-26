// TAsMailer_ProgramDizini  entry=015a87f4  body=69 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x15a87f4  AsMailer.TAsMailer.ProgramDizini
//   0x4e1590  Forms.TApplication.GetExeName
//   0x41e134  SysUtils.ExtractFilePath
//   0x407e34  System.@LStrClr



void TAsMailer_ProgramDizini(undefined4 param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = &stack0xfffffffc;
  local_8 = 0;
  puStack_14 = &DAT_015a8839;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  TApplication_GetExeName(*(undefined4 *)PTR_DAT_026cf3f4,&local_8);
  SysUtils_ExtractFilePath(local_8,param_2);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_015a8840;
  puStack_14 = (undefined *)0x15a8838;
  System__LStrClr(&local_8,uStack_18,puVar1);
  return;
}

