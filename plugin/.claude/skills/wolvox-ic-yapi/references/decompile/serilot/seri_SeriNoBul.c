// TK_SeriNoBulF_SeriNoBul  entry=01b1cab4  body=3070 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b1cab4  K_SeriNoBulU.TK_SeriNoBulF.SeriNoBul
//   0x40867c  System.@LStrAddRef
//   0x41c2c0  SysUtils.Trim
//   0x409280  System.@UStrAsg
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x17b3498  AsGenelU.TAsGenelCmp.AsUpperCase
//   0x8a3738  uADStanParam.TADParams.GetItem
//   0x8a6ddc  uADStanParam.TADParam.SetAsString
//   0x25d5034  AnaFormU.GetSubeKodu
//   0x409764  System.@UStrCat3
//   0x1b1be28  K_SeriNoBulU.TK_SeriNoBulF.GetDepoAdi
//   0x615030  DB.TDataSet.Open
//   0x6052b8  DB.TFields.GetField
//   0x1b1c9a0  K_SeriNoBulU.SeriNoAyir
//   0x409e30  System.Pos
//   0x43a294  Variants.@VarFromInt
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409a08  System.@UStrEqual
//   0x1e6274c  D_StokU.TD_Stok.BirimleriAktarToDs
//   0x43a5cc  Variants.@VarFromUStr
//   0x25fd6f0  DmGenelU.BirimleCarpBol
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x1813724  WolvoxGenel.TSeriLot.GetIzlemeTipi
//   0x43a4d8  Variants.@VarFromReal
//   0x617e34  DB.TDataSet.Append
//   0x617ce8  DB.TDataSet.Edit
//   0x25bd11c  AnaFormU.DepoKullan
//   0x24ed69c  Genel._
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x179a9c8  AsGenelU.TAsGenelCmp.DsPost
//   0x17b8a28  AsGenelU.TAsGenelCmp.SQLFiltreKodOlustur
//   0x41ff84  SysUtils.Format
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x1b1c020  K_SeriNoBulU.SeriNoEkle
//   0x41d048  SysUtils.IntToStr
//   0x4dbae8  Forms.TCustomForm.Close
//   0x4fbfc8  Controls.TControl.SetText
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr
// --- Referans verilen string'ler ---
//   0x1b1d7ac  "SN"
//   0x1b1d980  "İlk girdiğiniz seri no ile son girdiğiniz seri no arasındaki^Mseri nolar otomatik girilsin"
//   0x1b1da68  "Bu seri no daha önce girilmiş."



/* WARNING: Removing unreachable block (ram,0x01b1d5b3) */

void TK_SeriNoBulF_SeriNoBul(int param_1,undefined4 param_2)

