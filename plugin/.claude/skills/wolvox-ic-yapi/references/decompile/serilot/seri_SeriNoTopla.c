// TK_SeriNoBakiyeF_SeriNoTopla  entry=019d0730  body=1958 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19d0730  K_SeriNoBakiyeU.TK_SeriNoBakiyeF.SeriNoTopla
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x4096a4  System.@UStrCat
//   0x25bd11c  AnaFormU.DepoKullan
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x422160  SysUtils.FloatToStr
//   0x409848  System.@UStrCatN
//   0x25d5034  AnaFormU.GetSubeKodu
//   0x4fbf90  Controls.TControl.GetText
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x4092d4  System.@UStrLAsg
//   0x41ff84  SysUtils.Format
//   0x17b9be0  AsGenelU.TAsGenelCmp.SQLTarihCevirQ
//   0x615030  DB.TDataSet.Open
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0xc9dc24  AsFiltreEdit.TAsFiltreLangCombo.GetValue
//   0x61fc38  JvMemoryDataset.TJvMemoryData.SortOnFields
//   0x616e34  DB.TDataSet.EnableControls
//   0x19d2044  K_SeriNoBakiyeU.TK_SeriNoBakiyeF.SetBtnState
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray
//   0x407e34  System.@LStrClr
//   0x6163b0  DB.TDataSet.FieldByName
//   0x1813724  WolvoxGenel.TSeriLot.GetIzlemeTipi
//   0x43f270  Variants.@VarCmpEQ
//   0x409a08  System.@UStrEqual
//   0x43a4d8  Variants.@VarFromReal
//   0x43d2b4  Variants.VarIsNull
//   0x43a294  Variants.@VarFromInt
//   0x17b2554  AsGenelU.TAsGenelCmp.AsIfThenV
//   0x437954  Variants.@VarToReal
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x617be8  DB.TDataSet.Next
//   0x43a5cc  Variants.@VarFromUStr
//   0x179a894  AsGenelU.TAsGenelCmp.DsLocate
//   0x617e34  DB.TDataSet.Append
//   0x17b2888  AsGenelU.TAsGenelCmp.AssignDsRecord
// --- Referans verilen string'ler ---
//   0x19d0ef4  "Depo Adı"



void TK_SeriNoBakiyeF_SeriNoTopla(int param_1)

