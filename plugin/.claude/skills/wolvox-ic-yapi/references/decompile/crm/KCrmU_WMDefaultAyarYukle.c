// KCrmU_WMDefaultAyarYukle  entry=01d9d93c  body=1280 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24f3d80  Genel.StrHolderComboAktar
//   0x26120fc  DmGenelU.SiparisDurumComboAktar
//   0x261a55c  DmGenelU.ProjeSatisDurumComboAktar
//   0x182ff98  WolvoxGenel.TTeklifGenel.FillTeklifDurumuToCombo
//   0x1c99600  D_MRPU.TD_MRP.IsTuruComboAktar
//   0x25efd78  DmGenelU.CariPotansiyelKaynakYukle
//   0x6178cc  DB.TDataSet.First
//   0x4094ac  System.@UStrFromLStr
//   0x617be8  DB.TDataSet.Next
//   0x409280  System.@UStrAsg
//   0x1da0ea8  K_CrmU.TK_CrmF.ComboResourceChange
//   0xca6a90  AsStorage.TAsStorage.GetStoredValue
//   0x437398  Variants.@VarToBool
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x1d9d6b0  K_CrmU.TK_CrmF.BuildCariGroups
//   0x1d9f3d4  K_CrmU.TK_CrmF.Temizle
//   0x179cd08  AsGenelU.TAsGenelCmp.FFormAyarYukle
//   0x25f43f0  DmGenelU.PersonelComboYukle
//   0x1e9ee18  D_ServisU.TServisERP.FillFisDurumuToCombo
//   0x1795808  AsGenelU.TAsGenelCmp.ComboVeriAktar
//   0x4546c8  Classes.TStrings.GetValueFromIndex
//   0x4536dc  Classes.TStrings.GetName
//   0x1da9338  K_CrmU.TK_CrmF.PageControlGenelChange
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1d9de80  "GRUP"
//   0x1d9df44  "CRM_AKT"
//   0x1d9df80  "ARA|CRM_AKT"
//   0x1d9dfc8  "CARI"



void KCrmU_WMDefaultAyarYukle(int param_1)

