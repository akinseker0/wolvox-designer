// TD_Servis_FisCariAktar  entry=01e96a30  body=1837 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e96a30  D_ServisU.TD_Servis.FisCariAktar
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409848  System.@UStrCatN
//   0x41c2c0  SysUtils.Trim
//   0x406c28  System.@IsClass
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x17b2580  AsGenelU.TAsGenelCmp.AsIn
//   0x436854  Variants.@VarToInt64
//   0x1e84180  K_ServisU.TK_ServisF.PazarlamaciAktar
//   0x1e841dc  K_ServisU.TK_ServisF.PazarlamaciTemizle
//   0x1e968d4  D_ServisU.IskontoAktar
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x1e7ec00  K_ServisU.TK_ServisF.KurAktar
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1e971d4  "ADI"
//   0x1e972b4  "ILI"



void TD_Servis_FisCariAktar(undefined4 param_1,int param_2)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined *puVar3;
  wchar_t *pwVar4;
  char cVar5;
  int *piVar6;
  int iVar7;
  undefined4 unaff_EBX;
  int unaff_ESI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar8;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  undefined1 *local_74;
  undefined1 local_70 [16];
  undefined *local_60;
  wchar_t *local_5c;
  wchar_t *local_58;
  wchar_t *local_54;
  undefined1 *local_50;
  undefined8 local_4c;
  undefined8 local_44;
  undefined1 *local_3c;
  undefined *local_38;
  int local_34;
  undefined8 local_30;
  undefined4 local_28;
  undefined *local_24;
  undefined1 *local_20;
  int local_14;
  undefined4 local_10;
  int local_c;
  undefined4 local_8;
  
  local_20 = &stack0xfffffffc;
  local_14 = 0xd;
  do {
    local_14 = local_14 + -1;
  } while (local_14 != 0);
  LOCK();
  UNLOCK();
  local_8 = 0;
  local_24 = &DAT_01e9715d;
  local_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  local_30 = (double)CONCAT44(0x1e96a6f,(undefined4)local_30);
  local_10 = param_1;
  local_c = param_2;
  piVar6 = (int *)TDataSet_FieldByName(0,L"BLKODU");
  local_30 = (double)CONCAT44(0x1e96a74,(undefined4)local_30);
  (**(code **)(*piVar6 + 0x5c))();
  local_30 = (double)in_ST0;
  local_34 = 0x1e96a87;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"BLCRKODU");
  local_34 = 0x1e96a8f;
  (**(code **)(*piVar6 + 0xcc))();
  local_34 = 0x1e96a9b;
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"CARIKODU");
  local_34 = 0x1e96aa3;
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_14);
  local_34 = local_14;
  local_38 = (undefined *)0x1e96ab3;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"CARIKODU");
  iVar7 = local_34;
  local_34 = 0x1e96abc;
  (**(code **)(*piVar6 + 0xe4))(piVar6,iVar7);
  local_34 = 0x1e96ac8;
  piVar6 = (int *)TDataSet_FieldByName(local_8,&DAT_01e971d4);
  local_34 = 0x1e96ad0;
  (**(code **)(*piVar6 + 0x74))(piVar6,&stack0xffffffe4);
  local_38 = &DAT_01e971e8;
  local_3c = (undefined1 *)0x1e96ae4;
  local_34 = unaff_ESI;
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"SOYADI");
  local_3c = (undefined1 *)0x1e96aec;
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_20);
  local_3c = local_20;
  local_44 = (double)CONCAT44(0x1e96afc,(undefined4)local_44);
  System__UStrCatN(&stack0xffffffe8,3);
  local_44._0_4_ = 0x1e96b0c;
  local_44._4_4_ = (wchar_t *)unaff_EBX;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"ADI_SOYADI");
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96b15,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96b21,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"TICARI_UNVANI");
  local_44 = (double)CONCAT44(0x1e96b29,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_24);
  local_44._4_4_ = (wchar_t *)local_24;
  local_44._0_4_ = 0x1e96b39;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"TICARI_UNVANI");
  puVar3 = (undefined *)local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96b42,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,puVar3);
  local_44 = (double)CONCAT44(0x1e96b4e,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"ADRESI_1");
  local_44 = (double)CONCAT44(0x1e96b56,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_28);
  local_44._4_4_ = (wchar_t *)local_28;
  local_44._0_4_ = 0x1e96b66;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"ADRESI");
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96b6f,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96b7b,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"ILI_1");
  local_44 = (double)CONCAT44(0x1e96b83,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,(int)&local_30 + 4);
  local_44._4_4_ = (wchar_t *)((ulonglong)local_30 >> 0x20);
  local_44._0_4_ = 0x1e96b93;
  piVar6 = (int *)TDataSet_FieldByName(local_c,&DAT_01e972b4);
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96b9c,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96ba8,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"ILCESI_1");
  local_44 = (double)CONCAT44(0x1e96bb0,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_30);
  local_44._4_4_ = SUB84(local_30,0);
  local_44._0_4_ = 0x1e96bc0;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"ILCESI");
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96bc9,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96bd5,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"VERGI_NO");
  local_44 = (double)CONCAT44(0x1e96bdd,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_34);
  local_44._4_4_ = (wchar_t *)local_34;
  local_44._0_4_ = 0x1e96bed;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"VERGI_NO");
  iVar7 = (int)local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96bf6,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,iVar7);
  local_44 = (double)CONCAT44(0x1e96c02,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"VERGI_NO");
  local_44 = (double)CONCAT44(0x1e96c0a,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_3c);
  local_44 = (double)CONCAT44(0x1e96c15,(undefined4)local_44);
  SysUtils_Trim(local_3c,&local_38);
  if (local_38 == (undefined *)0x0) {
    local_44 = (double)CONCAT44(0x1e96c27,(undefined4)local_44);
    piVar6 = (int *)TDataSet_FieldByName(local_8,L"TC_KIMLIK_NO");
    local_44._4_4_ = L"䖋僄Һ\xe973謁\xe806\xf771ﹷ譚（\xe491";
    (**(code **)(*piVar6 + 0x74))(piVar6,(int)&local_44 + 4);
    local_44._0_4_ = 0x1e96c3f;
    piVar6 = (int *)TDataSet_FieldByName(local_c,L"VERGI_NO");
    uVar2 = local_44._4_4_;
    local_44 = (double)CONCAT44(0x1e96c48,(undefined4)local_44);
    (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  }
  local_44 = (double)CONCAT44(0x1e96c54,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"VERGI_DAIRESI");
  local_44 = (double)CONCAT44(0x1e96c5c,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_44);
  local_44._4_4_ = SUB84(local_44,0);
  local_44._0_4_ = 0x1e96c6c;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"VERGI_DAIRESI");
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96c75,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96c81,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"TEL1");
  local_44 = (double)CONCAT44(0x1e96c89,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,(int)&local_4c + 4);
  local_44._4_4_ = (wchar_t *)((ulonglong)local_4c >> 0x20);
  local_44._0_4_ = 0x1e96c99;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"TEL1");
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96ca2,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96cae,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"FAKS");
  local_44 = (double)CONCAT44(0x1e96cb6,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_4c);
  local_44._4_4_ = (wchar_t *)(undefined4)local_4c;
  local_44._0_4_ = 0x1e96cc6;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"FAKS");
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96ccf,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96cdb,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"CEP_TEL");
  local_44 = (double)CONCAT44(0x1e96ce3,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_50);
  local_44._4_4_ = (wchar_t *)local_50;
  local_44._0_4_ = 0x1e96cf3;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"CEP_TEL");
  puVar1 = (undefined1 *)local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96cfc,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,puVar1);
  local_44 = (double)CONCAT44(0x1e96d08,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"STOK_FIYATI");
  local_44 = (double)CONCAT44(0x1e96d0d,(undefined4)local_44);
  local_44._4_4_ = (wchar_t *)(**(code **)(*piVar6 + 100))();
  local_44._0_4_ = 0x1e96d1a;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"KUL_STOK_FIYATI");
  uVar2 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96d23,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xd4))(piVar6,uVar2);
  local_44 = (double)CONCAT44(0x1e96d2f,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"ISKONTO");
  local_44 = (double)CONCAT44(0x1e96d37,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x74))(piVar6,&local_54);
  local_44._4_4_ = local_54;
  local_44._0_4_ = 0x1e96d47;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"ISK_KUL_CARI");
  pwVar4 = local_44._4_4_;
  local_44 = (double)CONCAT44(0x1e96d50,(undefined4)local_44);
  (**(code **)(*piVar6 + 0xe4))(piVar6,pwVar4);
  local_44 = (double)CONCAT44(0x1e96d5c,(undefined4)local_44);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"ISKONTO_ORAN");
  local_44 = (double)CONCAT44(0x1e96d61,(undefined4)local_44);
  (**(code **)(*piVar6 + 0x5c))();
  local_44 = (double)in_ST1;
  local_4c = (double)CONCAT44(0x1e96d74,(undefined4)local_4c);
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"ISK_ORAN_CARI");
  local_4c = (double)CONCAT44(0x1e96d7c,(undefined4)local_4c);
  (**(code **)(*piVar6 + 0xcc))();
  local_4c = (double)CONCAT44(0x1e96d88,(undefined4)local_4c);
  piVar6 = (int *)TDataSet_FieldByName(local_8,L"STOK_FIYATI");
  local_4c = (double)CONCAT44(0x1e96d8d,(undefined4)local_4c);
  (**(code **)(*piVar6 + 0x5c))();
  local_4c = (double)in_ST2;
  local_50 = (undefined1 *)0x1e96da0;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"KUL_STOK_FIYATI");
  local_50 = (undefined1 *)0x1e96da8;
  (**(code **)(*piVar6 + 0xcc))();
  local_50 = (undefined1 *)0x1e96db8;
  cVar5 = System__IsClass(*(undefined4 *)(local_c + 4),&PTR_FUN_01e6d4d4);
  fVar8 = in_ST3;
  if (cVar5 != '\0') {
    local_50 = (undefined1 *)0x1e96dd1;
    cVar5 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x11);
    fVar8 = in_ST3;
    if (cVar5 != '\0') {
      local_50 = (undefined1 *)0x1;
      local_54 = (wchar_t *)0x1e96de7;
      piVar6 = (int *)TDataSet_FieldByName(local_c,L"PAZ_DURUMU");
      local_54 = (wchar_t *)0x1e96def;
      (**(code **)(*piVar6 + 0x74))(piVar6,&local_58);
      local_60 = &DAT_01e974c8;
      local_5c = L"2";
      local_50 = (undefined1 *)0x1e96e13;
      cVar5 = TAsGenelCmp_AsIn(*(undefined4 *)PTR_DAT_026cdad8,local_58,&local_60);
      fVar8 = in_ST3;
      if (cVar5 != '\0') {
        local_50 = (undefined1 *)0x1e96e27;
        piVar6 = (int *)TDataSet_FieldByName(local_8,L"PAZ_BLCRKODU");
        local_50 = (undefined1 *)0x1e96e2c;
        fVar8 = in_ST4;
        (**(code **)(*piVar6 + 0x5c))();
        if ((float10)0.0 < in_ST3) {
LAB_01e96e4c:
          if (*(int *)(PTR_DAT_026ce864 + 4) == 0) {
            if (*(int *)PTR_DAT_026ce864 == 0) {
LAB_01e96e7d:
              local_50 = (undefined1 *)0x1e96e89;
              piVar6 = (int *)TDataSet_FieldByName(local_8,L"PAZ_BLCRKODU");
              local_50 = (undefined1 *)0x1e96e94;
              (**(code **)(*piVar6 + 0x84))(piVar6,local_70);
              local_50 = (undefined1 *)0x1e96e9c;
              local_54 = (wchar_t *)Variants__VarToInt64(local_70);
              local_58 = (wchar_t *)0x1e96eb3;
              TK_ServisF_PazarlamaciAktar(*(undefined4 *)(local_c + 4),
                           *(undefined4 *)(*(int *)(local_c + 4) + 0x570));
              goto LAB_01e96ec5;
            }
          }
          else if (*(int *)(PTR_DAT_026ce864 + 4) < 1) goto LAB_01e96e7d;
          local_50 = *(undefined1 **)(PTR_DAT_026ce864 + 4);
          local_54 = *(wchar_t **)PTR_DAT_026ce864;
          local_58 = L"䣫\xe8ba\xe974謁\xe803\xf527ﹷ喍讔（蒑";
          TK_ServisF_PazarlamaciAktar(*(int *)(local_c + 4),*(undefined4 *)(*(int *)(local_c + 4) + 0x570));
          goto LAB_01e96ec5;
        }
        if (*(int *)(PTR_DAT_026ce864 + 4) == 0) {
          if (*(int *)PTR_DAT_026ce864 != 0) goto LAB_01e96e4c;
        }
        else if (0 < *(int *)(PTR_DAT_026ce864 + 4)) goto LAB_01e96e4c;
      }
    }
    local_50 = (undefined1 *)0x1e96ec5;
    TK_ServisF_PazarlamaciTemizle(*(int *)(local_c + 4),*(undefined4 *)(*(int *)(local_c + 4) + 0x570));
  }
