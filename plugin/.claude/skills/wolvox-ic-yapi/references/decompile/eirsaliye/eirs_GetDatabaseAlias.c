// eirs_GetDatabaseAlias  entry=019a69ac  body=439 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x4092d4  System.@UStrLAsg
//   0x409a08  System.@UStrEqual
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409848  System.@UStrCatN
//   0x41ff84  SysUtils.Format
//   0x429038  SysUtils.IncludeTrailingPathDelimiter
//   0x409764  System.@UStrCat3
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr



void eirs_GetDatabaseAlias
               (int param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4,
               undefined4 param_5,undefined4 param_6)

{
  undefined1 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 unaff_EBX;
  undefined *unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  bool bVar5;
  undefined *puVar6;
  undefined *puStack_38;
  undefined *puStack_34;
  undefined *puStack_30;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  int iStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  iStack_14 = 5;
  do {
    iStack_14 = iStack_14 + -1;
  } while (iStack_14 != 0);
  LOCK();
  UNLOCK();
  uStack_c = 0;
  puStack_24 = (undefined1 *)0x19a69d9;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_24 = (undefined1 *)0x19a69e1;
  System__LStrAddRef(uStack_c);
  puStack_28 = &UNK_019a6b6d;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  puStack_34 = &UNK_019a6b40;
  puStack_38 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_38;
  uVar4 = 1;
  puStack_30 = &stack0xfffffffc;
  puStack_24 = &stack0xfffffffc;
  System__UStrLAsg(&uStack_10);
  System__UStrEqual(uStack_c,&UNK_019a6b8c);
  if ((bool)uVar4) {
    if (*(char *)(*(int *)(param_1 + 0x44) + 0x34) == '\0') {
      piVar2 = (int *)TDataSet_FieldByName(param_6,L"SIRKETKODU");
      (**(code **)(*piVar2 + 0x74))(piVar2,&stack0xffffffe8);
      puVar6 = &UNK_019a6bc0;
      piVar2 = (int *)TDataSet_FieldByName(param_5,L"CALISMA_YILI");
      (**(code **)(*piVar2 + 0x74))(piVar2,&stack0xffffffe4,*piVar2,puVar6,unaff_EBX);
      puStack_38 = &UNK_019a6bc0;
      puStack_34 = unaff_ESI;
      System__UStrCatN(&uStack_10,4);
    }
    else {
      piVar2 = (int *)TDataSet_FieldByName(param_6,L"SIRKETKODU");
      (**(code **)(*piVar2 + 0x74))(piVar2,&stack0xffffffe0);
      puVar6 = &UNK_019a6bf8;
      piVar2 = (int *)TDataSet_FieldByName(param_5,L"CALISMA_YILI");
      (**(code **)(*piVar2 + 0x74))(piVar2,&puStack_24,*piVar2,puVar6,unaff_EDI);
      puStack_38 = puStack_24;
      System__UStrCatN(&uStack_10,3);
    }
  }
  uStack_2c = uStack_10;
  puStack_28 = (undefined *)CONCAT31(puStack_28._1_3_,0x11);
  SysUtils_Format(uStack_8,&uStack_2c,0,param_4);
  if (*(char *)(*(int *)(param_1 + 0x44) + 0x34) == '\0') {
    piVar2 = (int *)TDataSet_FieldByName(param_6,L"VERIYOLU_KUL");
    iVar3 = (**(code **)(*piVar2 + 100))();
    bVar5 = iVar3 == 0;
    if (!bVar5) {
      System__UStrEqual(uStack_c,&UNK_019a6b8c);
      if (bVar5) {
        piVar2 = (int *)TDataSet_FieldByName(param_6,L"VERIYOLU");
        (**(code **)(*piVar2 + 0x74))(piVar2,&puStack_30);
        puStack_34 = puStack_30;
        SysUtils_IncludeTrailingPathDelimiter(puStack_30,&iStack_14);
        System__UStrCat3(param_4,iStack_14,*param_4);
        goto LAB_019a6b36;
      }
    }
    System__UStrCat3(param_4,*(undefined4 *)(*(int *)(param_1 + 0x44) + 0x380),*param_4);
  }
LAB_019a6b36:
  puVar1 = puStack_24;
  *in_FS_OFFSET = puStack_38;
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &UNK_019a6b74;
  puStack_28 = (undefined *)0x19a6b5f;
  System__LStrClr(&puStack_30,uStack_2c,puVar1);
  puStack_28 = (undefined *)0x19a6b6c;
  System__LStrArrayClr(&puStack_24,8);
  return;
}

