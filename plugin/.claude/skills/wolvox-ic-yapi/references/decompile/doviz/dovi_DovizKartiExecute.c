// dovi_DovizKartiExecute  entry=01a7ed70  body=157 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x24ecbd8  Genel.FormGoster
//   0x407e58  System.@LStrArrayClr



void dovi_DovizKartiExecute(int param_1)

{
  undefined4 uVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_01a7ee0d;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  uVar1 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x43c),0,
                       *(undefined4 *)(param_1 + 0x3e4),
                       *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  System_LoadResString(PTR_PTR_026ccc64,&uStack_c);
  Genel__(uStack_c,&uStack_8);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar1,uStack_8);
  uVar2 = 0xffffffff;
  uVar1 = 0;
  Genel_FormGoster(&PTR_FUN_01a81e58,PTR_DAT_026cf9cc,1,0,0,0xffffffff,0);
  *in_FS_OFFSET = uVar1;
  System__LStrArrayClr(&uStack_c,2,uVar2,&UNK_01a7ee14);
  return;
}

