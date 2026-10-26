// adis_AfterUpdateAdisyonNumber  entry=018776a4  body=576 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409a70  System.@UStrCopy
//   0x17bce04  AsGenelU.TAsGenelCmp._
//   0x43a294  Variants.@VarFromInt
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x43f270  Variants.@VarCmpEQ
//   0x4092d4  System.@UStrLAsg
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1877900  "Gönderildi"



void adis_AfterUpdateAdisyonNumber
               (int param_1,char *param_2,undefined4 param_3,int param_4,int param_5)

{
  bool bVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined *puVar4;
  int *in_FS_OFFSET;
  undefined1 uVar5;
  undefined4 uStack_c0;
  undefined1 uStack_bc;
  undefined4 *puStack_b8;
  undefined1 uStack_b4;
  undefined4 uStack_b0;
  undefined1 auStack_ac [16];
  undefined1 auStack_9c [16];
  undefined1 auStack_8c [16];
  undefined1 auStack_7c [16];
  undefined1 auStack_6c [8];
  undefined4 uStack_64;
  undefined4 *puStack_60;
  undefined1 *puStack_5c;
  undefined1 *puStack_58;
  undefined *puStack_54;
  undefined1 *puStack_50;
  undefined1 *puStack_4c;
  undefined4 uStack_48;
  undefined4 uStack_44;
  undefined4 *puStack_40;
  undefined1 **ppuStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined4 ***pppuStack_30;
  undefined4 *puStack_2c;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  iVar3 = 0x17;
  do {
    uStack_8 = 0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_24 = &UNK_018778e4;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  if (param_5 == 0) {
    puVar2 = &stack0xfffffffc;
    if (param_4 == 0) goto LAB_01877880;
  }
  else {
    puVar2 = &stack0xfffffffc;
    if (param_5 < 1) goto LAB_01877880;
  }
  if ((*param_2 == '\0') || (1 < (byte)param_2[8])) {
    bVar1 = false;
  }
  else {
    bVar1 = true;
  }
  puStack_2c = &uStack_8;
  pppuStack_30 = (undefined4 ***)0x187770c;
  System__UStrCopy(*(undefined4 *)(param_2 + 4),1,0xfa);
  if (bVar1) {
    puVar4 = (undefined *)0x1;
    pppuStack_30 = (undefined4 ***)0x1877727;
    TAsGenelCmp__(*(undefined4 *)(param_1 + 0x4c),&UNK_01877900,&uStack_8);
  }
  else {
    puVar4 = (undefined *)0x2;
  }
  pppuStack_30 = (undefined4 ***)0x187773a;
  Variants__VarFromInt(&pppuStack_30,0,1);
  pppuStack_30 = &pppuStack_30;
  uStack_34 = 1;
  uStack_38 = 0;
  ppuStack_3c = &puStack_20;
  puStack_40 = &uStack_34;
  puStack_50 = (undefined1 *)((uint)puStack_50 & 0xffffff00);
  uStack_44 = 0x187775c;
  puStack_54 = puVar4;
  SysUtils_QuotedStr(*(undefined4 *)(param_2 + 0x18),&puStack_58);
  puStack_4c = puStack_58;
  uStack_48 = CONCAT31(uStack_48._1_3_,0x11);
  uStack_44 = 0x1877771;
  SysUtils_QuotedStr(uStack_8,&puStack_5c);
  puStack_40 = (undefined4 *)CONCAT31(puStack_40._1_3_,0x11);
  ppuStack_3c = (undefined1 **)&param_4;
  uStack_38 = CONCAT31(uStack_38._1_3_,0x10);
  uStack_44 = 0x1877797;
  SysUtils_Format(L"UPDATE EADISYONHR SET EADISYON_DURUMU=%d,EADISYON_ADISYONNO_GIB=%s,EADISYON_GOND_TARIHI=CURRENT_TIMESTAMP,EADISYON_ACIKLAMA=%s,EADISYON_ENTEGRATOR=(SELECT FIRST 1 ENTEGRATOR FROM EFATURA_AYAR) WHERE BLFISKODU=%d;"
               ,&puStack_54,3);
  puStack_40 = (undefined4 *)0x18777a5;
  TAsGenelCmp_SQLCalistir1(*(undefined4 *)(param_1 + 0x4c),*(undefined4 *)(param_1 + 0x54),uStack_34);
  puVar2 = puStack_20;
  if (puVar4 == (undefined *)0x1) {
    uVar5 = 1;
    puStack_40 = (undefined4 *)0x18777b8;
    Variants__VarFromInt(auStack_7c,0,1);
    puStack_40 = (undefined4 *)auStack_7c;
    uStack_44 = 1;
    uStack_48 = 0;
    puStack_4c = auStack_6c;
    puStack_50 = (undefined1 *)0x18777d4;
    TAsGenelCmp_SQLCalistir1(*(undefined4 *)(param_1 + 0x4c),*(undefined4 *)(param_1 + 0x54),
                 L"SELECT ADISYON_NO_GUNCELLE FROM EFATURA_AYAR");
    puStack_50 = auStack_6c;
    puStack_54 = (undefined *)0x18777ea;
    Variants__VarFromInt(auStack_8c,1,1);
    puVar2 = puStack_50;
    puStack_50 = (undefined1 *)0x18777f6;
    Variants__VarCmpEQ(puVar2,auStack_8c);
    if ((bool)uVar5) {
      puStack_50 = (undefined1 *)0x1877803;
      SysUtils_QuotedStr(*(undefined4 *)(param_2 + 0x18),&uStack_c);
    }
    else {
      puStack_50 = (undefined1 *)0x1877812;
      System__UStrLAsg(&uStack_c,L"EADISYON_ADISYONNO");
    }
    puStack_50 = (undefined1 *)0x1877821;
    Variants__VarFromInt(auStack_ac,0,1);
    puStack_50 = auStack_ac;
    puStack_54 = (undefined *)0x1;
    puStack_58 = (undefined1 *)0x0;
    puStack_5c = auStack_9c;
    puStack_60 = &uStack_b0;
    uStack_c0 = uStack_c;
    uStack_bc = 0x11;
    puStack_b8 = &param_4;
    uStack_b4 = 0x10;
    uStack_64 = 0x187786f;
    SysUtils_Format(L"UPDATE EADISYONHR SET EADISYON_OTO_GONDERIM_HATA=NULL,EADISYON_ADISYONNO=%s  WHERE BLFISKODU=%d;"
                 ,&uStack_c0,1);
    puStack_60 = (undefined4 *)0x1877880;
    TAsGenelCmp_SQLCalistir1(*(undefined4 *)(param_1 + 0x4c),*(undefined4 *)(param_1 + 0x54),uStack_b0);
    puVar2 = puStack_20;
  }
LAB_01877880:
  puStack_20 = puVar2;
  puVar4 = puStack_54;
  *in_FS_OFFSET = (int)puStack_5c;
  puStack_54 = &UNK_018778eb;
  puStack_58 = (undefined1 *)0x1877898;
  System__LStrClr(&uStack_b0,puStack_5c,puVar4);
  puStack_58 = (undefined1 *)0x18778ae;
  System__FinalizeArray(auStack_ac,&DAT_00401304,5);
  puStack_58 = (undefined1 *)0x18778bb;
  System__LStrArrayClr(&puStack_5c,2);
  puStack_58 = (undefined1 *)0x18778c3;
  System__LStrClr(&uStack_34);
  puStack_58 = (undefined1 *)0x18778d6;
  System__FinalizeArray(&pppuStack_30,&DAT_00401304,2);
  puStack_58 = (undefined1 *)0x18778e3;
  System__LStrArrayClr(&uStack_c,2);
  return;
}

