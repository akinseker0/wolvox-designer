// GMGenelU_GMOnayKontrol  entry=01977e84  body=1060 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1977e84  GMGenelU.GMOnayKontrol
//   0x61517c  DB.TDataSet.GetActive
//   0x615030  DB.TDataSet.Open
//   0x24ed69c  Genel._
//   0x17af43c  AsGenelU.TAsGenelCmp.MesajBilgiExitF
//   0x409a08  System.@UStrEqual
//   0x42fab8  DateUtils.YearOf
//   0x41d0c8  SysUtils.StrToInt
//   0x17b60e0  AsGenelU.TAsGenelCmp.SetFocus
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x40d030  System.LoadResString
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x4052b4  System.@TRUNC
//   0x17bcdf0  AsGenelU.TAsGenelCmp.YetkilimiFunc
//   0x25ed27c  AnaFormU.EDefterKullan
//   0x17c59b0  AsGenelU.TAsWolvoxGenelCmp.YetkiKontrol
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x19782c8  "Para birimi hassasiyeti Genel Muhasebe ile^Muyuşmuyor. Lütfen kontrol ediniz."
//   0x1978380  "Muhasebeye aktif çalışma yılı haricinde fiş girişi yapılamaz."
//   0x1978418  "Girdiğiniz tarih aktif çalışma yılı değil."
//   0x197847c  "\n"
//   0x19786a0  "Dikkat : İşlem tarihi muhasebe kesinleştirme^Mtarihi arasına giriyor."
//   0x1978548  "Devam ederseniz muhasebe hesaplarında sorunla karşılaşabilirsiniz."
//   0x1978738  "Dikkat : İşlem tarihi muhasebe kesinleştirme^Mtarihi arasına girdiği için yeni kayıt eklen"
//   0x19784b4  "Dikkat : Bu harekete bağlı muhasebe yevmiye^Mfişi kesinleştirilmiş."
//   0x19785dc  "Dikkat : İşlem tarihi muhasebe kesinleştirme^Mtarihi arasına girdiği için kayıt silinemez."



void GMGenelU_GMOnayKontrol(short param_1,undefined *param_2,undefined4 param_3,undefined *param_4,
                 undefined *param_5)

