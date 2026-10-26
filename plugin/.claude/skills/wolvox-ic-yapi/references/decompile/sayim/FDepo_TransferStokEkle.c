// FDepo_TransferStokEkle  entry=0222cf08  body=2930 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x24ed69c  Genel._
//   0x17af43c  AsGenelU.TAsGenelCmp.MesajBilgiExitF
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409764  System.@UStrCat3
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x616438  DB.TDataSet.FindField
//   0x41c2c0  SysUtils.Trim
//   0x4fbf90  Controls.TControl.GetText
//   0x603cf4  DB.TDefCollection.IndexOf
//   0x43a5cc  Variants.@VarFromUStr
//   0x43d5f8  Variants.VarArrayOf
//   0x617e34  DB.TDataSet.Append
//   0x617ce8  DB.TDataSet.Edit
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x179a500  AsGenelU.TAsGenelCmp.DetayDsTemizle
//   0x2548f68  VaryantLibU.VrFaturaVaryantSil
//   0x4163ac  Math.IfThen
//   0x4094d4  System.@LStrFromUStr
//   0x1e6274c  D_StokU.TD_Stok.BirimleriAktarToDs
//   0x2231258  F_DepoEnvanteriU.TF_DepoEnvanteriF.BirimleriYukle
//   0x22315c0  F_DepoEnvanteriU.TF_DepoEnvanteriF.Transfer_TMIKTARChange
//   0x2231338  F_DepoEnvanteriU.TF_DepoEnvanteriF.Transfer_TBIRIMI_2Change
//   0x2235280  F_DepoEnvanteriU.TF_DepoEnvanteriF.StokGMHesapKoduAktar
//   0x406a0c  System.TObject.Free
//   0x22358c0  F_DepoEnvanteriU.TF_DepoEnvanteriF.VaryantSecExecute
//   0x43a3dc  Variants.@VarFromInt64
//   0x617d7c  DB.TDataSet.Insert
//   0x1813724  WolvoxGenel.TSeriLot.GetIzlemeTipi
//   0x40a20c  System.@FinalizeArray
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x222db28  "BLKODU"
//   0x222dc40  "STOKKODU"
//   0x222dd58  "BARKODU"



void FDepo_TransferStokEkle
               (int param_1,int param_2,undefined4 param_3,char param_4,int param_5,
               undefined4 param_6,float10 param_7)

