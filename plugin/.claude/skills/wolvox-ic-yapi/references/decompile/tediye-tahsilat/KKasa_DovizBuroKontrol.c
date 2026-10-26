// KKasa_DovizBuroKontrol  entry=019facb0  body=194 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x41c2c0  SysUtils.Trim
//   0x24ed69c  Genel._
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x19fc8ec  K_KasaHrkU.TK_KasaHrkF.KaydiAcExecute
//   0x426e4c  SysUtils.Abort
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x19fad8c  "Döviz Büro işlemlerini bu bölümden düzenleyemezsiniz!"
//   0x19fae04  "\n"
//   0x19fae18  "Döviz Büro işlem  ekranı açılsın mı?"



void KKasa_DovizBuroKontrol(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined *puVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_20 = &stack0xfffffffc;
  iStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_24 = &UNK_019fad72;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0xe);
  if (cVar2 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x548) + 0x74))(*(int **)(param_1 + 0x548),&uStack_c);
    SysUtils_Trim(uStack_c,&iStack_8);
    if (iStack_8 != 0) {
      uVar7 = 0x20;
      Genel__(&UNK_019fad8c,&uStack_14);
      puVar5 = &UNK_019fae04;
      uVar6 = uStack_14;
      Genel__(&UNK_019fae18,&uStack_18);
      uVar4 = uStack_18;
      System__UStrCatN(&uStack_10,3);
      iVar3 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,uStack_10,0,uVar4,puVar5,uVar6,uVar7);
      if (iVar3 == 6) {
        TK_KasaHrkF_KaydiAcExecute(param_1,param_1);
      }
      SysUtils_Abort();
    }
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_019fad79;
  puStack_24 = (undefined *)0x19fad71;
  System__LStrArrayClr(&uStack_18,5,puVar1);
  return;
}

