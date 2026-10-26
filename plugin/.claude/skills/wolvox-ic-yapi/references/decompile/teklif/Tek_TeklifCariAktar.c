// TD_Teklif_TeklifCariAktar  entry=01a188c8  body=902 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a188c8  D_TeklifU.TD_Teklif.TeklifCariAktar
//   0x260dec0  DmGenelU.FaturayaCariAktarTemelBilg
//   0x1d39264  K_TeklifU.TK_TeklifF.VerilenTeklifMi
//   0x1a1873c  D_TeklifU.IskontoAktar
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x1d34728  K_TeklifU.TK_TeklifF.PazarlamaciTemizle
//   0x17b2580  AsGenelU.TAsGenelCmp.AsIn
//   0x6163b0  DB.TDataSet.FieldByName
//   0x1d346cc  K_TeklifU.TK_TeklifF.PazarlamaciAktar
//   0x436854  Variants.@VarToInt64
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x1d2b550  K_TeklifU.TK_TeklifF.KurAktar
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr



void TD_Teklif_TeklifCariAktar(undefined4 param_1,int param_2)

{
  wchar_t *pwVar1;
  undefined1 *puVar2;
  char cVar3;
  int *piVar4;
  undefined4 uVar5;
  int iVar6;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar7;
  float10 in_ST1;
  wchar_t *local_28;
  undefined8 local_24;
  undefined1 *puStack_1c;
  undefined4 local_c;
  int local_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar6 = 4;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  local_24 = (double)CONCAT44(&DAT_01a18c4e,*in_FS_OFFSET);
  *in_FS_OFFSET = &local_24;
  local_28 = L"ڋ壨㈉萀瓀ꄗ춀ɬ\x8b肋ݴ";
  local_8 = param_2;
  DmGenelU_FaturayaCariAktarTemelBilg(*(undefined4 *)(param_2 + 0x9ac),*(undefined4 *)(param_2 + 0xce8));
  local_28 = (wchar_t *)0x1a1890c;
  cVar3 = TK_TeklifF_VerilenTeklifMi(local_8);
  if (cVar3 == '\0') {
LAB_01a18927:
    local_28 = (wchar_t *)0x1a1892e;
    cVar3 = TK_TeklifF_VerilenTeklifMi(local_8);
    if (cVar3 == '\0') {
      local_28 = (wchar_t *)0x1a18944;
      iVar6 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x778) + 100))();
      if (iVar6 == 2) goto LAB_01a18949;
    }
  }
  else {
    local_28 = (wchar_t *)0x1a18922;
    iVar6 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x774) + 100))();
    if (iVar6 != 2) goto LAB_01a18927;
