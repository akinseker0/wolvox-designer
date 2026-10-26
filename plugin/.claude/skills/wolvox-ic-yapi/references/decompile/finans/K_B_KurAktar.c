// TK_BankaHrkF_KurAktar  entry=01b93b8c  body=158 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b93b8c  K_BankaHrkU.TK_BankaHrkF.KurAktar
//   0x61517c  DB.TDataSet.GetActive
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409a08  System.@UStrEqual
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x260dde0  DmGenelU.HareketKurAktarComp
//   0x407e58  System.@LStrArrayClr



void TK_BankaHrkF_KurAktar(int param_1)

{
  int iVar1;
  undefined1 *puVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 uVar5;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &DAT_01b93c2a;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  cVar3 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x448));
  uVar4 = cVar3 == '\0';
  if (!(bool)uVar4) {
    (**(code **)(**(int **)(param_1 + 0x49c) + 0x74))(*(int **)(param_1 + 0x49c),&local_8);
    uVar5 = local_8;
    DmGenelU_KPBSimge(&local_c);
    System__UStrEqual(uVar5,local_c);
    if (!(bool)uVar4) {
      cVar3 = AnaFormU_DovizKullan();
      if (cVar3 != '\0') {
        iVar1 = **(int **)(param_1 + 0x49c);
        (**(code **)(iVar1 + 0x74))
                  (*(int **)(param_1 + 0x49c),&local_10,iVar1,*(undefined4 *)(param_1 + 0x5a8),
                   *(undefined4 *)(param_1 + 0x5a4));
        DmGenelU_HareketKurAktarComp(1,*(undefined4 *)(param_1 + 0x414),local_10);
      }
    }
  }
  puVar2 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_01b93c31;
  puStack_1c = (undefined *)0x1b93c29;
  System__LStrArrayClr(&local_10,3,puVar2);
  return;
}

