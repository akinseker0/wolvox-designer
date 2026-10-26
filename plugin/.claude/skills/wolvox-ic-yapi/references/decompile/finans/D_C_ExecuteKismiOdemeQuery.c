// TD_CekSen_ExecuteKismiOdemeQuery  entry=01bbfb1c  body=776 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1bbfb1c  D_CekSenU.TD_CekSen.ExecuteKismiOdemeQuery
//   0x61503c  DB.TDataSet.Close
//   0x6163b0  DB.TDataSet.FieldByName
//   0x4092d4  System.@UStrLAsg
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x24ed69c  Genel._
//   0x41c4b4  SysUtils.QuotedStr
//   0x1bbfa98  D_CekSenU.GetHesap
//   0x41ff84  SysUtils.Format
//   0x615030  DB.TDataSet.Open
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1bbff40  "Önceki Yıllardan Devir"



void TD_CekSen_ExecuteKismiOdemeQuery(undefined4 param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 *puVar2;
  int *piVar3;
  int iVar4;
  int extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 extraout_EDX_01;
  int *in_FS_OFFSET;
  undefined4 local_74;
  undefined4 local_70;
  undefined4 *local_6c;
  undefined4 local_68 [2];
  undefined4 *local_60;
  undefined4 local_5c;
  undefined4 **local_58;
  undefined4 local_54;
  undefined1 local_50;
  undefined4 **local_4c;
  undefined1 local_48;
  undefined4 *local_44;
  undefined4 *local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined1 *local_34;
  undefined1 *local_30;
  undefined4 *local_2c;
  undefined4 *local_28;
  undefined *local_24;
  undefined1 *local_20;
  undefined4 *local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_20 = &stack0xfffffffc;
  iVar4 = 0xd;
  do {
    local_c = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  LOCK();
  UNLOCK();
  local_24 = &DAT_01bbfe24;
  local_28 = (undefined4 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_28;
  local_2c = (undefined4 *)0x1bbfb4c;
  local_8 = param_2;
  TDataSet_Close(0);
  local_2c = (undefined4 *)0x1bbfb59;
  piVar3 = (int *)TDataSet_FieldByName(local_8,L"BLKODU");
  local_2c = (undefined4 *)0x1bbfb5e;
  iVar4 = (**(code **)(*piVar3 + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 == 0) goto LAB_01bbfdda;
  }
  else if (extraout_EDX < 0) goto LAB_01bbfdda;
  local_2c = (undefined4 *)0x1bbfb80;
  piVar3 = (int *)TDataSet_FieldByName(local_8,L"TEMINAT_MI");
  local_2c = (undefined4 *)0x1bbfb85;
  iVar4 = (**(code **)(*piVar3 + 100))();
  if (iVar4 == 1) {
    local_2c = (undefined4 *)0x1bbfb99;
    piVar3 = (int *)TDataSet_FieldByName(local_8,L"EVRAK_TURU");
    local_2c = (undefined4 *)0x1bbfb9e;
    iVar4 = (**(code **)(*piVar3 + 100))();
    if (iVar4 - 1U < 2) {
      local_2c = (undefined4 *)0x1bbfbb1;
      piVar3 = (int *)TDataSet_FieldByName(local_8,L"KPBDVZ");
      local_2c = (undefined4 *)0x1bbfbb6;
      iVar4 = (**(code **)(*piVar3 + 100))();
      if (iVar4 == 1) {
        local_2c = (undefined4 *)0x1bbfbc6;
        System__UStrLAsg(&local_c,L"KPB_ATUT");
      }
      else {
        local_2c = (undefined4 *)0x1bbfbd5;
        System__UStrLAsg(&local_c,L"DVZ_ATUT2");
      }
    }
    else {
      local_2c = (undefined4 *)0x1bbfbe4;
      piVar3 = (int *)TDataSet_FieldByName(local_8,L"KPBDVZ");
      local_2c = (undefined4 *)0x1bbfbe9;
      iVar4 = (**(code **)(*piVar3 + 100))();
      if (iVar4 == 1) {
        local_2c = (undefined4 *)0x1bbfbf9;
        System__UStrLAsg(&local_c,L"KPB_BTUT");
      }
      else {
        local_2c = (undefined4 *)0x1bbfc08;
        System__UStrLAsg(&local_c,L"DVZ_BTUT2");
      }
    }
    local_2c = (undefined4 *)0x1bbfc0f;
    TDataSet_Close(0);
    local_2c = (undefined4 *)0x1bbfc16;
    piVar3 = (int *)TADCustomQuery_GetSQL(0);
    local_2c = (undefined4 *)0x1bbfc1b;
    (**(code **)(*piVar3 + 0x44))();
    local_2c = &local_10;
    local_30 = (undefined1 *)0x1bbfc2c;
    Genel__(&DAT_01bbff40,&local_30);
    puVar1 = local_30;
    local_30 = (undefined1 *)0x1bbfc37;
    SysUtils_QuotedStr(puVar1,&local_2c);
    local_28 = local_2c;
    local_24 = (undefined *)CONCAT31(local_24._1_3_,0x11);
    local_34 = (undefined1 *)0x1bbfc4a;
    local_30 = &stack0xfffffffc;
    D_CekSenU_GetHesap(&local_38);
    puVar1 = local_30;
    local_30 = (undefined1 *)0x1bbfc56;
    SysUtils_QuotedStr(local_38,&local_34,puVar1);
    local_20 = local_34;
    local_30 = (undefined1 *)0x1bbfc6d;
    piVar3 = (int *)TDataSet_FieldByName(local_8,L"BLKODU");
    local_30 = (undefined1 *)0x1bbfc72;
    local_40 = (undefined4 *)(**(code **)(*piVar3 + 0x68))();
    local_30 = (undefined1 *)0x1bbfc94;
    local_3c = extraout_EDX_00;
    SysUtils_Format(L"SELECT CAST(NULL AS TIMESTAMP) TARIHI, CAST(1 AS INTEGER) ISLEM_TURU, ODENEN_TUTAR_DEVIR AS ODENEN_TUTAR, CAST(%s AS VARCHAR(60)) ACIKLAMA, %s HESAP FROM CEK_SENET WHERE BLKODU=%d AND ODENEN_TUTAR_DEVIR > 0"
                 ,&local_28,2);
    local_2c = local_10;
    local_30 = (undefined1 *)0x1bbfc9f;
    piVar3 = (int *)TADCustomQuery_GetSQL(0);
    puVar2 = local_2c;
    local_2c = (undefined4 *)0x1bbfca5;
    (**(code **)(*piVar3 + 0x38))(piVar3,puVar2);
    local_2c = (undefined4 *)0x1bbfcac;
    piVar3 = (int *)TADCustomQuery_GetSQL(0);
    local_2c = (undefined4 *)0x1bbfcb6;
    (**(code **)(*piVar3 + 0x38))(piVar3,L"UNION ALL");
    local_2c = &local_44;
    local_54 = local_c;
    local_50 = 0x11;
    local_34 = (undefined1 *)0x1bbfccd;
    local_30 = &stack0xfffffffc;
    D_CekSenU_GetHesap(&local_5c);
    puVar1 = local_30;
    local_30 = (undefined1 *)0x1bbfcd9;
    SysUtils_QuotedStr(local_5c,&local_58,puVar1);
    local_4c = local_58;
    local_48 = 0x11;
    local_30 = (undefined1 *)0x1bbfcf5;
    SysUtils_Format(L"SELECT TARIHI, ISLEM_TURU, %s, ACIKLAMA, %s FROM CARIHR",&local_54,1);
    local_2c = local_44;
    local_30 = (undefined1 *)0x1bbfd00;
    piVar3 = (int *)TADCustomQuery_GetSQL(0);
    puVar2 = local_2c;
    local_2c = (undefined4 *)0x1bbfd06;
    (**(code **)(*piVar3 + 0x38))(piVar3,puVar2);
    local_2c = &local_60;
    local_30 = (undefined1 *)0x1bbfd17;
    piVar3 = (int *)TDataSet_FieldByName(local_8,L"BLKODU");
    local_30 = (undefined1 *)0x1bbfd1c;
    local_68[0] = (**(code **)(*piVar3 + 0x68))();
    local_40 = local_68;
    local_3c = CONCAT31(local_3c._1_3_,0x10);
    local_30 = (undefined1 *)0x1bbfd3b;
    SysUtils_Format(L"WHERE TEMINAT_BLKODU=%d AND SILINDI=0",&local_40,0);
    local_2c = local_60;
    local_30 = (undefined1 *)0x1bbfd46;
    piVar3 = (int *)TADCustomQuery_GetSQL(0);
    puVar2 = local_2c;
    local_2c = (undefined4 *)0x1bbfd4c;
    (**(code **)(*piVar3 + 0x38))(piVar3,puVar2);
    local_2c = (undefined4 *)0x1bbfd53;
    TDataSet_Open(0);
  }
  else {
    local_2c = (undefined4 *)0x1bbfd5f;
    TDataSet_Close(0);
    local_2c = (undefined4 *)0x1bbfd66;
    piVar3 = (int *)TADCustomQuery_GetSQL(0);
    local_2c = (undefined4 *)0x1bbfd6b;
    (**(code **)(*piVar3 + 0x44))();
    local_2c = &local_6c;
    local_34 = (undefined1 *)0x1bbfd78;
    local_30 = &stack0xfffffffc;
    D_CekSenU_GetHesap(&local_74);
    puVar1 = local_30;
    local_30 = (undefined1 *)0x1bbfd84;
    SysUtils_QuotedStr(local_74,&local_70,puVar1);
    local_54 = local_70;
    local_50 = 0x11;
    local_30 = (undefined1 *)0x1bbfd9b;
    piVar3 = (int *)TDataSet_FieldByName(local_8,L"BLKODU");
    local_30 = (undefined1 *)0x1bbfda0;
    local_40 = (undefined4 *)(**(code **)(*piVar3 + 0x68))();
    local_4c = &local_40;
    local_48 = 0x10;
    local_30 = (undefined1 *)0x1bbfdc2;
    local_3c = extraout_EDX_01;
    SysUtils_Format(L"SELECT TARIHI, CH_ISLEM_TURU ISLEM_TURU, ODEME_TUTARI AS ODENEN_TUTAR, ACIKLAMA, %s HESAP FROM CEK_SENET_DT WHERE BLCSKODU=%d AND CH_ISLEM_TURU > 0"
                 ,&local_54,1);
    local_2c = local_6c;
    local_30 = (undefined1 *)0x1bbfdcd;
    piVar3 = (int *)TADCustomQuery_GetSQL(0);
    puVar2 = local_2c;
    local_2c = (undefined4 *)0x1bbfdd3;
    (**(code **)(*piVar3 + 0x38))(piVar3,puVar2);
    local_2c = (undefined4 *)0x1bbfdda;
    TDataSet_Open(0);
  }
LAB_01bbfdda:
  puVar1 = local_20;
  *in_FS_OFFSET = (int)local_28;
  local_20 = &LAB_01bbfe2b;
  local_24 = (undefined *)0x1bbfdf4;
  System__LStrArrayClr(&local_74,3,puVar1);
  local_24 = (undefined *)0x1bbfe01;
  System__LStrArrayClr(&local_60,3);
  local_24 = (undefined *)0x1bbfe09;
  System__LStrClr(&local_44);
  local_24 = (undefined *)0x1bbfe16;
  System__LStrArrayClr(&local_38,4);
  local_24 = (undefined *)0x1bbfe23;
  System__LStrArrayClr(&local_10,2);
  return;
}

