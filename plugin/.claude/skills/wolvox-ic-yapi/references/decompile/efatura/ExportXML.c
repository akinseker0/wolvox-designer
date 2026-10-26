// TAsEFatura_Wolvox_ExportXML  entry=018c7e2c  body=2614 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18c7e2c  AsEFatura_WolvoxU.TAsEFatura_Wolvox.ExportXML
//   0x409280  System.@UStrAsg
//   0x17b08ac  AsGenelU.TAsGenelCmp.CommonDataDizini
//   0x4096a4  System.@UStrCat
//   0x17cc638  AsGenelU.TAsGenelCmp.CreateXMLToDataSet
//   0x18cbc78  AsEFatura_WolvoxU.TMyDataSet.FieldByName
//   0x4092d4  System.@UStrLAsg
//   0x1375930  AsUBL.TAsUBL.Temizle
//   0x1315b0c  AsUBL.TAsUBL.SetComponent
//   0x454f28  Classes.TStringList.Create
//   0x18cbf50  AsEFatura_WolvoxU.TList<AsEFatura_WolvoxU.TEFaturaTev>.Create
//   0x91cb20  uADCompClient.TADRdbmsDataSet.GetConnection
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x18b9b14  AsEFatura_WolvoxU.FaturaEkle
//   0x13224bc  AsUBL.TAsUBL.XMLHazirla
//   0x1375880  AsUBL.TAsUBL.FindError
//   0x6163b0  DB.TDataSet.FieldByName
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x18cbc8c  AsEFatura_WolvoxU.TMyField.GetAsString
//   0x43a5cc  Variants.@VarFromUStr
//   0x8edd10  uADCompDataSet.TADDataSet.FetchAll
//   0xd2ce8c  AsEGenelU.GetGUID
//   0x18c9044  AsEFatura_WolvoxU.TAsEFatura_Wolvox.GetErrorList
//   0x4076e4  System.@TryFinallyExit
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
//   0x41c2c0  SysUtils.Trim
//   0x42ebb4  SysUtils.TUTF8Encoding.Create
//   0x17ba8a0  AsGenelU.TAsGenelCmp.TempDizini
//   0x406a0c  System.TObject.Free
// --- Referans verilen string'ler ---
//   0x18c8e14  "e-Fatura kullanılırken "Vergi No" ve "T.C. Kimlik No" aynı anda girilmiş cari kart kullana"



/* WARNING: Type propagation algorithm not settling */

void TAsEFatura_Wolvox_ExportXML(int param_1,undefined4 param_2,undefined4 param_3,undefined1 param_4,
                 undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8,
                 undefined4 param_9,undefined4 param_10,undefined4 param_11,undefined4 param_12,
                 undefined4 param_13,undefined4 param_14)