{
  short sVar1;
  wchar_t ***pppwVar2;
  wchar_t *pwVar3;
  uint uVar4;
  undefined1 ***pppuVar5;
  char cVar6;
  byte bVar7;
  int *piVar8;
  int iVar9;
  undefined4 uVar10;
  undefined4 unaff_EBX;
  wchar_t *pwVar11;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar12;
  byte bVar13;
  float10 in_ST0;
  float10 fVar14;
  float10 in_ST1;
  float10 fVar15;
  float10 in_ST2;
  float10 in_ST3;
  float10 fVar16;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  undefined4 auStack_18e4 [1543];
  float10 local_c8;
  undefined1 local_bc [16];
  undefined1 local_ac [16];
  undefined1 local_9c [16];
  wchar_t local_8c [8];
  undefined4 local_7c;
  undefined4 local_78;
  undefined1 local_74 [16];
  undefined1 local_64 [12];
  undefined4 uStack_58;
  undefined8 local_54;
  wchar_t *local_4c;
  wchar_t ***local_48;
  wchar_t ***local_44;
  wchar_t *local_40;
  undefined4 local_3c;
  uint local_38;
  undefined1 ***local_34;
  undefined2 local_30;
  undefined2 uStack_2e;
  wchar_t *local_2c;
  undefined4 local_28;
  undefined2 local_24;
  undefined2 uStack_22;
  wchar_t **local_20;
  undefined1 ***pppuVar17;
  float10 local_14;
  undefined1 auStack_10 [8];
  undefined4 local_8;
  
  bVar13 = 0;
  local_20 = (wchar_t **)&stack0xfffffffc;
  iVar9 = 0x21;
  do {
    _local_8 = 0;
    iVar9 = iVar9 + -1;
  } while (iVar9 != 0);
  local_14 = (float10)CONCAT64((uint6)(ushort)auStack_10._4_2_ << 0x20,unaff_EBX);
  local_24 = 0xed6;
  uStack_22 = 0x19d;
  local_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  local_2c = (wchar_t *)0x1;
  local_30 = (undefined2)*(undefined4 *)(param_1 + 0x3d8);
  uStack_2e = (undefined2)((uint)*(undefined4 *)(param_1 + 0x3d8) >> 0x10);
  local_34 = (undefined1 ***)0x19d0769;
  System_LoadResString(PTR_PTR_026d0b10,&local_24);
  local_34 = (undefined1 ***)0x19d0774;
  Genel__(CONCAT22(uStack_22,local_24),&local_20);
  local_34 = (undefined1 ***)&local_20;
  local_38 = 0x19d0785;
  Genel__(&DAT_019d0ef4,&local_28);
  pppuVar5 = local_34;
  local_34 = (undefined1 ***)0x19d078e;
  System__UStrCat(pppuVar5,local_28);
  local_34 = (undefined1 ***)local_20;
  local_38 = 0x19d0797;
  cVar6 = AnaFormU_DepoKullan();
  if (cVar6 != '\0') {
    local_38 = 0x19d07a9;
    iVar9 = (**(code **)(**(int **)(param_1 + 0x3d8) + 0xec))();
    if (iVar9 < 0) {
      uVar10 = 1;
      goto LAB_019d07b3;
    }
  }
  uVar10 = 0;
LAB_019d07b3:
  pppuVar5 = local_34;
  local_34 = (undefined1 ***)0x19d07c0;
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar10,pppuVar5);
  pwVar11 = *(wchar_t **)(param_1 + 0x3a8);
  local_34 = (undefined1 ***)0x19d07cd;
  TDataSet_Close(pwVar11);
  local_34 = (undefined1 ***)0x19d07d4;
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  local_34 = (undefined1 ***)0x19d07d9;
  (**(code **)(*piVar8 + 0x44))();
  local_34 = (undefined1 ***)0x19d07e0;
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  local_34 = (undefined1 ***)0x19d07ea;
  (**(code **)(*piVar8 + 0x38))
            (piVar8,
             L"SELECT SERINO, MIN(CASE WHEN ISLEM_TURU=1 THEN TARIHI ELSE NULL END) GIRIS_TARIHI,CAST(SUM(CASE WHEN ISLEM_TURU=1 THEN COALESCE(MIKTARI,1) ELSE 0 END) - SUM(CASE WHEN ISLEM_TURU=0 THEN COALESCE(MIKTARI,1) ELSE 0 END) AS DOUBLE PRECISION) AS MIKTARI, MAX(SON_KULLANMA_TARIHI) SKT, MIN(URETIM_TARIHI) URT FROM SERI_NO"
            );
  local_34 = (undefined1 ***)0x19d1198;
  local_38 = (uint)*(ushort *)(param_1 + 0x450);
  local_3c._0_2_ = (undefined2)*(undefined4 *)(param_1 + 0x44c);
  local_3c._2_2_ = (undefined2)((uint)*(undefined4 *)(param_1 + 0x44c) >> 0x10);
  local_40 = *(wchar_t **)(param_1 + 0x448);
  local_44 = (wchar_t ***)0x19d080b;
  SysUtils_FloatToStr(&local_30);
  local_38 = CONCAT22(uStack_2e,local_30);
  local_3c._0_2_ = 0x11c4;
  local_3c._2_2_ = 0x19d;
  local_40 = L"䖋僘잋뗨\xf4ca嫾ࢋ凿核ኰƝ䖍僐悡洌謂謀邀\x06謀袈";
  System__UStrCatN(&local_2c,3);
  local_40 = local_2c;
  local_44 = (wchar_t ***)0x19d082b;
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  pwVar3 = local_40;
  local_40 = L"끨鴒贁큅ꅐౠɭ\x8b肋ڐ";
  (**(code **)(*piVar8 + 0x38))(piVar8,pwVar3);
  local_40 = L"SUBE_KODU";
  local_44 = (wchar_t ***)&local_34;
  local_48 = (wchar_t ***)0x19d0856;
  AnaFormU_GetSubeKodu(0,0,*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x88));
  local_48 = (wchar_t ***)local_34;
  local_4c = L"譚（㡑잋狨\xf4ca课\xe8d8좧¾䖈跮쑕蚋Ϙ";
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  pppwVar2 = local_48;
  local_48 = (wchar_t ***)0x19d0867;
  (**(code **)(*piVar8 + 0x38))(piVar8,pppwVar2);
  local_48 = (wchar_t ***)0x19d086e;
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  local_48 = (wchar_t ***)0x19d0875;
  cVar6 = AnaFormU_DepoKullan();
  local_48 = (wchar_t ***)0x19d0886;
  TControl_GetText(*(undefined4 *)(param_1 + 0x3d8),&local_40);
  local_48 = (wchar_t ***)0x19d0891;
  SysUtils_QuotedStr(local_40,&local_3c);
  local_48 = (wchar_t ***)0x19d08a1;
  System__UStrCat3(&local_38,L" AND DEPO_ADI=",CONCAT22(local_3c._2_2_,(undefined2)local_3c));
  if (cVar6 == '\0') {
    local_48 = (wchar_t ***)0x19d08c4;
    System__UStrLAsg(&local_8,0);
  }
  else {
    local_48 = (wchar_t ***)0x19d08b8;
    System__UStrLAsg(&local_8,local_38);
  }
  local_48 = (wchar_t ***)0x19d08ce;
  (**(code **)(*piVar8 + 0x38))(piVar8,local_8);
  if (*(int *)(param_1 + 0x464) != 0) {
    local_48 = (wchar_t ***)CONCAT31((int3)((uint)&local_44 >> 8),0x11);
    local_4c = (wchar_t *)0x19d08f7;
    SysUtils_Format(L" AND (BAG_NO IS NULL OR BAG_NO NOT IN (%s))",&local_4c,0);
    local_48 = local_44;
    local_4c = L"譚（㡑蛝Ѩ";
    piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
    pppwVar2 = local_48;
    local_48 = (wchar_t ***)0x19d0908;
    (**(code **)(*piVar8 + 0x38))(piVar8,pppwVar2);
  }
  fVar14 = in_ST6;
  if (0.0 < *(double *)(param_1 + 0x468)) {
    local_48 = *(wchar_t ****)(param_1 + 0x46c);
    local_4c = *(wchar_t **)(param_1 + 0x468);
    local_54 = (double)CONCAT44(0x19d0937,(undefined4)local_54);
    TAsGenelCmp_SQLTarihCevirQ(*(undefined4 *)PTR_DAT_026cdad8,0,&local_54);
    local_54._4_4_ = 0x19d0947;
    System__UStrCat3((int)&local_54 + 4,L"AND TARIHI<=",(undefined4)local_54);
    local_54._0_4_ = 0x19d0956;
    piVar8 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x3a8));
    uVar10 = local_54._4_4_;
    local_54 = (double)CONCAT44(0x19d095c,(undefined4)local_54);
    (**(code **)(*piVar8 + 0x38))(piVar8,uVar10);
  }
  local_48 = (wchar_t ***)0x19d0963;
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  local_48 = (wchar_t ***)0x19d096d;
  (**(code **)(*piVar8 + 0x38))(piVar8,L"GROUP BY SERINO");
  local_48 = (wchar_t ***)0x19d0974;
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  local_48 = (wchar_t ***)0x19d097e;
  (**(code **)(*piVar8 + 0x38))
            (piVar8,
             L"HAVING SUM(CASE WHEN ISLEM_TURU=1 THEN COALESCE(MIKTARI,1) ELSE 0 END) > SUM(CASE WHEN ISLEM_TURU=0 THEN COALESCE(MIKTARI,1) ELSE 0 END)"
            );
  local_48 = (wchar_t ***)0x19d0985;
  piVar8 = (int *)TADCustomQuery_GetSQL(pwVar11);
  local_48 = (wchar_t ***)0x19d098f;
  (**(code **)(*piVar8 + 0x38))(piVar8,L"ORDER BY 2,1");
  local_48 = (wchar_t ***)0x19d0996;
  TDataSet_Open(pwVar11);
  local_48 = (wchar_t ***)0x19d09a6;
  (**(code **)(**(int **)(param_1 + 0x3ec) + 0x1a8))(*(int **)(param_1 + 0x3ec),1);
  local_48 = (wchar_t ***)0x19d09b1;
  TJvMemoryData_EmptyTable(*(undefined4 *)(param_1 + 0x3ec));
  local_48 = (wchar_t ***)0x19d09bc;
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x3ec));
  local_48 = (wchar_t ***)0x19d09c7;
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x458));
  if ((*(char *)(param_1 + 0x45c) == '\0') && (7 < (byte)(*(char *)(param_1 + 0x388) - 4U))) {
    local_48 = (wchar_t ***)0x19d09ed;
    (**(code **)(**(int **)(param_1 + 0x458) + 0x1c0))(*(int **)(param_1 + 0x458),0);
  }
  *(undefined1 *)(param_1 + 0x444) = 1;
  local_48 = (wchar_t ***)0x19d09fb;
  TDataSet_First(pwVar11);
  do {
    if (*(char *)((int)pwVar11 + 0xa5) != '\0') {
      *(undefined1 *)(param_1 + 0x444) = 0;
      local_48 = (wchar_t ***)0x19d0dc9;
      local_48 = (wchar_t ***)(**(code **)(**(int **)(param_1 + 0x408) + 0xec))();
      local_4c = L"開ﻴ\xffffƱ蚋Ϭ";
      TAsFiltreLangCombo_GetValue(*(undefined4 *)(param_1 + 0x404),auStack_18e4 + 0x5f5);
      local_4c = L"蚋Ϭ";
      TJvMemoryData_SortOnFields(*(undefined4 *)(param_1 + 0x3ec),auStack_18e4[0x5f5],1);
      local_4c = L"蚋Ϭ";
      TDataSet_First(*(undefined4 *)(param_1 + 0x3ec));
      local_4c = L"뺀ќ";
      TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x3ec));
      if (*(char *)(param_1 + 0x45c) == '\0') {
        local_4c = L"蚋ј";
        (**(code **)(**(int **)(param_1 + 0x458) + 0x1c0))(*(int **)(param_1 + 0x458),1);
        local_4c = L"蚋ј";
        TDataSet_First(*(undefined4 *)(param_1 + 0x458));
      }
      local_4c = L"욋૨\x12㌀嫀奙襤栐໠Ɲ薍ﻴ\xffffʺ";
      TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x458));
      local_4c = L"쀳奚摙ႉ\xe068鴎贁\xf485\xfffe뫿\x02";
      TK_SeriNoBakiyeF_SetBtnState(param_1);
      pwVar11 = local_40;
      *in_FS_OFFSET = local_48;
      local_40 = L"幟譛工ÃҰ\x02\xffff\xffff\b";
      local_44 = (wchar_t ***)0x19d0e57;
      System__LStrArrayClr(auStack_18e4 + 0x5f5,2,pwVar11);
      local_44 = (wchar_t ***)0x19d0e6d;
      System__FinalizeArray(auStack_18e4 + 0x5f7,&DAT_00401304,2);
      local_44 = (wchar_t ***)0x19d0e83;
      System__FinalizeArray(local_bc,&DAT_00401304,4);
      local_44 = (wchar_t ***)0x19d0e90;
      System__LStrArrayClr(&local_7c,2);
      local_44 = (wchar_t ***)0x19d0ea3;
      System__FinalizeArray(local_74,&DAT_00401304,2);
      local_44 = (wchar_t ***)0x19d0eb0;
      System__LStrArrayClr(&local_54,2);
      local_44 = (wchar_t ***)0x19d0eb8;
      System__LStrClr(&local_44);
      local_44 = (wchar_t ***)0x19d0ec0;
      System__LStrClr(&local_40);
      local_44 = (wchar_t ***)0x19d0ecd;
      System__LStrArrayClr(&local_3c,8);
      local_44 = (wchar_t ***)0x19d0ed5;
      System__LStrClr(&local_8);
      return;
    }
    fVar16 = in_ST3;
    if (*(char *)(param_1 + 0x45c) == '\0') {
      local_48 = (wchar_t ***)0x19d0a1d;
      piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x454),L"SERINO_KULLAN");
      local_48 = (wchar_t ***)0x19d0a22;
      uVar10 = (**(code **)(*piVar8 + 100))();
      local_48 = (wchar_t ***)0x19d0a2e;
      cVar6 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar10);
      fVar16 = in_ST3;
      if (cVar6 != '\x02') goto LAB_019d0c6e;
      local_48 = (wchar_t ***)0x19d0a4d;
      TDataSet_First(*(undefined4 *)(param_1 + 0x458));
      fVar16 = fVar14;
      while (*(char *)(*(int *)(param_1 + 0x458) + 0xa5) == '\0') {
        uVar12 = *(char *)(*(int *)(param_1 + 0x458) + 0xac) == '\0';
        if ((bool)uVar12) {
          local_48 = (wchar_t ***)0x19d0a6d;
          piVar8 = (int *)TDataSet_FieldByName(*(int *)(param_1 + 0x458),L"BLSTKODU");
          local_48 = (wchar_t ***)0x19d0a78;
          (**(code **)(*piVar8 + 0x84))(piVar8,local_64);
          local_48 = (wchar_t ***)local_64;
          local_4c = L"喍讐（蒑";
          piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x454),L"BLSTKODU");
          local_4c = L"喍墐탨ꛧ瓾謓墆\x04耀겸";
          (**(code **)(*piVar8 + 0x84))(piVar8,local_74);
          pppwVar2 = local_48;
          local_48 = (wchar_t ***)0x19d0aa0;
          Variants__VarCmpEQ(pppwVar2,local_74);
          if (!(bool)uVar12) goto LAB_019d0aa2;
