// stok_StokHareketTopla  entry=01e565d0  body=677 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409268  System.@UStrAddRef
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x41ce04  SysUtils.IntToStr
//   0x409848  System.@UStrCatN
//   0x422160  SysUtils.FloatToStr
//   0x41c4b4  SysUtils.QuotedStr
//   0x4093fc  System.@UStrFromWChar
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x41c2c0  SysUtils.Trim
//   0x4092d4  System.@UStrLAsg
//   0x25d5034  AnaFormU.GetSubeKodu
//   0x615030  DB.TDataSet.Open
//   0x409278  System.@UStrArrayClr
//   0x409270  System.@UStrClr
// --- Referans verilen string'ler ---
//   0x1e56894  "SELECT SUM(SAYIYUVARLA(KPB_GMIK,"
//   0x1e568e4  ",0)) KPB_GMIK, SUM(SAYIYUVARLA(KPB_CMIK,"
//   0x1e56944  ",0)) KPB_CMIK,"
//   0x1e56970  "\n"
//   0x1e56984  "SUM(SAYIYUVARLA(KPB_GTUT,"
//   0x1e569c4  ",0)) KPB_GTUT, SUM(SAYIYUVARLA(KPB_CTUT,"
//   0x1e56a24  ",0)) KPB_CTUT"
//   0x1e56a4c  " FROM STOK S, STOKHR SH"
//   0x1e56a88  "WHERE S.BLKODU=SH.BLSTKODU AND (S.BLKODU="
//   0x1e56ae8  " OR S.ANA_STOKKODU="
//   0x1e56b1c  ") AND BLDEPOTRS_KODU IS NULL AND SH.SILINDI=0"
//   0x1e56b84  " AND DEVIR="
//   0x1e56bc8  " AND (SH.DOVIZ_KULLAN<> 1 OR SH.DOVIZ_HES_ISLE<>1 OR 1="
//   0x1e56c74  "SH"
//   0x1e56c54  "SUBE_KODU"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void stok_StokHareketTopla
               (int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
               undefined4 param_5,undefined4 param_6,undefined4 param_7,ushort param_8)

