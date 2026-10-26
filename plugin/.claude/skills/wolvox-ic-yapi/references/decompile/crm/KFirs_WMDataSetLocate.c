// KFirs_WMDataSetLocate  entry=01d69160  body=209 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17a3db4  AsGenelU.TAsGenelCmp.FormClose_DsKontrol
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x434f1c  Variants.@VarClr



/* WARNING: Type propagation algorithm not settling */

void KFirs_WMDataSetLocate(void)

{
  undefined *puVar1;
  undefined1 *puVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  byte bVar4;
  undefined1 *apuStack_1800 [1525];
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  
  bVar4 = 0;
  apuStack_1800[0x5f4] = &stack0xfffffffc;
  uStack_24 = 0;
  uStack_20 = 0;
  uStack_1c = 0;
  uStack_18 = 0;
  apuStack_1800[0x5f3] = &UNK_01d69231;
  apuStack_1800[0x5f2] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1800 + 0x5f2;
  if (*(int *)(PTR_DAT_026cfcfc + 4) == 0) {
    puVar2 = &stack0xfffffffc;
    if (*(int *)PTR_DAT_026cfcfc == 0) goto LAB_01d6921b;
  }
  else {
    puVar2 = &stack0xfffffffc;
    if (*(int *)(PTR_DAT_026cfcfc + 4) < 1) goto LAB_01d6921b;
  }
  apuStack_1800[0x5f1] = (undefined1 *)0x1d691b5;
  cVar3 = TAsGenelCmp_FormClose_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,
                       *(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x18c));
  puVar1 = PTR_DAT_026cfcfc;
  if (cVar3 == '\0') {
    *(undefined4 *)PTR_DAT_026cfcfc = 0;
    *(undefined4 *)(puVar1 + 4) = 0;
    puVar2 = apuStack_1800[0x5f4];
  }
  else {
    apuStack_1800[0x5f1] = (undefined1 *)0x0;
    Variants__VarFromInt64(&stack0xffffffdc);
    uStack_14 = uStack_24;
    *(undefined4 *)((int)&stack0xfffffff0 + (uint)bVar4 * 0xfffffffe * 4) =
         (&stack0xffffffe0)[(uint)bVar4 * 0xfffffffe];
    *(undefined4 *)(&stack0xfffffff4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
         *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8);
    *(undefined4 *)
     ((int)(&stack0xfffffff4 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
         ((undefined4 *)((int)&stack0xffffffe4 + (uint)bVar4 * -8 + (uint)bVar4 * -8))
         [(uint)bVar4 * -2 + 1];
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x18c),
                 &stack0xffffffec);
    puVar1 = PTR_DAT_026cfcfc;
    *(undefined4 *)PTR_DAT_026cfcfc = 0;
    *(undefined4 *)(puVar1 + 4) = 0;
    puVar2 = apuStack_1800[0x5f4];
  }
LAB_01d6921b:
  apuStack_1800[0x5f4] = puVar2;
  puVar2 = apuStack_1800[0x5f3];
  *in_FS_OFFSET = apuStack_1800[0x5f1];
  apuStack_1800[0x5f3] = &UNK_01d69238;
  apuStack_1800[0x5f2] = (undefined1 *)0x1d69230;
  Variants__VarClr(&stack0xffffffdc,apuStack_1800[0x5f1],puVar2);
  return;
}