LAB_01e96ec5:
  local_50 = (undefined1 *)0x1e96ed7;
  iVar7 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x784) + 100))();
  if (iVar7 == 2) {
    local_54 = L"ISK_ORAN_1";
    local_58 = 
    L"啙鱨\xe975뤁痀ǩ\xe0ba\xe975렁瘀ǩ쏨\xfff9姿桕瘤ǩ䢹\xe976먁癨ǩ袸\xe976\xe801令\xffff\xe859憺r삄萏Ņ"
    ;
    local_50 = &stack0xfffffffc;
    D_ServisU_IskontoAktar(L"ISK1_KULLAN",L"ISK1_ORAN",L"ISK_KUL_1");
    local_58 = L"ISK_ORAN_2";
    local_5c = 
    L"啙⑨\xe976뤁癈ǩ梺\xe976렁皈ǩ꣨\xfff9姿뫨牡萀࿀䖄\x01먀皬ǩ΋櫨矴课０摒཈ⶅ\x01먀盔ǩ΋勨矴跾違ࢋ凿譴遅멐盔ǩڋ㫨矴嫾ࢋ釿ä"
    ;
    local_54 = (wchar_t *)&stack0xfffffffc;
    D_ServisU_IskontoAktar(L"ISK2_KULLAN",L"ISK2_ORAN",L"ISK_KUL_2");
    local_5c = L"ISK_ORAN_3";
    local_60 = (undefined *)0x1e96f2c;
    local_58 = (wchar_t *)&stack0xfffffffc;
    D_ServisU_IskontoAktar(L"ISK3_KULLAN",L"ISK3_ORAN",L"ISK_KUL_3");
  }
  local_50 = (undefined1 *)0x1e96f32;
  cVar5 = AnaFormU_DovizKullan();
  if (cVar5 != '\0') {
    local_50 = (undefined1 *)0x1e96f46;
    piVar6 = (int *)TDataSet_FieldByName(local_8,L"DOVIZ_KULLAN");
    local_50 = (undefined1 *)0x1e96f4b;
    iVar7 = (**(code **)(*piVar6 + 100))();
    if (iVar7 == 1) {
      local_50 = (undefined1 *)0x1e96f5e;
      piVar6 = (int *)TDataSet_FieldByName(local_8,L"DOVIZ_BIRIMI");
      local_50 = (undefined1 *)0x1e96f66;
      (**(code **)(*piVar6 + 0x74))(piVar6,&local_74);
      local_50 = local_74;
      local_54 = L"譚（\xe491";
      piVar6 = (int *)TDataSet_FieldByName(local_c,L"DOVIZ_BIRIMI");
      puVar1 = local_50;
      local_50 = (undefined1 *)0x1e96f7f;
      (**(code **)(*piVar6 + 0xe4))(piVar6,puVar1);
      local_50 = (undefined1 *)0x1e96f91;
      local_50 = (undefined1 *)(**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x648) + 100))();
      local_54 = L"譚（풑";
      piVar6 = (int *)TDataSet_FieldByName(local_c,L"DOVIZ_KULLAN");
      puVar1 = local_50;
      local_50 = (undefined1 *)0x1e96fa7;
      (**(code **)(*piVar6 + 0xd4))(piVar6,puVar1);
      local_50 = (undefined1 *)0x1e96fb3;
      piVar6 = (int *)TDataSet_FieldByName(local_c,L"DOVIZ_KULLAN");
      local_50 = (undefined1 *)0x1e96fb8;
      iVar7 = (**(code **)(*piVar6 + 100))();
      if (iVar7 == 1) {
        local_50 = (undefined1 *)0x1e96fcd;
        local_50 = (undefined1 *)(**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x64c) + 100))()
        ;
        local_54 = L"譚（풑";
        piVar6 = (int *)TDataSet_FieldByName(local_c,L"KPBDVZ");
        puVar1 = local_50;
        local_50 = (undefined1 *)0x1e96fe3;
        (**(code **)(*piVar6 + 0xd4))(piVar6,puVar1);
        local_50 = (undefined1 *)0x1e96ff5;
        local_50 = (undefined1 *)(**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x730) + 100))()
        ;
        local_54 = L"譚（풑";
        piVar6 = (int *)TDataSet_FieldByName(local_c,L"DVZ_HSISLE_CARI");
        puVar1 = local_50;
        local_50 = (undefined1 *)0x1e9700b;
        (**(code **)(*piVar6 + 0xd4))(piVar6,puVar1);
        local_50 = (undefined1 *)0x1e9701d;
        local_50 = (undefined1 *)(**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x734) + 100))()
        ;
        local_54 = L"譚（풑";
        piVar6 = (int *)TDataSet_FieldByName(local_c,L"DVZ_HSISLE_STOK");
        puVar1 = local_50;
        local_50 = (undefined1 *)0x1e97033;
        (**(code **)(*piVar6 + 0xd4))(piVar6,puVar1);
      }
      else {
        local_50 = (undefined1 *)0x1e97044;
        piVar6 = (int *)TDataSet_FieldByName(local_c,L"KPBDVZ");
        local_50 = (undefined1 *)0x1e97051;
        (**(code **)(*piVar6 + 0xd4))(piVar6,1);
        local_50 = (undefined1 *)0x1e9705d;
        piVar6 = (int *)TDataSet_FieldByName(local_c,L"DVZ_HSISLE_CARI");
        local_50 = (undefined1 *)0x1e97067;
        (**(code **)(*piVar6 + 0xd4))(piVar6,0);
        local_50 = (undefined1 *)0x1e97073;
        piVar6 = (int *)TDataSet_FieldByName(local_c,L"DVZ_HSISLE_STOK");
        local_50 = (undefined1 *)0x1e9707d;
        (**(code **)(*piVar6 + 0xd4))(piVar6,0);
      }
      goto LAB_01e970f0;
    }
  }
  local_50 = (undefined1 *)0x1e9708b;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"DOVIZ_BIRIMI");
  local_50 = (undefined1 *)0x1e97095;
  (**(code **)(*piVar6 + 0xe4))(piVar6,0);
  local_50 = (undefined1 *)0x1e970a1;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"DOVIZ_KULLAN");
  local_50 = (undefined1 *)0x1e970ab;
  (**(code **)(*piVar6 + 0xd4))(piVar6,0);
  local_50 = (undefined1 *)0x1e970b7;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"KPBDVZ");
  local_50 = (undefined1 *)0x1e970c4;
  (**(code **)(*piVar6 + 0xd4))(piVar6,1);
  local_50 = (undefined1 *)0x1e970d0;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"DVZ_HSISLE_CARI");
  local_50 = (undefined1 *)0x1e970da;
  (**(code **)(*piVar6 + 0xd4))(piVar6,0);
  local_50 = (undefined1 *)0x1e970e6;
  piVar6 = (int *)TDataSet_FieldByName(local_c,L"DVZ_HSISLE_STOK");
  local_50 = (undefined1 *)0x1e970f0;
  (**(code **)(*piVar6 + 0xd4))(piVar6,0);