{
  int *piVar1;
  undefined4 uVar2;
  int iVar3;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar5;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined *puStack_2c;
  undefined4 uStack_28;
  wchar_t *pwStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined *puStack_c;
  int iStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iVar3 = 7;
  do {
    iStack_8 = 0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_1c = &UNK_01d9de3c;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  pwStack_24 = L"TEKNIKDESTEK";
  iVar3 = *(int *)(param_1 + 0xed4);
  uStack_28 = *(undefined4 *)(iVar3 + 0x340);
  puStack_2c = (undefined *)0x1;
  puStack_30 = &UNK_01d9de80;
  uStack_34 = 0;
  uStack_38 = 1;
  uStack_3c = 1;
  Genel_StrHolderComboAktar(L"CRM_DSTDRM",*(undefined4 *)(iVar3 + 0x2ac),*(undefined4 *)(iVar3 + 0x348),0);
  iVar3 = *(int *)(param_1 + 0xed8);
  Genel_StrHolderComboAktar(L"CRM_DSTONC",*(undefined4 *)(iVar3 + 0x2ac),*(undefined4 *)(iVar3 + 0x348),0,1,1,0,
               &UNK_01d9de80,1,*(undefined4 *)(iVar3 + 0x340),L"TEKNIKDESTEK");
  iVar3 = *(int *)(param_1 + 0xedc);
  Genel_StrHolderComboAktar(L"CRM_DSTTIP",*(undefined4 *)(iVar3 + 0x2ac),*(undefined4 *)(iVar3 + 0x348),0,1,1,0,
               &UNK_01d9de80,1,*(undefined4 *)(iVar3 + 0x340),L"TEKNIKDESTEK");
  iVar3 = *(int *)(param_1 + 0xee0);
  Genel_StrHolderComboAktar(L"CRM_DSTBLD",*(undefined4 *)(iVar3 + 0x2ac),*(undefined4 *)(iVar3 + 0x348),0,1,1,0,
               &UNK_01d9de80,1,*(undefined4 *)(iVar3 + 0x340),L"TEKNIKDESTEK");
  iVar3 = *(int *)(param_1 + 0x15fc);
  Genel_StrHolderComboAktar(&UNK_01d9df44,*(undefined4 *)(iVar3 + 0x2ac),*(undefined4 *)(iVar3 + 0x348),0,1,1,0,
               &UNK_01d9de80,1,*(undefined4 *)(iVar3 + 0x340),L"EVENTS");
  iVar3 = *(int *)(param_1 + 0x1600);
  Genel_StrHolderComboAktar(&UNK_01d9df80,*(undefined4 *)(iVar3 + 0x2ac),*(undefined4 *)(iVar3 + 0x348),0,1,1,0,
               L"GRUP_ARA",1,*(undefined4 *)(iVar3 + 0x340),L"EVENTS");
  puStack_c = *(undefined **)(param_1 + 0x127c);
  DmGenelU_SiparisDurumComboAktar(&puStack_c,0,0);
  puStack_c = *(undefined **)(param_1 + 0x1718);
  DmGenelU_ProjeSatisDurumComboAktar(&puStack_c,0,0);
  puStack_c = *(undefined **)(param_1 + 0x16b0);
  TTeklifGenel_FillTeklifDurumuToCombo(&DAT_0180e4d4,*(undefined4 *)(*(int *)PTR_DAT_026cfdc0 + 0xac),&puStack_c,0,0,0);
  puStack_c = *(undefined **)(param_1 + 0x18c0);
  TTeklifGenel_FillTeklifDurumuToCombo(&DAT_0180e4d4,*(undefined4 *)(*(int *)PTR_DAT_026cfdc0 + 0xac),&puStack_c,0,0,0);
  TD_MRP_IsTuruComboAktar(*(undefined4 *)PTR_DAT_026cdde8,*(undefined4 *)(*(int *)(param_1 + 0x1618) + 0x2ac),
               *(undefined4 *)(*(int *)(param_1 + 0x1618) + 0x348),1);
  DmGenelU_CariPotansiyelKaynakYukle(*(undefined4 *)(*(int *)(param_1 + 0xe70) + 0x2ac),
               *(undefined4 *)(*(int *)(param_1 + 0xe70) + 0x348),1);
  (**(code **)(**(int **)(*(int *)(param_1 + 0x1690) + 0x2ac) + 0x44))();
  (**(code **)(**(int **)(*(int *)(param_1 + 0x1690) + 0x348) + 0x44))();
  TDataSet_First(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x560));
  while (*(char *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0x560) + 0xa5) == '\0') {
    (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x568) + 0x7c))
              (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x568),&stack0xffffffec);
    System__UStrFromLStr(&stack0xfffffff0,unaff_ESI);
    piVar1 = *(int **)(*(int *)(param_1 + 0x1690) + 0x2ac);
    (**(code **)(*piVar1 + 0x38))(piVar1,unaff_EBX);
    (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x564) + 0x74))
              (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x564),&puStack_18);
    piVar1 = *(int **)(*(int *)(param_1 + 0x1690) + 0x348);
    (**(code **)(*piVar1 + 0x38))(piVar1,puStack_18);
    TDataSet_Next(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x560));
  }
  System__UStrAsg(*(int *)PTR_DAT_026ccfb0 + 0x720,*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x724));
  piVar1 = *(int **)(param_1 + 0x1690);
  uVar2 = (**(code **)(*(int *)piVar1[0xd2] + 0x54))
                    ((int *)piVar1[0xd2],*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x724));
  (**(code **)(*piVar1 + 0xf0))(piVar1,uVar2);
  TK_CrmF_ComboResourceChange(param_1,param_1);
  TAsStorage_GetStoredValue(*(undefined4 *)(*(int *)PTR_DAT_026d0c60 + 0x404),L"CRMGRUPAGAC",&uStack_28);
  uVar2 = Variants__VarToBool(&uStack_28);
  TControl_SetVisible(*(undefined4 *)(param_1 + 0xd4c),uVar2);
  if (*(char *)(*(int *)(param_1 + 0xd4c) + 0x59) != '\0') {
    TK_CrmF_BuildCariGroups(param_1);
  }
  TK_CrmF_Temizle(param_1);
  puStack_c = &UNK_01d9dfc8;
  puStack_2c = &UNK_01d9dfc8;
  TAsGenelCmp_FFormAyarYukle(*(undefined4 *)PTR_DAT_026cdad8,param_1,&puStack_2c,0,&UNK_01da0e0c,param_1,
               *(undefined4 *)(param_1 + 0x3c0),0,&puStack_c,0);
  uStack_34 = *(undefined4 *)(param_1 + 0x173c);
  puStack_30 = *(undefined **)(param_1 + 0x16a4);
  DmGenelU_PersonelComboYukle(&uStack_34,1,0);
  TServisERP_FillFisDurumuToCombo(&DAT_01e95f40,*(undefined4 *)(param_1 + 0x1248));
  puStack_c = *(undefined **)(param_1 + 0x1244);
  uVar5 = 0;
  uVar2 = *(undefined4 *)(puStack_c + 0x348);
  TAsGenelCmp_ComboVeriAktar(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
               L"SELECT RENK,KODU FROM SERVIS_FISDURUMU ORDER BY 1",uVar2,0,0,&puStack_c);
  (**(code **)(**(int **)(*(int *)(param_1 + 0x1760) + 0x310) + 0x44))();
  (**(code **)(**(int **)(*(int *)(param_1 + 0x1760) + 0x314) + 0x44))();
  iVar3 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x728) + 0x14))();
  if (-1 < iVar3 + -1) {
    iVar4 = 0;
    iStack_8 = iVar3;
    do {
      TStrings_GetValueFromIndex(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x728),iVar4,&uStack_38);
      piVar1 = *(int **)(*(int *)(param_1 + 0x1760) + 0x310);
      (**(code **)(*piVar1 + 0x38))(piVar1,uStack_38);
      TStrings_GetName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x728),iVar4,&uStack_3c);
      piVar1 = *(int **)(*(int *)(param_1 + 0x1760) + 0x314);
      (**(code **)(*piVar1 + 0x38))(piVar1,uStack_3c);
      iVar4 = iVar4 + 1;
      iStack_8 = iStack_8 + -1;
    } while (iStack_8 != 0);
  }
  *(undefined1 *)(param_1 + 0x394) = 1;
  TK_CrmF_PageControlGenelChange(param_1,*(undefined4 *)(param_1 + 0xd40));
  *in_FS_OFFSET = uVar2;
  System__LStrArrayClr(&uStack_3c,2,uVar5,&UNK_01d9de43);
  Variants__VarClr(&uStack_28);
  System__LStrClr(&puStack_18);
  System__LStrClr(&stack0xffffffec);
  System__LStrClr(&stack0xfffffff0);
  return;
}