{
  uint uVar1;
  char cVar2;
  int iVar3;
  int *piVar4;
  int iVar5;
  undefined4 uVar6;
  int extraout_EDX;
  int extraout_EDX_00;
  int extraout_EDX_01;
  undefined4 extraout_EDX_02;
  undefined4 extraout_EDX_03;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  int *in_FS_OFFSET;
  byte bVar7;
  float10 in_ST0;
  float10 fVar8;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  undefined4 auStack_19f4 [1543];
  undefined1 auStack_1d8 [16];
  int iStack_1c8;
  undefined4 uStack_1c4;
  undefined4 uStack_1c0;
  undefined4 uStack_1bc;
  undefined1 auStack_1b8 [16];
  undefined4 uStack_1a8;
  int iStack_1a4;
  undefined4 uStack_1a0;
  undefined4 uStack_19c;
  undefined4 uStack_198;
  undefined4 uStack_194;
  undefined4 uStack_190;
  undefined4 uStack_18c;
  undefined4 uStack_188;
  undefined4 uStack_184;
  undefined4 uStack_180;
  undefined4 auStack_17c [7];
  undefined4 auStack_160 [4];
  undefined4 uStack_150;
  undefined4 uStack_14c;
  undefined4 auStack_148 [7];
  undefined4 uStack_12c;
  undefined4 uStack_11c;
  undefined4 uStack_10c;
  undefined1 auStack_fc [16];
  undefined4 uStack_ec;
  undefined4 auStack_e8 [7];
  undefined4 uStack_cc;
  undefined4 uStack_c8;
  undefined4 auStack_c4 [7];
  undefined4 uStack_a8;
  undefined4 uStack_a4;
  undefined4 auStack_a0 [7];
  undefined4 uStack_84;
  undefined4 uStack_74;
  undefined4 uStack_64;
  undefined4 uStack_58;
  undefined8 uStack_54;
  undefined4 auStack_4c [2];
  undefined8 uStack_44;
  undefined8 uStack_3c;
  undefined8 uStack_34;
  uint uStack_2c;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  bVar7 = 0;
  iStack_8 = 0x42;
  do {
    uStack_c = 0;
    iStack_8 = iStack_8 + -1;
  } while (iStack_8 != 0);
  LOCK();
  UNLOCK();
  puStack_20 = (undefined1 *)0x222cf2d;
  System__LStrAddRef(param_6);
  puStack_20 = (undefined1 *)0x222cf35;
  System__LStrAddRef(param_5);
  puStack_24 = &UNK_0222da7a;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  if (param_7 == (float10)0.0) goto LAB_0222d95d;
  uStack_2c = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  uStack_34._4_4_ = *(undefined4 *)(param_1 + 0x438);
  uStack_34._0_4_ = 0x222cf76;
  puStack_20 = &stack0xfffffffc;
  Genel__(L"Kaynak depoyu belirleyiniz.",&stack0xffffffe8);
  uStack_34 = (double)CONCAT44(uStack_34._4_4_,unaff_ESI);
  uStack_3c = (double)CONCAT44(0x222cf88,(undefined4)uStack_3c);
  iVar3 = (**(code **)(**(int **)(param_1 + 0x438) + 0xec))();
  uVar1 = uStack_2c;
  uStack_2c = 0x222cf99;
  cVar2 = TAsGenelCmp_MesajBilgiExitF(*(undefined4 *)PTR_DAT_026cdad8,iVar3 == -1,uVar1);
  if (cVar2 == '\0') goto LAB_0222d95d;
  uStack_2c = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  uStack_34._4_4_ = *(undefined4 *)(param_1 + 0x440);
  uStack_34._0_4_ = 0x222cfc1;
  Genel__(L"Hedef depoyu belirleyiniz.",&stack0xffffffe4);
  uStack_34 = (double)CONCAT44(uStack_34._4_4_,unaff_EDI);
  uStack_3c = (double)CONCAT44(0x222cfd3,(undefined4)uStack_3c);
  iVar3 = (**(code **)(**(int **)(param_1 + 0x440) + 0xec))();
  uVar1 = uStack_2c;
  uStack_2c = 0x222cfe4;
  cVar2 = TAsGenelCmp_MesajBilgiExitF(*(undefined4 *)PTR_DAT_026cdad8,iVar3 == -1,uVar1);
  if (cVar2 == '\0') goto LAB_0222d95d;
  iVar3 = *(int *)(param_1 + 0x414);
  if (param_2 != iVar3) {
    uStack_2c = 0x222d002;
    piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_0222db28);
    uStack_2c = 0x222d00a;
    (**(code **)(*piVar4 + 0x74))(piVar4,&puStack_24);
    uStack_2c = 0x222d01a;
    System__UStrCat3(&puStack_20,L"SELECT * FROM STOK WHERE BLKODU=",puStack_24);
    uStack_2c = 0x222d02b;
    TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,iVar3,puStack_20);
  }
  uStack_2c = 0x222d03b;
  iVar3 = TDataSet_FindField(*(undefined4 *)(param_1 + 0x414),L"BIRIMI_BARKOD");
  if (iVar3 == 0) {
LAB_0222d082:
    uStack_2c = 0x222d092;
    iVar3 = TDataSet_FindField(*(undefined4 *)(param_1 + 0x414),L"BIRIMI_2");
    if (iVar3 != 0) {
      uStack_2c = 0x222d0a6;
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x414),L"BIRIMI_2");
      uStack_2c = 0x222d0ae;
      (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_34);
      uStack_2c = 0x222d0b9;
      SysUtils_Trim((int)uStack_34,(int)&uStack_34 + 4);
      if (uStack_34._4_4_ != 0) {
        uStack_2c = 0x222d0cf;
        piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x414),L"BIRIMI_2");
        uStack_2c = 0x222d0d7;
        (**(code **)(*piVar4 + 0x74))(piVar4,&iStack_8);
        goto LAB_0222d0f1;
      }
    }
    uStack_2c = 0x222d0e9;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x414),L"BIRIMI");
    uStack_2c = 0x222d0f1;
    (**(code **)(*piVar4 + 0x74))(piVar4,&iStack_8);
  }
  else {
    uStack_2c = 0x222d04f;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x414),L"BIRIMI_BARKOD");
    uStack_2c = 0x222d057;
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_2c);
    uVar1 = uStack_2c;
    uStack_2c = 0x222d062;
    SysUtils_Trim(uVar1,&iStack_28);
    if (iStack_28 == 0) goto LAB_0222d082;
    uStack_2c = 0x222d078;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x414),L"BIRIMI_BARKOD");
    uStack_2c = 0x222d080;
    (**(code **)(*piVar4 + 0x74))(piVar4,&iStack_8);
  }