LAB_01e970f0:
  local_50 = (undefined1 *)0x1e970f5;
  cVar5 = AnaFormU_DovizKullan();
  if (cVar5 != '\0') {
    local_50 = (undefined1 *)0x1e97109;
    cVar5 = System__IsClass(*(undefined4 *)(local_c + 4),&PTR_FUN_01e6d4d4);
    if (cVar5 != '\0') {
      local_50 = (undefined1 *)0x1e97119;
      piVar6 = (int *)TDataSet_FieldByName(local_c,L"GELIS_TARIHI");
      local_50 = (undefined1 *)0x1e9711e;
      (**(code **)(*piVar6 + 0x54))();
      local_4c = (double)fVar8;
      local_50 = (undefined1 *)0x1e97132;
      TK_ServisF_KurAktar(*(undefined4 *)(local_c + 4),local_10);
    }
  }
  uVar2 = (undefined4)local_44;
  *in_FS_OFFSET = (undefined4)local_4c;
  local_44 = (double)CONCAT44(local_44._4_4_,&LAB_01e97164);
  local_4c = (double)CONCAT44(0x1e97147,(undefined4)local_4c);
  System__LStrClr(&local_74,(undefined4)local_4c,uVar2);
  local_4c = (double)CONCAT44(0x1e9714f,(undefined4)local_4c);
  Variants__VarClr(local_70);
  local_4c = (double)CONCAT44(0x1e9715c,(undefined4)local_4c);
  System__LStrArrayClr(&local_58,0x12);
  return;
}

