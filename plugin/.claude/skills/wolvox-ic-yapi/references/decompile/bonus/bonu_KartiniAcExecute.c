// bonu_KartiniAcExecute  entry=0240fbc0  body=204 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x24ecbd8  Genel.FormGoster
//   0x1fdbddc  K_CariU.TK_CariF.SetFilterDs
//   0x407e58  System.@LStrArrayClr



void bonu_KartiniAcExecute(int param_1)

{
  undefined *puVar1;
  int iVar2;
  undefined4 uVar3;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_0240fc8c;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  iVar2 = (**(code **)(**(int **)(param_1 + 0x3c8) + 0x17c))();
  if (iVar2 < 1) {
    uStack_20 = *(undefined4 *)(param_1 + 0x460);
    System_LoadResString(PTR_PTR_026cdb58,&uStack_c);
    Genel__(uStack_c,&uStack_8);
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,uStack_8,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  }
  else {
    uVar3 = (**(code **)(**(int **)(param_1 + 0x404) + 0x68))();
    puVar1 = PTR_DAT_026cfcfc;
    *(undefined4 *)PTR_DAT_026cfcfc = uVar3;
    *(undefined4 *)(puVar1 + 4) = extraout_EDX;
    puStack_14 = (undefined1 *)0x0;
    puStack_18 = (undefined *)0xffffffff;
    uStack_1c = 0;
    uStack_20 = 0;
    Genel_FormGoster(&PTR_FUN_01fc08e8,PTR_DAT_026ced54,1);
    if (*(int *)PTR_DAT_026ced54 != 0) {
      TK_CariF_SetFilterDs(*(undefined4 *)PTR_DAT_026ced54,*(undefined4 *)(param_1 + 0x3c8));
    }
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_0240fc93;
  uStack_1c = 0x240fc8b;
  System__LStrArrayClr(&uStack_c,2,puVar1);
  return;
}

