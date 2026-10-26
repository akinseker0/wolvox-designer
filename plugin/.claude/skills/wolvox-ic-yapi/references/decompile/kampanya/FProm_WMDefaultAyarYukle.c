// FProm_WMDefaultAyarYukle  entry=021fd6e4  body=147 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x183c1f0  WolvoxGenel.TPromosyonGenel.FillDurumuToCombo
//   0x179cd08  AsGenelU.TAsGenelCmp.FFormAyarYukle



void FProm_WMDefaultAyarYukle(int param_1,undefined4 param_2,undefined4 param_3)

{
  int *piVar1;
  undefined4 uStack_10;
  undefined1 *puStack_c;
  undefined4 uStack_8;
  
  puStack_c = (undefined1 *)0x21fd6ef;
  uStack_8 = param_3;
  FProm_Temizle(param_1);
  piVar1 = *(int **)(*(int *)(param_1 + 0x484) + 0x310);
  puStack_c = (undefined1 *)0x21fd710;
  (**(code **)(*piVar1 + 8))
            (piVar1,*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x44));
  piVar1 = *(int **)(*(int *)(param_1 + 0x484) + 0x314);
  puStack_c = (undefined1 *)0x21fd731;
  (**(code **)(*piVar1 + 8))
            (piVar1,*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x44));
  uStack_10 = 0xffffffff;
  puStack_c = (undefined1 *)&uStack_8;
  TPromosyonGenel_FillDurumuToCombo(&DAT_01808ef4,*(undefined4 *)(param_1 + 0x488),0);
  uStack_10 = 0;
  TAsGenelCmp_FFormAyarYukle(*(undefined4 *)PTR_DAT_026cdad8,param_1,&uStack_10,0,0,0,
               *(undefined4 *)(param_1 + 0x3c4),0xffffffff,&uStack_10,0);
  return;
}