{
  double dVar1;
  undefined *puVar2;
  undefined1 *puVar3;
  char cVar4;
  char cVar5;
  int *piVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  int iVar9;
  int *piVar10;
  undefined4 unaff_ESI;
  uint uVar11;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar12;
  byte bVar13;
  float10 in_ST0;
  float10 fVar14;
  unkbyte10 in_ST1;
  float10 fVar15;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  char in_stack_00000024;
  undefined4 auStack_1880 [1496];
  undefined1 local_120 [12];
  undefined4 local_114;
  undefined4 local_110;
  undefined4 local_10c;
  undefined4 local_108;
  undefined4 local_104;
  int local_100;
  int iStack_fc;
  undefined4 local_f8;
  undefined1 local_f4 [16];
  undefined4 local_e4;
  undefined4 local_e0;
  undefined1 local_dc [16];
  undefined4 local_cc;
  undefined1 local_c8 [16];
  undefined4 local_b8;
  int local_b4;
  undefined4 local_b0;
  undefined4 local_ac;
  int local_a8;
  undefined4 local_a4;
  undefined4 auStack_a0 [4];
  undefined1 local_90 [4];
  undefined4 local_8c;
  undefined1 local_88;
  undefined4 local_84;
  undefined4 local_80;
  undefined4 local_7c;
  undefined4 local_78;
  undefined4 local_74;
  undefined1 local_70 [4];
  int local_6c;
  int local_68;
  undefined4 local_64;
  undefined1 *local_60;
  undefined4 local_5c;
  undefined4 uStack_58;
  undefined4 local_54;
  undefined1 *puStack_50;
  ushort uStack_4c;
  undefined2 uStack_4a;
  undefined4 uStack_48;
  undefined4 local_44;
  undefined1 *local_40;
  undefined4 local_3c;
  undefined4 uStack_38;
  undefined1 *local_34;
  int *piStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined2 local_24;
  undefined2 uStack_22;
  undefined1 *puStack_20;
  ushort uStack_1c;
  undefined2 uStack_1a;
  ushort uStack_18;
  undefined2 uStack_16;
  undefined4 local_10;
  int local_c;
  undefined1 local_8 [4];
  
  bVar13 = 0;
  local_8 = (undefined1  [4])0x23;
  do {
    local_8 = (undefined1  [4])((int)local_8 + -1);
  } while (local_8 != (undefined1  [4])0x0);
  LOCK();
  UNLOCK();
  uStack_18 = (ushort)unaff_ESI;
  uStack_16 = (undefined2)((uint)unaff_ESI >> 0x10);
  uStack_1c = (ushort)unaff_EDI;
  uStack_1a = (undefined2)((uint)unaff_EDI >> 0x10);
  puStack_20 = (undefined1 *)0x1b1cadb;
  local_10 = param_2;
  local_c = param_1;
  System__LStrAddRef(param_2);
  local_24 = 0xd6b2;
  uStack_22 = 0x1b1;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  uStack_2c._0_2_ = 0xcaf4;
  uStack_2c._2_2_ = 0x1b1;
  puStack_20 = &stack0xfffffffc;
  SysUtils_Trim(local_10,&local_68);
  if (local_68 == 0) goto LAB_01b1d61d;
  piVar10 = *(int **)(local_c + 0x3a0);
  uStack_2c._0_2_ = 0xcb18;
  uStack_2c._2_2_ = 0x1b1;
  SysUtils_Trim(*(undefined4 *)(local_c + 0x3e0),&local_6c);
  if (local_6c == 0) {
    uStack_2c._0_2_ = 0xcb3f;
    uStack_2c._2_2_ = 0x1b1;
    System__UStrAsg(local_c + 0x3e0,*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x88))
    ;
  }
  uStack_2c._0_2_ = 0xcb46;
  uStack_2c._2_2_ = 0x1b1;
  TDataSet_Close(piVar10);
  uStack_2c._0_2_ = 0xcb4d;
  uStack_2c._2_2_ = 0x1b1;
  piVar6 = (int *)TADCustomQuery_GetSQL(piVar10);
  uStack_2c._0_2_ = 0xcb52;
  uStack_2c._2_2_ = 0x1b1;
  (**(code **)(*piVar6 + 0x44))();
  if (*(char *)(*(int *)PTR_DAT_026cdad8 + 0x34) == '\0') {
    uStack_2c._0_2_ = 0xcb66;
    uStack_2c._2_2_ = 0x1b1;
    piVar6 = (int *)TADCustomQuery_GetSQL(piVar10);
    uStack_2c._0_2_ = 0xcb70;
    uStack_2c._2_2_ = 0x1b1;
    (**(code **)(*piVar6 + 0x38))(piVar6,L"SELECT * FROM SERINOBAKIYEBUL(:P1,:P2,:P3)");
  }
  else {
    uStack_2c._0_2_ = 0xcb79;
    uStack_2c._2_2_ = 0x1b1;
    piVar6 = (int *)TADCustomQuery_GetSQL(piVar10);
    uStack_2c._0_2_ = 0xcb83;
    uStack_2c._2_2_ = 0x1b1;
    (**(code **)(*piVar6 + 0x38))(piVar6,L"EXEC SERINOBAKIYEBUL :P1,:P2,:P3");
  }
  uStack_2c._0_2_ = 0xcb95;
  uStack_2c._2_2_ = 0x1b1;
  TAsGenelCmp_AsUpperCase(*(undefined4 *)PTR_DAT_026cdad8,local_10,local_70);
  uStack_2c._0_2_ = local_70._0_2_;
  uStack_2c._2_2_ = local_70._2_2_;
  piStack_30 = (int *)0x1b1cba3;
  uVar7 = (**(code **)(*piVar10 + 0x360))();
  piStack_30 = (int *)0x1b1cbaa;
  uVar8 = TADParams_GetItem(uVar7,0);
  uVar7 = CONCAT22(uStack_2c._2_2_,(undefined2)uStack_2c);
  uStack_2c._0_2_ = 0xcbb0;
  uStack_2c._2_2_ = 0x1b1;
  TADParam_SetAsString(uVar8,uVar7);
  uStack_2c._0_2_ = 0xd78c;
  uStack_2c._2_2_ = 0x1b1;
  piStack_30 = &local_78;
  local_34 = (undefined1 *)0x1b1cbce;
  AnaFormU_GetSubeKodu(0,&DAT_01b1d7ac,*(undefined4 *)(local_c + 0x3e0));
  local_34 = (undefined1 *)0x1b1cbde;
  System__UStrCat3(&local_74,&DAT_01b1d7c0,local_78);
  local_34 = (undefined1 *)local_74;
  uStack_38 = 0x1b1cbec;
  uVar7 = (**(code **)(*piVar10 + 0x360))();
  uStack_38 = 0x1b1cbf6;
  uVar7 = TADParams_GetItem(uVar7,1);
  puVar3 = local_34;
  local_34 = (undefined1 *)0x1b1cbfc;
  TADParam_SetAsString(uVar7,puVar3);
  local_34 = (undefined1 *)0x1b1cc07;
  TK_SeriNoBulF_GetDepoAdi(local_c,&local_80);
  local_34 = (undefined1 *)0x1b1cc17;
  System__UStrCat3(&local_7c,&DAT_01b1d7c0,local_80);
  local_34 = (undefined1 *)local_7c;
  uStack_38 = 0x1b1cc25;
  uVar7 = (**(code **)(*piVar10 + 0x360))();
  uStack_38 = 0x1b1cc2f;
  uVar7 = TADParams_GetItem(uVar7,2);
  puVar3 = local_34;
  local_34 = (undefined1 *)0x1b1cc35;
  TADParam_SetAsString(uVar7,puVar3);
  local_34 = (undefined1 *)0x1b1cc3c;
  TDataSet_Open(piVar10);
  local_24 = 0;
  uStack_22 = 0;
  puStack_20 = (undefined1 *)0x80000000;
  uStack_1c = 0xbfff;
  local_34 = (undefined1 *)0x1b1cc58;
  piVar6 = (int *)TFields_GetField(piVar10[0xd],0);
  local_34 = (undefined1 *)0x1b1cc5d;
  (**(code **)(*piVar6 + 0x5c))();
  if (in_ST0 <= (float10)0.0) goto LAB_01b1d61d;
  piStack_30 = (int *)0x1b1cc78;
  uStack_2c = (undefined4 *)&stack0xfffffffc;
  K_SeriNoBulU_SeriNoAyir(PTR_DAT_026cf100);
  local_8[2] = 0;
  if (*(int *)(local_c + 0x3d0) != 0) {
    uStack_2c._0_2_ = 0xcc95;
    uStack_2c._2_2_ = 0x1b1;
    piVar6 = (int *)TADCustomQuery_GetSQL(*(int *)(local_c + 0x3d0));
    uStack_2c._0_2_ = 0xcc9d;
    uStack_2c._2_2_ = 0x1b1;
    (**(code **)(*piVar6 + 0x1c))(piVar6,&local_84);
    uStack_2c._0_2_ = 0xccaa;
    uStack_2c._2_2_ = 0x1b1;
    iVar9 = System_Pos(L"BLKODU=:",local_84);
    if (iVar9 < 1) {
      uStack_2c._0_2_ = 0xccbb;
      uStack_2c._2_2_ = 0x1b1;
      piVar6 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(local_c + 0x3d0));
      uStack_2c._0_2_ = 0xccc5;
      uStack_2c._2_2_ = 0x1b1;
      (**(code **)(*piVar6 + 0x2c))(piVar6,L"SELECT * FROM STOK WHERE BLKODU=:PARAM1");
    }
    uStack_2c._0_2_ = 0;
    uStack_2c._2_2_ = 0;
    piStack_30 = (int *)0x1b1ccd1;
    piVar6 = (int *)TFields_GetField(piVar10[0xd],0);
    piStack_30 = (int *)0x1b1ccd6;
    uVar7 = (**(code **)(*piVar6 + 100))();
    piStack_30 = (int *)0x1b1cce5;
    Variants__VarFromInt(&local_a4,uVar7,0xfc);
    piStack_30 = piVar10;
    auStack_a0[3] = local_a4;
    *(undefined4 *)(local_90 + (uint)bVar13 * -8) = auStack_a0[(uint)bVar13 * -2];
    piVar10 = piStack_30;
    (&local_8c)[(uint)bVar13 * -2 + (uint)bVar13 * -2] =
         auStack_a0[(uint)bVar13 * -2 + (uint)bVar13 * -2 + 1];
    (&local_8c + (uint)bVar13 * -2 + (uint)bVar13 * -2)[(uint)bVar13 * -2 + 1] =
         (auStack_a0 + (uint)bVar13 * -2 + (uint)bVar13 * -2 + 1)[(uint)bVar13 * -2 + 1];
    piStack_30 = (int *)0x1b1cd12;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_c + 0x3d0),auStack_a0 + 3);
    piStack_30 = (int *)0x1b1cd25;
    piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3d0),L"VARS_ISLEM_MIKTARI");
    piStack_30 = (int *)0x1b1cd2a;
    (**(code **)(*piVar6 + 0x5c))();
    local_24 = (undefined2)in_ST1;
    uStack_22 = (undefined2)((unkuint10)in_ST1 >> 0x10);
    puStack_20 = (undefined1 *)((unkuint10)in_ST1 >> 0x20);
    uStack_1c = (ushort)((unkuint10)in_ST1 >> 0x40);
    piStack_30 = (int *)0x1b1cd41;
    piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3d0),L"BIRIMI_2");
    piStack_30 = (int *)0x1b1cd4c;
    (**(code **)(*piVar6 + 0x74))(piVar6,&local_a8);
    uVar12 = local_a8 == 0;
    fVar15 = in_ST3;
    if (!(bool)uVar12) {
      piStack_30 = (int *)0x1b1cd6c;
      piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3d0),L"BIRIMI_2");
      piStack_30 = (int *)0x1b1cd77;
      (**(code **)(*piVar6 + 0x74))(piVar6,&local_ac);
      piStack_30 = (int *)local_ac;
      local_34 = (undefined1 *)0x1b1cd91;
      piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3d0),L"BIRIMI");
      local_34 = (undefined1 *)0x1b1cd9c;
      (**(code **)(*piVar6 + 0x74))(piVar6,&local_b0);
      piVar6 = piStack_30;
      piStack_30 = (int *)0x1b1cda8;
      System__UStrEqual(piVar6,local_b0);
      fVar15 = in_ST3;
      if (!(bool)uVar12) {
        piStack_30 = (int *)0x1;
        local_34 = (undefined1 *)0x0;
        uStack_38 = 0x1b1cdd0;
        TD_Stok_BirimleriAktarToDs(*(undefined4 *)PTR_DAT_026cffa8,*(undefined4 *)(local_c + 0x3d0),
                     *(undefined4 *)(local_c + 0x3b8));
        local_34 = (undefined1 *)0x0;
        piStack_30 = (int *)0x80000000;
        uStack_2c._0_2_ = 0x3fff;
        uStack_38 = 0x1b1cdf5;
        piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3d0),L"BIRIMI_2");
        uStack_38 = 0x1b1ce00;
        (**(code **)(*piVar6 + 0x74))(piVar6,&local_b8);
        uStack_18 = 0xce11;
        uStack_16 = 0x1b1;
        SysUtils_Trim(local_b8,&local_b4);
        fVar14 = in_ST2;
        fVar15 = in_ST5;
        if (local_b4 != 0) {
          uStack_18 = 0;
          uStack_16 = 0;
          uStack_1c = 0xce35;
          uStack_1a = 0x1b1;
          piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3d0),L"BIRIMI_2");
          uStack_1c = 0xce40;
          uStack_1a = 0x1b1;
          (**(code **)(*piVar6 + 0x74))(piVar6,&local_cc);
          uStack_1c = 0xce51;
          uStack_1a = 0x1b1;
          Variants__VarFromUStr(local_c8,local_cc);
          uStack_1c = 0xce6d;
          uStack_1a = 0x1b1;
          cVar4 = (**(code **)(**(int **)(local_c + 0x3b8) + 0x298))
                            (*(int **)(local_c + 0x3b8),L"BIRIMI",local_c8);
          fVar14 = in_ST2;
          fVar15 = in_ST5;
          if (cVar4 != '\0') {
            uStack_18 = 0xce7f;
            uStack_16 = 0x1b1;
            fVar14 = in_ST3;
            in_ST3 = in_ST4;
            fVar15 = in_ST6;
            (**(code **)(**(int **)(local_c + 0x3c0) + 0x5c))();
            local_34 = SUB104(in_ST2,0);
            piStack_30 = (int *)((unkuint10)in_ST2 >> 0x20);
            uStack_2c._0_2_ = (undefined2)((unkuint10)in_ST2 >> 0x40);
            in_ST4 = in_ST5;
          }
        }
        in_ST2 = in_ST4;
        uStack_18 = uStack_1c;
        uStack_16 = 0;
        uStack_1c = (ushort)puStack_20;
        uStack_1a = (undefined2)((uint)puStack_20 >> 0x10);
        puStack_20 = (undefined1 *)CONCAT22(uStack_22,local_24);
        local_24 = (undefined2)uStack_2c;
        uStack_22 = 0;
        uStack_28 = piStack_30;
        uStack_2c._0_2_ = SUB42(local_34,0);
        uStack_2c._2_2_ = (undefined2)((uint)local_34 >> 0x10);
        piStack_30 = (int *)0x1b1cea0;
        DmGenelU_BirimleCarpBol(0);
        puStack_20 = SUB104(fVar14,0);
        uStack_1c = (ushort)((unkuint10)fVar14 >> 0x20);
        uStack_1a = (undefined2)((unkuint10)fVar14 >> 0x30);
        uStack_18 = (ushort)((unkuint10)fVar14 >> 0x40);
        fVar14 = (float10)*(short *)PTR_DAT_026cdad4;
        uStack_2c._0_2_ = SUB102(fVar14,0);
        uStack_2c._2_2_ = (undefined2)((unkuint10)fVar14 >> 0x10);
        uStack_28 = (undefined4)((unkuint10)fVar14 >> 0x20);
        local_24 = (undefined2)((unkuint10)fVar14 >> 0x40);
        piStack_30 = (int *)0x1b1cec3;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
        local_24 = SUB102(in_ST3,0);
        uStack_22 = (undefined2)((unkuint10)in_ST3 >> 0x10);
        puStack_20 = (undefined1 *)((unkuint10)in_ST3 >> 0x20);
        uStack_1c = (ushort)((unkuint10)in_ST3 >> 0x40);
      }
    }
    piStack_30 = (int *)0x1b1ced3;
    piVar6 = (int *)TDataSet_FieldByName(piVar10,L"IZLEME_TIPI");
    piStack_30 = (int *)0x1b1ced8;
    uVar7 = (**(code **)(*piVar6 + 100))();
    piStack_30 = (int *)0x1b1cee4;
    cVar4 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar7);
    if (cVar4 == '\x01') {
      fVar14 = in_ST2;
      if ((float10)CONCAT28(uStack_1c,CONCAT44(puStack_20,CONCAT22(uStack_22,local_24))) ==
          (float10)0.0) {
        local_24 = 0;
        uStack_22 = 0;
        puStack_20 = (undefined1 *)0x80000000;
        uStack_1c = 0x3fff;
      }
      else {
        if ((float10)1.0 <=
            (float10)CONCAT28(uStack_1c,CONCAT44(puStack_20,CONCAT22(uStack_22,local_24)))) {
          local_44 = 0;
          local_40 = (undefined1 *)0x80000000;
          local_3c = CONCAT22(local_3c._2_2_,0x3fff);
        }
        else {
          local_44 = CONCAT22(uStack_22,local_24);
          local_40 = puStack_20;
          local_3c = CONCAT22(local_3c._2_2_,uStack_1c);
        }
        local_24 = (undefined2)local_44;
        uStack_22 = (undefined2)((uint)local_44 >> 0x10);
        puStack_20 = local_40;
        uStack_1c = (ushort)local_3c;
      }
    }
    else {
      piStack_30 = (int *)0x1b1cf6a;
      piVar6 = (int *)TDataSet_FieldByName(piVar10,L"IZLEME_TIPI");
      piStack_30 = (int *)0x1b1cf6f;
      uVar7 = (**(code **)(*piVar6 + 100))();
      piStack_30 = (int *)0x1b1cf7b;
      cVar4 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar7);
      fVar14 = in_ST2;
      if (cVar4 == '\x02') {
        if ((float10)CONCAT28(uStack_1c,CONCAT44(puStack_20,CONCAT22(uStack_22,local_24))) ==
            (float10)0.0) {
          piStack_30 = (int *)0x1b1cf9e;
          piVar6 = (int *)TDataSet_FieldByName(piVar10,L"BAKIYE");
          piStack_30 = (int *)0x1b1cfa3;
          fVar14 = fVar15;
          (**(code **)(*piVar6 + 0x5c))();
          local_24 = SUB102(in_ST2,0);
          uStack_22 = (undefined2)((unkuint10)in_ST2 >> 0x10);
          puStack_20 = (undefined1 *)((unkuint10)in_ST2 >> 0x20);
          uStack_1c = (ushort)((unkuint10)in_ST2 >> 0x40);
        }
        else {
          piStack_30 = (int *)0x1b1cfb5;
          piVar6 = (int *)TDataSet_FieldByName(piVar10,L"BAKIYE");
          piStack_30 = (int *)0x1b1cfba;
          fVar14 = fVar15;
          (**(code **)(*piVar6 + 0x5c))();
          local_54 = SUB104(in_ST2,0);
          puStack_50 = (undefined1 *)((unkuint10)in_ST2 >> 0x20);
          uStack_4c = (ushort)((unkuint10)in_ST2 >> 0x40);
          if ((float10)CONCAT28(uStack_1c,CONCAT44(puStack_20,CONCAT22(uStack_22,local_24))) <=
              in_ST2) {
            local_64 = CONCAT22(uStack_22,local_24);
            local_60 = puStack_20;
          }
          else {
            local_64 = local_54;
            local_60 = puStack_50;
            uStack_1c = uStack_4c;
          }
          local_5c = CONCAT22(local_5c._2_2_,uStack_1c);
          local_24 = (undefined2)local_64;
          uStack_22 = (undefined2)((uint)local_64 >> 0x10);
          puStack_20 = local_60;
        }
      }
    }
    piStack_30 = (int *)0x0;
    local_34 = (undefined1 *)0x1b1d025;
    piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3d0),L"BLKODU");
    local_34 = (undefined1 *)0x1b1d02a;
    (**(code **)(*piVar6 + 0x5c))();
    local_34 = (undefined1 *)0x1b1d035;
    Variants__VarFromReal(local_dc);
    local_34 = (undefined1 *)0x1b1d051;
    cVar4 = (**(code **)(**(int **)(local_c + 0x3c8) + 0x298))
                      (*(int **)(local_c + 0x3c8),L"BLSTKODU",local_dc);
    if (cVar4 == '\0') {
LAB_01b1d34c:
      local_34 = (undefined1 *)0x1b1d35a;
      TDataSet_Append(*(undefined4 *)(local_c + 0x3c8));
      local_34 = (undefined1 *)0x3fff;
      uStack_38 = 0x80000000;
      local_3c = 0;
      local_40 = (undefined1 *)0x0;
      local_44 = 0xffffffff;
      uStack_48 = 0;
      uStack_4c = 0;
      uStack_4a = 0;
      puStack_50 = (undefined1 *)0x1b1d381;
      (**(code **)(local_c + 0x3d8))(*(undefined4 *)(local_c + 0x3dc),0,0);
      puStack_50 = (undefined1 *)0x1b1d38f;
      TDataSet_Edit(*(undefined4 *)(local_c + 0x3c8));
      **(undefined1 **)(local_c + 0x3e4) = 1;
      puStack_50 = (undefined1 *)0x3ff00000;
      local_54 = 0;
      uStack_58 = 0x1b1d3b5;
      piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
      uStack_58 = 0x1b1d3bd;
      (**(code **)(*piVar6 + 0xcc))();
      uStack_58 = 0x1b1d3ca;
      piVar6 = (int *)TFields_GetField(piVar10[0xd],1);
      uStack_58 = 0x1b1d3d5;
      (**(code **)(*piVar6 + 0x74))(piVar6,&local_108);
      uStack_58 = local_108;
      local_5c = 0x1b1d3ef;
      piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"DEPO_ADI");
      uVar7 = uStack_58;
      uStack_58 = 0x1b1d3f8;
      (**(code **)(*piVar6 + 0xe4))(piVar6,uVar7);
      uStack_58 = 0x1b1d404;
      piVar6 = (int *)TDataSet_FieldByName(piVar10,L"IZLEME_TIPI");
      uStack_58 = 0x1b1d409;
      uVar7 = (**(code **)(*piVar6 + 100))();
      uStack_2c._0_2_ = 0xd415;
      uStack_2c._2_2_ = 0x1b1;
      cVar4 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar7);
      if (cVar4 == '\x02') {
        **(undefined1 **)(local_c + 0x3e4) = 1;
        dVar1 = (double)(float10)CONCAT28(uStack_1c,
                                          CONCAT44(puStack_20,CONCAT22(uStack_22,local_24)));
        piStack_30 = SUB84(dVar1,0);
        uStack_2c._0_2_ = (undefined2)((ulonglong)dVar1 >> 0x20);
        uStack_2c._2_2_ = (undefined2)((ulonglong)dVar1 >> 0x30);
        local_34 = (undefined1 *)0x1b1d442;
        piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
        local_34 = (undefined1 *)0x1b1d44a;
        (**(code **)(*piVar6 + 0xcc))();
      }
    }
    else {
      local_34 = (undefined1 *)0x1b1d05e;
      cVar4 = AnaFormU_DepoKullan();
      if (cVar4 != '\0') {
        local_34 = (undefined1 *)0x1b1d067;
        cVar4 = AnaFormU_DepoKullan();
        uVar12 = cVar4 == '\0';
        if (!(bool)uVar12) {
          local_34 = (undefined1 *)0x1b1d082;
          piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"DEPO_ADI");
          local_34 = (undefined1 *)0x1b1d08d;
          (**(code **)(*piVar6 + 0x74))(piVar6,&local_e0);
          local_34 = (undefined1 *)local_e0;
          uStack_38 = 0x1b1d0a1;
          piVar6 = (int *)TFields_GetField(piVar10[0xd],1);
          uStack_38 = 0x1b1d0ac;
          (**(code **)(*piVar6 + 0x74))(piVar6,&local_e4);
          puVar3 = local_34;
          local_34 = (undefined1 *)0x1b1d0b8;
          System__UStrEqual(puVar3,local_e4);
          if ((bool)uVar12) goto LAB_01b1d0be;
        }
        goto LAB_01b1d34c;
      }