LAB_0222d0f1:
  if (*(char *)((int)*(int **)(param_1 + 0x880) + 0x59) != '\0') {
    uStack_2c = 0x222d107;
    cVar2 = (**(code **)(**(int **)(param_1 + 0x880) + 0xec))();
    if (cVar2 != '\0') {
      uStack_2c = 0x222d117;
      iVar3 = TDataSet_FindField(param_2,L"VARYANT_KODU");
      if (iVar3 != 0) {
        uStack_2c = 0x222d127;
        piVar4 = (int *)TDataSet_FieldByName(param_2,L"VARYANT_KODU");
        uStack_2c = 0x222d12f;
        (**(code **)(*piVar4 + 0x74))(piVar4,&param_5);
      }
    }
  }
  uStack_2c = 0x222d13d;
  TControl_GetText(*(undefined4 *)(param_1 + 0x438),&uStack_c);
  uStack_2c = 0x222d14b;
  TControl_GetText(*(undefined4 *)(param_1 + 0x440),&uStack_10);
  uStack_2c = 0x222d158;
  iVar3 = TDefCollection_IndexOf(*(undefined4 *)(param_2 + 0x3c),L"DEPOADI");
  if (iVar3 != -1) {
    uStack_2c = 0x222d167;
    piVar4 = (int *)TDataSet_FieldByName(param_2,L"DEPOADI");
    uStack_2c = 0x222d16f;
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_c);
  }
  if (*(char *)(*(int *)(param_1 + 0x880) + 0x59) == '\0') {
LAB_0222d291:
    uStack_2c = 0;
    uStack_34 = (double)CONCAT44(0x222d2a5,(int)uStack_34);
    piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_0222dc40);
    uStack_34 = (double)CONCAT44(0x222d2b0,(int)uStack_34);
    (**(code **)(*piVar4 + 0x74))(piVar4,auStack_17c + 0xb);
    uStack_34 = (double)CONCAT44(0x222d2c1,(int)uStack_34);
    Variants__VarFromUStr(auStack_17c + 0xc,uStack_150);
    uStack_34._4_4_ = param_1;
    auStack_148[3] = uStack_14c;
    auStack_148[(uint)bVar7 * -2 + 4] = auStack_148[(uint)bVar7 * -2];
    iVar3 = uStack_34._4_4_;
    auStack_148[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 5] =
         auStack_148[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (auStack_148 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 5)[(uint)bVar7 * -2 + 1] =
         (auStack_148 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d2e1,(int)uStack_34);
    Variants__VarFromUStr(auStack_17c + 7,iStack_8);
    uStack_34._4_4_ = iVar3;
    uStack_12c = auStack_160[0];
    auStack_148[(uint)bVar7 * -2 + 8] = auStack_17c[(uint)bVar7 * -2 + 8];
    iVar3 = uStack_34._4_4_;
    auStack_148[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 9] =
         auStack_17c[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 9];
    (auStack_148 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 9)[(uint)bVar7 * -2 + 1] =
         (auStack_17c + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 9)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d301,(int)uStack_34);
    Variants__VarFromUStr(auStack_17c + 3,uStack_c);
    uStack_34._4_4_ = iVar3;
    uStack_11c = auStack_17c[3];
    auStack_148[(uint)bVar7 * -2 + 0xc] = auStack_17c[(uint)bVar7 * -2 + 4];
    iVar3 = uStack_34._4_4_;
    auStack_148[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0xd] =
         auStack_17c[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 5];
    (auStack_148 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0xd)[(uint)bVar7 * -2 + 1] =
         (auStack_17c + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 5)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d321,(int)uStack_34);
    Variants__VarFromUStr(&uStack_180,uStack_10);
    uStack_34._4_4_ = iVar3;
    uStack_10c = uStack_180;
    auStack_148[(uint)bVar7 * -2 + 0x10] = auStack_17c[(uint)bVar7 * -2];
    iVar3 = uStack_34._4_4_;
    auStack_148[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x11] =
         auStack_17c[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (auStack_148 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x11)[(uint)bVar7 * -2 + 1] =
         (auStack_17c + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d349,(int)uStack_34);
    Variants_VarArrayOf(auStack_148 + 3,3,auStack_fc);
    uStack_34 = (double)CONCAT44(0x222d362,(int)uStack_34);
    cVar2 = (**(code **)(**(int **)(iVar3 + 0x46c) + 0x298))
                      (*(int **)(iVar3 + 0x46c),L"STOKKODU;BIRIMI_2;DEPO_KAYNAK;DEPO_HEDEF",
                       auStack_fc);
  }
  else {
    uStack_2c = 0x222d18b;
    iVar3 = TDataSet_FindField(param_2,L"VARYANT_KODU");
    if (iVar3 == 0) goto LAB_0222d291;
    uStack_2c = 0;
    uStack_34 = (double)CONCAT44(0x222d1a7,(int)uStack_34);
    piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_0222dc40);
    uStack_34 = (double)CONCAT44(0x222d1b2,(int)uStack_34);
    (**(code **)(*piVar4 + 0x74))(piVar4,auStack_c4 + 7);
    uStack_34 = (double)CONCAT44(0x222d1c3,(int)uStack_34);
    Variants__VarFromUStr(auStack_c4 + 8,uStack_a8);
    uStack_34._4_4_ = param_1;
    auStack_a0[3] = uStack_a4;
    auStack_a0[(uint)bVar7 * -2 + 4] = auStack_a0[(uint)bVar7 * -2];
    iVar3 = uStack_34._4_4_;
    auStack_a0[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 5] =
         auStack_a0[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (auStack_a0 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 5)[(uint)bVar7 * -2 + 1] =
         (auStack_a0 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d1e3,(int)uStack_34);
    Variants__VarFromUStr(auStack_c4 + 3,iStack_8);
    uStack_34._4_4_ = iVar3;
    uStack_84 = auStack_c4[3];
    auStack_a0[(uint)bVar7 * -2 + 8] = auStack_c4[(uint)bVar7 * -2 + 4];
    iVar3 = uStack_34._4_4_;
    auStack_a0[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 9] =
         auStack_c4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 5];
    (auStack_a0 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 9)[(uint)bVar7 * -2 + 1] =
         (auStack_c4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 5)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d1fe,(int)uStack_34);
    piVar4 = (int *)TDataSet_FieldByName(param_2,L"VARYANT_KODU");
    uStack_34 = (double)CONCAT44(0x222d209,(int)uStack_34);
    (**(code **)(*piVar4 + 0x74))(piVar4,auStack_e8 + 7);
    uStack_34 = (double)CONCAT44(0x222d21a,(int)uStack_34);
    Variants__VarFromUStr(auStack_e8 + 8,uStack_cc);
    uStack_34._4_4_ = iVar3;
    uStack_74 = uStack_c8;
    auStack_a0[(uint)bVar7 * -2 + 0xc] = auStack_c4[(uint)bVar7 * -2];
    iVar3 = uStack_34._4_4_;
    auStack_a0[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0xd] =
         auStack_c4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (auStack_a0 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0xd)[(uint)bVar7 * -2 + 1] =
         (auStack_c4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d237,(int)uStack_34);
    Variants__VarFromUStr(auStack_e8 + 3,uStack_c);
    uStack_34._4_4_ = iVar3;
    uStack_64 = auStack_e8[3];
    auStack_a0[(uint)bVar7 * -2 + 0x10] = auStack_e8[(uint)bVar7 * -2 + 4];
    iVar3 = uStack_34._4_4_;
    auStack_a0[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x11] =
         auStack_e8[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 5];
    (auStack_a0 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x11)[(uint)bVar7 * -2 + 1] =
         (auStack_e8 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 5)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d254,(int)uStack_34);
    Variants__VarFromUStr(&uStack_ec,uStack_10);
    uStack_34._4_4_ = iVar3;
    uStack_54 = (double)CONCAT44(uStack_54._4_4_,uStack_ec);
    *(undefined4 *)((int)&uStack_54 + (uint)bVar7 * -8 + 4) = auStack_e8[(uint)bVar7 * -2];
    iVar3 = uStack_34._4_4_;
    auStack_4c[(uint)bVar7 * -2 + (uint)bVar7 * -2] =
         auStack_e8[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 1];
    (auStack_4c + (uint)bVar7 * -2 + (uint)bVar7 * -2)[(uint)bVar7 * -2 + 1] =
         (auStack_e8 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 1)[(uint)bVar7 * -2 + 1];
    uStack_34 = (double)CONCAT44(0x222d276,(int)uStack_34);
    Variants_VarArrayOf(auStack_a0 + 3,4,&uStack_44);
    uStack_34 = (double)CONCAT44(0x222d28c,(int)uStack_34);
    cVar2 = (**(code **)(**(int **)(iVar3 + 0x46c) + 0x298))
                      (*(int **)(iVar3 + 0x46c),
                       L"STOKKODU;BIRIMI_2;VARYANT_KODU;DEPO_KAYNAK;DEPO_HEDEF",&uStack_44);
  }
  if (cVar2 == '\0') {
    uStack_34 = (double)CONCAT44(0x222d371,(int)uStack_34);
    TDataSet_Append(*(undefined4 *)(iVar3 + 0x46c));
  }
  else {
    uStack_34 = (double)CONCAT44(0x222d37e,(int)uStack_34);
    TDataSet_Edit(*(undefined4 *)(iVar3 + 0x46c));
  }
  uStack_34._4_4_ = 0x222d389;
  iVar5 = (**(code **)(**(int **)(iVar3 + 0x728) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar5 != 0) {
LAB_0222d397:
      uStack_34 = (double)CONCAT44(0x222d3a3,(int)uStack_34);
      piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_0222db28);
      uStack_34 = (double)CONCAT44(0x222d3a8,(int)uStack_34);
      uStack_34._0_4_ = (**(code **)(*piVar4 + 0x68))();
      uStack_3c = (double)CONCAT44(0x222d3b5,(undefined4)uStack_3c);
      uStack_34._4_4_ = extraout_EDX_00;
      iVar5 = (**(code **)(**(int **)(iVar3 + 0x728) + 0x68))();
      if (extraout_EDX_01 != uStack_34._4_4_ || iVar5 != (int)uStack_34) {
        uStack_34 = (double)CONCAT44(0x222d3d3,(int)uStack_34);
        cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
        if (cVar2 != '\0') {
          uStack_34 = (double)CONCAT44(0x222d3eb,(int)uStack_34);
          TAsGenelCmp_DetayDsTemizle(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iVar3 + 0x6fc),1);
        }
        uStack_34._4_4_ = 0x222d3f6;
        VaryantLibU_VrFaturaVaryantSil(*(undefined4 *)(iVar3 + 0x46c));
      }
    }
  }
  else if (0 < extraout_EDX) goto LAB_0222d397;
  uStack_34 = (double)CONCAT44(0x222d402,(int)uStack_34);
  piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_0222db28);
  uStack_34 = (double)CONCAT44(0x222d407,(int)uStack_34);
  uVar6 = (**(code **)(*piVar4 + 0x68))();
  uStack_34 = (double)CONCAT44(extraout_EDX_02,uVar6);
  uStack_3c = (double)CONCAT44(0x222d417,(undefined4)uStack_3c);
  (**(code **)(**(int **)(iVar3 + 0x498) + 0xd8))();
  uStack_3c = (double)CONCAT44(0x222d423,(undefined4)uStack_3c);
  piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_0222dc40);
  uStack_3c = (double)CONCAT44(0x222d42e,(undefined4)uStack_3c);
  (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_184);
  uStack_3c = (double)CONCAT44(0x222d442,(undefined4)uStack_3c);
  (**(code **)(**(int **)(iVar3 + 0x470) + 0xe4))(*(int **)(iVar3 + 0x470),uStack_184);
  uStack_3c = (double)CONCAT44(0x222d44e,(undefined4)uStack_3c);
  piVar4 = (int *)TDataSet_FieldByName(param_2,L"STOK_ADI");
  uStack_3c = (double)CONCAT44(0x222d459,(undefined4)uStack_3c);
  (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_188);
  uStack_3c = (double)CONCAT44(0x222d46d,(undefined4)uStack_3c);
  (**(code **)(**(int **)(iVar3 + 0x474) + 0xe4))(*(int **)(iVar3 + 0x474),uStack_188);
  uStack_3c = (double)CONCAT44(0x222d479,(undefined4)uStack_3c);
  piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_0222dd58);
  uStack_3c = (double)CONCAT44(0x222d484,(undefined4)uStack_3c);
  (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_18c);
  uStack_3c = (double)CONCAT44(0x222d498,(undefined4)uStack_3c);
  (**(code **)(**(int **)(iVar3 + 0x738) + 0xe4))(*(int **)(iVar3 + 0x738),uStack_18c);
  if (param_4 == '\0') {
    uStack_3c = 0.0;
    piVar4 = *(int **)(iVar3 + 0x4e8);
    uStack_44 = (double)CONCAT44(0x222d4f4,(undefined4)uStack_44);
    (**(code **)(*piVar4 + 0x5c))();
    uStack_44 = (double)in_ST0;
    auStack_4c[1] = 0x222d510;
    Math_IfThen(CONCAT31((int3)((uint)*(int *)(iVar3 + 0x46c) >> 8),
                          *(char *)(*(int *)(iVar3 + 0x46c) + 0xa1) == '\x03'));
    uStack_3c = (double)(param_7 + in_ST1);
    uStack_44 = (double)CONCAT44(0x222d526,(undefined4)uStack_44);
    (**(code **)(*piVar4 + 0xcc))();
  }
  else {
    uStack_3c = 0.0;
    piVar4 = *(int **)(iVar3 + 0x480);
    uStack_44 = (double)CONCAT44(0x222d4af,(undefined4)uStack_44);
    (**(code **)(*piVar4 + 0x5c))();
    uStack_44 = (double)in_ST0;
    auStack_4c[1] = 0x222d4cb;
    Math_IfThen(CONCAT31((int3)((uint)*(int *)(iVar3 + 0x46c) >> 8),
                          *(char *)(*(int *)(iVar3 + 0x46c) + 0xa1) == '\x03'));
    uStack_3c = (double)(param_7 + in_ST1);
    uStack_44 = (double)CONCAT44(0x222d4e1,(undefined4)uStack_44);
    (**(code **)(*piVar4 + 0xcc))();
  }
  uStack_44 = (double)CONCAT44(0x222d532,(undefined4)uStack_44);
  piVar4 = (int *)TDataSet_FieldByName(param_2,L"BIRIM_AGIRLIK_BRUT");
  uStack_44 = (double)CONCAT44(0x222d537,(undefined4)uStack_44);
  (**(code **)(*piVar4 + 0x5c))();
  uStack_44 = (double)in_ST2;
  auStack_4c[1] = 0x222d54c;
  (**(code **)(**(int **)(iVar3 + 0x75c) + 0xcc))();
  auStack_4c[1] = 0x222d559;
  iVar5 = TDefCollection_IndexOf(*(undefined4 *)(param_2 + 0x3c),L"DEPOADI");
  if (iVar5 != -1) {
    auStack_4c[1] = 0x222d568;
    piVar4 = (int *)TDataSet_FieldByName(param_2,L"DEPOADI");
    auStack_4c[1] = 0x222d573;
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_190);
    auStack_4c[1] = 0x222d587;
    (**(code **)(**(int **)(iVar3 + 0x478) + 0xe4))(*(int **)(iVar3 + 0x478),uStack_190);
  }
  auStack_4c[1] = 0x222d597;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(iVar3 + 0x414),L"BIRIMI");
  auStack_4c[1] = 0x222d5a2;
  (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_194);
  auStack_4c[1] = 0x222d5b6;
  (**(code **)(**(int **)(iVar3 + 0x4dc) + 0xe4))(*(int **)(iVar3 + 0x4dc),uStack_194);
  auStack_4c[1] = 0x222d5c7;
  (**(code **)(**(int **)(iVar3 + 0x4e0) + 0xe4))(*(int **)(iVar3 + 0x4e0),iStack_8);
  auStack_4c[1] = 0x222d5d7;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(iVar3 + 0x414),L"SERINO_KULLAN");
  auStack_4c[1] = 0x222d5dc;
  uVar6 = (**(code **)(*piVar4 + 100))();
  auStack_4c[1] = 0x222d5ec;
  (**(code **)(**(int **)(iVar3 + 0x71c) + 0xd4))(*(int **)(iVar3 + 0x71c),uVar6);
  auStack_4c[1] = 0x222d5fc;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(iVar3 + 0x414),L"SERILOT_MALIYET_ESLESTIR");
  auStack_4c[1] = 0x222d601;
  uVar6 = (**(code **)(*piVar4 + 100))();
  auStack_4c[1] = 0x222d611;
  (**(code **)(**(int **)(iVar3 + 0x72c) + 0xd4))(*(int **)(iVar3 + 0x72c),uVar6);
  auStack_4c[1] = 0x222d621;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(iVar3 + 0x414),L"BIRIMLER");
  auStack_4c[1] = 0x222d62c;
  (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_19c);
  auStack_4c[1] = 0x222d642;
  System__LStrFromUStr(&uStack_198,uStack_19c,0);
  auStack_4c[1] = 0x222d656;
  (**(code **)(**(int **)(iVar3 + 0x4e4) + 0xec))(*(int **)(iVar3 + 0x4e4),uStack_198);
  auStack_4c[1] = 0x222d666;
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(iVar3 + 0x414),L"ANA_STOKKODU");
  auStack_4c[1] = 0x222d671;
  (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_1a0);
  auStack_4c[1] = 0x222d685;
  (**(code **)(**(int **)(iVar3 + 0x524) + 0xe4))(*(int **)(iVar3 + 0x524),uStack_1a0);
  auStack_4c[1] = 1;
  auStack_4c[0] = 0;
  uStack_54 = (double)CONCAT44(0x222d6a1,(undefined4)uStack_54);
  TD_Stok_BirimleriAktarToDs(*(undefined4 *)PTR_DAT_026cffa8,*(undefined4 *)(iVar3 + 0x46c),
               *(undefined4 *)(iVar3 + 0x4ec));
  uStack_54 = (double)CONCAT44(0x222d6a8,(undefined4)uStack_54);
  TF_DepoEnvanteriF_BirimleriYukle(iVar3);
  fVar8 = in_ST3;
  if (param_4 != '\0') {
    uStack_54 = 1.0;
    uStack_58 = 0x222d6c7;
    (**(code **)(**(int **)(iVar3 + 0x4f8) + 0xcc))();
    uStack_58 = 0x222d6d8;
    (**(code **)(**(int **)(iVar3 + 0x4e0) + 0x74))(*(int **)(iVar3 + 0x4e0),&uStack_1a8);
    uStack_54 = (double)CONCAT44(0x222d6e9,(undefined4)uStack_54);
    SysUtils_Trim(uStack_1a8,&iStack_1a4);
    fVar8 = in_ST3;
    if (iStack_1a4 != 0) {
      uStack_54._4_4_ = 0;
      uStack_54._0_4_ = 0x222d70b;
      (**(code **)(**(int **)(iVar3 + 0x4e0) + 0x74))(*(int **)(iVar3 + 0x4e0),&uStack_1c0);
      uStack_54._0_4_ = 0x222d71c;
      SysUtils_Trim(uStack_1c0,&uStack_1bc);
      uStack_54._0_4_ = 0x222d72d;
      Variants__VarFromUStr(auStack_1b8,uStack_1bc);
      uStack_54 = (double)CONCAT44(uStack_54._4_4_,0x222d746);
      cVar2 = (**(code **)(**(int **)(iVar3 + 0x4ec) + 0x298))
                        (*(int **)(iVar3 + 0x4ec),L"BIRIMI",auStack_1b8);
      fVar8 = in_ST3;
      if (cVar2 != '\0') {
        uStack_54 = (double)CONCAT44(0x222d755,(undefined4)uStack_54);
        fVar8 = in_ST4;
        (**(code **)(**(int **)(iVar3 + 0x4f4) + 0x5c))();
        uStack_54 = (double)in_ST3;
        uStack_58 = 0x222d76a;
        (**(code **)(**(int **)(iVar3 + 0x4f8) + 0xcc))();
      }
    }
    uStack_54 = (double)CONCAT44(0x222d777,(undefined4)uStack_54);
    TF_DepoEnvanteriF_Transfer_TMIKTARChange(iVar3,*(undefined4 *)(iVar3 + 0x480));
  }
  uStack_54 = (double)CONCAT44(0x222d784,(undefined4)uStack_54);
  TF_DepoEnvanteriF_Transfer_TBIRIMI_2Change(iVar3,*(undefined4 *)(iVar3 + 0x4e0));
  uStack_54 = (double)CONCAT44(0x222d794,(undefined4)uStack_54);
  piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(iVar3 + 0x414),L"MUH_ALIS");
  uStack_54 = (double)CONCAT44(0x222d79f,(undefined4)uStack_54);
  (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_1c4);
  uStack_54 = (double)CONCAT44(0x222d7b3,(undefined4)uStack_54);
  (**(code **)(**(int **)(iVar3 + 0x5c8) + 0xe4))(*(int **)(iVar3 + 0x5c8),uStack_1c4);
  uStack_54 = (double)CONCAT44(0x222d7ba,(undefined4)uStack_54);
  TF_DepoEnvanteriF_StokGMHesapKoduAktar(iVar3);
  if (*PTR_DAT_026ccbec != '\0') {
    uStack_54 = (double)CONCAT44(0x222d7d5,(undefined4)uStack_54);
    (**(code **)(**(int **)(iVar3 + 0x874) + 0xe4))(*(int **)(iVar3 + 0x874),param_5);
  }
  uVar6 = *(undefined4 *)PTR_DAT_026cfd30;
  *(undefined4 *)PTR_DAT_026cfd30 = 0;
  uStack_54 = (double)CONCAT44(0x222d7f1,(undefined4)uStack_54);
  TObject_Free(uVar6);
  uStack_54 = (double)CONCAT44(0x222d7ff,(undefined4)uStack_54);
  (**(code **)(**(int **)(iVar3 + 0x46c) + 0x2a4))();
  if (param_5 == 0) {
    uStack_2c = 0x222d80e;
    TF_DepoEnvanteriF_VaryantSecExecute(iVar3,0);
  }
  uStack_2c = 0x222d81f;
  cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x10);
  if (cVar2 != '\0') {
    uStack_2c = 0x222d835;
    SysUtils_Trim(param_6,&iStack_1c8);
    if (iStack_1c8 != 0) {
      uStack_2c = 0;
      uStack_34 = (double)CONCAT44(0x222d855,(int)uStack_34);
      uVar6 = (**(code **)(**(int **)(iVar3 + 0x718) + 0x68))();
      uStack_34 = (double)CONCAT44(extraout_EDX_03,uVar6);
      uStack_3c = (double)CONCAT44(0x222d862,(undefined4)uStack_3c);
      Variants__VarFromInt64(auStack_19f4 + 0x5fb);
      uStack_34._4_4_ = iVar3;
      auStack_19f4[0x5ff] = auStack_19f4[0x5fb];
      auStack_19f4[(uint)bVar7 * -2 + 0x600] = auStack_19f4[(uint)bVar7 * -2 + 0x5fc];
      iVar3 = uStack_34._4_4_;
      auStack_19f4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x601] =
           auStack_19f4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x5fd];
      (auStack_19f4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x601)[(uint)bVar7 * -2 + 1] =
           (auStack_19f4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x5fd)[(uint)bVar7 * -2 + 1];
      uStack_34 = (double)CONCAT44(0x222d882,(int)uStack_34);
      Variants__VarFromUStr(auStack_19f4 + 0x5f7,param_6);
      uStack_34._4_4_ = iVar3;
      auStack_19f4[0x603] = auStack_19f4[0x5f7];
      auStack_19f4[(uint)bVar7 * -2 + 0x604] = auStack_19f4[(uint)bVar7 * -2 + 0x5f8];
      iVar3 = uStack_34._4_4_;
      auStack_19f4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x605] =
           auStack_19f4[(uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x5f9];
      (auStack_19f4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x605)[(uint)bVar7 * -2 + 1] =
           (auStack_19f4 + (uint)bVar7 * -2 + (uint)bVar7 * -2 + 0x5f9)[(uint)bVar7 * -2 + 1];
      uStack_34 = (double)CONCAT44(0x222d8aa,(int)uStack_34);
      Variants_VarArrayOf(auStack_19f4 + 0x5ff,1,auStack_1d8);
      uStack_34 = (double)CONCAT44(0x222d8c3,(int)uStack_34);
      cVar2 = (**(code **)(**(int **)(iVar3 + 0x6fc) + 0x298))
                        (*(int **)(iVar3 + 0x6fc),L"BLMASKODU;SERINO",auStack_1d8);
      if (cVar2 == '\0') {
        uStack_34 = (double)CONCAT44(0x222d8df,(int)uStack_34);
        TDataSet_Insert(*(undefined4 *)(iVar3 + 0x6fc));
      }
      else {
        uStack_34 = (double)CONCAT44(0x222d8d2,(int)uStack_34);
        TDataSet_Edit(*(undefined4 *)(iVar3 + 0x6fc));
      }
      uStack_34 = (double)CONCAT44(0x222d8f0,(int)uStack_34);
      (**(code **)(**(int **)(iVar3 + 0x708) + 0xe4))(*(int **)(iVar3 + 0x708),param_6);
      uStack_34 = (double)CONCAT44(0x222d8fb,(int)uStack_34);
      uVar6 = (**(code **)(**(int **)(iVar3 + 0x71c) + 100))();
      uStack_34 = (double)CONCAT44(0x222d907,(int)uStack_34);
      cVar2 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar6);
      if (cVar2 == '\x02') {
        if (*(char *)(*(int *)(iVar3 + 0x6fc) + 0xa1) == '\x03') {
          uStack_34 = 0.0;
          uStack_3c = (double)CONCAT44(0x222d92c,(undefined4)uStack_3c);
          (**(code **)(**(int **)(iVar3 + 0x70c) + 0xcc))();
        }
        piVar4 = *(int **)(iVar3 + 0x70c);
        uStack_34 = (double)CONCAT44(0x222d939,(int)uStack_34);
        (**(code **)(*piVar4 + 0x5c))();
        uStack_34 = (double)(param_7 + fVar8);
        uStack_3c = (double)CONCAT44(0x222d94f,(undefined4)uStack_3c);
        (**(code **)(*piVar4 + 0xcc))();
      }
      uStack_34 = (double)CONCAT44(0x222d95d,(int)uStack_34);
      (**(code **)(**(int **)(iVar3 + 0x6fc) + 0x2a4))();
    }
  }
