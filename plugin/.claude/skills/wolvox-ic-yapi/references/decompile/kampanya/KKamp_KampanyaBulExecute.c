// TK_KampanyaF_KampanyaBulExecute  entry=01d66020  body=263 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d66020  K_KampanyaU.TK_KampanyaF.KampanyaBulExecute
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x24ed260  Genel.FormGosterModal
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr



/* WARNING: Type propagation algorithm not settling */

void TK_KampanyaF_KampanyaBulExecute(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  byte bVar4;
  undefined1 *apuStackY_1808 [1526];
  undefined1 *local_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined *puStack_20;
  undefined1 *local_1c;
  undefined4 local_c;
  undefined4 local_8;
  
  bVar4 = 0;
  local_1c = &stack0xfffffffc;
  iVar3 = 5;
  do {
    local_8 = 0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_20 = &DAT_01d66127;
  puStack_24 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffdc;
  uStack_28 = 0x1d6605d;
  cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,
                       *(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x130),0);
  if (cVar2 == '\0') {
    uStack_28 = 0;
    local_2c = (undefined1 *)0xffffffff;
    Genel_FormGosterModal(&PTR_FUN_019b1104,PTR_DAT_026cfaac,1,0);
    if (*(int *)(PTR_DAT_026cd740 + 4) == 0) {
      if (*(int *)PTR_DAT_026cd740 == 0) goto LAB_01d66104;
    }
    else if (*(int *)(PTR_DAT_026cd740 + 4) < 1) goto LAB_01d66104;
    uStack_28 = 0;
    local_2c = *(undefined1 **)(PTR_DAT_026cd740 + 4);
    Variants__VarFromInt64(&stack0xffffffd4);
    local_1c = local_2c;
    *(undefined4 *)(&stack0xffffffe8 + (uint)bVar4 * -8) =
         (&stack0xffffffd8)[(uint)bVar4 * 0xfffffffe];
    *(undefined **)(&stack0xffffffec + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
         (&stack0xffffffdc)[(uint)bVar4 * -2 + (uint)bVar4 * -2];
    *(undefined **)
     ((int)(&stack0xffffffec + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
         (&stack0xffffffdc + (uint)bVar4 * -2 + (uint)bVar4 * -2)[(uint)bVar4 * -2 + 1];
    local_2c = (undefined1 *)0x1d66104;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x130),
                 &stack0xffffffe4);
  }
  else {
    uStack_28 = *(undefined4 *)(param_1 + 0x3dc);
    local_2c = (undefined1 *)0x1d66075;
    System_LoadResString(PTR_PTR_026ccc64,&stack0xfffffff4);
    local_2c = (undefined1 *)0x1d66080;
    Genel__(local_c,&local_8);
    local_2c = (undefined1 *)0x1d6609a;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_8,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  }
LAB_01d66104:
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_01d6612e;
  puStack_24 = (undefined *)0x1d66119;
  Variants__VarClr(&stack0xffffffd4,uStack_28,puVar1);
  puStack_24 = (undefined *)0x1d66126;
  System__LStrArrayClr(&stack0xfffffff4,2);
  return;
}