{
  undefined4 uVar1;
  char cVar2;
  int *piVar3;
  uint uVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  int iVar7;
  undefined4 unaff_EBX;
  int *unaff_ESI;
  undefined4 unaff_EDI;
  int *in_FS_OFFSET;
  undefined1 *puVar8;
  undefined1 **ppuVar9;
  undefined *puVar10;
  undefined4 uVar11;
  undefined *puVar12;
  undefined *puVar13;
  undefined *puVar14;
  undefined *puVar15;
  undefined1 *puStack_50;
  undefined *puStack_4c;
  undefined4 uStack_48;
  int *piStack_44;
  undefined *puStack_40;
  undefined *puStack_3c;
  int *piStack_38;
  undefined *puStack_34;
  undefined4 uStack_30;
  undefined *puStack_2c;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uVar6 = param_5;
  iVar7 = 9;
  do {
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  LOCK();
  UNLOCK();
  uStack_c = 0;
  puStack_20 = (undefined1 *)0x1e565f9;
  uStack_8 = param_2;
  System__UStrAddRef(param_2);
  puStack_20 = (undefined1 *)0x1e56601;
  System__UStrAddRef(uStack_c);
  puStack_20 = (undefined1 *)0x1e56609;
  System__UStrAddRef(param_4);
  puStack_24 = &UNK_01e56875;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  uVar1 = *(undefined4 *)(param_1 + 0x60);
  puStack_2c = (undefined *)0x1e56621;
  puStack_20 = &stack0xfffffffc;
  TDataSet_Close(uVar1);
  puStack_2c = (undefined *)0x1e56628;
  piVar3 = (int *)TADCustomQuery_GetSQL(uVar1);
  puStack_2c = (undefined *)0x1e5662d;
  (**(code **)(*piVar3 + 0x44))();
  puStack_2c = &UNK_01e56894;
  uStack_30 = 0x1e56642;
  SysUtils_IntToStr((int)*_DAT_026cdad4,&stack0xffffffec);
  puStack_34 = &UNK_01e568e4;
  piStack_38 = (int *)0x1e5665a;
  uStack_30 = unaff_EBX;
  SysUtils_IntToStr((int)*_DAT_026cdad4,&stack0xffffffe8);
  puStack_3c = &UNK_01e56944;
  puStack_40 = &UNK_01e56970;
  piStack_44 = (int *)&UNK_01e56984;
  uStack_48 = 0x1e5667c;
  piStack_38 = unaff_ESI;
  SysUtils_IntToStr((int)*_DAT_026d0dd4,&stack0xffffffe4);
  puStack_4c = &UNK_01e569c4;
  puStack_50 = (undefined1 *)0x1e56694;
  uStack_48 = unaff_EDI;
  SysUtils_IntToStr((int)*_DAT_026d0dd4,&puStack_20);
  puStack_50 = puStack_20;
  puVar15 = &UNK_01e56a24;
  puVar14 = &UNK_01e56970;
  puVar13 = &UNK_01e56a4c;
  System__UStrCatN(&uStack_10,0xd);
  piVar3 = (int *)TADCustomQuery_GetSQL(uVar1);
  (**(code **)(*piVar3 + 0x38))(piVar3,uStack_10,*piVar3,puVar13,puVar14,puVar15);
  puVar12 = &UNK_01e56a88;
  uVar4 = (uint)param_8;
  uVar5 = param_6;
  uVar11 = param_7;
  SysUtils_FloatToStr(&iStack_28);
  puVar10 = &UNK_01e56ae8;
  iVar7 = iStack_28;
  SysUtils_QuotedStr(uStack_8,&puStack_2c);
  puVar15 = &UNK_01e56b1c;
  puVar14 = puStack_2c;
  System__UStrCatN(&puStack_24,5);
  puVar13 = puStack_24;
  piVar3 = (int *)TADCustomQuery_GetSQL(uVar1);
  (**(code **)(*piVar3 + 0x38))
            (piVar3,puVar13,*piVar3,puVar15,puVar14,puVar10,iVar7,uVar5,uVar11,uVar4,puVar12);
  if ((short)uVar6 == 2) {
    uVar5 = TADCustomQuery_GetSQL(uVar1);
    puVar10 = &UNK_01e56b84;
    System__UStrFromWChar(&puStack_34,*_DAT_026cc6a0);
    puVar14 = &UNK_01e56ba8;
    puVar13 = puStack_34;
    System__UStrFromWChar(&piStack_38,*_DAT_026cc6a0);
    System__UStrCatN(&uStack_30,4);
    (**(code **)(*piStack_38 + 0x38))
              (piStack_38,uStack_30,*piStack_38,puVar14,puVar13,puVar10,uVar5);
  }
  if ((short)uVar6 == 3) {
    uVar6 = TADCustomQuery_GetSQL(uVar1);
    puVar10 = &UNK_01e56b84;
    System__UStrFromWChar(&puStack_40,*_DAT_026cc6a0);
    puVar14 = &UNK_01e56bb8;
    puVar13 = puStack_40;
    System__UStrFromWChar(&piStack_44,*_DAT_026cc6a0);
    piVar3 = piStack_44;
    System__UStrCatN(&puStack_3c,4);
    iVar7 = *piVar3;
    (**(code **)(iVar7 + 0x38))(piVar3,puStack_3c,iVar7,puVar14,puVar13,puVar10,uVar6);
  }
  cVar2 = AnaFormU_DovizKullan();
  if (cVar2 != '\0') {
    uVar5 = TADCustomQuery_GetSQL(uVar1);
    puVar13 = &UNK_01e56bc8;
    piVar3 = (int *)&UNK_01e56c44;
    uVar6 = param_4;
    System__UStrCatN(&uStack_48,3);
    (**(code **)(*piVar3 + 0x38))(piVar3,uStack_48,*piVar3,uVar6,puVar13,uVar5);
  }
  SysUtils_Trim(uStack_c,&puStack_4c);
  if (puStack_4c == (undefined *)0x0) {
    System__UStrLAsg(&uStack_c,*(undefined4 *)(*(int *)(*_DAT_026d0c60 + 0x690) + 0x88));
  }
  ppuVar9 = &puStack_50;
  AnaFormU_GetSubeKodu(0,&UNK_01e56c74,uStack_c,ppuVar9,&UNK_01e56c54);
  puVar8 = puStack_50;
  piVar3 = (int *)TADCustomQuery_GetSQL(uVar1);
  (**(code **)(*piVar3 + 0x38))(piVar3,puVar8);
  TDataSet_Open(uVar1);
  *in_FS_OFFSET = (int)ppuVar9;
  System__UStrArrayClr(&puStack_50,0x13,puVar15,&UNK_01e5687c);
  System__UStrClr(&param_4);
  return;
}

