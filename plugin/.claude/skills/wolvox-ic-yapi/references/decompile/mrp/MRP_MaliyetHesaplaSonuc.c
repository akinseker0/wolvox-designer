// MRP_MaliyetHesaplaSonuc  entry=01c4ee34  body=781 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x43a294  Variants.@VarFromInt
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x43f2b0  Variants.@VarCmpGT
//   0x43f290  Variants.@VarCmpLT
//   0x24ed69c  Genel._
//   0x40d030  System.LoadResString
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x426e4c  SysUtils.Abort
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x1c5293c  K_MRPEmirleriU.TK_MRPEmirleriF.MaliyetBirimFiyatAktar
//   0x179a894  AsGenelU.TAsGenelCmp.DsLocate
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x1c4de40  K_MRPEmirleriU.MlytHesapla
//   0x406a0c  System.TObject.Free
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x1c4f2e4  "Dikkat : Aktif üretime ait fire kayıtları var ve^Mgeri dönüşüm bilgileri oluşturulmamış."
//   0x1c4f3a4  "\n"
//   0x1c4f3b8  "Sonuç maliyetleri hesaplanıyor..."



void MRP_MaliyetHesaplaSonuc(int param_1)

{
  int iVar1;
  float10 fVar2;
  undefined4 uVar3;
  undefined ****ppppuVar4;
  undefined4 uVar5;
  undefined2 extraout_var;
  int iVar6;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar7;
  char cVar8;
  byte bVar9;
  char cVar10;
  float10 in_ST0;
  uint auStack_1890 [28];
  undefined ***apppuStack_1820 [481];
  uint auStack_109c [28];
  undefined ***apppuStack_102c [994];
  uint uStack_a4;
  uint uStack_a0;
  undefined **ppuStack_9c;
  uint uStack_98;
  uint uStack_94;
  undefined1 auStack_90 [16];
  undefined4 uStack_80;
  undefined1 uStack_7c;
  undefined4 uStack_78;
  undefined1 auStack_74 [16];
  undefined1 auStack_64 [8];
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined1 *puStack_50;
  undefined4 uStack_4c;
  undefined4 *puStack_48;
  undefined **ppuStack_44;
  uint uStack_40;
  undefined ****appppuStack_3c [7];
  undefined *puStack_20;
  undefined1 *puStack_1c;
  
  bVar9 = 0;
  puStack_1c = &stack0xfffffffc;
  iVar6 = 0x16;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  puStack_20 = &UNK_01c4f141;
  appppuStack_3c[6] = (undefined ****)*in_FS_OFFSET;
  *in_FS_OFFSET = appppuStack_3c + 6;
  appppuStack_3c[5] = (undefined ****)0x1c4ee63;
  Variants__VarFromInt(appppuStack_3c + 3,0,1);
  appppuStack_3c[5] = (undefined ****)(appppuStack_3c + 3);
  appppuStack_3c[4] = (undefined ****)0x0;
  appppuStack_3c[3] = (undefined ****)0x0;
  appppuStack_3c[2] = (undefined ****)&puStack_20;
  appppuStack_3c[1] = (undefined ****)(appppuStack_3c + 2);
  ppuStack_44 = (undefined **)(int)*(short *)PTR_DAT_026cdad4;
  uStack_40 = uStack_40 & 0xffffff00;
  appppuStack_3c[0] = (undefined ****)0x1c4ee96;
  (**(code **)(**(int **)(*(int *)(param_1 + 0xb20) + 0x38c) + 100))();
  appppuStack_3c[1] = (undefined ****)((uint)appppuStack_3c[1] & 0xffffff00);
  appppuStack_3c[0] = (undefined ****)0x1c4eeaf;
  SysUtils_Format(L"SELECT SUM(SAYIYUVARLA(KK_IPTAL_MIKTARI,%d,0)) FROM MRP_EMIRLERI_IS_EMRI_DETAY WHERE BLURKODU=%d AND KK_IPTAL_MIKTARI>0"
               ,&ppuStack_44,1);
  appppuStack_3c[1] = (undefined ****)0x1c4eec8;
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
               appppuStack_3c[2]);
  appppuStack_3c[1] = (undefined ****)&puStack_20;
  cVar10 = '\0';
  cVar8 = '\0';
  uVar7 = 1;
  appppuStack_3c[0] = (undefined ****)0x1c4eed8;
  Variants__VarFromInt(&uStack_54,0,1);
  ppppuVar4 = appppuStack_3c[1];
  appppuStack_3c[1] = (undefined ****)0x1c4eee1;
  Variants__VarCmpGT(ppppuVar4,&uStack_54);
  if (!(bool)uVar7 && cVar10 == cVar8) {
    appppuStack_3c[1] = (undefined ****)0x1c4eef3;
    Variants__VarFromInt(auStack_74,0,1);
    appppuStack_3c[1] = (undefined ****)auStack_74;
    appppuStack_3c[0] = (undefined ****)0x0;
    uStack_40 = 0;
    ppuStack_44 = (undefined **)auStack_64;
    puStack_48 = &uStack_78;
    uStack_4c = 0x1c4ef17;
    uStack_80 = (**(code **)(**(int **)(*(int *)(param_1 + 0xb20) + 0x38c) + 100))();
    uStack_7c = 0;
    cVar10 = '\0';
    cVar8 = '\0';
    appppuStack_3c[4] = (undefined ****)0x1c4ef2d;
    SysUtils_Format(L"SELECT COUNT(*) FROM MRP_EMIRLERI_HURDA_SONUC WHERE BLURKODU=%d",&uStack_80);
    appppuStack_3c[5] = (undefined ****)0x1c4ef46;
    TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                 uStack_78);
    appppuStack_3c[5] = (undefined ****)auStack_64;
    appppuStack_3c[4] = (undefined ****)0x1c4ef5c;
    Variants__VarFromInt(auStack_90,1,1);
    ppppuVar4 = appppuStack_3c[5];
    appppuStack_3c[5] = (undefined ****)0x1c4ef68;
    Variants__VarCmpLT(ppppuVar4,auStack_90);
    if (cVar10 != cVar8) {
      appppuStack_3c[5] = (undefined ****)0x20;
      appppuStack_3c[4] = (undefined ****)0x1c4ef7c;
      Genel__(&UNK_01c4f2e4,auStack_1890 + 0x5fe);
      appppuStack_3c[4] = (undefined ****)uStack_98;
      appppuStack_3c[3] = (undefined ****)&UNK_01c4f3a4;
      appppuStack_3c[2] = (undefined ****)0x1c4ef97;
      System_LoadResString(PTR_PTR_026cdc68,auStack_1890 + 0x5fc);
      appppuStack_3c[2] = (undefined ****)0x1c4efa8;
      Genel__(uStack_a0,auStack_1890 + 0x5fd);
      appppuStack_3c[2] = (undefined ****)ppuStack_9c;
      appppuStack_3c[1] = (undefined ****)0x1c4efbe;
      System__UStrCatN(auStack_1890 + 0x5ff,3);
      appppuStack_3c[1] = (undefined ****)0x1c4efd5;
      iVar6 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,uStack_94,0x100);
      if (iVar6 == 7) {
        appppuStack_3c[1] = (undefined ****)0x1c4efdf;
        SysUtils_Abort();
      }
    }
  }
  appppuStack_3c[1] = (undefined ****)0x1c4efef;
  Genel__(&UNK_01c4f3b8,auStack_1890 + 0x5fb);
  appppuStack_3c[1] = (undefined ****)uStack_a4;
  appppuStack_3c[0] = (undefined ****)0x1c4f00e;
  TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x398));
  appppuStack_3c[0] = (undefined ****)0x1c4f016;
  TK_MRPEmirleriF_MaliyetBirimFiyatAktar(param_1);
  iVar6 = *(int *)(param_1 + 0xb20);
  appppuStack_3c[0] = (undefined ****)0x1c4f02e;
  Variants__VarFromInt(auStack_1890 + 0x5f7,0,1);
  ppuStack_44 = (undefined **)apppuStack_102c[0x3de];
  (&uStack_40)[(uint)bVar9 * -2] = auStack_1890[(uint)bVar9 * -2 + 0x5f8];
  appppuStack_3c[(uint)bVar9 * -2 + (uint)bVar9 * -2] =
       (undefined ****)auStack_1890[(uint)bVar9 * -2 + (uint)bVar9 * -2 + 0x5f9];
  (appppuStack_3c + (uint)bVar9 * -2 + (uint)bVar9 * -2)[(uint)bVar9 * -2 + 1] =
       (undefined ****)
       (auStack_1890 + (uint)bVar9 * -2 + (uint)bVar9 * -2 + 0x5f9)[(uint)bVar9 * -2 + 1];
  appppuStack_3c[0] = (undefined ****)&ppuStack_44;
  uStack_40 = 0;
  ppuStack_44 = (undefined **)0x0;
  puStack_48 = (undefined4 *)0x1c4f05a;
  cVar8 = TAsGenelCmp_DsLocate(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iVar6 + 0x424),
                       L"BLPARENTKODU");
  if (cVar8 != '\0') {
    puStack_48 = (undefined4 *)0x0;
    uStack_4c = 0;
    puStack_50 = (undefined1 *)0x1c4f07a;
    uVar5 = TAsGenelCmp_QueryCreate(*(undefined4 *)PTR_DAT_026cdad8,
                         *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),0);
    uStack_54 = 0x1c4f089;
    puStack_50 = &stack0xfffffffc;
    uStack_58 = (**(code **)(**(int **)(iVar6 + 0x428) + 0x68))();
    uStack_5c = 0x1c4f092;
    uStack_54 = extraout_EDX;
    K_MRPEmirleriU_MlytHesapla(0);
    uVar3 = uStack_58;
    iVar1 = **(int **)(iVar6 + 0x430);
    uStack_58 = 0x1c4f09e;
    (**(code **)(iVar1 + 0x5c))(*(int **)(iVar6 + 0x430),iVar1,uVar3);
    fVar2 = (float10)0.0;
    if ((in_ST0 == fVar2) != 0) {
      uStack_4c = 0;
      puStack_50 = (undefined1 *)0x0;
      uStack_54 = 0x1c4f0b6;
      puStack_48 = (undefined4 *)&stack0xfffffffc;
      K_MRPEmirleriU_MlytHesapla(CONCAT31((int3)(CONCAT22(extraout_var,
                                               (ushort)(in_ST0 < fVar2) << 8 |
                                               (ushort)(NAN(in_ST0) || NAN(fVar2)) << 10 |
                                               (ushort)(in_ST0 == fVar2) << 0xe) >> 8),1));
    }
    puStack_48 = (undefined4 *)0x1c4f0bf;
    TObject_Free(uVar5);
  }
  puStack_48 = (undefined4 *)0x1c4f0d7;
  TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,param_1,*(undefined4 *)(param_1 + 0x398));
  ppppuVar4 = appppuStack_3c[0];
  *in_FS_OFFSET = ppuStack_44;
  appppuStack_3c[0] = (undefined ****)&UNK_01c4f148;
  uStack_40 = 0x1c4f0ef;
  Variants__VarClr(auStack_1890 + 0x5f7,ppuStack_44,ppppuVar4);
  uStack_40 = 0x1c4f0ff;
  System__LStrArrayClr(auStack_1890 + 0x5fb,5);
  uStack_40 = 0x1c4f10a;
  Variants__VarClr(auStack_90);
  uStack_40 = 0x1c4f112;
  System__LStrClr(&uStack_78);
  uStack_40 = 0x1c4f125;
  System__FinalizeArray(auStack_74,&DAT_00401304,3);
  uStack_40 = 0x1c4f12d;
  System__LStrClr(appppuStack_3c + 2);
  uStack_40 = 0x1c4f140;
  System__FinalizeArray(appppuStack_3c + 3,&DAT_00401304,2);
  return;
}

