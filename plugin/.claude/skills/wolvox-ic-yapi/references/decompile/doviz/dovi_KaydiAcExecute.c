// dovi_KaydiAcExecute  entry=020dd968  body=240 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x409a08  System.@UStrEqual
//   0x24f55b4  Genel.OpenOldInvoice
//   0x24f58f0  Genel.OpenOldDispatch
//   0x407e58  System.@LStrArrayClr



void dovi_KaydiAcExecute(int param_1)

{
  undefined *puVar1;
  int iVar2;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar3;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  puStack_20 = &UNK_020dda58;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  iVar2 = (**(code **)(**(int **)(param_1 + 1000) + 0x17c))();
  uVar3 = iVar2 == 0;
  if (iVar2 < 1) {
    uStack_28 = *(undefined4 *)(param_1 + 0x3dc);
    System_LoadResString(PTR_PTR_026cdb58,&uStack_14);
    Genel__(uStack_14,&uStack_10);
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,uStack_10,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  }
  else {
    (**(code **)(**(int **)(param_1 + 0x484) + 0x74))(*(int **)(param_1 + 0x484),&uStack_8);
    System__UStrEqual(uStack_8,L"KURFARKI_F");
    if ((bool)uVar3) {
      uStack_28 = (**(code **)(**(int **)(param_1 + 0x480) + 0x68))();
      Genel_OpenOldInvoice(0,0xffffffff,1);
    }
    else {
      uStack_28 = 0x20dd9da;
      (**(code **)(**(int **)(param_1 + 0x484) + 0x74))(*(int **)(param_1 + 0x484),&uStack_c);
      System__UStrEqual(uStack_c,L"KURFARKI_I");
      if ((bool)uVar3) {
        uStack_28 = (**(code **)(**(int **)(param_1 + 0x480) + 0x68))();
        Genel_OpenOldDispatch(0,0xffffffff,1);
      }
    }
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_020dda5f;
  uStack_24 = 0x20dda57;
  System__LStrArrayClr(&uStack_14,4,puVar1);
  return;
}

