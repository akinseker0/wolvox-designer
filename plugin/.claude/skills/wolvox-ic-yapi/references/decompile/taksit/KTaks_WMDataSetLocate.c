// KTaks_WMDataSetLocate  entry=01bf5278  body=830 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17a3db4  AsGenelU.TAsGenelCmp.FormClose_DsKontrol
//   0x1bf5cd8  K_TaksitKayitU.TK_TaksitKayitF.TaksitToplamKontrol
//   0x24ed69c  Genel._
//   0x40d030  System.LoadResString
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x6088fc  DB.TNumericField.SetDisplayFormat
//   0xb29a18  JvBaseEdits.TJvCustomNumEdit.SetDisplayFormat
//   0xb29b7c  JvBaseEdits.TJvCustomNumEdit.SetDecimalPlaces
//   0x1bf5968  K_TaksitKayitU.TK_TaksitKayitF.TaksitTopla
//   0x40a20c  System.@FinalizeArray
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1bf55d0  "Toplam taksit tutarı ana hareket toplam tutarına eşit değil."
//   0x1bf5658  "\n"



void KTaks_WMDataSetLocate(int param_1)

{
  undefined *puVar1;
  undefined1 *puVar2;
  char cVar3;
  int iVar4;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  bool bVar5;
  byte bVar6;
  undefined1 *apuStack_1860 [1554];
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  bVar6 = 0;
  apuStack_1860[0x611] = &stack0xfffffffc;
  iVar4 = 0x10;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  apuStack_1860[0x610] = &UNK_01bf55b6;
  apuStack_1860[0x60f] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1860 + 0x60f;
  bVar5 = false;
  if (*(int *)(PTR_DAT_026cfcfc + 4) == 0) {
    bVar5 = *(int *)PTR_DAT_026cfcfc == 0;
  }
  puVar2 = &stack0xfffffffc;
  if (bVar5) goto LAB_01bf5575;
  bVar5 = false;
  if (*(int *)(PTR_DAT_026cef80 + 4) == 0) {
    bVar5 = *(int *)PTR_DAT_026cef80 == 0;
  }
  puVar2 = &stack0xfffffffc;
  if (bVar5) goto LAB_01bf5575;
  apuStack_1860[0x60e] = (undefined1 *)0x1bf52d4;
  cVar3 = TAsGenelCmp_FormClose_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x5b8));
  puVar1 = PTR_DAT_026cef80;
  if (cVar3 == '\0') {
    *(undefined4 *)PTR_DAT_026cef80 = 0;
    *(undefined4 *)(puVar1 + 4) = 0;
    puVar1 = PTR_DAT_026cfcfc;
    *(undefined4 *)PTR_DAT_026cfcfc = 0;
    *(undefined4 *)(puVar1 + 4) = 0;
    puVar2 = apuStack_1860[0x611];
    goto LAB_01bf5575;
  }
  apuStack_1860[0x60e] = (undefined1 *)0x1bf5308;
  cVar3 = TK_TaksitKayitF_TaksitToplamKontrol(param_1);
  if (cVar3 == '\0') {
    apuStack_1860[0x60e] = (undefined1 *)0x20;
    apuStack_1860[0x60d] = (undefined1 *)0x1bf531f;
    Genel__(&UNK_01bf55d0,&uStack_c);
    apuStack_1860[0x60d] = (undefined1 *)uStack_c;
    apuStack_1860[0x60c] = &UNK_01bf5658;
    apuStack_1860[0x60b] = (undefined1 *)0x1bf5334;
    System_LoadResString(PTR_PTR_026cdc68,&stack0xffffffec);
    apuStack_1860[0x60b] = (undefined1 *)0x1bf533f;
    Genel__(unaff_ESI,&stack0xfffffff0);
    apuStack_1860[0x60a] = (undefined1 *)0x1bf534f;
    apuStack_1860[0x60b] = (undefined1 *)unaff_EBX;
    System__UStrCatN(&uStack_8,3);
    apuStack_1860[0x60a] = (undefined1 *)0x1bf5363;
    iVar4 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,uStack_8,0x100);
    puVar1 = PTR_DAT_026cef80;
    if (iVar4 == 7) {
      *(undefined4 *)PTR_DAT_026cef80 = 0;
      *(undefined4 *)(puVar1 + 4) = 0;
      puVar1 = PTR_DAT_026cfcfc;
      *(undefined4 *)PTR_DAT_026cfcfc = 0;
      *(undefined4 *)(puVar1 + 4) = 0;
      puVar2 = apuStack_1860[0x611];
      goto LAB_01bf5575;
    }
  }
  apuStack_1860[0x60a] = (undefined1 *)0x0;
  apuStack_1860[0x609] = *(undefined1 **)(PTR_DAT_026cfcfc + 4);
  apuStack_1860[0x608] = *(undefined1 **)PTR_DAT_026cfcfc;
  apuStack_1860[0x607] = (undefined1 *)0x1bf53a7;
  Variants__VarFromInt64(apuStack_1860 + 0x60b);
  apuStack_1860[0x60f] = apuStack_1860[0x60b];
  apuStack_1860[(uint)bVar6 * -2 + 0x610] = apuStack_1860[(uint)bVar6 * -2 + 0x60c];
  apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x611] =
       apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x60d];
  (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x611)[(uint)bVar6 * -2 + 1] =
       (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x60d)[(uint)bVar6 * -2 + 1];
  apuStack_1860[0x609] = (undefined1 *)0x1bf53c6;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x40c),
               apuStack_1860 + 0x60f);
  apuStack_1860[0x609] = (undefined1 *)0x0;
  apuStack_1860[0x608] = *(undefined1 **)(PTR_DAT_026cef80 + 4);
  apuStack_1860[0x607] = *(undefined1 **)PTR_DAT_026cef80;
  apuStack_1860[0x606] = (undefined1 *)0x1bf53dc;
  Variants__VarFromInt64(apuStack_1860 + 0x607);
  apuStack_1860[0x60f] = apuStack_1860[0x607];
  apuStack_1860[(uint)bVar6 * -2 + 0x610] = apuStack_1860[(uint)bVar6 * -2 + 0x608];
  apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x611] =
       apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x609];
  (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x611)[(uint)bVar6 * -2 + 1] =
       (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x609)[(uint)bVar6 * -2 + 1];
  apuStack_1860[0x608] = (undefined1 *)0x1bf53fb;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x458),
               apuStack_1860 + 0x60f);
  apuStack_1860[0x608] = (undefined1 *)0x1;
  apuStack_1860[0x607] = *(undefined1 **)(PTR_DAT_026cfcfc + 4);
  apuStack_1860[0x606] = *(undefined1 **)PTR_DAT_026cfcfc;
  apuStack_1860[0x605] = (undefined1 *)0x1bf5411;
  Variants__VarFromInt64(apuStack_1860 + 0x5fb);
  apuStack_1860[0x5ff] = apuStack_1860[0x5fb];
  apuStack_1860[(uint)bVar6 * -2 + 0x600] = apuStack_1860[(uint)bVar6 * -2 + 0x5fc];
  apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x601] =
       apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5fd];
  (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x601)[(uint)bVar6 * -2 + 1] =
       (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5fd)[(uint)bVar6 * -2 + 1];
  apuStack_1860[0x607] = *(undefined1 **)(PTR_DAT_026cef80 + 4);
  apuStack_1860[0x606] = *(undefined1 **)PTR_DAT_026cef80;
  apuStack_1860[0x605] = (undefined1 *)0x1bf542f;
  Variants__VarFromInt64(apuStack_1860 + 0x5f7);
  apuStack_1860[0x603] = apuStack_1860[0x5f7];
  apuStack_1860[(uint)bVar6 * -2 + 0x604] = apuStack_1860[(uint)bVar6 * -2 + 0x5f8];
  apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x605] =
       apuStack_1860[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5f9];
  (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x605)[(uint)bVar6 * -2 + 1] =
       (apuStack_1860 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5f9)[(uint)bVar6 * -2 + 1];
  apuStack_1860[0x607] = (undefined1 *)0x1bf544e;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x5b8),
               apuStack_1860 + 0x5ff);
  apuStack_1860[0x607] = (undefined1 *)0x1bf5459;
  iVar4 = (**(code **)(**(int **)(param_1 + 0x498) + 100))();
  if (iVar4 == 1) {
    apuStack_1860[0x607] = (undefined1 *)0x1bf5467;
    iVar4 = (**(code **)(**(int **)(param_1 + 0x4ac) + 100))();
    if (iVar4 != 1) goto LAB_01bf54cc;
    apuStack_1860[0x607] = (undefined1 *)0x1bf547d;
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x5cc),*(undefined4 *)PTR_DAT_026cce64);
    apuStack_1860[0x607] = (undefined1 *)0x1bf5490;
    TJvCustomNumEdit_SetDisplayFormat(*(undefined4 *)(param_1 + 0x544),*(undefined4 *)PTR_DAT_026cce64);
    apuStack_1860[0x607] = (undefined1 *)0x1bf54a4;
    TJvCustomNumEdit_SetDecimalPlaces(*(undefined4 *)(param_1 + 0x544),(int)*(short *)PTR_DAT_026cf5ec);
    apuStack_1860[0x607] = (undefined1 *)0x1bf54b7;
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x500),*(undefined4 *)PTR_DAT_026cce64);
    apuStack_1860[0x607] = (undefined1 *)0x1bf54ca;
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x504),*(undefined4 *)PTR_DAT_026cce64);
  }
  else {
LAB_01bf54cc:
    apuStack_1860[0x607] = (undefined1 *)0x1bf54df;
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x5cc),*(undefined4 *)PTR_DAT_026ce6c0);
    apuStack_1860[0x607] = (undefined1 *)0x1bf54f2;
    TJvCustomNumEdit_SetDisplayFormat(*(undefined4 *)(param_1 + 0x544),*(undefined4 *)PTR_DAT_026ce6c0);
    apuStack_1860[0x607] = (undefined1 *)0x1bf5506;
    TJvCustomNumEdit_SetDecimalPlaces(*(undefined4 *)(param_1 + 0x544),(int)*(short *)PTR_DAT_026d0dd4);
    apuStack_1860[0x607] = (undefined1 *)0x1bf5519;
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x500),*(undefined4 *)PTR_DAT_026ce6c0);
    apuStack_1860[0x607] = (undefined1 *)0x1bf552c;
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x504),*(undefined4 *)PTR_DAT_026ce6c0);
  }
  puVar1 = PTR_DAT_026cef80;
  *(undefined4 *)PTR_DAT_026cef80 = 0;
  *(undefined4 *)(puVar1 + 4) = 0;
  puVar1 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = 0;
  *(undefined4 *)(puVar1 + 4) = 0;
  apuStack_1860[0x607] = (undefined1 *)0x1bf5557;
  TK_TaksitKayitF_TaksitTopla(param_1);
  puVar2 = apuStack_1860[0x611];
  if (*(int *)(*(int *)(param_1 + 0x5b8) + 0x54) <= *(int *)(*(int *)(param_1 + 0x5b8) + 0x58)) {
    apuStack_1860[0x60a] = (undefined1 *)0x1bf5575;
    (**(code **)(**(int **)(param_1 + 0x510) + 0xe8))();
    puVar2 = apuStack_1860[0x611];
  }
LAB_01bf5575:
  apuStack_1860[0x611] = puVar2;
  *in_FS_OFFSET = apuStack_1860[0x60b];
  apuStack_1860[0x60d] = &UNK_01bf55bd;
  apuStack_1860[0x60c] = (undefined1 *)0x1bf5595;
  System__FinalizeArray(apuStack_1860 + 0x5f7,&DAT_00401304,2);
  apuStack_1860[0x60c] = (undefined1 *)0x1bf55a8;
  System__FinalizeArray(apuStack_1860 + 0x607,&DAT_00401304,2);
  apuStack_1860[0x60c] = (undefined1 *)0x1bf55b5;
  System__LStrArrayClr(&stack0xffffffec,4);
  return;
}

