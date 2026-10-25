// stok_FiyatOlustur  entry=01cee930  body=618 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x537fc4  ComCtrls.TCustomTabControl.GetTabIndex
//   0x25ecd40  AnaFormU.GelismisSatisFiyatiKullan
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x24ed69c  Genel._
//   0x1cee77c  K_StokU.FiyatEkle
//   0x6178cc  DB.TDataSet.First
//   0x6163b0  DB.TDataSet.FieldByName
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x409278  System.@UStrArrayClr
// --- Referans verilen string'ler ---
//   0x1ceebb4  "SELECT * FROM STOK_FIYAT_TANIM WHERE ALIS_SATIS=2 ORDER BY FIYAT_NO"
//   0x1ceec48  "SELECT * FROM STOK_FIYAT_TANIM WHERE ALIS_SATIS=1 ORDER BY FIYAT_NO"
//   0x1ceed3c  "SATIŞ FİYATI -1"
//   0x1ceed68  "SATIŞ FİYATI -2"
//   0x1ceed94  "SATIŞ FİYATI -3"
//   0x1ceedc0  "SATIŞ FİYATI -4"
//   0x1ceedec  "ALIŞ FİYATI -1"
//   0x1ceee18  "ALIŞ FİYATI -2"
//   0x1ceee44  "ALIŞ FİYATI -3"
//   0x1ceee70  "ALIŞ FİYATI -4"
//   0x1ceecdc  "FIYAT_NO"
//   0x1ceecfc  "ALIS_SATIS"
//   0x1ceed20  "TANIMI"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void stok_FiyatOlustur(void)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  char cVar3;
  int iVar4;
  int *piVar5;
  int *piVar6;
  undefined4 uVar7;
  int *unaff_EBX;
  undefined4 *in_FS_OFFSET;
  int in_stack_00000004;
  undefined4 uStack_28;
  int iStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  int iStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iStack_10 = 4;
  do {
    uStack_8 = 0;
    iStack_10 = iStack_10 + -1;
  } while (iStack_10 != 0);
  puStack_1c = &UNK_01ceeb9a;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iStack_24 = 0x1cee960;
  iVar4 = TCustomTabControl_GetTabIndex(*(undefined4 *)(*(int *)(in_stack_00000004 + -4) + 0xdc0));
  piVar5 = unaff_EBX;
  if (iVar4 == 0) {
    iStack_24 = 0x1cee969;
    cVar3 = AnaFormU_GelismisSatisFiyatiKullan();
    if (cVar3 != '\0') goto LAB_01ceeb7f;
    iStack_24 = 0;
    uStack_28 = 0;
    piVar5 = (int *)TAsGenelCmp_QueryCreate(*_DAT_026cdad8,*(undefined4 *)(*_DAT_026ccd80 + 0x60),
                                    &UNK_01ceebb4);
  }
  iStack_24 = 0x1cee9a3;
  iVar4 = TCustomTabControl_GetTabIndex(*(undefined4 *)(*(int *)(in_stack_00000004 + -4) + 0xdc0));
  if (iVar4 == 1) {
    iStack_24 = 0;
    uStack_28 = 0;
    piVar5 = (int *)TAsGenelCmp_QueryCreate(*_DAT_026cdad8,*(undefined4 *)(*_DAT_026ccd80 + 0x60),
                                    &UNK_01ceec48);
  }
  iStack_24 = 0x1cee9d1;
  iVar4 = (**(code **)(*piVar5 + 0x17c))();
  if (iVar4 < 1) {
    iStack_24 = 0x1ceea4b;
    iVar4 = TCustomTabControl_GetTabIndex(*(undefined4 *)(*(int *)(in_stack_00000004 + -4) + 0xdc0));
    if (iVar4 == 0) {
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceea64;
      Genel__(&UNK_01ceed3c,&uStack_c);
      uStack_28 = 0x1ceea76;
      K_StokU_FiyatEkle(uStack_c,2,1);
      iVar4 = iStack_24;
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceea88;
      Genel__(&UNK_01ceed68,&iStack_10,iVar4);
      uStack_28 = 0x1ceea9a;
      K_StokU_FiyatEkle(iStack_10,2,2);
      iVar4 = iStack_24;
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceeaac;
      Genel__(&UNK_01ceed94,&stack0xffffffec,iVar4);
      uStack_28 = 0x1ceeabe;
      K_StokU_FiyatEkle(unaff_EBX,2,3);
      iVar4 = iStack_24;
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceead0;
      Genel__(&UNK_01ceedc0,&puStack_18,iVar4);
      uStack_28 = 0x1ceeae2;
      K_StokU_FiyatEkle(puStack_18,2,4);
    }
    else {
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceeaf9;
      Genel__(&UNK_01ceedec,&puStack_1c);
      uStack_28 = 0x1ceeb0b;
      K_StokU_FiyatEkle(puStack_1c,1,1);
      iVar4 = iStack_24;
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceeb1d;
      Genel__(&UNK_01ceee18,&uStack_20,iVar4);
      uStack_28 = 0x1ceeb2f;
      K_StokU_FiyatEkle(uStack_20,1,2);
      iVar4 = iStack_24;
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceeb41;
      Genel__(&UNK_01ceee44,&iStack_24,iVar4);
      uStack_28 = 0x1ceeb53;
      K_StokU_FiyatEkle(iStack_24,1,3);
      iVar4 = iStack_24;
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1ceeb65;
      Genel__(&UNK_01ceee70,&uStack_28,iVar4);
      uVar1 = uStack_28;
      uStack_28 = 0x1ceeb77;
      K_StokU_FiyatEkle(uVar1,1,4);
    }
  }
  else {
    iStack_24 = 0x1cee9dc;
    TDataSet_First(piVar5);
    while (*(char *)((int)piVar5 + 0xa5) == '\0') {
      iStack_24 = in_stack_00000004;
      uStack_28 = 0x1cee9ee;
      piVar6 = (int *)TDataSet_FieldByName(piVar5,&UNK_01ceecdc);
      uStack_28 = 0x1cee9f3;
      uStack_28 = (**(code **)(*piVar6 + 100))();
      piVar6 = (int *)TDataSet_FieldByName(piVar5,&UNK_01ceecfc);
      uVar7 = (**(code **)(*piVar6 + 100))();
      piVar6 = (int *)TDataSet_FieldByName(piVar5,&UNK_01ceed20);
      (**(code **)(*piVar6 + 0x74))(piVar6,&uStack_8);
      uVar1 = uStack_28;
      uStack_28 = 0x1ceea24;
      K_StokU_FiyatEkle(uStack_8,uVar7,uVar1);
      iStack_24 = 0x1ceea2c;
      TDataSet_Next(piVar5);
    }
  }
  iStack_24 = 0x1ceeb7f;
  TObject_Free(piVar5);
LAB_01ceeb7f:
  puVar2 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_01ceeba1;
  puStack_1c = (undefined *)0x1ceeb99;
  System__UStrArrayClr(&uStack_28,9,puVar2);
  return;
}

