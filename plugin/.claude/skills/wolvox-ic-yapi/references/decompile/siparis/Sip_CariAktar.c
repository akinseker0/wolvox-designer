// TD_Siparis_SiparisCariAktar  entry=01b2fb00  body=902 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b2fb00  D_SiparisU.TD_Siparis.SiparisCariAktar
//   0x260dec0  DmGenelU.FaturayaCariAktarTemelBilg
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x2516844  K_SiparisU.TK_SiparisF.PazarlamaciTemizle
//   0x17b2580  AsGenelU.TAsGenelCmp.AsIn
//   0x6163b0  DB.TDataSet.FieldByName
//   0x25167e8  K_SiparisU.TK_SiparisF.PazarlamaciAktar
//   0x436854  Variants.@VarToInt64
//   0x251e624  K_SiparisU.TK_SiparisF.AlinanSiparisMi
//   0x1b2f974  D_SiparisU.IskontoAktar
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x250b024  K_SiparisU.TK_SiparisF.KurAktar
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr



void TD_Siparis_SiparisCariAktar(undefined4 param_1,int param_2)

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
  local_24 = (double)CONCAT44(&DAT_01b2fe86,*in_FS_OFFSET);
  *in_FS_OFFSET = &local_24;
  local_28 = (wchar_t *)0x1b2fb3d;
  local_8 = param_2;
  DmGenelU_FaturayaCariAktarTemelBilg(*(undefined4 *)(param_2 + 0x95c),*(undefined4 *)(param_2 + 0xcf0));
  local_28 = L"삄萏Ü";
  cVar3 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x11);
  fVar7 = in_ST0;
  if (cVar3 == '\0') {
LAB_01b2fc32:
    local_28 = (wchar_t *)0x1b2fc41;
    TK_SiparisF_PazarlamaciTemizle(local_8,*(undefined4 *)(local_8 + 0x5cc));
  }
  else {
    local_28 = (wchar_t *)0x1;
    (**(code **)(**(int **)(local_8 + 0xa24) + 0x74))(*(int **)(local_8 + 0xa24),&local_c);
    local_28 = L"삄萏\x9e";
    cVar3 = TAsGenelCmp_AsIn(*(undefined4 *)PTR_DAT_026cdad8,local_c,&stack0xffffffec);
    fVar7 = in_ST0;
    if (cVar3 == '\0') goto LAB_01b2fc32;
    local_28 = 
    L"ႋ勿𧀝닾鬁\xe0df瞞ꄔ\xe864ɬ碃\x04ݵ㢃瘀\xeb6b縂ꅧ\xe864ɬ碃\x04ݵ㢃瘀\xeb1f縂ꄛ\xe864ɬ烿＄謰謆첐\x05謀\xe806毰\x9e䟫ڋ肋೰"
    ;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xcf0),L"PAZ_BLCRKODU");
    local_28 = (wchar_t *)0x1b2fbab;
    fVar7 = in_ST1;
    (**(code **)(*piVar4 + 0x5c))();
    if (in_ST0 <= (float10)0.0) {
      if (*(int *)(PTR_DAT_026ce864 + 4) == 0) {
        if (*(int *)PTR_DAT_026ce864 == 0) goto LAB_01b2fc32;
      }
      else if (*(int *)(PTR_DAT_026ce864 + 4) < 1) goto LAB_01b2fc32;
    }
    if (*(int *)(PTR_DAT_026ce864 + 4) == 0) {
      if (*(int *)PTR_DAT_026ce864 == 0) goto LAB_01b2fbfa;
LAB_01b2fbdf:
      local_28 = *(wchar_t **)(PTR_DAT_026ce864 + 4);
      TK_SiparisF_PazarlamaciAktar(local_8,*(undefined4 *)(local_8 + 0x5cc));
    }
    else {
      if (0 < *(int *)(PTR_DAT_026ce864 + 4)) goto LAB_01b2fbdf;
LAB_01b2fbfa:
      local_28 = L"喍诠（蒑";
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xcf0),L"PAZ_BLCRKODU");
      local_28 = L"䖍\xe8e0氵ﺐ偒ڋ邋׌";
      (**(code **)(*piVar4 + 0x84))(piVar4,&local_24);
      local_28 = L"偒ڋ邋׌";
      Variants__VarToInt64(&local_24);
      TK_SiparisF_PazarlamaciAktar(local_8,*(undefined4 *)(local_8 + 0x5cc));
    }
  }
  local_28 = (wchar_t *)0x1b2fc48;
  cVar3 = TK_SiparisF_AlinanSiparisMi(local_8);
  if (cVar3 == '\0') {
LAB_01b2fc63:
    local_28 = (wchar_t *)0x1b2fc6a;
    cVar3 = TK_SiparisF_AlinanSiparisMi(local_8);
    if (cVar3 == '\0') {
      local_28 = (wchar_t *)0x1b2fc80;
      iVar6 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x780) + 100))();
      if (iVar6 == 2) goto LAB_01b2fc85;
    }
  }
  else {
    local_28 = (wchar_t *)0x1b2fc5e;
    iVar6 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x77c) + 100))();
    if (iVar6 != 2) goto LAB_01b2fc63;