LAB_019d0ab5:
          local_48 = (wchar_t ***)0x19d0ac5;
          piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x458),L"SERINO");
          local_48 = (wchar_t ***)0x19d0acd;
          (**(code **)(*piVar8 + 0x74))(piVar8,&local_78);
          local_48 = (wchar_t ***)local_78;
          local_4c = L"喍讈（瑑喋墈᫨ꎏ࿾뒅";
          piVar8 = (int *)TDataSet_FieldByName(pwVar11,L"SERINO");
          local_4c = L"喋墈᫨ꎏ࿾뒅";
          (**(code **)(*piVar8 + 0x74))(piVar8,&local_7c);
          pppwVar2 = local_48;
          local_48 = (wchar_t ***)0x19d0aee;
          System__UStrEqual(pppwVar2,local_7c);
          if ((bool)uVar12) {
            local_48 = (wchar_t ***)0x19d0b04;
            piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x458),L"MIKTARI");
            local_48 = (wchar_t ***)0x19d0b09;
            (**(code **)(*piVar8 + 0x5c))();
            local_48 = (wchar_t ***)0x19d0b14;
            Variants__VarFromReal(local_9c);
            local_48 = (wchar_t ***)local_9c;
            local_4c = local_8c;
            local_54 = (double)CONCAT44(0x19d0b32,(undefined4)local_54);
            piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x458),L"MIKTARI");
            local_54 = (double)CONCAT44(0x19d0b40,(undefined4)local_54);
            (**(code **)(*piVar8 + 0x84))(piVar8,local_ac);
            local_38 = 0x19d0b4b;
            local_38 = Variants_VarIsNull(local_ac);
            local_3c._0_2_ = 0xb5e;
            local_3c._2_2_ = 0x19d;
            Variants__VarFromInt(local_bc,1,1);
            uVar4 = local_38;
            local_38 = 0x19d0b71;
            TAsGenelCmp_AsIfThenV(*(undefined4 *)PTR_DAT_026cdad8,uVar4,local_bc);
            local_30 = 0xb7c;
            uStack_2e = 0x19d;
            in_ST1 = in_ST3;
            in_ST3 = in_ST5;
            in_ST5 = fVar16;
            Variants__VarToReal(local_8c);
            local_38 = SUB104(in_ST0,0);
            local_34 = (undefined1 ***)((unkuint10)in_ST0 >> 0x20);
            local_30 = (undefined2)((unkuint10)in_ST0 >> 0x40);
            fVar14 = (float10)*(short *)PTR_DAT_026cdad4;
            local_44 = SUB104(fVar14,0);
            local_40 = (wchar_t *)((unkuint10)fVar14 >> 0x20);
            local_3c._0_2_ = (undefined2)((unkuint10)fVar14 >> 0x40);
            local_48 = (wchar_t ***)0x19d0b9f;
            in_ST0 = in_ST2;
            in_ST2 = in_ST4;
            in_ST4 = in_ST6;
            TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
            in_ST6 = in_ST5;
            fVar16 = in_ST5;
          }
        }
        else {
LAB_019d0aa2:
          uVar12 = *(char *)(*(int *)(param_1 + 0x458) + 0xac) == '\0';
          if (!(bool)uVar12) goto LAB_019d0ab5;
        }
        local_48 = (wchar_t ***)0x19d0bb3;
        TDataSet_Next(*(undefined4 *)(param_1 + 0x458));
      }
      local_48 = (wchar_t ***)0x19d0bd2;
      piVar8 = (int *)TDataSet_FieldByName(pwVar11,L"MIKTARI");
      local_48 = (wchar_t ***)0x19d0bd7;
      (**(code **)(*piVar8 + 0x5c))();
      _local_8 = SUB108(in_ST0,0);
      sVar1 = *(short *)PTR_DAT_026cdad4;
      in_ST0 = in_ST4;
      in_ST4 = fVar16;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
      pppuVar17 = SUB104((float10)sVar1,0);
      fVar14 = (float10)*(short *)PTR_DAT_026cdad4;
      local_2c = SUB104(fVar14,0);
      local_28 = (undefined4)((unkuint10)fVar14 >> 0x20);
      local_24 = (undefined2)((unkuint10)fVar14 >> 0x40);
      local_30 = 0xc28;
      uStack_2e = 0x19d;
      local_c8 = in_ST1;
      local_20 = (wchar_t **)pppuVar17;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
      in_ST1 = in_ST5;
      fVar15 = local_c8 - in_ST2;
      auStack_10._4_2_ = (undefined2)((unkuint10)fVar15 >> 0x40);
      local_30 = auStack_10._4_2_;
      uStack_2e = 0;
      auStack_10._0_4_ = (undefined4)((unkuint10)fVar15 >> 0x20);
      local_34 = (undefined1 ***)auStack_10._0_4_;
      pppuVar17 = SUB104(fVar15,0);
      fVar14 = (float10)*(short *)PTR_DAT_026cdad4;
      local_44 = SUB104(fVar14,0);
      local_40 = (wchar_t *)((unkuint10)fVar14 >> 0x20);
      local_3c._0_2_ = (undefined2)((unkuint10)fVar14 >> 0x40);
      local_48 = (wchar_t ***)0x19d0c5b;
      in_ST2 = in_ST6;
      in_ST5 = in_ST4;
      in_ST6 = in_ST4;
      local_38 = (uint)pppuVar17;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
      bVar7 = (float10)0.0 < in_ST3;
      fVar14 = in_ST6;
      local_14 = fVar15;
    }
    else {
LAB_019d0c6e:
      if (*(char *)(param_1 + 0x45c) == '\0') {
        local_48 = (wchar_t ***)0x19d0c8b;
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x454),L"BLSTKODU");
        local_48 = (wchar_t ***)0x19d0c99;
        (**(code **)(*piVar8 + 0x84))(piVar8,auStack_18e4 + 0x5fb);
        local_48 = (wchar_t ***)param_1;
        local_4c = pwVar11;
        auStack_18e4[0x5ff] = auStack_18e4[0x5fb];
        auStack_18e4[(uint)bVar13 * -2 + 0x600] = auStack_18e4[(uint)bVar13 * -2 + 0x5fc];
        pppwVar2 = local_48;
        pwVar11 = local_4c;
        auStack_18e4[(uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x601] =
             auStack_18e4[(uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x5fd];
        (auStack_18e4 + (uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x601)[(uint)bVar13 * -2 + 1] =
             (auStack_18e4 + (uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x5fd)[(uint)bVar13 * -2 + 1];
        local_48 = (wchar_t ***)0x19d0cb9;
        piVar8 = (int *)TDataSet_FieldByName(local_4c,L"SERINO");
        local_48 = (wchar_t ***)0x19d0cc4;
        (**(code **)(*piVar8 + 0x74))(piVar8,auStack_18e4 + 0x5f6);
        local_3c._0_2_ = 0xcd5;
        local_3c._2_2_ = 0x19d;
        Variants__VarFromUStr(auStack_18e4 + 0x5f7,auStack_18e4[0x5f6]);
        local_3c._0_2_ = SUB42(pppwVar2,0);
        local_3c._2_2_ = (undefined2)((uint)pppwVar2 >> 0x10);
        local_40 = pwVar11;
        auStack_18e4[0x603] = auStack_18e4[0x5f7];
        auStack_18e4[(uint)bVar13 * -2 + 0x604] = auStack_18e4[(uint)bVar13 * -2 + 0x5f8];
        pwVar11 = local_40;
        auStack_18e4[(uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x605] =
             auStack_18e4[(uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x5f9];
        (auStack_18e4 + (uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x605)[(uint)bVar13 * -2 + 1] =
             (auStack_18e4 + (uint)bVar13 * -2 + (uint)bVar13 * -2 + 0x5f9)[(uint)bVar13 * -2 + 1];
        param_1 = CONCAT22(local_3c._2_2_,(undefined2)local_3c);
        local_3c = auStack_18e4 + 0x5ff;
        local_40 = (wchar_t *)0x1;
        local_44 = (wchar_t ***)0x0;
        local_48 = (wchar_t ***)0x19d0d0b;
        bVar7 = TAsGenelCmp_DsLocate(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x458),
                             L"BLSTKODU;SERINO");
        bVar7 = bVar7 ^ 1;
      }
      else {
        bVar7 = 1;
      }
    }
    if (bVar7 != 0) {
      local_48 = (wchar_t ***)0x19d0d2b;
      TDataSet_Append(*(undefined4 *)(param_1 + 0x3ec));
      local_48 = (wchar_t ***)(auStack_18e4 + 0x5f6);
      local_4c = (wchar_t *)0xffffffff;
      local_54 = (double)CONCAT44(0x19d0d4c,(undefined4)local_54);
      TAsGenelCmp_AssignDsRecord(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3a8),
                   *(undefined4 *)(param_1 + 0x3ec));
      if (*(char *)(param_1 + 0x45c) == '\0') {
        local_54 = (double)CONCAT44(0x19d0d65,(undefined4)local_54);
        piVar8 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x454),L"SERINO_KULLAN");
        local_54 = (double)CONCAT44(0x19d0d6a,(undefined4)local_54);
        uVar10 = (**(code **)(*piVar8 + 100))();
        local_54 = (double)CONCAT44(0x19d0d76,(undefined4)local_54);
        cVar6 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar10);
        if (cVar6 == '\x02') {
          local_54 = (double)local_14;
          uStack_58 = 0x19d0d92;
          fVar14 = in_ST6;
          (**(code **)(**(int **)(param_1 + 0x3f4) + 0xcc))();
        }
      }
      local_54 = (double)CONCAT44(0x19d0da0,(undefined4)local_54);
      (**(code **)(**(int **)(param_1 + 0x3ec) + 0x2a4))();
    }
    local_48 = (wchar_t ***)0x19d0da7;
    TDataSet_Next(pwVar11);
    in_ST3 = fVar16;
  } while( true );
}

