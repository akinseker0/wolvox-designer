// K_MRPEmirleriU_GetStokKullanMaliyet  entry=01c4c58c  body=679 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1c4c58c  K_MRPEmirleriU.GetStokKullanMaliyet
//   0x1c75458  K_MRPEmirDsU.TK_MRPEmirDsF.EmirDtSeriLotMlyEsl
//   0x1ca8270  D_MRPU.TD_MRP.BirimFiyatiBul
//   0x1c73778  K_MRPEmirDsU.TK_MRPEmirDsF.KSeriSetFilter
//   0x6178cc  DB.TDataSet.First
//   0x4163ac  Math.IfThen
//   0x1c56f88  K_MRPEmirleriU.TK_MRPEmirleriF.GetMaliyetKPBmi
//   0x4092d4  System.@UStrLAsg
//   0x43a294  Variants.@VarFromInt
//   0x41c4b4  SysUtils.QuotedStr
//   0x409848  System.@UStrCatN
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x437954  Variants.@VarToReal
//   0x617be8  DB.TDataSet.Next
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray



void K_MRPEmirleriU_GetStokKullanMaliyet(void)

{
  int *piVar1;
  bool bVar2;
  bool bVar3;
  bool bVar4;
  wchar_t *pwVar5;
  char cVar6;
  undefined2 extraout_var;
  int iVar7;
  int *piVar8;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 fVar9;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  int in_stack_00000004;
  undefined4 local_8c;
  undefined4 local_88;
  undefined4 local_84;
  undefined4 local_80 [2];
  undefined4 *local_78;
  undefined1 local_74;
  undefined4 local_70;
  undefined1 local_6c;
  undefined4 local_68;
  undefined1 local_64 [16];
  undefined1 local_54 [16];
  undefined4 local_44;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined8 uStack_38;
  wchar_t *pwStack_30;
  undefined4 uStack_2c;
  wchar_t *pwStack_28;
  undefined *local_24;
  wchar_t *pwStack_20;
  undefined4 uStack_1c;
  undefined4 local_8;
  
  pwStack_20 = (wchar_t *)&stack0xfffffffc;
  iVar7 = 0x12;
  do {
    local_8 = 0;
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  uStack_1c._0_2_ = (undefined2)unaff_EDI;
  uStack_1c._2_2_ = (undefined2)((uint)unaff_EDI >> 0x10);
  piVar8 = (int *)(in_stack_00000004 + -4);
  local_24 = &DAT_01c4c833;
  pwStack_28 = (wchar_t *)*in_FS_OFFSET;
  *in_FS_OFFSET = &pwStack_28;
  uStack_2c._0_2_ = 0xc5cf;
  uStack_2c._2_2_ = 0x1c4;
  cVar6 = TK_MRPEmirDsF_EmirDtSeriLotMlyEsl(*(undefined4 *)(*piVar8 + 0xb20));
  if (cVar6 == '\0') {
    uStack_2c._0_2_ = 0xc7cc;
    uStack_2c._2_2_ = 0x1c4;
    TD_MRP_BirimFiyatiBul(*(undefined4 *)PTR_DAT_026cdde8,*(undefined4 *)(*(int *)(*piVar8 + 0xb20) + 0x424))
    ;
    uStack_2c._0_2_ = 0xc7e6;
    uStack_2c._2_2_ = 0x1c4;
    (**(code **)(**(int **)(*(int *)(*piVar8 + 0xb20) + 0xa50) + 0x5c))();
  }
  else {
    uStack_2c._0_2_ = 0xc5e4;
    uStack_2c._2_2_ = 0x1c4;
    TK_MRPEmirDsF_KSeriSetFilter(*(undefined4 *)(*piVar8 + 0xb20));
    local_44 = 0;
    uStack_40 = 0;
    uStack_3c._0_2_ = 0;
    uStack_2c._0_2_ = 0xc603;
    uStack_2c._2_2_ = 0x1c4;
    TDataSet_First(*(undefined4 *)(*(int *)(*piVar8 + 0xb20) + 0xac8));
    while (iVar7 = *(int *)(*piVar8 + 0xb20), *(char *)(*(int *)(iVar7 + 0xac8) + 0xa5) == '\0') {
      uStack_2c._0_2_ = 0;
      uStack_2c._2_2_ = 0x3ff0;
      pwStack_30 = (wchar_t *)0x0;
      uStack_38._4_4_ = 0x1c4c622;
      (**(code **)(**(int **)(*(int *)(*piVar8 + 0xb20) + 0xae0) + 0x5c))();
      uStack_38 = (double)in_ST0;
      uStack_3c._0_2_ = 0xc634;
      uStack_3c._2_2_ = 0x1c4;
      in_ST0 = in_ST4;
      in_ST4 = in_ST7;
      (**(code **)(**(int **)(iVar7 + 0xae0) + 0x5c))();
      fVar9 = (float10)0.0;
      bVar2 = NAN(in_ST1);
      bVar3 = in_ST1 < fVar9;
      bVar4 = in_ST1 == fVar9;
      uStack_3c._0_2_ = 0xc646;
      uStack_3c._2_2_ = 0x1c4;
      in_ST1 = in_ST5;
      in_ST5 = in_ST4;
      Math_IfThen(CONCAT31((int3)(CONCAT22(extraout_var,
                                            (ushort)bVar3 << 8 | (ushort)(bVar2 || NAN(fVar9)) << 10
                                            | (ushort)bVar4 << 0xe) >> 8),bVar4 != 0));
      uStack_38._4_4_ = SUB104(in_ST2,0);
      pwStack_30 = (wchar_t *)((unkuint10)in_ST2 >> 0x20);
      uStack_2c._0_2_ = 0xc651;
      uStack_2c._2_2_ = 0x1c4;
      cVar6 = TK_MRPEmirleriF_GetMaliyetKPBmi(*piVar8);
      if (cVar6 == '\0') {
        uStack_2c._0_2_ = 0xc673;
        uStack_2c._2_2_ = 0x1c4;
        System__UStrLAsg(&local_8,&DAT_01c4c864);
        in_ST2 = in_ST6;
      }
      else {
        uStack_2c._0_2_ = 0xc664;
        uStack_2c._2_2_ = 0x1c4;
        System__UStrLAsg(&local_8,&DAT_01c4c854);
        in_ST2 = in_ST6;
      }
      uStack_2c._0_2_ = 0xc67f;
      uStack_2c._2_2_ = 0x1c4;
      Variants__VarFromInt(local_64,0,1);
      uStack_2c = local_64;
      pwStack_30 = (wchar_t *)0x0;
      uStack_38._4_4_ = 0;
      uStack_38._0_4_ = local_54;
      uStack_3c = &local_68;
      uStack_40 = 0x1c4c6a2;
      local_80[0] = (**(code **)(**(int **)(*(int *)(*piVar8 + 0xb20) + 0x464) + 0x68))();
      local_78 = local_80;
      local_74 = 0x10;
      piVar1 = *(int **)(*(int *)(*piVar8 + 0xb20) + 0xadc);
      uStack_40 = 0x1c4c6cb;
      (**(code **)(*piVar1 + 0x74))(piVar1,&local_88);
      uStack_1c._0_2_ = 0xc6d9;
      uStack_1c._2_2_ = 0x1c4;
      SysUtils_QuotedStr(local_88,&local_84);
      local_70 = local_84;
      local_6c = 0x11;
      uStack_1c = &local_78;
      pwStack_20 = L"SELECT FIRST 1 CASE WHEN 1=";
      local_24 = (undefined *)local_8;
      pwStack_28 = L" THEN KPB_FIYATI ELSE DOVIZ_FIYATI END ";
      uStack_2c._0_2_ = 0xc914;
      uStack_2c._2_2_ = 0x1c4;
      pwStack_30 = 
      L"AND SH.TUTAR_TURU=1 AND MALIYETE_EKLE=1 AND SH.SILINDI=0 AND BLDEPOTRS_KODU IS NULL";
      uStack_38._4_4_ = 0x1c4c70e;
      System__UStrCatN(&local_8c,5);
      pwVar5 = pwStack_30;
      pwStack_30 = (wchar_t *)0x1c4c71f;
      SysUtils_Format(local_8c,pwVar5,1);
      uStack_2c._0_2_ = 51000;
      uStack_2c._2_2_ = 0x1c4;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                   local_68);
      uStack_2c._0_2_ = 0xc740;
      uStack_2c._2_2_ = 0x1c4;
      Variants__VarToReal(local_54);
      local_24 = SUB104(in_ST3,0);
      pwStack_20 = (wchar_t *)((unkuint10)in_ST3 >> 0x20);
      uStack_1c._0_2_ = (undefined2)((unkuint10)in_ST3 >> 0x40);
      fVar9 = (float10)CONCAT28((undefined2)uStack_2c,CONCAT44(pwStack_30,uStack_38._4_4_)) +
              (float10)CONCAT28((undefined2)uStack_3c,CONCAT44(uStack_40,local_44));
      local_44 = SUB104(fVar9,0);
      uStack_40 = (undefined4)((unkuint10)fVar9 >> 0x20);
      uStack_3c._0_2_ = (undefined2)((unkuint10)fVar9 >> 0x40);
      uStack_2c._0_2_ = 0xc774;
      uStack_2c._2_2_ = 0x1c4;
      in_ST6 = in_ST5;
      fVar9 = in_ST5;
      TDataSet_Next(*(undefined4 *)(*(int *)(*piVar8 + 0xb20) + 0xac8));
      in_ST3 = in_ST7;
      in_ST7 = fVar9;
    }
  }
  pwVar5 = pwStack_20;
  *in_FS_OFFSET = pwStack_28;
  pwStack_20 = L"淛忰孞\xe58b썝";
  local_24 = (undefined *)0x1c4c80f;
  System__LStrArrayClr(&local_8c,3,pwVar5);
  local_24 = (undefined *)0x1c4c817;
  System__LStrClr(&local_68);
  local_24 = (undefined *)0x1c4c82a;
  System__FinalizeArray(local_64,&DAT_00401304,2);
  local_24 = (undefined *)0x1c4c832;
  System__LStrClr(&local_8);
  return;
}

