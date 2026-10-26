// TF_SeriNoHareketF_EtiketDsHazirla  entry=01a6753c  body=69 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a6753c  F_SeriNoHareketU.TF_SeriNoHareketF.EtiketDsHazirla
//   0x17b2888  AsGenelU.TAsGenelCmp.AssignDsRecord



void TF_SeriNoHareketF_EtiketDsHazirla(int param_1,undefined4 param_2,undefined4 param_3)

{
  wchar_t *local_10;
  undefined1 *local_c;
  undefined4 uStack_8;
  
  local_c = (undefined1 *)&uStack_8;
  local_10 = (wchar_t *)0xffffffff;
  uStack_8 = param_3;
  TAsGenelCmp_AssignDsRecord(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3a8),
               *(undefined4 *)(param_1 + 0x554));
  local_10 = L"BLKODU";
  TAsGenelCmp_AssignDsRecord(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x6c0),
               *(undefined4 *)(param_1 + 0x554),0,&local_10);
  return;
}

