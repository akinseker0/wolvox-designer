// TAsMailer_TempDizini  entry=015a8844  body=90 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x15a8844  AsMailer.TAsMailer.TempDizini
//   0x15a87f4  AsMailer.TAsMailer.ProgramDizini
//   0x409764  System.@UStrCat3
//   0x41d990  SysUtils.DirectoryExists
//   0x41d9b4  SysUtils.ForceDirectories
//   0x407e34  System.@LStrClr



void TAsMailer_TempDizini(undefined4 param_1,undefined4 *param_2)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_8;
  
  puStack_14 = &stack0xfffffffc;
  local_8 = 0;
  puStack_18 = &DAT_015a889e;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  TAsMailer_ProgramDizini(param_1,&local_8);
  System__UStrCat3(param_2,local_8,L"TEMP\\");
  cVar2 = SysUtils_DirectoryExists(*param_2);
  if (cVar2 == '\0') {
    SysUtils_ForceDirectories(*param_2);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_015a88a5;
  puStack_18 = (undefined *)0x15a889d;
  System__LStrClr(&local_8,uStack_1c,puVar1);
  return;
}

