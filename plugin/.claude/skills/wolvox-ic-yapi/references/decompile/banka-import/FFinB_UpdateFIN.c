// TF_Fin_Banka_Import_UpdateFIN  entry=020988a8  body=441 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x20988a8  F_Fin_BankaImportU.TF_Fin_Banka_Import.UpdateFIN
//   0x40a0e4  System.@InitializeRecord
//   0x40a44c  System.@CopyRecord
//   0x81e860  Rtti.TValue.GetTypeKind
//   0x81f488  Rtti.TValue.ToString
//   0x81eea4  Rtti.TValue.AsString
//   0x41c4b4  SysUtils.QuotedStr
//   0x429ccc  SysUtils.StringReplace
//   0x409848  System.@UStrCatN
//   0x409b40  System.@UStrDelete
//   0x41ce04  SysUtils.IntToStr
//   0x17d4174  HelperAsGenel.ConnectionHelper._ExecSQL
//   0x407e58  System.@LStrArrayClr
//   0x40a1bc  System.@FinalizeRecord



void TF_Fin_Banka_Import_UpdateFIN(int param_1,undefined4 *param_2,int param_3,undefined4 param_4,int param_5)

{
  uint uVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar3;
  wchar_t *pwVar4;
  undefined4 uStack_54;
  undefined *puStack_50;
  undefined1 *puStack_4c;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 local_30;
  undefined4 local_2c;
  int local_28;
  undefined1 local_24 [24];
  undefined4 local_c;
  undefined4 local_8;
  
  local_38 = 0;
  local_3c = 0;
  local_34 = 0;
  local_30 = 0;
  local_2c = 0;
  local_8 = 0;
  local_c = 0;
  puStack_4c = (undefined1 *)0x20988dd;
  local_28 = param_1;
  System__InitializeRecord(local_24,&DAT_00816614);
  puStack_50 = &DAT_02098a84;
  uStack_54 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_54;
  puStack_4c = &stack0xfffffffc;
  if (-1 < param_3) {
    param_3 = param_3 + 1;
    puStack_4c = &stack0xfffffffc;
    do {
      System__CopyRecord(local_24,param_5,&DAT_00816614);
      uVar1 = TValue_GetTypeKind(local_24);
      switch(uVar1 & 0x7f) {
      case 1:
      case 0x10:
        TValue_ToString(local_24,&local_c);
        break;
      case 2:
      case 5:
      case 9:
      case 10:
      case 0xb:
      case 0x12:
        TValue_AsString(local_24,&local_2c);
        SysUtils_QuotedStr(local_2c,&local_c);
        break;
      case 4:
        TValue_ToString(local_24,&local_30);
        SysUtils_StringReplace(local_30,&DAT_02098ab4,&DAT_02098aa4);
      }
      puStack_4c = (undefined1 *)*param_2;
      puStack_50 = &DAT_02098ac4;
      uStack_54 = local_c;
      System__UStrCatN(&local_8,5);
      param_2 = param_2 + 1;
      param_5 = param_5 + 0x18;
      param_3 = param_3 + -1;
    } while (param_3 != 0);
  }
  System__UStrDelete(&local_8,1,1);
  uVar2 = (**(code **)(**(int **)(local_28 + 0x550) + 100))();
  SysUtils_IntToStr(uVar2,&local_34);
  System__UStrCatN(&local_c,4);
  pwVar4 = L"UPDATE BANKAHR_ENTEGRE SET ";
  uVar3 = local_8;
  uVar2 = (**(code **)(**(int **)(local_28 + 0x550) + 100))();
  SysUtils_IntToStr(uVar2,&local_3c);
  uVar2 = local_3c;
  System__UStrCatN(&local_38,4);
  ConnectionHelper__ExecSQL(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),local_38);
  *in_FS_OFFSET = uVar2;
  System__LStrArrayClr(&local_3c,5,uVar3,&LAB_02098a8b,pwVar4);
  System__FinalizeRecord(local_24,&DAT_00816614);
  System__LStrArrayClr(&local_c,2);
  return;
}

