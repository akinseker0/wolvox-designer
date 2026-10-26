// FFinB_ParaBirimi  entry=02097b98  body=207 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25f76d8  DmGenelU.KPBSimge
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x43a5cc  Variants.@VarFromUStr
//   0x17d4538  HelperAsGenel.ConnectionHelper._Result
//   0x439a8c  Variants.@VarToUStr
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void FFinB_ParaBirimi(int param_1,undefined4 param_2)

{
  undefined *puVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 auStack_34 [4];
  undefined4 uStack_30;
  undefined1 **ppuStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  int iStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iVar3 = 6;
  do {
    iStack_8 = 0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_1c = &UNK_02097c67;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_24 = (undefined *)0x2097bc9;
  (**(code **)(**(int **)(param_1 + 0x4d4) + 0x74))(*(int **)(param_1 + 0x4d4),&iStack_8);
  if (iStack_8 == 0) {
    puStack_24 = (undefined *)0x2097bd6;
    DmGenelU_KPBSimge(param_2);
  }
  else {
    puStack_24 = (undefined *)0x0;
    uStack_28 = 0;
    ppuStack_2c = &puStack_18;
    uStack_30 = 0x2097bee;
    (**(code **)(**(int **)(param_1 + 0x4d4) + 0x74))(*(int **)(param_1 + 0x4d4),&puStack_24);
    puVar1 = puStack_24;
    puStack_24 = (undefined *)0x2097bf9;
    SysUtils_QuotedStr(puVar1,&uStack_20);
    puStack_24 = (undefined *)0x2097c09;
    System__UStrCat3(&puStack_1c,L"SELECT DOVIZ_SIMGESI from DOVIZ where DOVIZ_BIRIMI =",uStack_20);
    puStack_24 = puStack_1c;
    uStack_28 = 0x2097c17;
    Variants__VarFromUStr(auStack_34,0);
    puVar1 = puStack_24;
    puStack_24 = (undefined *)0x2097c2a;
    ConnectionHelper__Result(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),puVar1,auStack_34);
    puStack_24 = (undefined *)0x2097c34;
    Variants__VarToUStr(param_2,&puStack_18);
  }
  puVar2 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_02097c6e;
  puStack_1c = (undefined *)0x2097c49;
  Variants__VarClr(auStack_34,uStack_20,puVar2);
  puStack_1c = (undefined *)0x2097c56;
  System__LStrArrayClr(&puStack_24,3);
  puStack_1c = (undefined *)0x2097c5e;
  Variants__VarClr(&puStack_18);
  puStack_1c = (undefined *)0x2097c66;
  System__LStrClr(&iStack_8);
  return;
}

