// KTaks_WMDefaultAyarYukle  entry=01bf4ca0  body=916 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x4e0a1c  Forms.TApplication.ProcessMessages
//   0x24ed260  Genel.FormGosterModal
//   0x406a0c  System.TObject.Free
//   0x504f98  Controls.TWinControl.GetHandle
//   0x61503c  DB.TDataSet.Close
//   0x6088fc  DB.TNumericField.SetDisplayFormat
//   0xb29a18  JvBaseEdits.TJvCustomNumEdit.SetDisplayFormat
//   0xb29b7c  JvBaseEdits.TJvCustomNumEdit.SetDecimalPlaces
//   0x1bf5968  K_TaksitKayitU.TK_TaksitKayitF.TaksitTopla
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x1bf5050  "Otomatik taksitlendirme işlemi için bu kısmı kullanınız."



/* WARNING: Type propagation algorithm not settling */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void KTaks_WMDefaultAyarYukle(int param_1)

{
  undefined *puVar1;
  undefined *puVar2;
  undefined1 *puVar3;
  HWND hWnd;
  int iVar4;
  undefined2 extraout_var;
  int *in_FS_OFFSET;
  bool bVar5;
  byte bVar6;
  undefined1 *apuStackY_1850 [16];
  int aiStackY_1810 [493];
  undefined1 *apuStackY_105c [16];
  int aiStackY_101c [1001];
  undefined1 *puStackY_78;
  undefined1 *apuStackY_74 [4];
  undefined1 *apuStackY_64 [4];
  undefined1 *apuStackY_54 [4];
  undefined4 uStackY_44;
  undefined4 uStackY_40;
  UINT Msg;
  WPARAM wParam;
  LPARAM lParam;
  int aiStack_2c [2];
  undefined *puStack_24;
  undefined1 *puStack_20;
  int aiStack_10 [3];
  
  bVar6 = 0;
  puStack_20 = &stack0xfffffffc;
  aiStack_10[0] = 0xe;
  do {
    aiStack_10[2] = 0;
    aiStack_10[0] = aiStack_10[0] + -1;
  } while (aiStack_10[0] != 0);
  puStack_24 = &UNK_01bf5034;
  aiStack_2c[1] = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)(aiStack_2c + 1);
  puVar3 = &stack0xfffffffc;
  if (*(char *)(param_1 + 0x1ea) == '\0') goto LAB_01bf4ff8;
  bVar5 = false;
  if (*(int *)(PTR_DAT_026cfcfc + 4) == 0) {
    bVar5 = *(int *)PTR_DAT_026cfcfc == 0;
  }
  puVar3 = &stack0xfffffffc;
  if (!bVar5) {
    aiStack_2c[0] = 0;
    Variants__VarFromInt64(&puStack_24);
    aiStack_10[(uint)bVar6 * -2] = (int)(&puStack_20)[(uint)bVar6 * -2];
    aiStack_10[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 1] =
         *(int *)(&stack0xffffffe4 + (uint)bVar6 * -8 + (uint)bVar6 * -8);
    (aiStack_10 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 1)[(uint)bVar6 * -2 + 1] =
         *(int *)((int)(&stack0xffffffe4 + (uint)bVar6 * -8 + (uint)bVar6 * -8) +
                 ((uint)bVar6 * -2 + 1) * 4);
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x40c),&stack0xffffffec);
    puVar3 = puStack_20;
  }
  puStack_20 = puVar3;
  if ((*(int *)(PTR_DAT_026cef80 + 4) == 0) && (*(int *)PTR_DAT_026cef80 == 0)) {
    TApplication_ProcessMessages(*(undefined4 *)PTR_DAT_026cf3f4);
    Genel_FormGosterModal(&PTR_FUN_01bdda3c,_DAT_026cf144,0);
    (**(code **)(*(int *)*_DAT_026cf144 + 0x110))();
    puVar2 = PTR_DAT_026cfcfc;
    puVar1 = PTR_DAT_026cef80;
    bVar5 = false;
    if (*(int *)(*_DAT_026cf144 + 0x3d4) == 0) {
      bVar5 = *(int *)(*_DAT_026cf144 + 0x3d0) == 0;
    }
    if (bVar5) {
      *(undefined4 *)PTR_DAT_026cfcfc = 0;
      *(undefined4 *)(puVar2 + 4) = 0;
      iVar4 = *_DAT_026cf144;
      *_DAT_026cf144 = 0;
      TObject_Free(iVar4);
      lParam = 0;
      wParam = 0;
      Msg = 0x10;
      hWnd = (HWND)TWinControl_GetHandle(param_1);
      uStackY_40 = 0x1bf4dd4;
      PostMessageW(hWnd,Msg,wParam,lParam);
      puVar3 = puStack_20;
      goto LAB_01bf4ff8;
    }
    iVar4 = *_DAT_026cf144;
    *(undefined4 *)PTR_DAT_026cef80 = *(undefined4 *)(iVar4 + 0x3d0);
    *(undefined4 *)(puVar1 + 4) = *(undefined4 *)(iVar4 + 0x3d4);
    iVar4 = *_DAT_026cf144;
    *_DAT_026cf144 = 0;
    TObject_Free(iVar4);
  }
  bVar5 = false;
  if (*(int *)(PTR_DAT_026cfcfc + 4) == 0) {
    bVar5 = *(int *)PTR_DAT_026cfcfc == 0;
  }
  puVar3 = puStack_20;
  if (bVar5) goto LAB_01bf4ff8;
  bVar5 = false;
  if (*(int *)(PTR_DAT_026cef80 + 4) == 0) {
    bVar5 = *(int *)PTR_DAT_026cef80 == 0;
  }
  if (bVar5) goto LAB_01bf4ff8;
  TDataSet_Close(*(undefined4 *)(param_1 + 0x5b8));
  Variants__VarFromInt64(&stack0xffffffcc);
  aiStack_10[(uint)bVar6 * -2] = *(int *)(&stack0xffffffd0 + (uint)bVar6 * -8);
  aiStack_10[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 1] =
       aiStack_2c[(uint)bVar6 * -2 + (uint)bVar6 * -2];
  (aiStack_10 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 1)[(uint)bVar6 * -2 + 1] =
       (aiStack_2c + (uint)bVar6 * -2 + (uint)bVar6 * -2)[(uint)bVar6 * -2 + 1];
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x458),&stack0xffffffec);
  uStackY_40 = 0x1bf4e6d;
  Variants__VarFromInt64(apuStackY_1850 + 0x5fb);
  apuStackY_54[0] = apuStackY_64[0];
  apuStackY_1850[(uint)bVar6 * -2 + 0x600] = apuStackY_1850[(uint)bVar6 * -2 + 0x5fc];
  apuStackY_1850[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x601] =
       apuStackY_1850[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5fd];
  (apuStackY_1850 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x601)[(uint)bVar6 * -2 + 1] =
       (apuStackY_1850 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5fd)[(uint)bVar6 * -2 + 1];
  uStackY_40 = 0x1bf4e8b;
  Variants__VarFromInt64(apuStackY_1850 + 0x5f7);
  uStackY_44 = apuStackY_74[0];
  apuStackY_1850[(uint)bVar6 * -2 + 0x604] = apuStackY_1850[(uint)bVar6 * -2 + 0x5f8];
  *(undefined1 **)(&stack0xffffffc4 + (uint)bVar6 * -8 + (uint)bVar6 * -8) =
       apuStackY_1850[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5f9];
  *(undefined1 **)
   ((int)(&stack0xffffffc4 + (uint)bVar6 * -8 + (uint)bVar6 * -8) + ((uint)bVar6 * -2 + 1) * 4) =
       (apuStackY_1850 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 0x5f9)[(uint)bVar6 * -2 + 1];
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x5b8),
               apuStackY_1850 + 0x5ff);
  iVar4 = (**(code **)(**(int **)(param_1 + 0x498) + 100))();
  if (iVar4 == 1) {
    iVar4 = (**(code **)(**(int **)(param_1 + 0x4ac) + 100))();
    if (iVar4 != 1) goto LAB_01bf4f28;
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x5cc),*(undefined4 *)PTR_DAT_026cce64);
    TJvCustomNumEdit_SetDisplayFormat(*(undefined4 *)(param_1 + 0x544),*(undefined4 *)PTR_DAT_026cce64);
    TJvCustomNumEdit_SetDecimalPlaces(*(undefined4 *)(param_1 + 0x544),(int)*(short *)PTR_DAT_026cf5ec);
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x500),*(undefined4 *)PTR_DAT_026cce64);
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x504),*(undefined4 *)PTR_DAT_026cce64);
  }
  else {
LAB_01bf4f28:
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x5cc),*(undefined4 *)PTR_DAT_026ce6c0);
    TJvCustomNumEdit_SetDisplayFormat(*(undefined4 *)(param_1 + 0x544),*(undefined4 *)PTR_DAT_026ce6c0);
    TJvCustomNumEdit_SetDecimalPlaces(*(undefined4 *)(param_1 + 0x544),(int)*(short *)PTR_DAT_026d0dd4);
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x500),*(undefined4 *)PTR_DAT_026ce6c0);
    TNumericField_SetDisplayFormat(*(undefined4 *)(param_1 + 0x504),*(undefined4 *)PTR_DAT_026ce6c0);
  }
  puVar1 = PTR_DAT_026cef80;
  *(undefined4 *)PTR_DAT_026cef80 = 0;
  *(undefined4 *)(puVar1 + 4) = 0;
  puVar1 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = 0;
  *(undefined4 *)(puVar1 + 4) = 0;
  TK_TaksitKayitF_TaksitTopla(param_1);
  if (*(int *)(*(int *)(param_1 + 0x5b8) + 0x54) <= *(int *)(*(int *)(param_1 + 0x5b8) + 0x58)) {
    aiStack_2c[0] = 0x1bf4fd1;
    (**(code **)(**(int **)(param_1 + 0x510) + 0xe8))();
  }
  aiStack_2c[0] = *(int *)(param_1 + 0x510);
  Genel__(&UNK_01bf5050,apuStackY_1850 + 0x5f6);
  TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,puStackY_78,CONCAT22(extraout_var,2));
  puVar3 = puStack_20;
LAB_01bf4ff8:
  puStack_20 = puVar3;
  puVar1 = puStack_24;
  *in_FS_OFFSET = aiStack_2c[0];
  puStack_24 = &UNK_01bf503b;
  aiStack_2c[1] = 0x1bf500d;
  System__LStrClr(apuStackY_1850 + 0x5f6,aiStack_2c[0],puVar1);
  aiStack_2c[1] = 0x1bf5020;
  System__FinalizeArray(apuStackY_1850 + 0x5f7,&DAT_00401304,2);
  aiStack_2c[1] = 0x1bf5033;
  System__FinalizeArray(&stack0xffffffcc,&DAT_00401304,2);
  return;
}