LAB_0222d95d:
  *in_FS_OFFSET = iStack_28;
  puStack_20 = &UNK_0222da84;
  puStack_24 = (undefined *)0x222d980;
  System__FinalizeArray(auStack_19f4 + 0x5f7,&DAT_00401304,2);
  puStack_24 = (undefined *)0x222d98b;
  Variants__VarClr(auStack_1d8);
  puStack_24 = (undefined *)0x222d99b;
  System__LStrArrayClr(&iStack_1c8,4);
  puStack_24 = (undefined *)0x222d9a6;
  Variants__VarClr(auStack_1b8);
  puStack_24 = (undefined *)0x222d9b6;
  System__LStrArrayClr(&uStack_1a8,4);
  puStack_24 = (undefined *)0x222d9c1;
  System__LStrClr(&uStack_198);
  puStack_24 = (undefined *)0x222d9d1;
  System__LStrArrayClr(&uStack_194,5);
  puStack_24 = (undefined *)0x222d9e7;
  System__FinalizeArray(&uStack_180,&DAT_00401304,3);
  puStack_24 = (undefined *)0x222d9f2;
  System__LStrClr(auStack_17c + 0xb);
  puStack_24 = (undefined *)0x222d9fd;
  Variants__VarClr(auStack_17c + 0xc);
  puStack_24 = (undefined *)0x222da13;
  System__FinalizeArray(auStack_fc,&DAT_00401304,3);
  puStack_24 = (undefined *)0x222da1e;
  System__LStrClr(auStack_e8 + 7);
  puStack_24 = (undefined *)0x222da34;
  System__FinalizeArray(auStack_e8 + 8,&DAT_00401304,2);
  puStack_24 = (undefined *)0x222da3f;
  System__LStrClr(auStack_c4 + 7);
  puStack_24 = (undefined *)0x222da4a;
  Variants__VarClr(auStack_c4 + 8);
  puStack_24 = (undefined *)0x222da52;
  Variants__VarClr(&uStack_44);
  puStack_24 = (undefined *)0x222da5f;
  System__LStrArrayClr(&uStack_34,8);
  puStack_24 = (undefined *)0x222da6c;
  System__LStrArrayClr(&uStack_10,3);
  puStack_24 = (undefined *)0x222da79;
  System__LStrArrayClr(&param_5,2);
  return;
}

