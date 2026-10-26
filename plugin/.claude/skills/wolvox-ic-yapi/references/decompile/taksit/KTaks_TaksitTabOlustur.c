// TK_TaksitOdeF_TaksitTabOlustur  entry=01bea4a0  body=729 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1bea4a0  K_TaksitOdeU.TK_TaksitOdeF.TaksitTabOlustur
//   0x25f76d8  DmGenelU.KPBSimge
//   0x41c4b4  SysUtils.QuotedStr
//   0x409848  System.@UStrCatN
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x4528f8  Classes.TCollection.Clear
//   0x43a5cc  Variants.@VarFromUStr
//   0x45281c  Classes.TCollection.Add
//   0x24ed69c  Genel._
//   0xb5db50  JvTabBar.TJvTabBarItems.GetItem
//   0xb5d760  JvTabBar.TJvTabBarItem.SetCaption
//   0x409280  System.@UStrAsg
//   0x6178cc  DB.TDataSet.First
//   0x6052b8  DB.TFields.GetField
//   0x409a08  System.@UStrEqual
//   0x617be8  DB.TDataSet.Next
//   0x1beff48  K_TaksitOdeU.TK_TaksitOdeF.SetAktifHesap
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr



void TK_TaksitOdeF_TaksitTabOlustur(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int *piVar3;
  undefined4 uVar4;
  int iVar5;
  int *piVar6;
  undefined4 uVar7;
  undefined1 *unaff_EBX;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar8;
  wchar_t *pwVar9;
  undefined4 local_50;
  wchar_t *local_4c;
  undefined1 *local_48;
  wchar_t *local_44;
  wchar_t *local_40;
  wchar_t *local_3c;
  undefined4 local_38;
  wchar_t *local_34;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined *local_24;
  undefined1 *puStack_20;
  int local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_20 = &stack0xfffffffc;
  local_10 = 9;
  do {
    local_8 = 0;
    local_10 = local_10 + -1;
  } while (local_10 != 0);
  local_24 = &DAT_01bea779;
  local_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  *(undefined4 *)(*(int *)(param_1 + 0x6bc) + 0xc) = 1;
  local_2c = 0;
  local_30 = 0;
  local_34 = 
  L"SELECT !002!01CASE WHEN CH.DOVIZ_KULLAN=1 AND CH.DOVIZ_HES_ISLE=1 THEN CH.DOVIZ_BIRIMI ELSE ";
  local_38 = 0x1bea4e1;
  DmGenelU_KPBSimge(&local_10);
  local_38 = 0x1bea4ec;
  SysUtils_QuotedStr(local_10,&local_c);
  local_38 = local_c;
  local_3c = L" END!002 GERCEK_DVZ FROM TAKSITHR TH";
  local_40 = L" LEFT JOIN CARIHR CH ON (CH.BLKODU=TH.BLCRHRKODU)";
  local_44 = L" WHERE ODEDI=0 AND COALESCE(TH.IPTAL,0)=0 AND TH.BLCRKODU=";
  local_48 = (undefined1 *)0x1bea50c;
  (**(code **)(**(int **)(param_1 + 0x3ec) + 0x74))(*(int **)(param_1 + 0x3ec),&stack0xffffffec);
  local_4c = L" GROUP BY #002#01#002";
  local_50 = 0x1bea521;
  local_48 = unaff_EBX;
  System__UStrCatN(&local_8,7);
  local_50 = 0x1bea53a;
  piVar3 = (int *)TAsGenelCmp_QueryCreate(*(undefined4 *)PTR_DAT_026cdad8,
                               *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),local_8);
  local_50 = 0x1bea54d;
  TCollection_Clear(*(undefined4 *)(*(int *)(param_1 + 0x6bc) + 0x278));
  local_50 = 0;
  DmGenelU_KPBSimge(&local_28);
  Variants__VarFromUStr(&local_24,local_28);
  cVar2 = (**(code **)(*piVar3 + 0x298))(piVar3,L"GERCEK_DVZ",&local_24);
  if (cVar2 != '\0') {
    TCollection_Add(*(undefined4 *)(*(int *)(param_1 + 0x6bc) + 0x278));
    DmGenelU_KPBSimge(&local_30);
    Genel__(L"Cinsinden Taksitler",&local_34);
    System__UStrCatN(&local_2c,3);
    iVar5 = *(int *)(*(int *)(param_1 + 0x6bc) + 0x278);
    uVar7 = local_2c;
    uVar4 = TJvTabBarItems_GetItem(iVar5,*(int *)(*(int *)(iVar5 + 8) + 8) + -1);
    TJvTabBarItem_SetCaption(uVar4,uVar7);
    iVar5 = *(int *)(*(int *)(param_1 + 0x6bc) + 0x278);
    iVar5 = TJvTabBarItems_GetItem(iVar5,*(int *)(*(int *)(iVar5 + 8) + 8) + -1);
    iVar5 = iVar5 + 0x20;
    DmGenelU_KPBSimge(&local_38);
    System__UStrAsg(iVar5,local_38);
  }
  TDataSet_First(piVar3);
  while (*(char *)((int)piVar3 + 0xa5) == '\0') {
    uVar8 = 1;
    piVar6 = (int *)TFields_GetField(piVar3[0xd]);
    (**(code **)(*piVar6 + 0x74))(piVar6,&local_3c);
    pwVar9 = local_3c;
    DmGenelU_KPBSimge(&local_40);
    System__UStrEqual(pwVar9,local_40);
    if (!(bool)uVar8) {
      TCollection_Add(*(undefined4 *)(*(int *)(param_1 + 0x6bc) + 0x278));
      piVar6 = (int *)TFields_GetField(piVar3[0xd],0);
      (**(code **)(*piVar6 + 0x74))(piVar6,&local_48);
      puVar1 = local_48;
      Genel__(L"Cinsinden Taksitler",&local_4c);
      System__UStrCatN(&local_44,3);
      iVar5 = *(int *)(*(int *)(param_1 + 0x6bc) + 0x278);
      pwVar9 = local_44;
      uVar7 = TJvTabBarItems_GetItem(iVar5,*(int *)(*(int *)(iVar5 + 8) + 8) + -1);
      TJvTabBarItem_SetCaption(uVar7,pwVar9);
      iVar5 = TJvTabBarItems_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x6bc) + 0x278),
                           *(int *)(*(int *)(*(int *)(*(int *)(param_1 + 0x6bc) + 0x278) + 8) + 8) +
                           -1);
      iVar5 = iVar5 + 0x20;
      piVar6 = (int *)TFields_GetField(piVar3[0xd],0);
      (**(code **)(*piVar6 + 0x74))(piVar6,&local_50,*piVar6,iVar5);
      System__UStrAsg(puVar1,local_50);
    }
    TDataSet_Next(piVar3);
  }
  iVar5 = *(int *)(*(int *)(param_1 + 0x6bc) + 0x278);
  if (0 < *(int *)(*(int *)(iVar5 + 8) + 8)) {
    iVar5 = TJvTabBarItems_GetItem(iVar5,0);
    TK_TaksitOdeF_SetAktifHesap(param_1,*(undefined4 *)(iVar5 + 0x20));
  }
  TObject_Free(piVar3);
  puVar1 = local_48;
  *(undefined4 *)(*(int *)(param_1 + 0x6bc) + 0xc) = 0;
  *in_FS_OFFSET = local_50;
  local_48 = &LAB_01bea780;
  local_4c = L"䖍\xe8e0Ʇﺄ䖍뫰\x04";
  System__LStrArrayClr(&local_50,0xb,puVar1);
  local_4c = L"䖍뫰\x04";
  Variants__VarClr(&local_24);
  local_4c = L"\xe9c3쳎ﺁ훫幟譛工ÃҰ\x02\xffff\xffff\\";
  System__LStrArrayClr(&stack0xffffffec,4);
  return;
}

