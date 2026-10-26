// TK_AktiviteF_Cari_QAc  entry=01d738ac  body=505 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d738ac  K_AktiviteU.TK_AktiviteF.Cari_QAc
//   0x40867c  System.@LStrAddRef
//   0x409a08  System.@UStrEqual
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x41d048  SysUtils.IntToStr
//   0x409764  System.@UStrCat3
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x43a294  Variants.@VarFromInt
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x43a3dc  Variants.@VarFromInt64
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray



void TK_AktiviteF_Cari_QAc(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5)

{
  undefined1 *puVar1;
  int iVar2;
  int extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 *in_FS_OFFSET;
  bool bVar3;
  byte bVar4;
  undefined1 *apuStack_1834 [1542];
  int local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  bVar4 = 0;
  local_10 = 10;
  do {
    local_10 = local_10 + -1;
  } while (local_10 != 0);
  apuStack_1834[0x605] = (undefined1 *)0x1d738cc;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  bVar3 = true;
  apuStack_1834[0x604] = &DAT_01d73aa5;
  apuStack_1834[0x603] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1834 + 0x603;
  apuStack_1834[0x602] = (undefined1 *)0x1d738e7;
  apuStack_1834[0x605] = &stack0xfffffffc;
  System__UStrEqual(local_8,L"CARI");
  if (!bVar3) {
    apuStack_1834[0x602] = (undefined1 *)0x1d739e8;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x810),0);
    apuStack_1834[0x602] = (undefined1 *)0x1d739f5;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x814),0);
    apuStack_1834[0x602] = (undefined1 *)0x1d73a02;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x818),0);
    apuStack_1834[0x602] = (undefined1 *)param_5;
    apuStack_1834[0x601] = (undefined1 *)param_4;
    apuStack_1834[0x600] = (undefined1 *)0x1d73a10;
    SysUtils_IntToStr(apuStack_1834 + 0x5fb);
    apuStack_1834[0x602] = (undefined1 *)0x1d73a20;
    System__UStrCat3(apuStack_1834 + 0x5fc,
                 L"SELECT BLKODU, ADI,SOYADI,TICARI_UNVANI,ADRESI ADRESI_1,TEL1,TEL2,CEPTEL CEP_TEL,EMAIL E_MAIL,0 AS SILINDI,ADI_SOYADI FROM OTEL_MUSTERI WHERE BLKODU="
                 ,apuStack_1834[0x5fb]);
    apuStack_1834[0x602] = (undefined1 *)0x1d73a35;
    TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x464),
                 apuStack_1834[0x5fc]);
    apuStack_1834[0x602] = (undefined1 *)0x0;
    apuStack_1834[0x601] = (undefined1 *)0x1d73a43;
    Variants__VarFromInt(apuStack_1834 + 0x5f7,0,1);
    apuStack_1834[0x605] = apuStack_1834[0x5f7];
    *(undefined1 **)(&stack0xffffffe4 + (uint)bVar4 * -8) = apuStack_1834[(uint)bVar4 * -2 + 0x5f8];
    *(undefined1 **)(&stack0xffffffe8 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
         apuStack_1834[(uint)bVar4 * -2 + (uint)bVar4 * -2 + 0x5f9];
    *(undefined1 **)
     ((int)(&stack0xffffffe8 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
         (apuStack_1834 + (uint)bVar4 * -2 + (uint)bVar4 * -2 + 0x5f9)[(uint)bVar4 * -2 + 1];
    apuStack_1834[0x601] = (undefined1 *)0x1d73a62;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x81c),
                 apuStack_1834 + 0x605);
    goto LAB_01d73a62;
  }
  apuStack_1834[0x602] = (undefined1 *)0x1d738fa;
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x810),1);
  apuStack_1834[0x602] = (undefined1 *)0x1d73907;
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x814),1);
  apuStack_1834[0x602] = (undefined1 *)0x1d73914;
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x818),1);
  apuStack_1834[0x602] = (undefined1 *)param_5;
  apuStack_1834[0x601] = (undefined1 *)param_4;
  apuStack_1834[0x600] = (undefined1 *)0x1d73922;
  SysUtils_IntToStr(&local_10);
  apuStack_1834[0x602] = (undefined1 *)0x1d73932;
  System__UStrCat3(&local_c,
               L"SELECT BLKODU, ADI,SOYADI,TICARI_UNVANI,ADRESI_1,TEL1,TEL2,CEP_TEL,E_MAIL,SILINDI,ADI_SOYADI,RISKLI_MUSTERI,RISK_NOTU FROM CARI WHERE BLKODU="
               ,local_10);
  apuStack_1834[0x602] = (undefined1 *)0x1d73947;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x464),local_c);
  apuStack_1834[0x602] = (undefined1 *)0x1d73959;
  iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x6ec) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar2 == 0) {
LAB_01d739a9:
      apuStack_1834[0x602] = (undefined1 *)0x0;
      apuStack_1834[0x601] = (undefined1 *)0x1d739b7;
      Variants__VarFromInt(apuStack_1834 + 0x5fd,0,1);
      apuStack_1834[0x605] = apuStack_1834[0x5fd];
      *(undefined1 **)(&stack0xffffffe4 + (uint)bVar4 * -8) =
           apuStack_1834[(uint)bVar4 * -2 + 0x5fe];
      *(undefined1 **)(&stack0xffffffe8 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
           apuStack_1834[(uint)bVar4 * -2 + (uint)bVar4 * -2 + 0x5ff];
      *(undefined1 **)
       ((int)(&stack0xffffffe8 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4)
           = (apuStack_1834 + (uint)bVar4 * -2 + (uint)bVar4 * -2 + 0x5ff)[(uint)bVar4 * -2 + 1];
      apuStack_1834[0x601] = (undefined1 *)0x1d739d6;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x81c),
                   apuStack_1834 + 0x605);
      goto LAB_01d73a62;
    }
  }
  else if (extraout_EDX < 1) goto LAB_01d739a9;
  apuStack_1834[0x602] = (undefined1 *)0x0;
  apuStack_1834[0x601] = (undefined1 *)0x1d7397b;
  apuStack_1834[0x600] =
       (undefined1 *)(**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x6ec) + 0x68))();
  apuStack_1834[0x5ff] = (undefined1 *)0x1d73985;
  apuStack_1834[0x601] = (undefined1 *)extraout_EDX_00;
  Variants__VarFromInt64(apuStack_1834 + 0x601);
  apuStack_1834[0x605] = apuStack_1834[0x601];
  *(undefined1 **)(&stack0xffffffe4 + (uint)bVar4 * -8) = apuStack_1834[(uint)bVar4 * -2 + 0x602];
  *(undefined1 **)(&stack0xffffffe8 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
       apuStack_1834[(uint)bVar4 * -2 + (uint)bVar4 * -2 + 0x603];
  *(undefined1 **)
   ((int)(&stack0xffffffe8 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
       (apuStack_1834 + (uint)bVar4 * -2 + (uint)bVar4 * -2 + 0x603)[(uint)bVar4 * -2 + 1];
  apuStack_1834[0x601] = (undefined1 *)0x1d739a4;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x81c),
               apuStack_1834 + 0x605);
LAB_01d73a62:
  puVar1 = apuStack_1834[0x604];
  *in_FS_OFFSET = apuStack_1834[0x602];
  apuStack_1834[0x604] = &LAB_01d73aac;
  apuStack_1834[0x603] = (undefined1 *)0x1d73a77;
  Variants__VarClr(apuStack_1834 + 0x5f7,apuStack_1834[0x602],puVar1);
  apuStack_1834[0x603] = (undefined1 *)0x1d73a84;
  System__LStrArrayClr(apuStack_1834 + 0x5fb,2);
  apuStack_1834[0x603] = (undefined1 *)0x1d73a97;
  System__FinalizeArray(apuStack_1834 + 0x5fd,&DAT_00401304,2);
  apuStack_1834[0x603] = (undefined1 *)0x1d73aa4;
  System__LStrArrayClr(&local_10,3);
  return;
}