{
  wchar_t *pwVar1;
  undefined1 *puVar2;
  char cVar3;
  int *piVar4;
  int iVar5;
  undefined4 uVar6;
  undefined4 extraout_EDX;
  int *in_FS_OFFSET;
  byte bVar7;
  int aiStack_1934 [40];
  wchar_t *apwStack_1894 [12];
  int aiStack_1864 [497];
  wchar_t *apwStack_10a0 [12];
  int aiStack_1070 [961];
  undefined1 local_16c [16];
  undefined4 local_15c;
  undefined4 local_158;
  int aiStack_154 [7];
  int local_138 [4];
  undefined4 local_128;
  int local_118 [4];
  int local_108 [4];
  int local_f8 [4];
  int local_e8 [2];
  undefined1 *puStack_e0;
  int *piStack_dc;
  wchar_t *local_d8;
  int aiStack_d4 [9];
  wchar_t *apwStack_b0 [2];
  wchar_t *local_a8;
  undefined4 uStack_a4;
  undefined4 uStack_a0;
  int iStack_9c;
  wchar_t *local_98;
  wchar_t *apwStack_94 [4];
  int aiStack_84 [4];
  undefined *local_74;
  undefined1 *local_70;
  uint local_6c;
  int *local_68;
  wchar_t *local_64;
  wchar_t *pwStack_60;
  undefined4 uStack_5c;
  int *piStack_58;
  wchar_t *pwStack_54;
  wchar_t *pwStack_50;
  undefined4 uStack_4c;
  int *piStack_48;
  wchar_t *pwStack_44;
  wchar_t *pwStack_40;
  undefined4 uStack_3c;
  int *piStack_38;
  wchar_t *pwStack_34;
  wchar_t *pwStack_30;
  undefined4 uStack_2c;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  int local_8;
  
  bVar7 = 0;
  puStack_20 = &stack0xfffffffc;
  local_8 = 0x30;
  do {
    local_8 = local_8 + -1;
  } while (local_8 != 0);
  LOCK();
  UNLOCK();
  puStack_24 = &DAT_018c8873;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  *(undefined1 *)(param_1 + 0x100) = param_4;
  *(undefined4 *)(param_1 + 0x54) = param_2;
  *(undefined4 *)(param_1 + 0x58) = 0;
  *(undefined4 *)(param_1 + 0x5c) = param_14;
  *(undefined4 *)(param_1 + 0x60) = param_12;
  *(undefined4 *)(param_1 + 100) = param_11;
  *(undefined4 *)(param_1 + 0x74) = param_8;
  *(undefined4 *)(param_1 + 0x68) = param_13;
  *(undefined4 *)(param_1 + 0x6c) = param_10;
  *(undefined4 *)(param_1 + 0x70) = param_9;
  *(undefined4 *)(param_1 + 0x78) = param_7;
  *(undefined4 *)(param_1 + 0x7c) = param_6;
  *(undefined4 *)(param_1 + 0x80) = param_5;
  *(undefined1 *)(param_1 + 0x84) = param_4;
  uStack_2c = 0x18c7ee2;
  System__UStrAsg(param_1 + 300,0);
  uStack_2c = *(undefined4 *)(param_1 + 0xf4);
  pwStack_30 = L"kodlar";
  pwStack_34 = L"ERP_kismiTevkifatUygulananIslemTurleri";
  piStack_38 = &local_8;
  uVar6 = *(undefined4 *)(param_1 + 0x48);
  uStack_3c = 0x18c7f0a;
  TAsGenelCmp_CommonDataDizini(uVar6,&local_68);
  uStack_3c = 0x18c7f17;
  System__UStrCat(&local_68,L"INT_UNIT_CODE.XML");
  uStack_3c = 0x18c7f2a;
  TAsGenelCmp_CreateXMLToDataSet(uVar6,*(undefined4 *)(param_1 + 0xfc),local_68);
  uStack_3c = 0x18c7f3a;
  piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"IHRAC_KAYDI");
  uStack_3c = 0x18c7f3f;
  iVar5 = (**(code **)(*piVar4 + 100))();
  if (iVar5 == 1) {
    uStack_3c = 0x18c7f54;
    System__UStrLAsg(&local_64,L"ERP_ihracKayitliIstisnalar");
  }
  else {
    uStack_3c = 0x18c7f63;
    System__UStrLAsg(&local_64,L"ERP_tumIstisnalar");
  }
  uStack_3c = *(undefined4 *)(param_1 + 0xe8);
  pwStack_40 = L"kodlar";
  pwStack_44 = local_64;
  piStack_48 = &local_8;
  uVar6 = *(undefined4 *)(param_1 + 0x48);
  uStack_4c = 0x18c7f8a;
  TAsGenelCmp_CommonDataDizini(uVar6,&local_6c);
  uStack_4c = 0x18c7f97;
  System__UStrCat(&local_6c,L"INT_UNIT_CODE.XML");
  uStack_4c = 0x18c7faa;
  TAsGenelCmp_CreateXMLToDataSet(uVar6,*(undefined4 *)(param_1 + 0xfc),local_6c);
  uStack_4c = *(undefined4 *)(param_1 + 0xec);
  pwStack_50 = L"kodlar";
  pwStack_54 = L"ERP_YTBIstisnalar";
  piStack_58 = &local_8;
  uVar6 = *(undefined4 *)(param_1 + 0x48);
  uStack_5c = 0x18c7fd2;
  TAsGenelCmp_CommonDataDizini(uVar6,&local_70);
  uStack_5c = 0x18c7fdf;
  System__UStrCat(&local_70,L"INT_UNIT_CODE.XML");
  uStack_5c = 0x18c7ff2;
  TAsGenelCmp_CreateXMLToDataSet(uVar6,*(undefined4 *)(param_1 + 0xfc),local_70);
  uStack_5c = *(undefined4 *)(param_1 + 0xf0);
  pwStack_60 = L"kodlar";
  local_64 = L"ozel_matrah_kodlari";
  local_68 = &local_8;
  uVar6 = *(undefined4 *)(param_1 + 0x48);
  local_6c = 0x18c801a;
  TAsGenelCmp_CommonDataDizini(uVar6,&local_74);
  local_6c = 0x18c8027;
  System__UStrCat(&local_74,L"INT_UNIT_CODE.XML");
  local_6c = 0x18c803a;
  TAsGenelCmp_CreateXMLToDataSet(uVar6,*(undefined4 *)(param_1 + 0xfc),local_74);
  local_6c = 0x18c8048;
  TAsUBL_Temizle(*(undefined4 *)(param_1 + 0x11c));
  local_6c = (uint)*(byte *)(param_1 + 0x34);
  local_70 = (undefined1 *)0x18c8060;
  piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"IHRAC_KAYDI");
  local_70 = (undefined1 *)0x18c8065;
  local_70 = (undefined1 *)(**(code **)(*piVar4 + 100))();
  local_74 = (undefined *)0x18c8074;
  TAsGenelCmp_CommonDataDizini(*(undefined4 *)(param_1 + 0x48),aiStack_84 + 3);
  local_74 = (undefined *)0x18c8081;
  System__UStrCat(aiStack_84 + 3,L"INT_UNIT_CODE.XML");
  puVar2 = local_70;
  local_70 = (undefined1 *)0x18c8093;
  TAsUBL_SetComponent(*(undefined4 *)(param_1 + 0x11c),aiStack_84[3],puVar2);
  local_70 = (undefined1 *)0x18c809f;
  uVar6 = TStringList_Create(&PTR_FUN_00447384,1);
  *(undefined4 *)(param_1 + 0x88) = uVar6;
  local_70 = (undefined1 *)0x18c80b4;
  uVar6 = TEFaturaTev__Create(&PTR_LAB_018b70e0,1);
  *(undefined4 *)(param_1 + 0x8c) = uVar6;
  local_74 = &DAT_018c87f7;
  aiStack_84[3] = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)(aiStack_84 + 3);
  aiStack_84[2] = 0;
  aiStack_84[1] = 0;
  aiStack_84[0] = 0x18c80da;
  local_70 = &stack0xfffffffc;
  uVar6 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(param_1 + 0x58));
  aiStack_84[0] = 0x18c80ec;
  uVar6 = TAsGenelCmp_QueryCreate(*(undefined4 *)(param_1 + 0x48),uVar6,L"SELECT * FROM EFATURA_AYAR");
  *(undefined4 *)(param_1 + 0xcc) = uVar6;
  aiStack_84[0] = 0;
  apwStack_94[3] = (wchar_t *)0x0;
  apwStack_94[2] = L"킋䖋诸䡀碹貊\xe801顢￮喋觸킂";
  uVar6 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(param_1 + 0x58));
  apwStack_94[2] = L"喋觸킂";
  uVar6 = TAsGenelCmp_QueryCreate(*(undefined4 *)(param_1 + 0x48),uVar6,
                       L"SELECT * FROM GRUP WHERE MODUL=\'ULKE\'");
  *(undefined4 *)(param_1 + 0xd0) = uVar6;
  apwStack_94[2] = (wchar_t *)0x0;
  apwStack_94[1] = (wchar_t *)0x0;
  apwStack_94[0] = L"킋䖋诸䡀킹貊\xe801頸￮喋觸풂";
  uVar6 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(param_1 + 0x58));
  apwStack_94[0] = L"喋觸풂";
  uVar6 = TAsGenelCmp_QueryCreate(*(undefined4 *)(param_1 + 0x48),uVar6,L"SELECT * FROM STOK_BIRIMLERI");
  *(undefined4 *)(param_1 + 0xd4) = uVar6;
  apwStack_94[0] = (wchar_t *)0x0;
  local_98 = (wchar_t *)0x0;
  iStack_9c = 0x18c8158;
  uVar6 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(param_1 + 0x58));
  iStack_9c = 0x18c816a;
  uVar6 = TAsGenelCmp_QueryCreate(*(undefined4 *)(param_1 + 0x48),uVar6,L"SELECT * FROM FATURA_KESINTI_TANIM");
  *(undefined4 *)(param_1 + 0xdc) = uVar6;
  iStack_9c = 0;
  uStack_a0 = 0;
  uStack_a4 = 0x18c8182;
  uVar6 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(param_1 + 0x58));
  uStack_a4 = 0x18c8191;
  uVar6 = TAsGenelCmp_QueryCreate(*(undefined4 *)(param_1 + 0x48),uVar6,0);
  *(undefined4 *)(param_1 + 0xe0) = uVar6;
  uStack_a4 = 0x18c81a3;
  piVar4 = (int *)TADCustomQuery_GetSQL(uVar6);
  uStack_a4 = 0x18c81ad;
  (**(code **)(*piVar4 + 0x2c))
            (piVar4,
             L"SELECT EFATURA_SABLON FROM FATURAFISSAYAC WHERE EFATURA_SABLON IS NOT NULL AND BLKODU=:P1"
            );
  uStack_a4 = 0;
  local_a8 = (wchar_t *)0x0;
  apwStack_b0[1] = L"킋䖋诸䡀줳귨\xee97诿诘\xf845颉Ø";
  uVar6 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(param_1 + 0x58));
  apwStack_b0[1] = (wchar_t *)0x18c81cb;
  uVar6 = TAsGenelCmp_QueryCreate(*(undefined4 *)(param_1 + 0x48),uVar6,0);
  *(undefined4 *)(param_1 + 0xd8) = uVar6;
  apwStack_b0[1] = L"Ⲻ貌謁（ⱑ䖋胸蒸";
  piVar4 = (int *)TADCustomQuery_GetSQL(uVar6);
  apwStack_b0[1] = L"䖋胸蒸";
  (**(code **)(*piVar4 + 0x2c))(piVar4,L"SELECT * FROM STOK WHERE BLKODU=:P1");
  if ((*(char *)(param_1 + 0x84) == '\x01') && (cRam000000a1 == '\x03')) {
    apwStack_b0[0] = L"譙\xf845肋Ĝ";
    apwStack_b0[1] = (wchar_t *)&stack0xfffffffc;
    AsEFatura_WolvoxU_FaturaEkle();
    apwStack_b0[1] = L"䖋诸ᲀ\x01눀\xe801홟ﾪ삄ᥴ肺貌謁\xe8c6\xe17fﻔꢺ貌謁（\xe491"
    ;
    TAsUBL_XMLHazirla(*(undefined4 *)(param_1 + 0x11c));
    apwStack_b0[1] = L"삄ᥴ肺貌謁\xe8c6\xe17fﻔꢺ貌謁（\xe491";
    cVar3 = TAsUBL_FindError(*(undefined4 *)(param_1 + 0x11c),1);
    if (cVar3 != '\0') {
      apwStack_b0[1] = L"ꢺ貌謁（\xe491";
      piVar4 = (int *)TDataSet_FieldByName(0,L"EFATURA_TIPI");
      apwStack_b0[1] = L"䖋诸ᲀ\x01\xe800훤ﾪ䖋胸蒸";
      (**(code **)(*piVar4 + 0xe4))(piVar4,L"ISTISNA");
    }
    apwStack_b0[1] = L"䖋胸蒸";
    TAsUBL_Temizle(*(undefined4 *)(param_1 + 0x11c));
  }
  if (*(char *)(param_1 + 0x84) == '\0') {
    apwStack_b0[1] = (wchar_t *)0x0;
    apwStack_b0[0] =
         L"ႋ勿剨赐沅\xffff\xe8ff⅜ﺷ떍ｬ\xffff붍ｼ\xffffꖥꖥ趍ｼ\xffff䖋诸\xe090";
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLSAYACKODU");
    apwStack_b0[0] =
         L"偒薍ｬ\xffff峨뜡跾沵\xffff跿粽\xffffꗿꖥ趥粍\xffff诿\xf845邋à";
    aiStack_d4[8] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[7] = 0x18c8280;
    Variants__VarFromInt64(&local_98);
    apwStack_94[3] = local_98;
    aiStack_84[(uint)bVar7 * -2] = (int)apwStack_94[(uint)bVar7 * -2];
    aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
         (int)apwStack_94[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
         (int)(apwStack_94 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    apwStack_b0[0] = L"j䖋诸塀\xe8ba貌\xe801㦼";
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0xe0),apwStack_94 + 3);
    apwStack_b0[0] = (wchar_t *)0x0;
    aiStack_d4[8] = 0x18c82bc;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLCRKODU");
    aiStack_d4[8] = 0x18c82c1;
    aiStack_d4[7] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[6] = 0x18c82ce;
    Variants__VarFromInt64(apwStack_b0 + 2);
    apwStack_94[3] = local_a8;
    aiStack_84[(uint)bVar7 * -2] = (int)apwStack_b0[(uint)bVar7 * -2 + 3];
    aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
         (int)apwStack_b0[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 4];
    (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
         (int)(apwStack_b0 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 4)[(uint)bVar7 * -2 + 1];
    aiStack_d4[8] = 0x18c82f5;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x60),apwStack_94 + 3);
    aiStack_d4[8] = 0;
    aiStack_d4[7] = 0x18c8307;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
    aiStack_d4[7] = 0x18c830c;
    aiStack_d4[6] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[5] = 0x18c8319;
    aiStack_d4[7] = extraout_EDX;
    Variants__VarFromInt64(aiStack_d4 + 7);
    apwStack_94[3] = (wchar_t *)aiStack_d4[7];
    aiStack_84[(uint)bVar7 * -2] = aiStack_d4[(uint)bVar7 * -2 + 8];
    aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
         (int)apwStack_b0[(uint)bVar7 * -2 + (uint)bVar7 * -2];
    (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
         (int)(apwStack_b0 + (uint)bVar7 * -2 + (uint)bVar7 * -2)[(uint)bVar7 * -2 + 1];
    aiStack_d4[7] = 0x18c8340;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x5c),apwStack_94 + 3);
    aiStack_d4[7] = 0;
    aiStack_d4[6] = 0x18c8352;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
    aiStack_d4[6] = 0x18c8357;
    aiStack_d4[5] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[4] = 0x18c8364;
    Variants__VarFromInt64(aiStack_d4 + 3);
    apwStack_94[3] = (wchar_t *)aiStack_d4[3];
    aiStack_84[(uint)bVar7 * -2] = aiStack_d4[(uint)bVar7 * -2 + 4];
    aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
         aiStack_d4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 5];
    (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
         (aiStack_d4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 5)[(uint)bVar7 * -2 + 1];
    aiStack_d4[6] = 0x18c838b;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x68),apwStack_94 + 3);
    aiStack_d4[6] = 0;
    aiStack_d4[5] = 0x18c839d;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
    aiStack_d4[5] = 0x18c83a2;
    aiStack_d4[4] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[3] = 0x18c83af;
    Variants__VarFromInt64(aiStack_154 + 0x1f);
    apwStack_94[3] = local_d8;
    aiStack_84[(uint)bVar7 * -2] = aiStack_d4[(uint)bVar7 * -2];
    aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
         aiStack_d4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
         (aiStack_d4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    aiStack_d4[5] = 0x18c83d6;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 100),apwStack_94 + 3);
    aiStack_d4[5] = 0;
    aiStack_d4[4] = 0x18c83e8;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
    aiStack_d4[4] = 0x18c83ed;
    aiStack_d4[3] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[2] = 0x18c83fa;
    Variants__VarFromInt64(aiStack_154 + 0x1b);
    apwStack_94[3] = (wchar_t *)local_e8[0];
    aiStack_84[(uint)bVar7 * -2] = aiStack_154[(uint)bVar7 * -2 + 0x1c];
    aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
         aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x1d];
    (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
         (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x1d)[(uint)bVar7 * -2 + 1];
    aiStack_d4[4] = 0x18c8421;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x74),apwStack_94 + 3);
    aiStack_d4[4] = 0;
    aiStack_d4[3] = 0x18c8433;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
    aiStack_d4[3] = 0x18c8438;
    aiStack_d4[2] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[1] = 0x18c8445;
    Variants__VarFromInt64(aiStack_154 + 0x17);
    apwStack_94[3] = (wchar_t *)local_f8[0];
    aiStack_84[(uint)bVar7 * -2] = aiStack_154[(uint)bVar7 * -2 + 0x18];
    aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
         aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x19];
    (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
         (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x19)[(uint)bVar7 * -2 + 1];
    aiStack_d4[3] = 0x18c846c;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x78),apwStack_94 + 3);
    iVar5 = *(int *)(param_1 + 0x7c);
    if (iVar5 != 0) {
      aiStack_d4[3] = 0;
      aiStack_d4[2] = 0x18c8488;
      piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
      aiStack_d4[2] = 0x18c848d;
      aiStack_d4[2] = (**(code **)(*piVar4 + 0x68))();
      aiStack_d4[1] = 0x18c849a;
      Variants__VarFromInt64(aiStack_154 + 0x13);
      apwStack_94[3] = (wchar_t *)local_108[0];
      aiStack_84[(uint)bVar7 * -2] = aiStack_154[(uint)bVar7 * -2 + 0x14];
      aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
           aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x15];
      (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
           (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x15)[(uint)bVar7 * -2 + 1];
      aiStack_d4[3] = 0x18c84bd;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),iVar5,apwStack_94 + 3);
    }
    iVar5 = *(int *)(param_1 + 0x80);
    if (iVar5 != 0) {
      aiStack_d4[3] = 0;
      aiStack_d4[2] = 0x18c84dc;
      piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
      aiStack_d4[2] = 0x18c84e1;
      aiStack_d4[2] = (**(code **)(*piVar4 + 0x68))();
      aiStack_d4[1] = 0x18c84ee;
      Variants__VarFromInt64(aiStack_154 + 0xf);
      apwStack_94[3] = (wchar_t *)local_118[0];
      aiStack_84[(uint)bVar7 * -2] = aiStack_154[(uint)bVar7 * -2 + 0x10];
      aiStack_84[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1] =
           aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x11];
      (aiStack_84 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1] =
           (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x11)[(uint)bVar7 * -2 + 1];
      aiStack_d4[3] = 0x18c8511;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),iVar5,apwStack_94 + 3);
    }
    aiStack_d4[3] = 1;
    aiStack_d4[2] = 0x18c8523;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
    aiStack_d4[2] = 0x18c8528;
    aiStack_d4[1] = (**(code **)(*piVar4 + 0x68))();
    aiStack_d4[0] = 0x18c8535;
    Variants__VarFromInt64(aiStack_154 + 3);
    local_138[0] = aiStack_154[3];
    aiStack_154[(uint)bVar7 * -2 + 8] = aiStack_154[(uint)bVar7 * -2 + 4];
    aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 9] =
         aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 5];
    (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 9)[(uint)bVar7 * -2 + 1] =
         (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 5)[(uint)bVar7 * -2 + 1];
    aiStack_d4[2] = 0x18c8555;
    uVar6 = TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"DOVIZ_BIRIMI");
    aiStack_d4[2] = 0x18c8560;
    TMyField_GetAsString(uVar6,&local_15c);
    aiStack_d4[2] = 0x18c8571;
    Variants__VarFromUStr(&local_158,local_15c);
    local_128 = local_158;
    aiStack_154[(uint)bVar7 * -2 + 0xc] = aiStack_154[(uint)bVar7 * -2];
    aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0xd] =
         aiStack_154[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0xd)[(uint)bVar7 * -2 + 1] =
         (aiStack_154 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    aiStack_d4[2] = 0x18c8598;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x70),aiStack_154 + 7);
    aiStack_d4[2] = 0;
    aiStack_d4[1] = 0x18c85b0;
    uVar6 = TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"DOVIZ_BIRIMI");
    aiStack_d4[1] = 0x18c85bb;
    TMyField_GetAsString(uVar6,aiStack_1934 + 0x5f1);
    aiStack_d4[1] = 0x18c85cc;
    Variants__VarFromUStr(local_16c,aiStack_1070[0x3c0]);
    aiStack_d4[1] = 0x18c85e5;
    (**(code **)(**(int **)(param_1 + 0x6c) + 0x298))
              (*(int **)(param_1 + 0x6c),L"DOVIZ_SIMGESI",local_16c);
    aiStack_d4[1] = 0x18c85f0;
    TADDataSet_FetchAll(*(undefined4 *)(param_1 + 0x5c));
    aiStack_d4[1] = 0x18c8600;
    piVar4 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"BLKODU");
    aiStack_d4[1] = 0x18c8605;
    aiStack_d4[0] = (**(code **)(*piVar4 + 100))();
    aiStack_d4[1] = aiStack_d4[0] >> 0x1f;
    local_d8 = L"EFATURA_GUID";
    piStack_dc = aiStack_1934 + 0x5f0;
    puStack_e0 = (undefined1 *)0x18c862a;
    AsEGenelU_GetGUID(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x4c),L"FATURA");
    puStack_e0 = (undefined1 *)0x18c863d;
    System__UStrAsg(param_1 + 300,aiStack_1070[0x3bf]);
    local_e8[1] = 0x18c8643;
    puStack_e0 = &stack0xfffffffc;
    AsEFatura_WolvoxU_FaturaEkle();
    puStack_e0 = (undefined1 *)0x18c864c;
    piVar4 = (int *)TAsEFatura_Wolvox_GetErrorList(param_1);
    puStack_e0 = (undefined1 *)0x18c8651;
    iVar5 = (**(code **)(*piVar4 + 0x14))();
    if (0 < iVar5) {
      apwStack_b0[1] = L"鿩\x01謀\xf845Ⰵ\x01먀趼ƌ࿨됌嗾鷨４姿䖋诸恀첺貍\xe801㗰";
      System__TryFinallyExit();
      pwVar1 = apwStack_94[0];
      *in_FS_OFFSET = iStack_9c;
      apwStack_94[0] = L"幟譛工Ⳃ";
      local_98 = L"薍ﺘ\xffff\xf6e8뛆跾ꢅ\xfffe\xe8ffਿﺴ薍ﺬ\xffffᖋጀ@ʹ";
      System__LStrArrayClr(aiStack_1934 + 0x5eb,7,pwVar1);
      local_98 = L"薍ﺨ\xffff㿨됊跾겅\xfffe诿\x15䀓뤀\x02";
      Variants__VarClr(local_16c);
      local_98 = L"薍ﺬ\xffffᖋጀ@ʹ";
      System__LStrClr(&local_15c);
      local_98 = L"薍ﻬ\xffffᖋጀ@হ";
      System__FinalizeArray(&local_158,&DAT_00401304,2);
      local_98 = L"䖍몌\a";
      System__FinalizeArray(aiStack_154 + 0xf,&DAT_00401304,9);
      local_98 = L"䖍\xe8fc৾ﺴ\xe9c3\xebd4ﺳ釫幟譛工Ⳃ";
      System__LStrArrayClr(aiStack_84 + 3,7);
      local_98 = L"\xe9c3\xebd4ﺳ釫幟譛工Ⳃ";
      System__LStrClr(&local_8);
      return;
    }
  }
  else {
    apwStack_b0[1] = L"\xe855ᒝ\xffff譙\xf845䂋멠跌ƌ\xf0e85贀袕\xfffe\xe8ff㗹";
    System__UStrAsg(param_1 + 300,&DAT_018c8dbc);
    apwStack_b0[0] = L"譙\xf845䂋멠跌ƌ\xf0e85贀袕\xfffe\xe8ff㗹";
    apwStack_b0[1] = (wchar_t *)&stack0xfffffffc;
    AsEFatura_WolvoxU_FaturaEkle();
  }
  apwStack_b0[1] =
       L"閍ﺈ\xffff裡5謀袅\xfffe跿貕\xfffe\xe8ff㰜ﺵ붃ﺌ\xffff琀譇\xf845䂋멠跴ƌ믨5贀肕\xfffe\xe8ff㗄"
  ;
  uVar6 = TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x60),L"TC_KIMLIK_NO");
  apwStack_b0[1] = L"薋ﺈ\xffff閍ﺌ\xffff᳨딼菾貽\xfffeÿ䝴䖋诸恀\xf4ba貍\xe801㖻";
  TMyField_GetAsString(uVar6,aiStack_1934 + 0x5ee);
  apwStack_b0[1] = L"붃ﺌ\xffff琀譇\xf845䂋멠跴ƌ믨5贀肕\xfffe\xe8ff㗄";
  SysUtils_Trim(aiStack_1070[0x3bd],aiStack_1934 + 0x5ef);
  if (aiStack_1070[0x3be] != 0) {
    apwStack_b0[1] =
         L"閍ﺀ\xffff쓨5謀肅\xfffe跿蒕\xfffe\xe8ff㯧ﺵ붃ﺄ\xffff琀謒\xf845嫨\t먀踔ƌࢋ凿謸\xf845肋Ĝ"
    ;
    uVar6 = TMyDataSet_FieldByName(*(undefined4 *)(param_1 + 0x60),L"VERGI_NO");
    apwStack_b0[1] = L"薋ﺀ\xffff閍ﺄ\xffff\xe7e8딻菾蒽\xfffeÿቴ䖋\xe8f8ग़";
    TMyField_GetAsString(uVar6,aiStack_1934 + 0x5ec);
    apwStack_b0[1] = L"붃ﺄ\xffff琀謒\xf845嫨\t먀踔ƌࢋ凿謸\xf845肋Ĝ";
    SysUtils_Trim(aiStack_1070[0x3bb],aiStack_1934 + 0x5ed);
    if (aiStack_1070[0x3bc] != 0) {
      apwStack_b0[1] = L"ᒺ貎謁（㡑䖋诸ᲀ\x01\xe800鶺ﾥ䖋胸蒸";
      piVar4 = (int *)TAsEFatura_Wolvox_GetErrorList(param_1);
      apwStack_b0[1] = L"䖋诸ᲀ\x01\xe800鶺ﾥ䖋胸蒸";
      (**(code **)(*piVar4 + 0x38))(piVar4,&DAT_018c8e14);
    }
  }
  apwStack_b0[1] = L"䖋胸蒸";
  TAsUBL_XMLHazirla(*(undefined4 *)(param_1 + 0x11c));
  if (*(char *)(param_1 + 0x84) == '\0') {
    apwStack_b0[0] = L"ⓩ돪\xe8fe\xef3bﺳ쀳奚摙ႉ﹨貇謁\xf845肋Ì";
    aiStack_d4[8] = *in_FS_OFFSET;
    *in_FS_OFFSET = (int)(aiStack_d4 + 8);
    aiStack_d4[7] = 0x18c8728;
    apwStack_b0[1] = (wchar_t *)&stack0xfffffffc;
    aiStack_d4[7] = TUTF8Encoding_Create(&PTR_LAB_0041b264,1);
    aiStack_d4[6] = 0x18c873a;
    TAsGenelCmp_TempDizini(*(undefined4 *)(param_1 + 0x48),aiStack_1934 + 0x5eb);
    aiStack_d4[6] = 0x18c874a;
    System__UStrCat(aiStack_1934 + 0x5eb,L"EFatura.XML");
    iVar5 = aiStack_d4[7];
    piVar4 = *(int **)(*(int *)(param_1 + 0x11c) + 0x38);
    aiStack_d4[7] = 0x18c8765;
    (**(code **)(*piVar4 + 0x80))(piVar4,aiStack_1070[0x3ba],iVar5);
    *in_FS_OFFSET = aiStack_d4[8];
  }
  uVar6 = uStack_a0;
  *in_FS_OFFSET = (int)local_a8;
  uStack_a0 = 0x18c87fe;
  uStack_a4 = 0x18c8794;
  TObject_Free(*(undefined4 *)(param_1 + 0xcc),local_a8,uVar6);
  uStack_a4 = 0x18c87a2;
  TObject_Free(*(undefined4 *)(param_1 + 0xd0));
  uStack_a4 = 0x18c87b0;
  TObject_Free(*(undefined4 *)(param_1 + 0xd4));
  uStack_a4 = 0x18c87be;
  TObject_Free(*(undefined4 *)(param_1 + 0xd8));
  uStack_a4 = 0x18c87cc;
  TObject_Free(*(undefined4 *)(param_1 + 0x88));
  uStack_a4 = 0x18c87da;
  TObject_Free(*(undefined4 *)(param_1 + 0x8c));
  uStack_a4 = 0x18c87e8;
  TObject_Free(*(undefined4 *)(param_1 + 0xdc));
  uStack_a4 = 0x18c87f6;
  TObject_Free(*(undefined4 *)(param_1 + 0xe0));
  return;
}

