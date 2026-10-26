// GMGene_GMYevmiyeFisiVarmi  entry=01977a44  body=313 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40a370  System.@AddRefArray
//   0x4092d4  System.@UStrLAsg
//   0x41c4b4  SysUtils.QuotedStr
//   0x409848  System.@UStrCatN
//   0x409b40  System.@UStrDelete
//   0x43a294  Variants.@VarFromInt
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x435d1c  Variants.@VarToInteger
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray



void GMGene_GMYevmiyeFisiVarmi(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 ***pppuVar2;
  undefined *puVar3;
  int iVar4;
  int unaff_EBX;
  undefined4 *puVar5;
  int *in_FS_OFFSET;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined4 ***pppuStack_38;
  int *piStack_34;
  undefined4 uStack_30;
  undefined *puStack_2c;
  int **ppiStack_28;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_c;
  undefined4 *puStack_8;
  
  iVar4 = 7;
  do {
    iVar4 = iVar4 + -1;
    iVar1 = param_2;
  } while (iVar4 != 0);
  for (; -1 < iVar1; iVar1 = iVar1 + -1) {
  }
  puStack_8 = (undefined4 *)&stack0xffffffe8;
  puStack_1c = (undefined1 *)0x1977a7d;
  System__AddRefArray(&stack0xffffffe8,&DAT_004012cc,param_2 + 1);
  puStack_20 = &UNK_01977b7d;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  ppiStack_28 = (int **)0x1977a95;
  puStack_1c = &stack0xfffffffc;
  System__UStrLAsg(&uStack_c,0);
  if (-1 < param_2) {
    iVar4 = param_2 + 1;
    puVar5 = puStack_8;
    do {
      ppiStack_28 = (int **)uStack_c;
      puStack_2c = &UNK_01977b9c;
      uStack_30 = 0x1977ab2;
      SysUtils_QuotedStr(*puVar5,&stack0xffffffec);
      piStack_34 = (int *)0x1977ac2;
      iStack_24 = unaff_EBX;
      System__UStrCatN(&uStack_c,3);
      puVar5 = puVar5 + 1;
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
  }
  ppiStack_28 = (int **)0x1977ada;
  System__UStrDelete(&uStack_c,1,1);
  ppiStack_28 = (int **)0x1977ae6;
  Variants__VarFromInt(&piStack_34,0,1);
  ppiStack_28 = &piStack_34;
  puStack_2c = (undefined *)0x0;
  uStack_30 = 0;
  piStack_34 = &iStack_24;
  pppuStack_38 = &pppuStack_38;
  uStack_40 = uStack_c;
  uStack_3c = 0x1977b0f;
  SysUtils_Format(L"SELECT COUNT(*) FROM YEVMIYE WHERE DISHRKODU IN(%s)",&uStack_40,0);
  pppuVar2 = pppuStack_38;
  pppuStack_38 = (undefined4 ***)0x1977b28;
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x60),
               pppuVar2);
  pppuStack_38 = (undefined4 ***)0x1977b30;
  Variants__VarToInteger(&iStack_24);
  puVar3 = puStack_2c;
  *in_FS_OFFSET = (int)piStack_34;
  puStack_2c = &UNK_01977b84;
  uStack_30 = 0x1977b47;
  System__LStrClr(&pppuStack_38,piStack_34,puVar3);
  uStack_30 = 0x1977b5a;
  System__FinalizeArray(&piStack_34,&DAT_00401304,2);
  uStack_30 = 0x1977b62;
  System__LStrClr(&stack0xffffffec);
  uStack_30 = 0x1977b6a;
  System__LStrClr(&uStack_c);
  uStack_30 = 0x1977b7c;
  System__FinalizeArray(puStack_8,&DAT_004012cc,param_2 + 1);
  return;
}