LAB_01b1d0be:
      local_34 = (undefined1 *)0x0;
      uStack_38 = 0x1b1d0d4;
      Variants__VarFromUStr(local_f4,local_10);
      uStack_38 = 0x1b1d0f0;
      cVar4 = (**(code **)(**(int **)(local_c + 0x3cc) + 0x298))
                        (*(int **)(local_c + 0x3cc),L"SERINO",local_f4);
      uStack_38 = 0x1b1d0fe;
      piVar6 = (int *)TDataSet_FieldByName(piVar10,L"IZLEME_TIPI");
      uStack_38 = 0x1b1d103;
      uVar7 = (**(code **)(*piVar6 + 100))();
      local_24 = 0xd10f;
      uStack_22 = 0x1b1;
      cVar5 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar7);
      if ((cVar5 == '\x01') && (cVar4 == '\0')) {
LAB_01b1d13c:
        if (in_stack_00000024 != '\0') {
          local_24 = 0xd152;
          uStack_22 = 0x1b1;
          piVar6 = (int *)TDataSet_FieldByName(piVar10,L"IZLEME_TIPI");
          local_24 = 0xd157;
          uStack_22 = 0x1b1;
          uVar7 = (**(code **)(*piVar6 + 100))();
          local_24 = 0xd163;
          uStack_22 = 0x1b1;
          cVar4 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar7);
          if (cVar4 == '\x01') {
            if (*(int *)(PTR_DAT_026cee3c + 4) == 0) {
              if (*(int *)PTR_DAT_026cee3c != 0) {
LAB_01b1d17b:
                if (*(int *)(PTR_DAT_026cf100 + 4) == 0) {
                  if (*(int *)PTR_DAT_026cf100 != 0) {
LAB_01b1d18f:
                    uVar11 = (uint)(*(uint *)PTR_DAT_026cf100 < *(uint *)PTR_DAT_026cee3c);
                    if (*(int *)(PTR_DAT_026cf100 + 4) - *(int *)(PTR_DAT_026cee3c + 4) == uVar11) {
                      if (1 < *(uint *)PTR_DAT_026cf100 - *(int *)PTR_DAT_026cee3c) {
LAB_01b1d1b2:
                        puStack_20 = (undefined1 *)0x20;
                        uStack_28 = 0x1b1d1c4;
                        Genel__(&DAT_01b1d980,&local_f8);
                        uStack_28 = 0x1b1d1d8;
                        iVar9 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,local_f8,0);
                        if (iVar9 == 6) {
                          local_8[2] = 1;
                        }
                      }
                    }
                    else if (0 < (int)((*(int *)(PTR_DAT_026cf100 + 4) -
                                       *(int *)(PTR_DAT_026cee3c + 4)) - uVar11)) goto LAB_01b1d1b2;
                  }
                }
                else if (0 < *(int *)(PTR_DAT_026cf100 + 4)) goto LAB_01b1d18f;
              }
            }
            else if (0 < *(int *)(PTR_DAT_026cee3c + 4)) goto LAB_01b1d17b;
          }
        }
        local_24 = 0xd1ef;
        uStack_22 = 0x1b1;
        TDataSet_Edit(*(undefined4 *)(local_c + 0x3c8));
        **(undefined1 **)(local_c + 0x3e4) = 1;
        if (local_8[2] == '\0') {
          local_24 = 0xd275;
          uStack_22 = 0x1b1;
          piVar6 = (int *)TDataSet_FieldByName(piVar10,L"IZLEME_TIPI");
          local_24 = 0xd27a;
          uStack_22 = 0x1b1;
          uVar7 = (**(code **)(*piVar6 + 100))();
          local_24 = 0xd286;
          uStack_22 = 0x1b1;
          cVar4 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar7);
          if (cVar4 == '\x01') {
            local_24 = 0xd29d;
            uStack_22 = 0x1b1;
            piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
            local_24 = 0xd2a2;
            uStack_22 = 0x1b1;
            (**(code **)(*piVar6 + 0x5c))();
            dVar1 = (double)(fVar14 + (float10)1.0);
            uStack_28 = SUB84(dVar1,0);
            local_24 = (undefined2)((ulonglong)dVar1 >> 0x20);
            uStack_22 = (undefined2)((ulonglong)dVar1 >> 0x30);
            uStack_2c._0_2_ = 0xd2c2;
            uStack_2c._2_2_ = 0x1b1;
            piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
            uStack_2c._0_2_ = 0xd2ca;
            uStack_2c._2_2_ = 0x1b1;
            (**(code **)(*piVar6 + 0xcc))();
          }
          else {
            local_24 = 0xd2e2;
            uStack_22 = 0x1b1;
            piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
            local_24 = 0xd2e7;
            uStack_22 = 0x1b1;
            (**(code **)(*piVar6 + 0x5c))();
            dVar1 = (double)((float10)CONCAT28(uStack_1c,
                                               CONCAT44(puStack_20,CONCAT22(uStack_22,local_24))) +
                            fVar14);
            uStack_28 = SUB84(dVar1,0);
            local_24 = (undefined2)((ulonglong)dVar1 >> 0x20);
            uStack_22 = (undefined2)((ulonglong)dVar1 >> 0x30);
            uStack_2c._0_2_ = 0xd306;
            uStack_2c._2_2_ = 0x1b1;
            piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
            uStack_2c._0_2_ = 0xd30e;
            uStack_2c._2_2_ = 0x1b1;
            (**(code **)(*piVar6 + 0xcc))();
          }
        }
        else {
          local_24 = 0xd214;
          uStack_22 = 0x1b1;
          piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
          local_24 = 0xd219;
          uStack_22 = 0x1b1;
          (**(code **)(*piVar6 + 0x5c))();
          local_100 = *(uint *)PTR_DAT_026cf100 - *(int *)PTR_DAT_026cee3c;
          iStack_fc = (*(int *)(PTR_DAT_026cf100 + 4) - *(int *)(PTR_DAT_026cee3c + 4)) -
                      (uint)(*(uint *)PTR_DAT_026cf100 < *(uint *)PTR_DAT_026cee3c);
          dVar1 = (double)((float10)CONCAT44(iStack_fc,local_100) + fVar14);
          uStack_28 = SUB84(dVar1,0);
          local_24 = (undefined2)((ulonglong)dVar1 >> 0x20);
          uStack_22 = (undefined2)((ulonglong)dVar1 >> 0x30);
          uStack_2c._0_2_ = 0xd25c;
          uStack_2c._2_2_ = 0x1b1;
          piVar6 = (int *)TDataSet_FieldByName(*(undefined4 *)(local_c + 0x3c8),L"MIKTARI");
          uStack_2c._0_2_ = 0xd264;
          uStack_2c._2_2_ = 0x1b1;
          (**(code **)(*piVar6 + 0xcc))();
        }
      }
      else {
        local_24 = 0xd123;
        uStack_22 = 0x1b1;
        piVar6 = (int *)TDataSet_FieldByName(piVar10,L"IZLEME_TIPI");
        local_24 = 0xd128;
        uStack_22 = 0x1b1;
        uVar7 = (**(code **)(*piVar6 + 100))();
        local_24 = 0xd134;
        uStack_22 = 0x1b1;
        cVar4 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar7);
        if (cVar4 == '\x02') goto LAB_01b1d13c;
        local_24 = *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
        uStack_22 = 0;
        uStack_28 = 0;
        uStack_2c._0_2_ = 0xd333;
        uStack_2c._2_2_ = 0x1b1;
        Genel__(&DAT_01b1da68,&local_104);
        uStack_2c._0_2_ = 0xd347;
        uStack_2c._2_2_ = 0x1b1;
        TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,1,local_104);
      }
    }
    uStack_2c._0_2_ = 0xd45f;
    uStack_2c._2_2_ = 0x1b1;
    TAsGenelCmp_DsPost(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_c + 0x3c8));
  }
  uStack_2c = &local_10c;
  piStack_30 = (int *)0x1b1d470;
  piVar10 = (int *)TFields_GetField(piVar10[0xd],0);
  piStack_30 = (int *)0x1b1d475;
  auStack_a0[3] = (**(code **)(*piVar10 + 100))();
  local_90[0] = 0;
  uStack_2c = &local_110;
  piStack_30 = (int *)0x1b1d49a;
  TAsGenelCmp_SQLFiltreKodOlustur(*(undefined4 *)PTR_DAT_026cdad8,local_10,0);
  local_8c = local_110;
  local_88 = 0x11;
  piStack_30 = (undefined4 *)0x1b1d4c2;
  SysUtils_Format(L"SELECT * FROM SERI_NO WHERE BLSTKODU=%d AND SERINO%s AND ISLEM_TURU=1 ORDER BY BLKODU DESC"
               ,auStack_a0 + 3,1);
  uStack_2c._0_2_ = 0xd4dd;
  uStack_2c._2_2_ = 0x1b1;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(local_c + 0x3ac),local_10c);
  if (local_8[2] == '\0') {
    piStack_30 = (int *)0x1b1d4ee;
    uStack_2c = (undefined4 *)&stack0xfffffffc;
    K_SeriNoBulU_SeriNoAyir(PTR_DAT_026cee3c);
    piStack_30 = (int *)(uint)uStack_1c;
    local_34 = puStack_20;
    uStack_38 = CONCAT22(uStack_22,local_24);
    local_3c = 0x1b1d503;
    uStack_2c = (undefined4 *)&stack0xfffffffc;
    K_SeriNoBulU_SeriNoEkle(local_10);
  }
  else {
    iVar9 = *(int *)PTR_DAT_026cf100 - *(int *)PTR_DAT_026cee3c;
    if (0 < iVar9) {
      uVar11 = 1;
      do {
        local_24 = 0xbfff;
        uStack_22 = 0;
        uStack_28 = 0x80000000;
        uStack_2c._0_2_ = 0;
        uStack_2c._2_2_ = 0;
        local_34 = (undefined1 *)(uVar11 + *(int *)PTR_DAT_026cee3c);
        piStack_30 = (int *)(((int)uVar11 >> 0x1f) + *(int *)(PTR_DAT_026cee3c + 4) +
                            (uint)CARRY4(uVar11,*(uint *)PTR_DAT_026cee3c));
        uStack_38 = 0x1b1d548;
        puStack_20 = &stack0xfffffffc;
        SysUtils_IntToStr(&local_114);
        piStack_30 = (undefined4 *)0x1b1d553;
        K_SeriNoBulU_SeriNoEkle(local_114);
        uVar11 = uVar11 + 1;
        iVar9 = iVar9 + -1;
      } while (iVar9 != 0);
    }
    puVar2 = PTR_DAT_026cee3c;
    *(undefined4 *)PTR_DAT_026cee3c = 0;
    *(undefined4 *)(puVar2 + 4) = 0;
    uStack_2c._0_2_ = 0xd576;
    uStack_2c._2_2_ = 0x1b1;
    System__UStrAsg(PTR_DAT_026cf868,0);
  }
  if (*(char *)(local_c + 0x1ea) != '\0') {
    uStack_2c._0_2_ = 0xd593;
    uStack_2c._2_2_ = 0x1b1;
    cVar4 = (**(code **)(**(int **)(local_c + 0x3a4) + 0xec))();
    if (cVar4 != '\0') {
      uStack_2c._0_2_ = 0xd59f;
      uStack_2c._2_2_ = 0x1b1;
      TCustomForm_Close(local_c);
      goto LAB_01b1d61d;
    }
  }
  uStack_2c._0_2_ = 0xd5ab;
  uStack_2c._2_2_ = 0x1b1;
  TControl_SetText(0,0);
