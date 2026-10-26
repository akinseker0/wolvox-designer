// TK_TeklifF_CariBakiyeExecute  entry=01d343c4  body=142 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d343c4  K_TeklifU.TK_TeklifF.CariBakiyeExecute
//   0x24ecbd8  Genel.FormGoster
//   0x5aa468  Mask.TCustomMaskEdit.SetText
//   0x1ffcb88  A_HizliCariU.TA_HizliCariF.BakiyeHesapla
//   0x407e34  System.@LStrClr



void TK_TeklifF_CariBakiyeExecute(int param_1)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 in_stack_ffffffd8;
  undefined4 in_stack_ffffffe0;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = &stack0xfffffffc;
  local_8 = 0;
  puStack_14 = &DAT_01d34452;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  puVar1 = &stack0xfffffffc;
  if (*(char *)(*(int *)(param_1 + 0x474) + 0x86) != '\0') {
    in_stack_ffffffe0 = 0xffffffff;
    in_stack_ffffffd8 = 0;
    Genel_FormGoster(&PTR_FUN_01ffa4d4,PTR_DAT_026ce704,1,0,0,0xffffffff,0);
    puVar1 = puStack_10;
    if (*(int *)PTR_DAT_026ce704 != 0) {
      (**(code **)(**(int **)(param_1 + 0x9bc) + 0x74))(*(int **)(param_1 + 0x9bc),&local_8);
      TCustomMaskEdit_SetText(*(undefined4 *)(*(int *)PTR_DAT_026ce704 + 0x3c4),local_8);
      TA_HizliCariF_BakiyeHesapla(*(undefined4 *)PTR_DAT_026ce704);
      puVar1 = puStack_10;
    }
  }
  puStack_10 = puVar1;
  *in_FS_OFFSET = in_stack_ffffffd8;
  System__LStrClr(&local_8,in_stack_ffffffd8,in_stack_ffffffe0,&LAB_01d34459);
  return;
}

