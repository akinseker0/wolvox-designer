// KAkti_karaListeLimitMesajAc  entry=01d71164  body=351 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x61517c  DB.TDataSet.GetActive
//   0x409a08  System.@UStrEqual
//   0xca6a90  AsStorage.TAsStorage.GetStoredValue
//   0x43ca2c  Variants.@VarNot
//   0x437398  Variants.@VarToBool
//   0x24ed9ac  Genel.KaraListeMesajGoster
//   0x6163b0  DB.TDataSet.FieldByName
//   0x25f76d8  DmGenelU.KPBSimge
//   0x1833c40  WolvoxGenel.TCariRiskLimiti.CheckCariLimit
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1d712dc  "CARI"
//   0x1d71320  "BLKODU"



void KAkti_karaListeLimitMesajAc(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  int *piVar4;
  int *in_FS_OFFSET;
  undefined1 uVar5;
  undefined4 *puStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_28 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_2c = &UNK_01d712c3;
  puStack_30 = (undefined4 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_30;
  cVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x464));
  if (cVar2 != '\0') {
    iVar3 = (**(code **)(**(int **)(param_1 + 0x464) + 0x17c))();
    if ((iVar3 != 0) && (uVar5 = *(char *)(param_1 + 0x874) == '\0', !(bool)uVar5)) {
      (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x5e8) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x5e8),&uStack_8);
      System__UStrEqual(uStack_8,&UNK_01d712dc);
      if ((bool)uVar5) {
        TAsStorage_GetStoredValue(*(undefined4 *)(*(int *)PTR_DAT_026d0c60 + 0x404),L"CARI_KARALISTE",&uStack_18)
        ;
        Variants__VarNot(&uStack_18);
        cVar2 = Variants__VarToBool(&uStack_18);
        if (cVar2 != '\0') {
          Genel_KaraListeMesajGoster(*(undefined4 *)(param_1 + 0x464));
        }
        piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x464),&UNK_01d71320);
        (**(code **)(*piVar4 + 0x68))();
        uStack_8 = 0;
        uStack_c = 0;
        uStack_10 = 0;
        uStack_14 = 0;
        uStack_18 = 0;
        uStack_1c = 0;
        uStack_20 = 0;
        puStack_28 = (undefined1 *)0x0;
        puStack_2c = *(undefined **)PTR_DAT_026cdad8;
        puStack_30 = &uStack_1c;
        DmGenelU_KPBSimge(&uStack_20);
        TCariRiskLimiti_CheckCariLimit(&DAT_0180a450,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),uStack_20);
      }
      *(undefined1 *)(param_1 + 0x874) = 0;
    }
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = (int)puStack_30;
  puStack_28 = &UNK_01d712ca;
  puStack_2c = (undefined *)0x1d712b2;
  System__LStrArrayClr(&uStack_20,2,puVar1);
  puStack_2c = (undefined *)0x1d712ba;
  Variants__VarClr(&uStack_18);
  puStack_2c = (undefined *)0x1d712c2;
  System__LStrClr(&uStack_8);
  return;
}

