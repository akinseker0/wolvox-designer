// TD_Servis_FisStokAktar  entry=01e981b4  body=2219 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e981b4  D_ServisU.TD_Servis.FisStokAktar
//   0x40867c  System.@LStrAddRef
//   0x6163b0  DB.TDataSet.FieldByName
//   0x4092d4  System.@UStrLAsg
//   0x254a570  VaryantLibU.VrBarkoddanVaryantBul
//   0x1e6274c  D_StokU.TD_Stok.BirimleriAktarToDs
//   0x41c2c0  SysUtils.Trim
//   0x25bd11c  AnaFormU.DepoKullan
//   0x24efb2c  Genel.GecerliDepoBul
//   0x1e980b0  D_ServisU.IskontoAktar
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x1840994  WolvoxGenel.TStokGlsIsk.SetInvoiceDiscountRate
//   0x25fd6f0  DmGenelU.BirimleCarpBol
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x409a08  System.@UStrEqual
//   0x17a8214  AsGenelU.TAsGenelCmp.GriddeAlanBulCol
//   0x260d78c  DmGenelU.PickListStokBirimleriYukle
//   0x1e85c84  K_ServisU.TK_ServisF.ServisHr_DsBIRIMI_2Change
//   0x407e58  System.@LStrArrayClr



void TD_Servis_FisStokAktar(undefined4 param_1,int param_2,undefined4 param_3,int param_4,undefined4 param_5,
                 float10 param_6)