LAB_01b1d61d:
  puVar3 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_01b1d6bc;
  local_24 = 0xd63a;
  uStack_22 = 0x1b1;
  System__LStrArrayClr(local_120,8,puVar3);
  local_24 = 0xd645;
  uStack_22 = 0x1b1;
  System__LStrClr(&local_f8);
  local_24 = 0xd650;
  uStack_22 = 0x1b1;
  Variants__VarClr(local_f4);
  local_24 = 0xd660;
  uStack_22 = 0x1b1;
  System__LStrArrayClr(&local_e4,2);
  local_24 = 0xd66b;
  uStack_22 = 0x1b1;
  Variants__VarClr(local_dc);
  local_24 = 0xd676;
  uStack_22 = 0x1b1;
  System__LStrClr(&local_cc);
  local_24 = 0xd681;
  uStack_22 = 0x1b1;
  Variants__VarClr(local_c8);
  local_24 = 0xd691;
  uStack_22 = 0x1b1;
  System__LStrArrayClr(&local_b8,5);
  local_24 = 0xd69c;
  uStack_22 = 0x1b1;
  Variants__VarClr(&local_a4);
  local_24 = 0xd6a9;
  uStack_22 = 0x1b1;
  System__LStrArrayClr(&local_84,8);
  local_24 = 0xd6b1;
  uStack_22 = 0x1b1;
  System__LStrClr(&local_10);
  return;
}

