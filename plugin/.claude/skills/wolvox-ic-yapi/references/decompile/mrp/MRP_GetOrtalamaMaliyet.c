// TK_MRPEmirDsF_GetOrtalamaMaliyet  entry=01c7b5b0  body=240 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1c7b5b0  K_MRPEmirDsU.TK_MRPEmirDsF.GetOrtalamaMaliyet
//   0x40867c  System.@LStrAddRef
//   0x8f683c  uADCompDataSet.TADAggregates.FindAggregate
//   0x6163b0  DB.TDataSet.FieldByName
//   0x41ff84  SysUtils.Format
//   0x8f65e0  uADCompDataSet.TADAggregate.SetExpression
//   0x8f64ec  uADCompDataSet.TADAggregate.SetActive
//   0x8f6694  uADCompDataSet.TADAggregate.GetValue
//   0x17bbf94  AsGenelU.TAsGenelCmp.VarToFloat



void TK_MRPEmirDsF_GetOrtalamaMaliyet(int param_1,undefined4 param_2)

{
  int *piVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined4 uVar3;
  undefined4 uStack_60;
  undefined *puStack_5c;
  undefined1 *puStack_58;
  undefined4 uStack_54;
  undefined *puStack_50;
  undefined1 *puStack_4c;
  undefined4 local_44;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34 [2];
  undefined4 *local_2c;
  undefined1 local_28;
  undefined4 local_24;
  undefined1 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_8;
  
  local_44 = 0;
  local_40 = 0;
  local_3c = 0;
  local_38 = 0;
  local_1c = 0;
  puStack_4c = (undefined1 *)0x1c7b5d5;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_50 = &DAT_01c7b6cd;
  uStack_54 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_54;
  puStack_58 = (undefined1 *)0x1c7b5f9;
  puStack_4c = &stack0xfffffffc;
  local_18 = TADAggregates_FindAggregate(*(undefined4 *)(*(int *)(param_1 + 0x424) + 0x26c),L"ORTALAMA_MALIYET");
  puStack_5c = &DAT_01c7b6a0;
  uStack_60 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_60;
  puVar2 = &local_1c;
  puStack_58 = &stack0xfffffffc;
  piVar1 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x424),L"BLKODU");
  local_34[0] = (**(code **)(*piVar1 + 0x68))();
  local_2c = local_34;
  local_28 = 0x10;
  local_24 = local_8;
  local_20 = 0x11;
  SysUtils_Format(L"SUM(IF(BLPARENTKODU = %d, %s, 0))",&local_2c,1,puVar2);
  TADAggregate_SetExpression(local_18,local_1c);
  TADAggregate_SetActive(local_18,1);
  uVar3 = 0;
  TADAggregate_GetValue(local_18,&local_44);
  TAsGenelCmp_VarToFloat(*(undefined4 *)PTR_DAT_026cdad8,&local_44);
  *in_FS_OFFSET = 0;
  TADAggregate_SetActive(local_18,0,uVar3,&LAB_01c7b6a7);
  return;
}