{
  double dVar1;
  undefined1 *puVar2;
  char cVar3;
  int *piVar4;
  undefined4 uVar5;
  int iVar6;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar7;
  float10 in_ST0;
  float10 fVar8;
  float10 fVar9;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  unkbyte10 in_ST6;
  float10 in_ST7;
  undefined4 uStackY_7c;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined8 local_54;
  undefined8 local_4c;
  undefined8 local_44;
  undefined8 local_3c;
  undefined4 local_34;
  undefined4 local_30;
  undefined8 local_2c;
  undefined4 local_24;
  undefined *local_20;
  undefined1 *local_1c;
  int local_10;
  int local_c;
  int local_8;
  
  iVar6 = 0xb;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  LOCK();
  UNLOCK();
  local_c = 0;
  local_1c = (undefined1 *)0x1e981d7;
  local_8 = param_2;
  System__LStrAddRef(0);
  local_1c = (undefined1 *)0x1e981df;
  System__LStrAddRef(param_5);
  local_1c = (undefined1 *)0x1e981e7;
  System__LStrAddRef(param_4);
  local_20 = &DAT_01e98a5f;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_2c = (double)CONCAT44(0x1e9820a,(undefined4)local_2c);
  local_1c = &stack0xfffffffc;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BLKODU");
  local_2c = (double)CONCAT44(0x1e9820f,(undefined4)local_2c);
  (**(code **)(*piVar4 + 0x5c))();
  local_2c = (double)in_ST0;
  local_30 = 0x1e98226;
  (**(code **)(**(int **)(local_8 + 0xb74) + 0xcc))();
  local_30 = 0x1e98238;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"STOKKODU");
  local_30 = 0x1e98240;
  (**(code **)(*piVar4 + 0x74))(piVar4,&local_1c);
  local_30 = 0x1e98253;
  (**(code **)(**(int **)(local_8 + 0xb78) + 0xe4))(*(int **)(local_8 + 0xb78),local_1c);
  local_30 = 0x1e98265;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"ANA_STOKKODU");
  local_30 = 0x1e9826d;
  (**(code **)(*piVar4 + 0x74))(piVar4,&local_20);
  local_30 = 0x1e98280;
  (**(code **)(**(int **)(local_8 + 0xc04) + 0xe4))(*(int **)(local_8 + 0xc04),local_20);
  local_30 = 0x1e98292;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"STOK_ADI");
  local_30 = 0x1e9829a;
  (**(code **)(*piVar4 + 0x74))(piVar4,&local_24);
  local_30 = 0x1e982ad;
  (**(code **)(**(int **)(local_8 + 0xb7c) + 0xe4))(*(int **)(local_8 + 0xb7c),local_24);
  local_30 = 0x1e982bf;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"STOK_ADI_YD");
  local_30 = 0x1e982c7;
  (**(code **)(*piVar4 + 0x74))(piVar4,(int)&local_2c + 4);
  local_30 = 0x1e982da;
  (**(code **)(**(int **)(local_8 + 0x1074) + 0xe4))(*(int **)(local_8 + 0x1074),local_2c._4_4_);
  local_30 = 0x1e982ec;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BARKODU");
  local_30 = 0x1e982f4;
  (**(code **)(*piVar4 + 0x74))(piVar4,&stack0xffffffec);
  if (local_c == 0) {
    local_30 = 0x1e98317;
    System__UStrLAsg(&stack0xffffffe8,unaff_EBX);
  }
  else {
    local_30 = 0x1e9830a;
    System__UStrLAsg(&stack0xffffffe8,local_c);
  }
  local_30 = 0x1e9832a;
  (**(code **)(**(int **)(local_8 + 0xbf4) + 0xe4))(*(int **)(local_8 + 0xbf4),unaff_ESI);
  local_30 = 0x1e9833c;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"OZEL_KODU1");
  local_30 = 0x1e98344;
  (**(code **)(*piVar4 + 0x74))(piVar4,&local_2c);
  local_30 = 0x1e98357;
  (**(code **)(**(int **)(local_8 + 0xbd0) + 0xe4))(*(int **)(local_8 + 0xbd0),(undefined4)local_2c)
  ;
  local_30 = 0x1e98369;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BIRIMI");
  local_30 = 0x1e98371;
  (**(code **)(*piVar4 + 0x74))(piVar4,&local_30);
  uVar5 = local_30;
  local_30 = 0x1e98384;
  (**(code **)(**(int **)(local_8 + 0xb80) + 0xe4))(*(int **)(local_8 + 0xb80),uVar5);
  if (param_4 == 0) {
    local_30 = 0x1e983a9;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BLKODU");
    local_30 = 0x1e983ae;
    uVar5 = (**(code **)(*piVar4 + 0x68))();
    local_2c = (double)CONCAT44(extraout_EDX,uVar5);
    local_30 = 0x1e983bb;
    VaryantLibU_VrBarkoddanVaryantBul(local_c,&local_10);
  }
  else {
    local_30 = 0x1e98395;
    System__UStrLAsg(&local_10,param_4);
  }
  if (local_10 != 0) {
    local_30 = 0x1e983d3;
    iVar6 = TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xb68),L"VARYANT_KODU");
    if (iVar6 != 0) {
      local_30 = 0x1e983e9;
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xb68),L"VARYANT_KODU");
      local_30 = 0x1e983f4;
      (**(code **)(*piVar4 + 0xe4))(piVar4,local_10);
    }
  }
  local_30 = 0x3ff00000;
  local_34 = 0;
  local_3c = (double)CONCAT44(0x1e9840b,(int)local_3c);
  (**(code **)(**(int **)(local_8 + 0xbac) + 0xcc))();
  local_3c = (double)CONCAT44(0x1e9841d,(int)local_3c);
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BIRIMLER");
  local_3c = (double)CONCAT44(0x1e98425,(int)local_3c);
  (**(code **)(*piVar4 + 0x74))(piVar4,&local_34);
  local_3c = (double)CONCAT44(0x1e98438,(int)local_3c);
  (**(code **)(**(int **)(local_8 + 0xbfc) + 0xe4))(*(int **)(local_8 + 0xbfc),local_34);
  if (*(int *)(local_8 + 0xd80) != 0) {
    local_3c = 2.12199579096527e-314;
    local_44 = (double)CONCAT44(0x1e9845e,(undefined4)local_44);
    TD_Stok_BirimleriAktarToDs(*(undefined4 *)PTR_DAT_026cffa8,*(undefined4 *)(local_8 + 0xb68),
                 *(int *)(local_8 + 0xd80));
  }
  local_3c._4_4_ = 0x1e98469;
  SysUtils_Trim(param_5,(int)&local_3c + 4);
  if (local_3c._4_4_ == 0) {
    local_3c = (double)CONCAT44(0x1e98499,(int)local_3c);
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BIRIMI_2");
    local_3c = (double)CONCAT44(0x1e984a1,(int)local_3c);
    (**(code **)(*piVar4 + 0x74))(piVar4,(int)&local_44 + 4);
    local_3c = (double)CONCAT44(0x1e984ac,(int)local_3c);
    SysUtils_Trim(local_44._4_4_,&local_3c);
    if ((int)local_3c == 0) {
      local_3c = 1.9053011960588756e-299;
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BIRIMI");
      local_3c = (double)CONCAT44(0x1e984fb,(int)local_3c);
      (**(code **)(*piVar4 + 0x74))(piVar4,(int)&local_4c + 4);
      local_3c = (double)CONCAT44(0x1e9850e,(int)local_3c);
      (**(code **)(**(int **)(local_8 + 0xb84) + 0xe4))(*(int **)(local_8 + 0xb84),local_4c._4_4_);
    }
    else {
      local_3c = (double)CONCAT44(0x1e984c4,(int)local_3c);
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"BIRIMI_2");
      local_3c = (double)CONCAT44(0x1e984cc,(int)local_3c);
      (**(code **)(*piVar4 + 0x74))(piVar4,&local_44);
      local_3c = (double)CONCAT44(0x1e984df,(int)local_3c);
      (**(code **)(**(int **)(local_8 + 0xb84) + 0xe4))
                (*(int **)(local_8 + 0xb84),(undefined4)local_44);
    }
  }
  else {
    local_3c = (double)CONCAT44(0x1e98482,(int)local_3c);
    (**(code **)(**(int **)(local_8 + 0xb84) + 0xe4))(*(int **)(local_8 + 0xb84),param_5);
  }
  local_3c = (double)CONCAT44(0x1e9851e,(int)local_3c);
  (**(code **)(**(int **)(local_8 + 0xbf8) + 0x118))();
  local_3c = (double)CONCAT44(0x1e98523,(int)local_3c);
  cVar3 = AnaFormU_DepoKullan();
  if (cVar3 == '\0') {
    local_3c = (double)CONCAT44(0x1e98573,(int)local_3c);
    (**(code **)(**(int **)(local_8 + 0xbc8) + 0x118))();
  }
  else {
    local_3c = (double)CONCAT44(0x1e98539,(int)local_3c);
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"DEPO_ADI");
    local_3c = (double)CONCAT44(0x1e98541,(int)local_3c);
    (**(code **)(*piVar4 + 0x74))(piVar4,(int)&local_54 + 4);
    local_3c = (double)CONCAT44(0x1e9854e,(int)local_3c);
    Genel_GecerliDepoBul(0,local_54._4_4_,&local_4c);
    local_3c = (double)CONCAT44(0x1e98561,(int)local_3c);
    (**(code **)(**(int **)(local_8 + 0xbc8) + 0xe4))
              (*(int **)(local_8 + 0xbc8),(undefined4)local_4c);
  }
  local_3c = (double)CONCAT44(0x1e98585,(int)local_3c);
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"SERINO_KULLAN");
  local_3c = (double)CONCAT44(0x1e9858a,(int)local_3c);
  uVar5 = (**(code **)(*piVar4 + 100))();
  local_3c = (double)CONCAT44(0x1e9859c,(int)local_3c);
  (**(code **)(**(int **)(local_8 + 0xe9c) + 0xd4))(*(int **)(local_8 + 0xe9c),uVar5);
  local_3c = (double)CONCAT44(0x1e985a9,(int)local_3c);
  (**(code **)(**(int **)(local_8 + 0xa98) + 0x5c))();
  local_3c = (double)in_ST1;
  local_44 = (double)CONCAT44(0x1e985c0,(undefined4)local_44);
  fVar8 = in_ST7;
  (**(code **)(**(int **)(local_8 + 0xc08) + 0xcc))();
  local_44 = (double)CONCAT44(0x1e985cd,(undefined4)local_44);
  (**(code **)(**(int **)(local_8 + 0xaa4) + 0x5c))();
  local_44 = (double)in_ST2;
  local_4c = (double)CONCAT44(0x1e985e4,(undefined4)local_4c);
  fVar9 = fVar8;
  (**(code **)(**(int **)(local_8 + 0xc14) + 0xcc))();
  local_4c = (double)CONCAT44(0x1e985f1,(undefined4)local_4c);
  (**(code **)(**(int **)(local_8 + 0xab0) + 0x5c))();
  local_4c = (double)in_ST3;
  local_54 = (double)CONCAT44(0x1e98608,(undefined4)local_54);
  (**(code **)(**(int **)(local_8 + 0xc20) + 0xcc))();
  local_54 = (double)CONCAT44(0x1e98615,(undefined4)local_54);
  (**(code **)(**(int **)(local_8 + 0xabc) + 0x5c))();
  local_54 = (double)in_ST4;
  local_58._0_2_ = 0x862c;
  local_58._2_2_ = 0x1e9;
  (**(code **)(**(int **)(local_8 + 0xc2c) + 0xcc))();
  local_5c = 0x1e98641;
  local_58 = &stack0xfffffffc;
  D_ServisU_IskontoAktar(L"SATIS_ISKONTO_KULLAN",L"SATIS_ISKONTO_ORANI",L"ISK_ORAN_STOK");
  puVar2 = local_58;
  iVar6 = **(int **)(*(int *)PTR_DAT_026ccd80 + 0x784);
  local_58._0_2_ = 0x8654;
  local_58._2_2_ = 0x1e9;
  iVar6 = (**(code **)(iVar6 + 100))(*(int **)(*(int *)PTR_DAT_026ccd80 + 0x784),iVar6,puVar2);
  if (iVar6 == 3) {
    local_58._0_2_ = 0x866f;
    local_58._2_2_ = 0x1e9;
    iVar6 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x8fc) + 100))();
    if (iVar6 == 1) {
      local_58._0_2_ = 0x8683;
      local_58._2_2_ = 0x1e9;
      cVar3 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,5);
      if (cVar3 != '\0') {
        local_58._0_2_ = 0x8694;
        local_58._2_2_ = 0x1e9;
        uVar5 = (**(code **)(**(int **)(local_8 + 0x9a8) + 0x68))();
        local_54 = (double)CONCAT44(extraout_EDX_00,uVar5);
        local_58._0_2_ = 0x86b2;
        local_58._2_2_ = 0x1e9;
        TStokGlsIsk_SetInvoiceDiscountRate(&DAT_01808858,*(undefined4 *)(local_8 + 0xb68),
                     *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60));
        goto LAB_01e986f6;
      }
    }
    local_5c = 0x1e986c9;
    local_58 = &stack0xfffffffc;
    D_ServisU_IskontoAktar(L"STISK1_KULLAN",L"STISK1_ORANI",L"ISK_ORAN_1");
    local_5c = 0x1e986df;
    local_58 = &stack0xfffffffc;
    D_ServisU_IskontoAktar(L"STISK2_KULLAN",L"STISK2_ORANI",L"ISK_ORAN_2");
    local_5c = 0x1e986f5;
    local_58 = &stack0xfffffffc;
    D_ServisU_IskontoAktar(L"STISK3_KULLAN",L"STISK3_ORANI",L"ISK_ORAN_3");
  }
