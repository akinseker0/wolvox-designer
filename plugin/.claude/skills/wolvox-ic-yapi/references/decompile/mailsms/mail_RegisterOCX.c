// mail_RegisterOCX  entry=015a266c  body=162 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40930c  System.@UStrToPWChar
//   0x41190c  Windows.GetProcAddress
//   0x409848  System.@UStrCatN
//   0x5807a0  JclShell.ShellExecAndWait
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x15a2758  "/s ""
//   0x15a2780  "regsvr32"



void mail_RegisterOCX(int param_1)

{
  LPCWSTR lpLibFileName;
  HMODULE hLibModule;
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined *puVar2;
  undefined4 uVar3;
  undefined *puStack_40;
  HMODULE pHStack_34;
  undefined *puStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_1c = &UNK_015a2718;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_28 = &UNK_015a26f8;
  puStack_2c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_2c;
  lpLibFileName = (LPCWSTR)System__UStrToPWChar(*(undefined4 *)(param_1 + 0x584));
  pHStack_34 = (HMODULE)0x15a26a3;
  hLibModule = LoadLibraryW(lpLibFileName);
  if (hLibModule != (HMODULE)0x0) {
    iVar1 = Windows_GetProcAddress();
    if (iVar1 != 0) {
      puStack_40 = &UNK_015a2758;
      uVar3 = *(undefined4 *)(param_1 + 0x584);
      puVar2 = &UNK_015a2770;
      System__UStrCatN(&uStack_8,3);
      JclShell_ShellExecAndWait(&UNK_015a2780,uStack_8,0,puVar2,uVar3);
    }
    FreeLibrary(hLibModule);
    pHStack_34 = hLibModule;
  }
  puVar2 = puStack_2c;
  *in_FS_OFFSET = puStack_40;
  *in_FS_OFFSET = pHStack_34;
  puStack_2c = &UNK_015a271f;
  System__LStrClr(&uStack_8,pHStack_34,puVar2);
  return;
}

