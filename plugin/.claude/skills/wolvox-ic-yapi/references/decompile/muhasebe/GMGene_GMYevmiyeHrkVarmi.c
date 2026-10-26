// GMGenelU_GMYevmiyeHrkVarmi  entry=019778e0  body=224 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19778e0  GMGenelU.GMYevmiyeHrkVarmi
//   0x40867c  System.@LStrAddRef
//   0x43a294  Variants.@VarFromInt
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x43f2b0  Variants.@VarCmpGT
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray



void GMGenelU_GMYevmiyeHrkVarmi(undefined4 param_1)

{
  undefined1 **ppuVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 local_48 [16];
  undefined1 **local_38;
  undefined1 **local_34;
  undefined1 **local_30;
  undefined1 *local_2c;
  undefined1 *local_28;
  undefined1 **ppuStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *local_18;
  undefined4 local_8;
  
  iVar3 = 8;
  do {
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  local_18 = (undefined1 *)0x19778fc;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_1c = &DAT_019779c0;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  ppuStack_24 = (undefined1 **)0x1977916;
  local_18 = &stack0xfffffffc;
  Variants__VarFromInt(&local_28,0,1);
  ppuStack_24 = &local_28;
  local_28 = (undefined1 *)0x0;
  local_2c = (undefined1 *)0x0;
  local_30 = &local_18;
  local_34 = &local_2c;
  local_38 = (undefined1 **)0x1977931;
  SysUtils_QuotedStr(local_8,&local_38);
  local_34 = local_38;
  local_30 = (undefined1 **)CONCAT31(local_30._1_3_,0x11);
  local_38 = (undefined1 **)0x197794a;
  SysUtils_Format(L"SELECT COUNT(*) FROM YEVMIYEHR WHERE HESAP_KODU=%s",&local_34,0);
  local_34 = (undefined1 **)0x1977963;
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x60),
               local_2c);
  local_34 = &local_18;
  local_38 = (undefined1 **)0x1977973;
  Variants__VarFromInt(local_48,0,1);
  ppuVar1 = local_34;
  local_34 = (undefined1 **)0x197797c;
  Variants__VarCmpGT(ppuVar1,local_48);
  puVar2 = local_28;
  *in_FS_OFFSET = local_30;
  local_28 = &LAB_019779c7;
  local_2c = (undefined1 *)0x1977994;
  Variants__VarClr(local_48,local_30,puVar2);
  local_2c = (undefined1 *)0x197799c;
  System__LStrClr(&local_38);
  local_2c = (undefined1 *)0x19779a4;
  System__LStrClr(&local_2c);
  local_2c = (undefined1 *)0x19779b7;
  System__FinalizeArray(&local_28,&DAT_00401304,2);
  local_2c = (undefined1 *)0x19779bf;
  System__LStrClr(&local_8);
  return;
}

