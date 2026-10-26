// KAkti_DsPriorExecute  entry=01d74df4  body=183 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x41ff84  SysUtils.Format
//   0x179aaf4  AsGenelU.TAsGenelCmp.DsPriorNext
//   0x407e34  System.@LStrClr



void KAkti_DsPriorExecute(int param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  wchar_t *pwVar3;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_10;
  undefined1 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_20 = &UNK_01d74eab;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puVar1 = &stack0xfffffffc;
  if (*(char *)(*(int *)PTR_DAT_026cdad8 + 100) == '\0') {
    uStack_10 = *(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x730);
    uStack_c = 0x11;
    SysUtils_Format(L"AND RESOURCEID IN(%s)",&uStack_10,0,&uStack_8);
    puVar1 = puStack_1c;
  }
  puStack_1c = puVar1;
  pwVar3 = L"EVENTS";
  uVar2 = uStack_8;
  TAsGenelCmp_DsPriorNext(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x84c),
               *(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x4f0),uStack_8,L"RECORDID",L"EVENTS",
               *(undefined4 *)(param_1 + 0x3b8),*(undefined4 *)(param_1 + 0x3bc),
               *(undefined4 *)(param_1 + 0x3d8),*(undefined4 *)(param_1 + 0x3d4),0,0,param_2);
  *in_FS_OFFSET = uVar2;
  System__LStrClr(&uStack_8,uVar2,pwVar3,&UNK_01d74eb2);
  return;
}

