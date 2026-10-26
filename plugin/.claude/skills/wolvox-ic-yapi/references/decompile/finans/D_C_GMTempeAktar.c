// D_C_GMTempeAktar  entry=01bb95d4  body=1257 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x409a08  System.@UStrEqual
//   0x6163b0  DB.TDataSet.FieldByName
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x25f0e1c  DmGenelU.KurHesaplaCus
//   0x409764  System.@UStrCat3
//   0x197c450  GMGenelU.GMYevmiyeFisSil
//   0x19787f8  GMGenelU.GMTempTableBosalt
//   0x4092d4  System.@UStrLAsg
//   0x19788e0  GMGenelU.GMTempFisAktar
//   0x18379b4  WolvoxGenel.TERPGM.GetHrkDovizValue
//   0x1978c44  GMGenelU.GMTempHrkAktar
//   0x1979e44  GMGenelU.GMTempToSList
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1bb9b2c  "KPBDVZ"
//   0x1bb9be0  "BLKODU"
//   0x1bb9bfc  "CS_"
//   0x1bb9c2c  "OZEL_KODU"
//   0x1bb9c4c  "EVRAK_NO"



void D_C_GMTempeAktar(undefined4 param_1,undefined4 param_2,char param_3,int param_4,int param_5)

{
  char cVar1;
  int *piVar2;
  int iVar3;
  uint uVar4;
  undefined2 extraout_var;
  undefined2 extraout_var_00;
  undefined4 *puVar5;
  undefined4 *in_FS_OFFSET;
  bool bVar6;
  unkbyte10 in_ST0;
  float10 fVar7;
  float10 fVar8;
  unkbyte10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 fVar9;
  float10 in_ST4;
  unkbyte10 in_ST5;
  unkbyte10 in_ST6;
  float10 in_ST7;
  undefined8 uVar10;
  undefined2 uVar11;
  undefined4 uVar12;
  undefined4 uVar13;
  undefined4 uVar14;
  undefined4 uVar15;
  undefined4 uVar16;
  undefined4 uVar17;
  undefined4 uVar18;
  undefined4 uVar19;
  undefined *puVar20;
  undefined2 uVar21;
  undefined1 *puVar22;
  undefined4 uStack_70;
  undefined *puStack_6c;
  undefined4 uStack_68;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined4 uStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined8 uStack_3c;
  undefined1 auStack_34 [8];
  ushort uStack_2c;
  undefined1 auStack_24 [8];
  ushort uStack_1c;
  char cStack_19;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uStack_58 = 0;
  uStack_54 = 0;
  uStack_48 = 0;
  uStack_50 = 0;
  uStack_4c = 0;
  uStack_40 = 0;
  uStack_44 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_68._0_2_ = 0x9611;
  uStack_68._2_2_ = 0x1bb;
  cStack_19 = param_3;
  uStack_18 = param_2;
  uStack_8 = param_1;
  System__LStrAddRef(param_1);
  puVar5 = (undefined4 *)(param_5 + -4);
  bVar6 = true;
  puStack_6c = &UNK_01bb9abd;
  uStack_70 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_70;
  uStack_68 = &stack0xfffffffc;
  System__UStrEqual(*(undefined4 *)(param_5 + -0x2c),*(undefined4 *)(param_5 + -0x30));
  puVar22 = uStack_68;
  if (!bVar6) {
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"EVRAK_DURUMU");
    iVar3 = (**(code **)(*piVar2 + 100))();
    if ((((iVar3 == 0xd) || (iVar3 == 0x17)) || (iVar3 == 0x21)) || (iVar3 == 0x2b)) {
      piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"KALAN_TUTAR");
      fVar8 = in_ST2;
      in_ST2 = in_ST3;
      in_ST3 = in_ST4;
      (**(code **)(*piVar2 + 0x5c))();
      fVar9 = in_ST7;
      _auStack_24 = in_ST0;
      piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"KALAN_TUTAR");
      (**(code **)(*piVar2 + 0x5c))();
      fVar7 = (float10)*(short *)PTR_DAT_026d0dd4;
      uStack_70 = SUB104(fVar7,0);
      puStack_6c = (undefined *)((unkuint10)fVar7 >> 0x20);
      uStack_68._0_2_ = (undefined2)((unkuint10)fVar7 >> 0x40);
      _auStack_34 = in_ST1;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
      puVar22 = (undefined1 *)CONCAT22(uStack_68._2_2_,(undefined2)uStack_68);
      if (fVar8 == (float10)0.0) goto LAB_01bb9a95;
      cVar1 = AnaFormU_DovizKullan();
      if (cVar1 != '\0') {
        piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9b2c);
        iVar3 = (**(code **)(*piVar2 + 100))();
        if (iVar3 == 0) {
          puVar22 = auStack_24;
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_ALIS");
          (**(code **)(*piVar2 + 0x5c))();
          uVar15 = SUB104(in_ST2,0);
          uVar16 = (undefined4)((unkuint10)in_ST2 >> 0x20);
          uVar21 = (undefined2)((unkuint10)in_ST2 >> 0x40);
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_SATIS");
          in_ST2 = in_ST7;
          (**(code **)(*piVar2 + 0x5c))();
          uVar13 = SUB104(in_ST3,0);
          uVar14 = (undefined4)((unkuint10)in_ST3 >> 0x20);
          uVar11 = (undefined2)((unkuint10)in_ST3 >> 0x40);
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_HES_ISLE");
          iVar3 = (**(code **)(*piVar2 + 100))();
          uVar12 = CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0);
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9b2c);
          iVar3 = (**(code **)(*piVar2 + 100))();
          DmGenelU_KurHesaplaCus(CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0),uVar12,auStack_24,
                       uVar13,uVar14,uVar11,uVar15,uVar16,uVar21,puVar22);
          puVar22 = auStack_34;
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_ALIS");
          in_ST3 = fVar9;
          (**(code **)(*piVar2 + 0x5c))();
          uVar15 = (undefined4)in_ST5;
          uVar16 = (undefined4)((unkuint10)in_ST5 >> 0x20);
          uVar21 = (undefined2)((unkuint10)in_ST5 >> 0x40);
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_SATIS");
          (**(code **)(*piVar2 + 0x5c))();
          uVar13 = (undefined4)in_ST6;
          uVar14 = (undefined4)((unkuint10)in_ST6 >> 0x20);
          uVar11 = (undefined2)((unkuint10)in_ST6 >> 0x40);
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_HES_ISLE");
          iVar3 = (**(code **)(*piVar2 + 100))();
          uVar12 = CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0);
          piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9b2c);
          iVar3 = (**(code **)(*piVar2 + 100))();
          DmGenelU_KurHesaplaCus(CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0),uVar12,auStack_34,
                       uVar13,uVar14,uVar11,uVar15,uVar16,uVar21,puVar22);
        }
      }
    }
    else {
      piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"KPB_TUTARI");
      (**(code **)(*piVar2 + 0x5c))();
      _auStack_24 = in_ST0;
      piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"KPB_TUTARI");
      (**(code **)(*piVar2 + 0x5c))();
      _auStack_34 = in_ST1;
    }
    (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
    if (cStack_19 != '\0') {
      piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_5 + -0x24),&UNK_01bb9be0);
      (**(code **)(*piVar2 + 0x74))(piVar2,&uStack_44);
      System__UStrCat3(&uStack_40,&UNK_01bb9bfc,uStack_44);
      GMGenelU_GMYevmiyeFisSil(1,uStack_40);
    }
    GMGenelU_GMTempTableBosalt();
    piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_5 + -0x24),L"TARIHI");
    (**(code **)(*piVar2 + 0x54))();
    uStack_3c = (double)in_ST2;
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9c2c);
    (**(code **)(*piVar2 + 0x74))(piVar2,&uStack_14);
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9c4c);
    (**(code **)(*piVar2 + 0x74))(piVar2,&uStack_10);
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"EVRAK_TURU");
    iVar3 = (**(code **)(*piVar2 + 100))();
    if ((iVar3 == 1) || (iVar3 == 3)) {
      bVar6 = true;
    }
    else {
      bVar6 = false;
    }
    if (bVar6) {
      System__UStrLAsg(&uStack_c,L"other");
    }
    else {
      System__UStrLAsg(&uStack_c,L"voucher");
    }
    uVar11 = SUB82(uStack_3c,0);
    puVar20 = &UNK_01bb9cc4;
    uVar12 = uStack_8;
    uVar13 = uStack_3c._4_4_;
    piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_5 + -0x24),&UNK_01bb9be0);
    (**(code **)(*piVar2 + 0x74))(piVar2,&uStack_4c,*piVar2,puVar20,uVar12,uVar11,uVar13);
    System__UStrCat3(&uStack_48,&UNK_01bb9bfc,uStack_4c);
    System__UStrCat3(&uStack_50,L"belgeTuru=",uStack_c,0,0,0,(short)uStack_48);
    GMGenelU_GMTempFisAktar(uStack_18,uStack_14,uStack_10,uStack_50);
    uVar4 = (uint)uStack_1c;
    uVar19 = 0;
    uVar18 = 0;
    uVar17 = 0;
    uVar16 = 0;
    uVar15 = 0;
    uVar14 = 0;
    uVar13 = 0;
    uVar12 = 0;
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_BIRIMI");
    (**(code **)(*piVar2 + 0x74))
              (piVar2,&uStack_54,*piVar2,uVar12,uVar13,uVar14,uVar15,uVar16,uVar17,uVar18,uVar19,
               auStack_24._0_4_,auStack_24._4_4_,uVar4);
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_TUTARI");
    (**(code **)(*piVar2 + 0x5c))();
    uVar10 = SUB108(in_ST3,0);
    uVar11 = (undefined2)((unkuint10)in_ST3 >> 0x40);
    uVar15 = 0;
    uVar14 = 0;
    uVar13 = 0;
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9b2c);
    iVar3 = (**(code **)(*piVar2 + 100))();
    uVar12 = CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0);
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9b2c);
    iVar3 = (**(code **)(*piVar2 + 100))();
    uVar12 = TERPGM_GetHrkDovizValue(&LAB_0180c994,iVar3 == 0,uVar12,uVar13,uVar14,uVar15,uVar10,uVar11);
    GMGenelU_GMTempHrkAktar(*(undefined4 *)(param_5 + -0x2c),0,CONCAT22(extraout_var,1),0,1,0,0,0,0,1,0,0,0,
                 uVar12);
    uVar19 = 0;
    uVar18 = 0;
    uVar17 = 0;
    uVar4 = (uint)uStack_2c;
    uVar16 = 0;
    uVar15 = 0;
    uVar14 = 0;
    uVar13 = 0;
    uVar12 = 0;
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_BIRIMI");
    (**(code **)(*piVar2 + 0x74))
              (piVar2,&uStack_58,*piVar2,uVar12,uVar13,uVar14,uVar15,uVar16,auStack_34._0_4_,
               auStack_34._4_4_,uVar4,uVar17,uVar18,uVar19);
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,L"DOVIZ_TUTARI");
    (**(code **)(*piVar2 + 0x5c))();
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9b2c);
    (**(code **)(*piVar2 + 100))();
    piVar2 = (int *)TDataSet_FieldByName(*puVar5,&UNK_01bb9b2c);
    iVar3 = (**(code **)(*piVar2 + 100))();
    uVar12 = uStack_48;
    uStack_48 = 0x1bb9a52;
    uStack_48 = TERPGM_GetHrkDovizValue(&LAB_0180c994,iVar3 == 0,uVar12);
    uStack_4c = 0;
    uStack_50 = 0;
    uStack_54 = 0;
    uStack_58 = 1;
    uStack_68._0_2_ = 0;
    uStack_68._2_2_ = 0;
    puStack_6c = (undefined *)0x1;
    uStack_70 = 0;
    GMGenelU_GMTempHrkAktar(*(undefined4 *)(param_5 + -0x30),0,CONCAT22(extraout_var_00,2));
    GMGenelU_GMTempToSList();
    puVar22 = (undefined1 *)CONCAT22(uStack_68._2_2_,(undefined2)uStack_68);
    if (param_4 != 0) {
      (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x40))
                (*(int **)(*(int *)PTR_DAT_026cf018 + 0x274),param_4);
      puVar22 = (undefined1 *)CONCAT22(uStack_68._2_2_,(undefined2)uStack_68);
    }
  }
LAB_01bb9a95:
  *in_FS_OFFSET = uStack_70;
  uStack_68._0_2_ = 0x9ac4;
  uStack_68._2_2_ = 0x1bb;
  puStack_6c = (undefined *)0x1bb9aaf;
  System__LStrArrayClr(&uStack_58,7,puVar22);
  puStack_6c = (undefined *)0x1bb9abc;
  System__LStrArrayClr(&uStack_14,4);
  return;
}

