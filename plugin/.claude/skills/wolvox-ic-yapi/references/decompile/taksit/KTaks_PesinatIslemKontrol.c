// TK_TaksitOdeF_PesinatIslemKontrol  entry=01be9fcc  body=236 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1be9fcc  K_TaksitOdeU.TK_TaksitOdeF.PesinatIslemKontrol
//   0x1beff48  K_TaksitOdeU.TK_TaksitOdeF.SetAktifHesap
//   0xb56094  sGroupBox.TsRadioGroup.SetItemIndex
//   0xb2a340  JvBaseEdits.TJvCustomNumEdit.SetValue
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1bea0d8  "Lütfen şimdi peşinat ödemesini giriniz."



void TK_TaksitOdeF_PesinatIslemKontrol(int param_1)

{
  int *piVar1;
  undefined1 *puVar2;
  undefined2 extraout_var;
  uint *in_FS_OFFSET;
  float10 in_ST0;
  uint uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  puStack_1c = &DAT_01bea0b8;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (uint)&uStack_20;
  puVar2 = &stack0xfffffffc;
  if (*(char *)(*(int *)(param_1 + 0x76c) + 0x810) != '\0') {
    piVar1 = *(int **)(*(int *)(param_1 + 0x76c) + 0x4fc);
    (**(code **)(*piVar1 + 0x74))(piVar1,&local_8);
    TK_TaksitOdeF_SetAktifHesap(param_1,local_8);
    (**(code **)(**(int **)(*(int *)(param_1 + 0x76c) + 0x504) + 0x5c))();
    if (in_ST0 <= (float10)0.0) {
      uStack_20 = 0x1bea04c;
      TsRadioGroup_SetItemIndex(*(undefined4 *)(param_1 + 0x708),1);
    }
    else {
      uStack_20 = 0x1bea03a;
      TsRadioGroup_SetItemIndex(*(undefined4 *)(param_1 + 0x708),0);
    }
    uStack_20 = (uint)*(ushort *)(*(int *)(param_1 + 0x76c) + 0x820);
    TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x6c4));
    uStack_20 = *(uint *)(DAT_027a9e40 + 0x628);
    Genel__(&DAT_01bea0d8,&local_c);
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_c,CONCAT22(extraout_var,2));
    puVar2 = puStack_18;
  }
  puStack_18 = puVar2;
  puVar2 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_01bea0bf;
  puStack_1c = (undefined *)0x1bea0b7;
  System__LStrArrayClr(&local_c,2,puVar2);
  return;
}

