// KProm_CariDsAc  entry=02038460  body=529 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x61503c  DB.TDataSet.Close
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x41c2c0  SysUtils.Trim
//   0xc57624  sDBText.TsDBText.SetDataField
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr



void KProm_CariDsAc(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 uVar3;
  int iVar4;
  int extraout_EDX;
  int extraout_EDX_00;
  int extraout_EDX_01;
  undefined4 *in_FS_OFFSET;
  bool bVar5;
  byte bVar6;
  undefined1 *apuStack_1800 [1525];
  int iStack_2c;
  int iStack_28;
  int iStack_24;
  undefined1 *apuStack_20 [2];
  undefined4 auStack_c [2];
  
  bVar6 = 0;
  apuStack_20[1] = &stack0xfffffffc;
  iVar4 = 5;
  do {
    auStack_c[1] = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  apuStack_20[0] = &UNK_02038671;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1800 + 0x5f7;
  iStack_28 = 0x203848d;
  TDataSet_Close(*(undefined4 *)(param_1 + 0x54c));
  iStack_28 = 0x2038498;
  iVar4 = (**(code **)(**(int **)(param_1 + 0x458) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 != 0) {
LAB_020384a6:
      iStack_28 = 0;
      iStack_2c = 0x20384b3;
      (**(code **)(**(int **)(param_1 + 0x458) + 0x68))();
      Variants__VarFromInt64(apuStack_1800 + 0x5f7);
      *(undefined1 **)(&stack0xfffffff0 + (uint)bVar6 * -8) = apuStack_20[(uint)bVar6 * -2];
      auStack_c[(uint)bVar6 * -2 + (uint)bVar6 * -2] =
           apuStack_20[(uint)bVar6 * -2 + (uint)bVar6 * -2 + 1];
      (auStack_c + (uint)bVar6 * -2 + (uint)bVar6 * -2)[(uint)bVar6 * -2 + 1] =
           (apuStack_20 + (uint)bVar6 * -2 + (uint)bVar6 * -2 + 1)[(uint)bVar6 * -2 + 1];
      iStack_2c = 0x20384dc;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x54c),&stack0xffffffec
                  );
      iStack_2c = 0x20384ea;
      (**(code **)(**(int **)(param_1 + 0x554) + 0x74))
                (*(int **)(param_1 + 0x554),apuStack_1800 + 0x5f5);
      iStack_28 = 0x20384f5;
      SysUtils_Trim(iStack_2c,apuStack_1800 + 0x5f6);
      if (iStack_28 == 0) {
        iStack_28 = 0x203851d;
        TsDBText_SetDataField(*(undefined4 *)(param_1 + 0x560),L"ADI_SOYADI");
      }
      else {
        iStack_28 = 0x203850b;
        TsDBText_SetDataField(*(undefined4 *)(param_1 + 0x560),L"TICARI_UNVANI");
      }
    }
  }
  else if (0 < extraout_EDX) goto LAB_020384a6;
  iStack_28 = 0x2038531;
  cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3c8),0);
  if (cVar2 != '\0') {
    iStack_28 = 0x2038540;
    iVar4 = (**(code **)(**(int **)(param_1 + 0x458) + 0x68))();
    if (extraout_EDX_00 == 0) {
      if (iVar4 == 0) goto LAB_020385b0;
    }
    else if (extraout_EDX_00 < 1) goto LAB_020385b0;
    iStack_28 = 0x203855c;
    (**(code **)(**(int **)(param_1 + 0x45c) + 0x118))();
    iStack_28 = 0x203856a;
    (**(code **)(**(int **)(param_1 + 0x460) + 0x118))();
    iStack_28 = 0x2038578;
    (**(code **)(**(int **)(param_1 + 0x460) + 0x118))();
    iStack_28 = 0x2038586;
    (**(code **)(**(int **)(param_1 + 0x464) + 0x118))();
    iStack_28 = 0x2038594;
    (**(code **)(**(int **)(param_1 + 0x568) + 0x118))();
    iStack_28 = 0x20385a2;
    (**(code **)(**(int **)(param_1 + 0x468) + 0x118))();
    iStack_28 = 0x20385b0;
    (**(code **)(**(int **)(param_1 + 0x564) + 0x118))();
  }
LAB_020385b0:
  iStack_28 = 0x20385bb;
  iVar4 = (**(code **)(**(int **)(param_1 + 0x458) + 0x68))();
  bVar5 = extraout_EDX_01 < 0;
  if (extraout_EDX_01 == 0) {
    bVar5 = iVar4 == 0;
  }
  iStack_28 = 0x20385d6;
  (**(code **)(**(int **)(param_1 + 0x524) + 0x74))(*(int **)(param_1 + 0x524),bVar5);
  iStack_28 = 0x20385e1;
  uVar3 = (**(code **)(**(int **)(param_1 + 0x524) + 0x5c))();
  iStack_28 = 0x20385ee;
  (**(code **)(**(int **)(param_1 + 0x52c) + 0x74))(*(int **)(param_1 + 0x52c),uVar3);
  iStack_28 = 0x20385f9;
  uVar3 = (**(code **)(**(int **)(param_1 + 0x524) + 0x5c))();
  iStack_28 = 0x2038606;
  (**(code **)(**(int **)(param_1 + 0x528) + 0x74))(*(int **)(param_1 + 0x528),uVar3);
  iStack_28 = 0x2038611;
  uVar3 = (**(code **)(**(int **)(param_1 + 0x524) + 0x5c))();
  iStack_28 = 0x203861e;
  (**(code **)(**(int **)(param_1 + 0x570) + 0x74))(*(int **)(param_1 + 0x570),uVar3);
  iStack_28 = 0x2038629;
  uVar3 = (**(code **)(**(int **)(param_1 + 0x524) + 0x5c))();
  iStack_28 = 0x2038636;
  (**(code **)(**(int **)(param_1 + 0x530) + 0x74))(*(int **)(param_1 + 0x530),uVar3);
  iStack_28 = 0x2038641;
  uVar3 = (**(code **)(**(int **)(param_1 + 0x524) + 0x5c))();
  iStack_28 = 0x203864e;
  (**(code **)(**(int **)(param_1 + 0x538) + 0x74))(*(int **)(param_1 + 0x538),uVar3);
  puVar1 = apuStack_20[1];
  *in_FS_OFFSET = iStack_24;
  apuStack_20[1] = &UNK_02038678;
  apuStack_20[0] = (undefined1 *)0x2038668;
  System__LStrArrayClr(apuStack_1800 + 0x5f5,2,puVar1);
  apuStack_20[0] = (undefined1 *)0x2038670;
  Variants__VarClr(apuStack_1800 + 0x5f7);
  return;
}

