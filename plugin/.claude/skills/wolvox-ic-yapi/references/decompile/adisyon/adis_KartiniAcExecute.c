// adis_KartiniAcExecute  entry=020d674c  body=229 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af25c  AsGenelU.TAsGenelCmp.MesajBilgiB
//   0x24f55b4  Genel.OpenOldInvoice
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x20d684c  "Faturası bulunamadı."



void adis_KartiniAcExecute(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 uVar3;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_020d6831;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iVar2 = (**(code **)(**(int **)(param_1 + 0x490) + 0x17c))();
  if (iVar2 < 1) {
    System_LoadResString(PTR_PTR_026cdb58,&uStack_10);
    Genel__(uStack_10,&uStack_c);
    TAsGenelCmp_MesajBilgiB(*(undefined4 *)PTR_DAT_026cdad8,uStack_c,*(undefined4 *)(param_1 + 0x5b8));
    goto LAB_020d6816;
  }
  iVar2 = (**(code **)(**(int **)(param_1 + 0x580) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar2 != 0) {
LAB_020d6791:
      iVar2 = (**(code **)(**(int **)(param_1 + 0x5c0) + 100))();
      if (iVar2 == 0) {
        (**(code **)(**(int **)(param_1 + 0x580) + 0x68))();
        uVar3 = (**(code **)(**(int **)(param_1 + 0x5bc) + 100))();
        Genel_OpenOldInvoice(0,uVar3,1);
        goto LAB_020d6816;
      }
    }
  }
  else if (0 < extraout_EDX) goto LAB_020d6791;
  Genel__(&UNK_020d684c,&uStack_8);
  TAsGenelCmp_MesajBilgiB(*(undefined4 *)PTR_DAT_026cdad8,uStack_8,*(undefined4 *)(param_1 + 0x5b8));
LAB_020d6816:
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_020d6838;
  puStack_1c = (undefined *)0x20d6830;
  System__LStrArrayClr(&uStack_10,3,puVar1);
  return;
}

