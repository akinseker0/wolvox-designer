// KFirs_YeniIslemMenuDurumAyarla  entry=01d683e0  body=1555 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17c59b0  AsGenelU.TAsWolvoxGenelCmp.YetkiKontrol
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x4e9408  Menus.TMenuItem.SetVisible



void KFirs_YeniIslemMenuDurumAyarla(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 uVar3;
  
  puVar1 = PTR_DAT_026cdad8;
  cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_STN_ALM_YNT",1,0);
  if (cVar2 == '\0') {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT",1,0);
    if (cVar2 != '\0') goto LAB_01d68412;
LAB_01d68422:
    uVar3 = 0;
  }
  else {
LAB_01d68412:
    cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)puVar1,7);
    if (cVar2 == '\0') goto LAB_01d68422;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x52c),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x52c) + 0x3e) == '\0') {
LAB_01d6847b:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d6847b;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_FTU",1,0);
    if (cVar2 == '\0') goto LAB_01d6847b;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_FTU_YUR_IC_STS_FTU",1,0);
    if (cVar2 == '\0') goto LAB_01d6847b;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x530),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x52c) + 0x3e) == '\0') {
LAB_01d684d4:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d684d4;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_FTU",1,0);
    if (cVar2 == '\0') goto LAB_01d684d4;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_FTU_YUR_DS_STS_FTU",1,0);
    if (cVar2 == '\0') goto LAB_01d684d4;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x59c),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x52c) + 0x3e) == '\0') {
LAB_01d6852d:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d6852d;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_FTU",1,0);
    if (cVar2 == '\0') goto LAB_01d6852d;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_FTU_ALS_FTU",1,0);
    if (cVar2 == '\0') goto LAB_01d6852d;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x534),uVar3);
  cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT",1,0);
  if (cVar2 == '\0') {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT",1,0);
    if (cVar2 != '\0') goto LAB_01d68566;
LAB_01d68576:
    uVar3 = 0;
  }
  else {
LAB_01d68566:
    cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)puVar1,8);
    if (cVar2 == '\0') goto LAB_01d68576;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x538),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x538) + 0x3e) == '\0') {
LAB_01d685cf:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d685cf;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_IRS",1,0);
    if (cVar2 == '\0') goto LAB_01d685cf;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_IRS_GDN_IRS",1,0);
    if (cVar2 == '\0') goto LAB_01d685cf;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x53c),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x538) + 0x3e) == '\0') {
LAB_01d68628:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d68628;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_IRS",1,0);
    if (cVar2 == '\0') goto LAB_01d68628;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_IRS_GLN_IRS",1,0);
    if (cVar2 == '\0') goto LAB_01d68628;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x540),uVar3);
  cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT",1,0);
  if (cVar2 == '\0') {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT",1,0);
    if (cVar2 != '\0') goto LAB_01d68661;
LAB_01d68671:
    uVar3 = 0;
  }
  else {
LAB_01d68661:
    cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)puVar1,9);
    if (cVar2 == '\0') goto LAB_01d68671;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x544),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x544) + 0x3e) == '\0') {
LAB_01d686ca:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d686ca;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d686ca;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_TKL_YUR_IC_VRL_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d686ca;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x548),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x544) + 0x3e) == '\0') {
LAB_01d68723:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d68723;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d68723;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_TKL_YUR_DS_VRL_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d68723;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x5b4),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x544) + 0x3e) == '\0') {
LAB_01d6877c:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d6877c;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d6877c;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_TKL_YUR_IC_ALN_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d6877c;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x54c),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x544) + 0x3e) == '\0') {
LAB_01d687d5:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d687d5;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d687d5;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_TKL_YUR_DS_ALN_TKL",1,0);
    if (cVar2 == '\0') goto LAB_01d687d5;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x5b0),uVar3);
  cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT",1,0);
  if (cVar2 == '\0') {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT",1,0);
    if (cVar2 != '\0') goto LAB_01d6880e;
LAB_01d6881e:
    uVar3 = 0;
  }
  else {
LAB_01d6880e:
    cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)puVar1,10);
    if (cVar2 == '\0') goto LAB_01d6881e;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x550),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x550) + 0x3e) == '\0') {
LAB_01d68877:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d68877;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d68877;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_SPR_YUR_IC_ALN_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d68877;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x554),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x550) + 0x3e) == '\0') {
LAB_01d688d0:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d688d0;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d688d0;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STS_YNT_ISL_SPR_YUR_DS_ALN_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d688d0;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x5b8),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x550) + 0x3e) == '\0') {
LAB_01d68929:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d68929;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d68929;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_SPR_YUR_IC_VRL_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d68929;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x558),uVar3);
  if (*(char *)(*(int *)(param_1 + 0x550) + 0x3e) == '\0') {
LAB_01d68982:
    uVar3 = 0;
  }
  else {
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL",1,0);
    if (cVar2 == '\0') goto LAB_01d68982;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d68982;
    cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_STN_ALM_YNT_ISL_SPR_YUR_DS_VRL_SPR",1,0);
    if (cVar2 == '\0') goto LAB_01d68982;
    uVar3 = 1;
  }
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x5bc),uVar3);
  cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_SRV_YNT",1,0);
  if (cVar2 != '\0') {
    cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)puVar1,0x29);
    if (cVar2 != '\0') {
      cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_SRV_YNT_ISL",1,0);
      if (cVar2 != '\0') {
        cVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)puVar1,L"WO_SRV_YNT_ISL_SRV_FS",1,0);
        if (cVar2 != '\0') {
          uVar3 = 1;
          goto LAB_01d689e5;
        }
      }
    }
  }
  uVar3 = 0;
LAB_01d689e5:
  TMenuItem_SetVisible(*(undefined4 *)(param_1 + 0x56c),uVar3);
  return;
}

