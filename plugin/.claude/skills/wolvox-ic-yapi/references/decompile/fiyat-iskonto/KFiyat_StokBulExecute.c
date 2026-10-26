// KFiyat_StokBulExecute  entry=020f3674  body=121 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x20f4310  K_FiyatListeU.TK_FiyatListeF.ListeEnable
//   0x24ed260  Genel.FormGosterModal
//   0x20f5924  K_FiyatListeU.TK_FiyatListeF.BirimPanelAyalarla
//   0x406a0c  System.TObject.Free



void KFiyat_StokBulExecute(undefined4 param_1)

{
  undefined4 uVar1;
  char cVar2;
  
  cVar2 = TK_FiyatListeF_ListeEnable(param_1);
  if (cVar2 == '\0') {
    return;
  }
  Genel_FormGosterModal(&PTR_FUN_01cf0134,PTR_DAT_026cfd30,0,0,0xffffffff,0);
  (**(code **)(**(int **)PTR_DAT_026cfd30 + 0x110))();
  if (*(int *)(PTR_DAT_026cd740 + 4) == 0) {
    if (*(int *)PTR_DAT_026cd740 == 0) goto LAB_020f36d5;
  }
  else if (*(int *)(PTR_DAT_026cd740 + 4) < 1) goto LAB_020f36d5;
  TK_FiyatListeF_BirimPanelAyalarla(param_1,*(undefined4 *)(*(int *)PTR_DAT_026cfd30 + 0x3c0),0,0);
LAB_020f36d5:
  uVar1 = *(undefined4 *)PTR_DAT_026cfd30;
  *(undefined4 *)PTR_DAT_026cfd30 = 0;
  TObject_Free(uVar1);
  return;
}

