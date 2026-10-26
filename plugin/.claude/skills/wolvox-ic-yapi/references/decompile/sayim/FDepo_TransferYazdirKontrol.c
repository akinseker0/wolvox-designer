// FDepo_TransferYazdirKontrol  entry=0222de9c  body=89 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed69c  Genel._
//   0x17af33c  AsGenelU.TAsGenelCmp.MesajBilgiExitB
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x222df0c  "Öncelikle transfer işlemini tamamlayınız."



void FDepo_TransferYazdirKontrol(int param_1)

{
  undefined4 uVar1;
  undefined *puVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_0222def5;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  uVar1 = *(undefined4 *)(param_1 + 0x554);
  Genel__(&UNK_0222df0c,&uStack_8);
  TAsGenelCmp_MesajBilgiExitB(*(undefined4 *)PTR_DAT_026cdad8,*(byte *)(param_1 + 0x8a0) ^ 1,uStack_8);
  puVar2 = puStack_14;
  *in_FS_OFFSET = uVar1;
  puStack_14 = &UNK_0222defc;
  uStack_18 = 0x222def4;
  System__LStrClr(&uStack_8,uVar1,puVar2);
  return;
}

