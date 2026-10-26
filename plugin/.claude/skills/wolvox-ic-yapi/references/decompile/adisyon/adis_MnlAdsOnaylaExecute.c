// TF_EAdisyonF_MnlAdsOnaylaExecute  entry=020d68fc  body=235 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x20d68fc  F_EAdisyonU.TF_EAdisyonF.MnlAdsOnaylaExecute
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af33c  AsGenelU.TAsGenelCmp.MesajBilgiExitB
//   0x1877eb8  EAdisyonSenderU.TEAdisyonSender.ConnectEAD
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x4fbfc8  Controls.TControl.SetText
//   0x17b02b0  AsGenelU.TAsGenelCmp.PanelFormGoster
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x20d6a00  "Entegratör Bağlantısı Kurulamadı."



void TF_EAdisyonF_MnlAdsOnaylaExecute(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined2 extraout_var;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined1 *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_1c = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  puStack_20 = &DAT_020d69e7;
  puStack_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_24;
  System_LoadResString(PTR_PTR_026cdb58,&local_c,0,*(undefined4 *)(param_1 + 0x3f4));
  Genel__(local_c,&local_8);
  uVar4 = local_8;
  iVar3 = (**(code **)(**(int **)(param_1 + 0x490) + 0x17c))();
  TAsGenelCmp_MesajBilgiExitB(*(undefined4 *)PTR_DAT_026cdad8,
               CONCAT31((int3)((uint)extraout_EDX >> 8),0 < iVar3) ^ 1,uVar4);
  cVar2 = TEAdisyonSender_ConnectEAD(*(undefined4 *)(param_1 + 0x5d0));
  if (cVar2 == '\0') {
    uVar4 = 0;
    Genel__(&DAT_020d6a00,&local_10);
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_10,CONCAT22(extraout_var,1));
  }
  else {
    (**(code **)(**(int **)(param_1 + 0x57c) + 0x74))(*(int **)(param_1 + 0x57c),&local_14);
    puStack_24 = (undefined1 *)0x20d69ab;
    TControl_SetText(*(undefined4 *)(param_1 + 0x58c),local_14);
    puStack_24 = (undefined1 *)0x1;
    uVar4 = 1;
    TAsGenelCmp_PanelFormGoster(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x584),
                 *(undefined4 *)(*(int *)(param_1 + 0x3bc) + 0x7c),1,1);
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = uVar4;
  puStack_24 = &LAB_020d69ee;
  System__LStrArrayClr(&local_14,4,puVar1);
  return;
}