LAB_01e986f6:
  local_58._0_2_ = 0x8708;
  local_58._2_2_ = 0x1e9;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"DOVIZ_KULLAN");
  local_58._0_2_ = 0x870d;
  local_58._2_2_ = 0x1e9;
  iVar6 = (**(code **)(*piVar4 + 100))();
  if (iVar6 == 1) {
    local_58._0_2_ = 0x8722;
    local_58._2_2_ = 0x1e9;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"DOVIZ_BIRIMI");
    local_58._0_2_ = 0x872a;
    local_58._2_2_ = 0x1e9;
    (**(code **)(*piVar4 + 0x74))(piVar4,&local_54);
    local_58._0_2_ = 0x873d;
    local_58._2_2_ = 0x1e9;
    (**(code **)(**(int **)(local_8 + 0xba8) + 0xe4))
              (*(int **)(local_8 + 0xba8),(undefined4)local_54);
  }
  else {
    local_58._0_2_ = 0x874f;
    local_58._2_2_ = 0x1e9;
    (**(code **)(**(int **)(local_8 + 0x9f0) + 0x74))(*(int **)(local_8 + 0x9f0),&local_58);
    uVar5 = CONCAT22(local_58._2_2_,(undefined2)local_58);
    local_58._0_2_ = 0x8762;
    local_58._2_2_ = 0x1e9;
    (**(code **)(**(int **)(local_8 + 0xba8) + 0xe4))(*(int **)(local_8 + 0xba8),uVar5);
  }
  local_58._0_2_ = 0x876f;
  local_58._2_2_ = 0x1e9;
  (**(code **)(**(int **)(local_8 + 0xb8c) + 0x5c))();
  if (in_ST5 == (float10)0.0) {
    dVar1 = (double)param_6;
    local_5c = SUB84(dVar1,0);
    local_58._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
    local_58._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
    local_60 = 0x1e98795;
    (**(code **)(**(int **)(local_8 + 0xb8c) + 0xcc))();
  }
  local_58._0_2_ = 0x87a2;
  local_58._2_2_ = 0x1e9;
  (**(code **)(**(int **)(local_8 + 0xb8c) + 0x5c))();
  local_60 = (undefined4)in_ST6;
  local_5c = (undefined4)((unkuint10)in_ST6 >> 0x20);
  local_58._0_2_ = (undefined2)((unkuint10)in_ST6 >> 0x40);
  (**(code **)(**(int **)(local_8 + 0xbac) + 0x5c))();
  DmGenelU_BirimleCarpBol(0);
  local_60 = SUB104(in_ST7,0);
  local_5c = (undefined4)((unkuint10)in_ST7 >> 0x20);
  local_58._0_2_ = (undefined2)((unkuint10)in_ST7 >> 0x40);
  TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
  (**(code **)(**(int **)(local_8 + 0xb88) + 0xcc))();
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd28),L"ALICI_GRUBU");
  iVar6 = (**(code **)(*piVar4 + 100))();
  if (iVar6 == 1) {
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"KDV_ORANI");
    cVar3 = (**(code **)(*piVar4 + 0xa4))();
    if (cVar3 == '\0') {
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"KDV_ORANI");
      (**(code **)(*piVar4 + 0x5c))();
      uStackY_7c = SUB84((double)fVar9,0);
      (**(code **)(**(int **)(local_8 + 0xbb0) + 0xcc))();
      goto LAB_01e988f7;
    }
  }
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd28),L"ALICI_GRUBU");
  iVar6 = (**(code **)(*piVar4 + 100))();
  if (iVar6 == 2) {
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"KDV_ORANI_SATIS_TPT");
    cVar3 = (**(code **)(*piVar4 + 0xa4))();
    if (cVar3 == '\0') {
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"KDV_ORANI_SATIS_TPT");
      (**(code **)(*piVar4 + 0x5c))();
      uStackY_7c = SUB84((double)fVar9,0);
      (**(code **)(**(int **)(local_8 + 0xbb0) + 0xcc))();
      goto LAB_01e988f7;
    }
  }
  (**(code **)(**(int **)(local_8 + 0x9e8) + 0x5c))();
  uStackY_7c = SUB84((double)fVar9,0);
  (**(code **)(**(int **)(local_8 + 0xbb0) + 0xcc))();
