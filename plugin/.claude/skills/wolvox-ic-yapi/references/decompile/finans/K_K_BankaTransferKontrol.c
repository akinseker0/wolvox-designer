// K_K_BankaTransferKontrol  entry=019fb4b0  body=187 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x24ed69c  Genel._
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x19fc8ec  K_KasaHrkU.TK_KasaHrkF.KaydiAcExecute
//   0x426e4c  SysUtils.Abort
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x19fb584  "Banka-Kasa transfer işlemlerini bu bölümden düzenleyemezsiniz!"
//   0x19fb610  "\n"
//   0x19fb624  "Banka-Kasa Transfer ekranı açılsın mı?"



void K_K_BankaTransferKontrol(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined *puVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_019fb56b;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0xf);
  if (cVar2 != '\0') {
    iVar3 = (**(code **)(**(int **)(param_1 + 0x528) + 0x68))();
    if (extraout_EDX == 0) {
      if (iVar3 == 0) goto LAB_019fb550;
    }
    else if (extraout_EDX < 1) goto LAB_019fb550;
    uVar7 = 0x20;
    Genel__(&UNK_019fb584,&uStack_c);
    puVar5 = &UNK_019fb610;
    uVar6 = uStack_c;
    Genel__(&UNK_019fb624,&uStack_10);
    uVar4 = uStack_10;
    System__UStrCatN(&uStack_8,3);
    iVar3 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,uStack_8,0,uVar4,puVar5,uVar6,uVar7);
    if (iVar3 == 6) {
      TK_KasaHrkF_KaydiAcExecute(param_1,param_1);
    }
    SysUtils_Abort();
  }
LAB_019fb550:
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_019fb572;
  puStack_1c = (undefined *)0x19fb56a;
  System__LStrArrayClr(&uStack_10,3,puVar1);
  return;
}

