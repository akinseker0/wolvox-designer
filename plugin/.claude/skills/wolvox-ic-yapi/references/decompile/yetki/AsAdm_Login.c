// TAsAdminUser_Login  entry=0176559c  body=118 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x176559c  AsAdminUserU.TAsAdminUser.Login
//   0x409280  System.@UStrAsg
//   0x569c04  Dialogs.InputQuery
//   0x4076e4  System.@TryFinallyExit
// --- Referans verilen string'ler ---
//   0x1765650  "Admin Girişi"
//   0x1765628  "Giriş Şifresi"



undefined4 TAsAdminUser_Login(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  
  PostMessageW(*(HWND *)(param_1 + 100),0x1402,0,0);
  DAT_026cafc0 = 1;
  uVar2 = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffec;
  System__UStrAsg(&DAT_027a8f78,0);
  cVar1 = Dialogs_InputQuery(&LAB_01765650,&DAT_01765628,&DAT_027a8f78);
  if (cVar1 == '\0') {
    System__TryFinallyExit();
    return 0;
  }
  *in_FS_OFFSET = uVar2;
  DAT_026cafc0 = 0;
  return 0;
}

