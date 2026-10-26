// adis_CancelAdisyon  entry=01877c3c  body=358 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x43a294  Variants.@VarFromInt
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x436854  Variants.@VarToInt64
//   0x41ff84  SysUtils.Format
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
//   0x407e58  System.@LStrArrayClr



void adis_CancelAdisyon(int param_1,undefined4 param_2)

{
  int *piVar1;
  undefined1 *puVar2;
  int iVar3;
  int extraout_EDX;
  int *in_FS_OFFSET;
  undefined1 *puStack_68;
  undefined1 uStack_64;
  undefined4 uStack_60;
  undefined4 uStack_5c;
  undefined4 *puStack_58;
  undefined4 *puStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined4 *puStack_48;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined ***pppuStack_38;
  undefined **ppuStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_8;
  
  iVar3 = 0xc;
  do {
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_20 = (undefined1 *)0x1877c5c;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_24 = &UNK_01877dac;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  puStack_30 = &UNK_01877d51;
  ppuStack_34 = (undefined **)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&ppuStack_34;
  puStack_2c = &stack0xfffffffc;
  puStack_20 = &stack0xfffffffc;
  if (*(char *)(param_1 + 0x48) != '\0') {
    piVar1 = *(int **)(*(int *)(param_1 + 0x5c) + 0x44);
    pppuStack_38 = (undefined ***)0x1877c95;
    puStack_2c = &stack0xfffffffc;
    puStack_20 = &stack0xfffffffc;
    iVar3 = (**(code **)(*piVar1 + 0x2c))(piVar1,uStack_8);
    if (*(char *)(iVar3 + 8) != '\0') {
      pppuStack_38 = (undefined ***)0x1877cb1;
      Variants__VarFromInt(&ppuStack_34,0,1);
      pppuStack_38 = &ppuStack_34;
      uStack_3c = 0;
      uStack_40 = 0;
      ppuStack_34 = &puStack_24;
      puStack_48 = (undefined4 *)0x1877cc8;
      SysUtils_QuotedStr(uStack_8,&uStack_3c);
      puStack_48 = (undefined4 *)0x1877cd8;
      System__UStrCat3(&pppuStack_38,L"SELECT BLKODU FROM EADISYONHR WHERE EADISYON_GUID=",uStack_3c);
      puStack_48 = (undefined4 *)0x1877ce6;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)(param_1 + 0x4c),*(undefined4 *)(param_1 + 0x54),pppuStack_38);
      puStack_48 = (undefined4 *)0x1877cee;
      iVar3 = Variants__VarToInt64(&puStack_24);
      if (extraout_EDX == 0) {
        if (iVar3 == 0) goto LAB_01877d47;
      }
      else if (extraout_EDX < 1) goto LAB_01877d47;
      puStack_48 = (undefined4 *)0x1877d10;
      Variants__VarFromInt(&uStack_5c,0,1);
      puStack_48 = &uStack_5c;
      uStack_4c = 1;
      uStack_50 = 0;
      puStack_54 = &uStack_4c;
      puStack_58 = &uStack_60;
      puStack_68 = &stack0xffffffec;
      uStack_64 = 0x10;
      uStack_5c = 0x1877d39;
      SysUtils_Format(L"UPDATE EADISYONHR SET EADISYON_DURUMU=3 WHERE BLFISKODU=%d",&puStack_68,0);
      puStack_58 = (undefined4 *)0x1877d47;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)(param_1 + 0x4c),*(undefined4 *)(param_1 + 0x54),uStack_60);
    }
  }
LAB_01877d47:
  puVar2 = puStack_20;
  *in_FS_OFFSET = (int)ppuStack_34;
  *in_FS_OFFSET = iStack_28;
  puStack_20 = &UNK_01877db3;
  puStack_24 = (undefined *)0x1877d70;
  System__LStrClr(&uStack_60,iStack_28,puVar2);
  puStack_24 = (undefined *)0x1877d83;
  System__FinalizeArray(&uStack_5c,&DAT_00401304,2);
  puStack_24 = (undefined *)0x1877d90;
  System__LStrArrayClr(&uStack_3c,2);
  puStack_24 = (undefined *)0x1877da3;
  System__FinalizeArray(&ppuStack_34,&DAT_00401304,2);
  puStack_24 = (undefined *)0x1877dab;
  System__LStrClr(&uStack_8);
  return;
}

