// TK_BankaHrkF_KasaTransferKontrol  entry=01b93938  body=269 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b93938  K_BankaHrkU.TK_BankaHrkF.KasaTransferKontrol
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x409a70  System.@UStrCopy
//   0x409a08  System.@UStrEqual
//   0x24ed69c  Genel._
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x41d104  SysUtils.StrToIntDef
//   0x24f6e20  Genel.OpenOldBankCashTransfer
//   0x426e4c  SysUtils.Abort
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1b93a60  "KH"
//   0x1b93a74  "Banka-Kasa transfer işlemlerini bu bölümden düzenleyemezsiniz!"
//   0x1b93b00  "\n"
//   0x1b93b14  "Banka-Kasa Transfer ekranı açılsın mı?"



void TK_BankaHrkF_KasaTransferKontrol(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 uVar5;
  undefined *puVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_28 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  local_1c = 0;
  local_20 = 0;
  puStack_2c = &DAT_01b93a45;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  cVar2 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,3);
  uVar4 = cVar2 == '\0';
  if (!(bool)uVar4) {
    iVar3 = **(int **)(param_1 + 0x50c);
    (**(code **)(iVar3 + 0x74))(*(int **)(param_1 + 0x50c),&local_c,iVar3,&local_8);
    System__UStrCopy(local_c,1,2);
    System__UStrEqual(local_8,&DAT_01b93a60);
    if ((bool)uVar4) {
      uVar8 = 0x20;
      Genel__(&DAT_01b93a74,&local_14);
      puVar6 = &DAT_01b93b00;
      uVar7 = local_14;
      Genel__(&DAT_01b93b14,&local_18);
      uVar5 = local_18;
      System__UStrCatN(&local_10,3);
      iVar3 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,local_10,0,uVar5,puVar6,uVar7,uVar8);
      if (iVar3 == 6) {
        iVar3 = **(int **)(param_1 + 0x50c);
        (**(code **)(iVar3 + 0x74))(*(int **)(param_1 + 0x50c),&local_20,iVar3,&local_1c);
        System__UStrCopy(local_20,3,0x7fffffff);
        SysUtils_StrToIntDef(local_1c,0);
        Genel_OpenOldBankCashTransfer();
      }
      SysUtils_Abort();
    }
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &LAB_01b93a4c;
  puStack_2c = (undefined *)0x1b93a44;
  System__LStrArrayClr(&local_20,7,puVar1);
  return;
}

