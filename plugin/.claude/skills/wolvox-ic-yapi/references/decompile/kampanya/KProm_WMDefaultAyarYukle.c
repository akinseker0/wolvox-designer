// KProm_WMDefaultAyarYukle  entry=02038a00  body=226 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x20375d8  K_PromosyonTanimU.TK_PromosyonTanimF.HassasiyetAyarla
//   0x183c1f0  WolvoxGenel.TPromosyonGenel.FillDurumuToCombo
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x434f1c  Variants.@VarClr



/* WARNING: Type propagation algorithm not settling */

void KProm_WMDefaultAyarYukle(int param_1)

{
  int *piVar1;
  undefined *puVar2;
  undefined4 *in_FS_OFFSET;
  byte bVar3;
  undefined1 *apuStackY_1800 [1519];
  undefined1 *puVar4;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  
  bVar3 = 0;
  puStack_34 = &stack0xfffffffc;
  puVar4 = &stack0xfffffffc;
  uStack_24 = 0;
  uStack_20 = 0;
  uStack_1c = 0;
  uStack_18 = 0;
  puStack_38 = &UNK_02038ae2;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffc4;
  TK_PromosyonTanimF_HassasiyetAyarla(param_1);
  piVar1 = *(int **)(*(int *)(param_1 + 0x4a8) + 0x310);
  (**(code **)(*piVar1 + 8))
            (piVar1,*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x44));
  piVar1 = *(int **)(*(int *)(param_1 + 0x4a8) + 0x314);
  (**(code **)(*piVar1 + 8))
            (piVar1,*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x44));
  TPromosyonGenel_FillDurumuToCombo(&DAT_01808ef4,*(undefined4 *)(param_1 + 0x494),0,0xffffffff);
  Variants__VarFromInt64(&stack0xffffffdc);
  uStack_14 = uStack_24;
  *(undefined4 *)((int)&stack0xfffffff0 + (uint)bVar3 * 0xfffffffe * 4) =
       (&stack0xffffffe0)[(uint)bVar3 * 0xfffffffe];
  *(undefined4 *)(&stack0xfffffff4 + (uint)bVar3 * -8 + (uint)bVar3 * -8) =
       *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar3 * -8 + (uint)bVar3 * -8);
  *(undefined4 *)
   ((int)(&stack0xfffffff4 + (uint)bVar3 * -8 + (uint)bVar3 * -8) + ((uint)bVar3 * -2 + 1) * 4) =
       ((undefined4 *)((int)&stack0xffffffe4 + (uint)bVar3 * -8 + (uint)bVar3 * -8))
       [(uint)bVar3 * -2 + 1];
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3c8),&stack0xffffffec);
  puVar2 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = 0;
  *(undefined4 *)(puVar2 + 4) = 0;
  *in_FS_OFFSET = 0;
  Variants__VarClr(&stack0xffffffdc,0,puVar4,&UNK_02038ae9);
  return;
}