LAB_01e988f7:
  cVar3 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x11);
  uVar7 = cVar3 == '\0';
  if (!(bool)uVar7) {
    (**(code **)(**(int **)(local_8 + 0xa64) + 0x74))(*(int **)(local_8 + 0xa64),&local_5c);
    System__UStrEqual(local_5c,&DAT_01e98eec);
    if ((bool)uVar7) {
      iVar6 = (**(code **)(**(int **)(local_8 + 0xa6c) + 100))();
      if (0 < iVar6) {
        (**(code **)(**(int **)(local_8 + 0xa68) + 0x74))(*(int **)(local_8 + 0xa68),&local_60);
        (**(code **)(**(int **)(local_8 + 0xbe4) + 0xe4))(*(int **)(local_8 + 0xbe4),local_60);
        uVar5 = (**(code **)(**(int **)(local_8 + 0xa6c) + 100))();
        (**(code **)(**(int **)(local_8 + 0xbe8) + 0xd4))(*(int **)(local_8 + 0xbe8),uVar5);
        (**(code **)(**(int **)(local_8 + 0xa74) + 0x5c))();
        (**(code **)(**(int **)(local_8 + 0xbec) + 0xcc))();
        (**(code **)(**(int **)(local_8 + 0xa70) + 0x5c))();
        (**(code **)(**(int **)(local_8 + 0xbf0) + 0xcc))();
        piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_8 + 0xd2c),L"PAZARLAMACI_KAR_ORANI");
        (**(code **)(*piVar4 + 0x5c))();
        (**(code **)(**(int **)(local_8 + 0xbec) + 0xcc))();
      }
    }
  }
  uVar5 = TAsGenelCmp_GriddeAlanBulCol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_8 + 0x5dc),L"BIRIMI_2")
  ;
  DmGenelU_PickListStokBirimleriYukle(*(undefined4 *)(local_8 + 0xd80),uVar5);
  TK_ServisF_ServisHr_DsBIRIMI_2Change(local_8,*(undefined4 *)(local_8 + 0xb84));
  *in_FS_OFFSET = uStackY_7c;
  System__LStrArrayClr(&local_60,0x16,SUB84((double)fVar8,0),&LAB_01e98a66);
  System__LStrArrayClr(&param_4,2);
  return;
}