LAB_01b2fc85:
    local_24 = 1.7728078475616804e-300;
    puStack_1c = &stack0xfffffffc;
    D_SiparisU_IskontoAktar(L"ISK1_KULLAN",L"ISK1_ORAN",L"ISK_KUL_1");
    local_24._0_4_ = L"ISK_ORAN_2";
    local_28 = (wchar_t *)0x1b2fcba;
    local_24._4_4_ = &stack0xfffffffc;
    D_SiparisU_IskontoAktar(L"ISK2_KULLAN",L"ISK2_ORAN",L"ISK_KUL_2");
    local_24 = (double)CONCAT44(local_24._4_4_,&stack0xfffffffc);
    local_28 = L"ISK_ORAN_3";
    D_SiparisU_IskontoAktar(L"ISK3_KULLAN",L"ISK3_ORAN",L"ISK_KUL_3");
  }
  local_28 = L"삄萏Ğ";
  cVar3 = AnaFormU_DovizKullan();
  if (cVar3 != '\0') {
    local_28 = L"ႋ勿䡤蔏Ā";
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xcf0),L"DOVIZ_KULLAN");
    local_28 = (wchar_t *)0x1b2fcfa;
    iVar6 = (**(code **)(*piVar4 + 100))();
    if (iVar6 == 1) {
      local_28 = L"喍诜（瑑喋诜謆ᲀ\n謀（\xe491";
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xcf0),L"DOVIZ_BIRIMI");
      local_28 = L"喋诜謆ᲀ\n謀（\xe491";
      (**(code **)(*piVar4 + 0x74))(piVar4,&local_28);
      pwVar1 = local_28;
      local_28 = L"ڋ\xefe8黨萀瓀ꄦ춀ɬ\x8b肋Ӵ";
      (**(code **)(**(int **)(local_8 + 0xa1c) + 0xe4))(*(int **)(local_8 + 0xa1c),pwVar1);
      local_28 = L"삄♴股泍謂謀\xf480\x04謀０摒킋ڋ肋ਘ";
      cVar3 = TK_SiparisF_AlinanSiparisMi(local_8);
      if (cVar3 == '\0') {
        local_28 = L"킋ڋ肋ਘ";
        uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x548) + 100))();
        local_28 = L"ڋ肋ਘ";
        (**(code **)(**(int **)(local_8 + 0xa18) + 0xd4))(*(int **)(local_8 + 0xa18),uVar5);
      }
      else {
        local_28 = L"킋ڋ肋ਘ";
        uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x4f4) + 100))();
        local_28 = L"⓫股泍謂謀䢀\x05謀０摒킋ڋ肋ਘ";
        (**(code **)(**(int **)(local_8 + 0xa18) + 0xd4))(*(int **)(local_8 + 0xa18),uVar5);
      }
      local_28 = L"畈譗\xe806\xe88a\x9e삄♴股泍謂謀\xf880\x04謀０摒킋ڋ肋ਠ";
      iVar6 = (**(code **)(**(int **)(local_8 + 0xa18) + 100))();
      if (iVar6 == 1) {
        local_28 = L"삄♴股泍謂謀\xf880\x04謀０摒킋ڋ肋ਠ";
        cVar3 = TK_SiparisF_AlinanSiparisMi(local_8);
        if (cVar3 == '\0') {
          local_28 = L"킋ڋ肋ਠ";
          uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x54c) + 100))();
          local_28 = L"僫ڋ肋ਠ";
          (**(code **)(**(int **)(local_8 + 0xa20) + 0xd4))(*(int **)(local_8 + 0xa20),uVar5);
        }
        else {
          local_28 = L"킋ڋ肋ਠ";
          uVar5 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x4f8) + 100))();
          local_28 = L"盫股泍謂謀䲀\x05謀０摒킋ڋ肋ਠ";
          (**(code **)(**(int **)(local_8 + 0xa20) + 0xd4))(*(int **)(local_8 + 0xa20),uVar5);
        }
      }
      else {
        local_28 = L"㧫ڋ肋ਜ";
        (**(code **)(**(int **)(local_8 + 0xa20) + 0xd4))(*(int **)(local_8 + 0xa20),1);
      }
      goto LAB_01b2fe3a;
    }
  }
  local_28 = L"ڋ肋ਘ";
  (**(code **)(**(int **)(local_8 + 0xa1c) + 0xe4))(*(int **)(local_8 + 0xa1c),0);
  local_28 = L"ڋ肋ਠ";
  (**(code **)(**(int **)(local_8 + 0xa18) + 0xd4))(*(int **)(local_8 + 0xa18),0);
  local_28 = (wchar_t *)0x1b2fe3a;
  (**(code **)(**(int **)(local_8 + 0xa20) + 0xd4))(*(int **)(local_8 + 0xa20),1);
LAB_01b2fe3a:
  local_28 = L"삄ᵴڋ肋ঠ";
  cVar3 = AnaFormU_DovizKullan();
  if (cVar3 != '\0') {
    local_28 = (wchar_t *)0x1b2fe50;
    (**(code **)(**(int **)(local_8 + 0x9a0) + 0x54))();
    local_24 = (double)fVar7;
    local_28 = (wchar_t *)0x1b2fe60;
    TK_SiparisF_KurAktar(local_8,param_1);
  }
  puVar2 = puStack_1c;
  *in_FS_OFFSET = (wchar_t *)local_24;
  puStack_1c = &LAB_01b2fe8d;
  local_24 = (double)CONCAT44(0x1b2fe75,(wchar_t *)local_24);
  System__LStrClr(&local_28,(wchar_t *)local_24,puVar2);
  local_24 = (double)CONCAT44(0x1b2fe7d,(wchar_t *)local_24);
  Variants__VarClr(&local_24);
  local_24 = (double)CONCAT44(0x1b2fe85,(wchar_t *)local_24);
  System__LStrClr(&local_c);
  return;
}