LAB_01a18949:
    local_24 = 8.188670577905711e-301;
    puStack_1c = &stack0xfffffffc;
    D_TeklifU_IskontoAktar(L"ISK1_KULLAN",L"ISK1_ORAN",L"ISK_KUL_1");
    local_24._0_4_ = L"ISK_ORAN_2";
    local_28 = (wchar_t *)0x1a1897e;
    local_24._4_4_ = &stack0xfffffffc;
    D_TeklifU_IskontoAktar(L"ISK2_KULLAN",L"ISK2_ORAN",L"ISK_KUL_2");
    local_24 = (double)CONCAT44(local_24._4_4_,&stack0xfffffffc);
    local_28 = L"ISK_ORAN_3";
    D_TeklifU_IskontoAktar(L"ISK3_KULLAN",L"ISK3_ORAN",L"ISK_KUL_3");
  }
  local_28 = L"삄萏Ü";
  cVar3 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x11);
  fVar7 = in_ST0;
  if (cVar3 == '\0') {
LAB_01a18a8f:
    local_28 = (wchar_t *)0x1a18a9e;
    TK_TeklifF_PazarlamaciTemizle(local_8,*(undefined4 *)(local_8 + 0x680));
  }
  else {
    local_28 = (wchar_t *)0x1;
    (**(code **)(**(int **)(local_8 + 0xa64) + 0x74))(*(int **)(local_8 + 0xa64),&local_c);
    local_28 = L"삄萏\x9e";
    cVar3 = TAsGenelCmp_AsIn(*(undefined4 *)PTR_DAT_026cdad8,local_c,&stack0xffffffec);
    fVar7 = in_ST0;
    if (cVar3 == '\0') goto LAB_01a18a8f;
    local_28 = (wchar_t *)0x1a18a03;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xce8),L"PAZ_BLCRKODU");
    local_28 = (wchar_t *)0x1a18a08;
    fVar7 = in_ST1;
    (**(code **)(*piVar4 + 0x5c))();
    if (in_ST0 <= (float10)0.0) {
      if (*(int *)(PTR_DAT_026ce864 + 4) == 0) {
        if (*(int *)PTR_DAT_026ce864 == 0) goto LAB_01a18a8f;
      }
      else if (*(int *)(PTR_DAT_026ce864 + 4) < 1) goto LAB_01a18a8f;
    }
    if (*(int *)(PTR_DAT_026ce864 + 4) == 0) {
      if (*(int *)PTR_DAT_026ce864 == 0) goto LAB_01a18a57;
LAB_01a18a3c:
      local_28 = *(wchar_t **)(PTR_DAT_026ce864 + 4);
      TK_TeklifF_PazarlamaciAktar(local_8,*(undefined4 *)(local_8 + 0x680));
    }
    else {
      if (0 < *(int *)(PTR_DAT_026ce864 + 4)) goto LAB_01a18a3c;
LAB_01a18a57:
      local_28 = L"喍诠（蒑";
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xce8),L"PAZ_BLCRKODU");
      local_28 = (wchar_t *)0x1a18a74;
      (**(code **)(*piVar4 + 0x84))(piVar4,&local_24);
      local_28 = L"偒ڋ邋ڀ";
      Variants__VarToInt64(&local_24);
      TK_TeklifF_PazarlamaciAktar(local_8,*(undefined4 *)(local_8 + 0x680));
    }
  }
  local_28 = L"삄萏Ğ";
  cVar3 = AnaFormU_DovizKullan();
  if (cVar3 != '\0') {
    local_28 = L"ႋ勿䡤蔏Ā";
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xce8),L"DOVIZ_KULLAN");
    local_28 = (wchar_t *)0x1a18ac2;
    iVar6 = (**(code **)(*piVar4 + 100))();
    if (iVar6 == 1) {
      local_28 = L"喍诜（瑑喋诜謆悀\n謀（\xe491";
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xce8),L"DOVIZ_BIRIMI");
      local_28 = L"喋诜謆悀\n謀（\xe491";
      (**(code **)(*piVar4 + 0x74))(piVar4,&local_28);
      pwVar1 = local_28;
      local_28 = L"ڋ柨㈇萀瓀ꄦ춀ɬ\x8b肋Ѥ";
      (**(code **)(**(int **)(local_8 + 0xa60) + 0xe4))(*(int **)(local_8 + 0xa60),pwVar1);
      local_28 = L"삄♴股泍謂謀撀\x04謀０摒킋ڋ肋ੜ";
      cVar3 = TK_TeklifF_VerilenTeklifMi(local_8);
      if (cVar3 == '\0') {
        local_28 = L"킋ڋ肋ੜ";
        uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x4a8) + 100))();
        local_28 = L"ڋ肋ੜ";
        (**(code **)(**(int **)(local_8 + 0xa5c) + 0xd4))(*(int **)(local_8 + 0xa5c),uVar5);
      }
      else {
        local_28 = L"킋ڋ肋ੜ";
        uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x464) + 100))();
        local_28 = L"⓫股泍謂謀ꢀ\x04謀０摒킋ڋ肋ੜ";
        (**(code **)(**(int **)(local_8 + 0xa5c) + 0xd4))(*(int **)(local_8 + 0xa5c),uVar5);
      }
      local_28 = L"畈譗\xe806܂2삄♴股泍謂謀벀\x04謀０摒킋ڋ肋૤";
      iVar6 = (**(code **)(**(int **)(local_8 + 0xa5c) + 100))();
      if (iVar6 == 1) {
        local_28 = L"삄♴股泍謂謀벀\x04謀０摒킋ڋ肋૤";
        cVar3 = TK_TeklifF_VerilenTeklifMi(local_8);
        if (cVar3 == '\0') {
          local_28 = L"킋ڋ肋૤";
          uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x4c0) + 100))();
          local_28 = L"僫ڋ肋૤";
          (**(code **)(**(int **)(local_8 + 0xae4) + 0xd4))(*(int **)(local_8 + 0xae4),uVar5);
        }
        else {
          local_28 = L"킋ڋ肋૤";
          uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x4bc) + 100))();
          local_28 = L"盫股泍謂謀삀\x04謀０摒킋ڋ肋૤";
          (**(code **)(**(int **)(local_8 + 0xae4) + 0xd4))(*(int **)(local_8 + 0xae4),uVar5);
        }
      }
      else {
        local_28 = L"㧫ڋ肋੠";
        (**(code **)(**(int **)(local_8 + 0xae4) + 0xd4))(*(int **)(local_8 + 0xae4),1);
      }
      goto LAB_01a18c02;
    }
  }
  local_28 = L"ڋ肋ੜ";
  (**(code **)(**(int **)(local_8 + 0xa60) + 0xe4))(*(int **)(local_8 + 0xa60),0);
  local_28 = L"ڋ肋૤";
  (**(code **)(**(int **)(local_8 + 0xa5c) + 0xd4))(*(int **)(local_8 + 0xa5c),0);
  local_28 = (wchar_t *)0x1a18c02;
  (**(code **)(**(int **)(local_8 + 0xae4) + 0xd4))(*(int **)(local_8 + 0xae4),1);
LAB_01a18c02:
  local_28 = L"삄ᵴڋ肋ৰ";
  cVar3 = AnaFormU_DovizKullan();
  if (cVar3 != '\0') {
    local_28 = (wchar_t *)0x1a18c18;
    (**(code **)(**(int **)(local_8 + 0x9f0) + 0x54))();
    local_24 = (double)fVar7;
    local_28 = (wchar_t *)0x1a18c28;
    TK_TeklifF_KurAktar(local_8,param_1);
  }
  puVar2 = puStack_1c;
  *in_FS_OFFSET = (wchar_t *)local_24;
  puStack_1c = &LAB_01a18c55;
  local_24 = (double)CONCAT44(0x1a18c3d,(wchar_t *)local_24);
  System__LStrClr(&local_28,(wchar_t *)local_24,puVar2);
  local_24 = (double)CONCAT44(0x1a18c45,(wchar_t *)local_24);
  Variants__VarClr(&local_24);
  local_24 = (double)CONCAT44(0x1a18c4d,(wchar_t *)local_24);
  System__LStrClr(&local_c);
  return;
}