{
  longlong lVar1;
  undefined1 *puVar2;
  char cVar3;
  uint uVar4;
  undefined *puVar5;
  int iVar6;
  undefined4 extraout_EDX;
  undefined *extraout_EDX_00;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar7;
  float10 in_ST0;
  undefined4 local_74;
  undefined4 local_70;
  undefined *local_6c;
  undefined *local_68;
  undefined *local_64;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined *local_54;
  undefined *local_50;
  undefined *local_4c;
  undefined4 local_48;
  undefined4 local_44;
  undefined *puStack_40;
  undefined *local_3c;
  undefined *local_38;
  undefined *local_34;
  undefined *local_30;
  undefined *local_2c;
  uint local_28;
  undefined1 *local_24;
  undefined *local_20;
  undefined1 *local_1c;
  
  iVar6 = 0xe;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  _local_1c = (double)CONCAT44(unaff_EDI,&stack0xfffffffc);
  local_20 = &DAT_019782a8;
  local_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_28 = 0x1977eb7;
  cVar3 = TDataSet_GetActive(*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x68));
  if (cVar3 == '\0') {
    local_28 = 0x1977eca;
    TDataSet_Open(*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x68));
  }
  local_28 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  local_30 = (undefined *)0x1977ee4;
  local_2c = param_2;
  Genel__(&DAT_019782c8,&local_20);
  local_30 = local_20;
  local_34 = (undefined *)0x1977efa;
  iVar6 = (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x104) + 100))();
  puVar5 = local_30;
  local_30 = (undefined *)0x1977f15;
  cVar3 = TAsGenelCmp_MesajBilgiExitF(*(undefined4 *)PTR_DAT_026cdad8,
                       CONCAT31((int3)(char)((ushort)*(short *)PTR_DAT_026d0dd4 >> 8),
                                iVar6 != *(short *)PTR_DAT_026d0dd4),puVar5);
  uVar7 = cVar3 == '\0';
  if ((bool)uVar7) goto LAB_01978280;
  local_30 = (undefined *)0x1977f34;
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x114) + 0x74))
            (*(int **)(*(int *)PTR_DAT_026cf018 + 0x114),&local_24);
  local_30 = (undefined *)0x1977f41;
  System__UStrEqual(local_24,&DAT_01978370);
  if ((bool)uVar7) {
    local_30 = param_5;
    local_34 = param_4;
    local_38 = (undefined *)0x1977f4e;
    uVar4 = DateUtils_YearOf();
    local_30 = (undefined *)(uVar4 & 0xffff);
    local_34 = (undefined *)0x1977f67;
    puVar5 = (undefined *)
             SysUtils_StrToInt(*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x78));
    if (local_30 != puVar5) {
      if (param_2 != (undefined *)0x0) {
        local_30 = (undefined *)0x1977f82;
        TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,param_2);
      }
      local_34 = (undefined *)0x1977f90;
      local_2c = param_2;
      Genel__(&DAT_01978380,&local_28);
      local_34 = (undefined *)0x1977faa;
      TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_28,
                   *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
      cVar3 = '\0';
    }
  }
  else {
    local_30 = (undefined *)0x1977fc6;
    (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x114) + 0x74))
              (*(int **)(*(int *)PTR_DAT_026cf018 + 0x114),&local_2c);
    local_30 = (undefined *)0x1977fd3;
    System__UStrEqual(local_2c,&DAT_01978408);
    if ((bool)uVar7) {
      local_30 = param_5;
      local_34 = param_4;
      local_38 = (undefined *)0x1977fe4;
      uVar4 = DateUtils_YearOf();
      local_30 = (undefined *)(uVar4 & 0xffff);
      local_34 = (undefined *)0x1977ffd;
      puVar5 = (undefined *)
               SysUtils_StrToInt(*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x78));
      if (local_30 != puVar5) {
        if (param_2 != (undefined *)0x0) {
          local_30 = (undefined *)0x1978014;
          TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,param_2);
        }
        local_30 = (undefined *)0x20;
        local_34 = (undefined *)0x1978023;
        Genel__(&DAT_01978418,&local_34);
        local_38 = &DAT_0197847c;
        local_3c = (undefined *)0x1978038;
        System_LoadResString(PTR_PTR_026cdc68,&local_3c);
        puVar5 = local_3c;
        local_3c = (undefined *)0x1978043;
        Genel__(puVar5,&local_38);
        local_2c = local_38;
        puStack_40 = (undefined *)0x1978053;
        System__UStrCatN(&local_30,3);
        puStack_40 = (undefined *)0x1978067;
        iVar6 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,local_30,0x100);
        if (iVar6 == 7) {
          cVar3 = '\0';
        }
      }
    }
  }
  if (cVar3 == '\0') goto LAB_01978280;
  local_30 = (undefined *)0x1978088;
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x140) + 0x54))();
  if (in_ST0 <= (float10)0.0) goto LAB_01978280;
  local_30 = (undefined *)0x19780a0;
  local_44 = System__TRUNC();
  lVar1 = CONCAT44(extraout_EDX,local_44);
  local_30 = (undefined *)0x19780bf;
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x140) + 0x54))();
  local_30 = (undefined *)0x19780cb;
  local_44 = System__TRUNC();
  _local_1c = (double)CONCAT44(extraout_EDX_00,local_44);
  puStack_40 = extraout_EDX_00;
  if (_local_1c < (double)lVar1) goto LAB_01978280;
  if (param_1 != 2) {
    local_30 = (undefined *)0x19781d8;
    cVar3 = TAsGenelCmp_YetkilimiFunc(*(undefined4 *)PTR_DAT_026cdad8);
    if (cVar3 != '\0') {
      local_30 = (undefined *)0x19781e1;
      cVar3 = AnaFormU_EDefterKullan();
      if (cVar3 == '\0') {
        local_30 = (undefined *)0x20;
        local_34 = (undefined *)0x19781f4;
        Genel__(&DAT_019786a0,&local_64);
        local_34 = local_64;
        local_38 = &DAT_0197847c;
        local_3c = (undefined *)0x1978209;
        Genel__(&DAT_01978548,&local_68);
        local_3c = local_68;
        puStack_40 = &DAT_0197847c;
        local_44 = 0x197821e;
        System_LoadResString(PTR_PTR_026cdc68,&local_70);
        local_44 = 0x1978229;
        Genel__(local_70,&local_6c);
        local_2c = local_6c;
        local_48 = 0x1978239;
        System__UStrCatN(&local_60,5);
        local_48 = 0x197824d;
        TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,local_60,0x100);
        goto LAB_01978280;
      }
    }
    local_34 = (undefined *)0x1978264;
    local_2c = param_2;
    Genel__(&DAT_01978738,&local_74);
    local_34 = (undefined *)0x197827e;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_74,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
    goto LAB_01978280;
  }
  if (*(char *)(*(int *)PTR_DAT_026cdad8 + 100) == '\0') {
    local_28 = 0;
    local_34 = (undefined *)0x1978114;
    cVar3 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"GM_ADMIN",1);
    if (cVar3 != '\0') goto LAB_0197811c;
  }
  else {
LAB_0197811c:
    local_2c = (undefined *)0x1978121;
    cVar3 = AnaFormU_EDefterKullan();
    if (cVar3 == '\0') {
      local_2c = (undefined *)0x20;
      local_30 = (undefined *)0x1978134;
      Genel__(&DAT_019784b4,&local_4c);
      local_30 = local_4c;
      local_34 = &DAT_0197847c;
      local_38 = (undefined *)0x1978149;
      Genel__(&DAT_01978548,&local_50);
      local_38 = local_50;
      local_3c = &DAT_0197847c;
      puStack_40 = (undefined *)0x197815e;
      System_LoadResString(PTR_PTR_026cdc68,&local_58);
      puStack_40 = (undefined *)0x1978169;
      Genel__(local_58,&local_54);
      local_2c = local_54;
      local_44 = 0x1978179;
      System__UStrCatN(&local_48,5);
      local_44 = 0x197818d;
      TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,local_48,0x100);
      goto LAB_01978280;
    }
  }
  local_30 = (undefined *)0x19781ab;
  local_2c = param_2;
  Genel__(&DAT_019785dc,&local_5c);
  local_30 = (undefined *)0x19781c5;
  TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_5c,
               *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
LAB_01978280:
  puVar2 = local_24;
  *in_FS_OFFSET = local_2c;
  local_24 = &LAB_019782af;
  local_28 = 0x197829a;
  System__LStrArrayClr(&local_74,0xc,puVar2);
  local_28 = 0x19782a7;
  System__LStrArrayClr(&local_3c,8);
  return;
}

