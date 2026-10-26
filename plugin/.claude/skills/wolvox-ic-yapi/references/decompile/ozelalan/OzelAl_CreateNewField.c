// OzelAl_CreateNewField  entry=0164ef00  body=261 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409848  System.@UStrCatN
//   0x164ed50  OzelAlanAyarU.TOzelAlanAyarF.GetVarchar
//   0x164edfc  OzelAlanAyarU.GetCollate
//   0x4096a4  System.@UStrCat
//   0x164ee88  OzelAlanAyarU.GetDateTime
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x409764  System.@UStrCat3
//   0x91d320  uADCompClient.TADCustomQuery.ExecSQL
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x164f1d8  "BLKODU"
//   0x164f234  "UZUNLUK"



void OzelAl_CreateNewField(wchar_t *param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  wchar_t *pwVar1;
  int *piVar2;
  undefined4 uVar3;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  undefined *puVar5;
  undefined *puStack_34;
  wchar_t *pwStack_30;
  wchar_t *pwStack_2c;
  undefined1 *puStack_28;
  wchar_t *pwStack_24;
  wchar_t *pwStack_20;
  wchar_t *pwStack_1c;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  wchar_t *pwStack_c;
  wchar_t *pwStack_8;
  
  iVar4 = 6;
  do {
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_10 = (undefined1 *)0x164ef1a;
  pwStack_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_14 = &UNK_0164f162;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  pwStack_1c = L"ALTER TABLE ";
  pwStack_20 = pwStack_8;
  pwStack_24 = L" ADD OZELALANTANIM_";
  puStack_28 = (undefined1 *)0x164ef45;
  puStack_10 = &stack0xfffffffc;
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_4 + -8),&UNK_0164f1d8);
  puStack_28 = (undefined1 *)0x164ef4d;
  (**(code **)(*piVar2 + 0x74))(piVar2,&puStack_10);
  puStack_28 = puStack_10;
  pwStack_2c = L" ";
  pwStack_30 = L"䖋謈\xf840Һ擲\xe801琾ﻼႋ勿荤ࣸ蜏Ť";
  System__UStrCatN(&pwStack_c,5);
  pwStack_30 = L"ႋ勿荤ࣸ蜏Ť";
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_4 + -8),L"VERITIPI");
  pwStack_30 = (wchar_t *)0x164ef77;
  uVar3 = (**(code **)(*piVar2 + 100))();
  switch(uVar3) {
  case 1:
    pwStack_30 = pwStack_c;
    puStack_34 = &UNK_0164efbe;
    TOzelAlanAyarF_GetVarchar(*(undefined4 *)(param_4 + -4),0,&puStack_14);
    puStack_34 = puStack_14;
    puVar5 = &UNK_0164f224;
    piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_4 + -8),&UNK_0164f234);
    (**(code **)(*piVar2 + 0x74))(piVar2,&uStack_18,*piVar2,puVar5);
    OzelAlanAyarU_GetCollate(&pwStack_1c);
    pwVar1 = pwStack_2c;
    pwStack_2c = pwStack_1c;
    pwStack_30 = (wchar_t *)&UNK_0164f003;
    System__UStrCatN(&pwStack_c,6,pwVar1);
    break;
  case 2:
    pwStack_30 = L"쫩";
    System__UStrCat(&pwStack_c,L" INTEGER");
    break;
  case 3:
    pwStack_30 = L"룩";
    System__UStrCat(&pwStack_c,L" DOUBLE PRECISION");
    break;
  case 4:
    pwStack_30 = pwStack_c;
    puStack_34 = &UNK_0164f1f4;
    OzelAlanAyarU_GetDateTime(&pwStack_20);
    pwVar1 = pwStack_2c;
    pwStack_2c = pwStack_20;
    pwStack_30 = L"軩";
    System__UStrCatN(&pwStack_c,3,pwVar1);
    break;
  case 5:
    pwStack_30 = pwStack_c;
    puStack_34 = &UNK_0164f1f4;
    OzelAlanAyarU_GetDateTime(&pwStack_24);
    pwVar1 = pwStack_2c;
    pwStack_2c = pwStack_24;
    pwStack_30 = (wchar_t *)&UNK_0164f07b;
    System__UStrCatN(&pwStack_c,3,pwVar1);
    break;
  case 6:
    pwStack_30 = (wchar_t *)&UNK_0164f08a;
    System__UStrCat(&pwStack_c,L" SMALLINT");
    break;
  case 7:
  case 8:
    pwStack_30 = pwStack_c;
    puStack_34 = &UNK_0164f09f;
    TOzelAlanAyarF_GetVarchar(*(undefined4 *)(param_4 + -4),0,&puStack_28);
    puStack_34 = puStack_28;
    puVar5 = &UNK_0164f224;
    piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_4 + -8),&UNK_0164f234);
    (**(code **)(*piVar2 + 0x74))(piVar2,&pwStack_2c,*piVar2,puVar5);
    OzelAlanAyarU_GetCollate(&pwStack_30);
    pwVar1 = pwStack_2c;
    pwStack_2c = pwStack_30;
    pwStack_30 = L"䖋謈ﱀ肋ќ";
    System__UStrCatN(&pwStack_c,6,pwVar1);
  }
  pwStack_30 = L"䖋謈ﱀ肋ќ";
  TDataSet_Close(*(undefined4 *)(*(int *)(param_4 + -4) + 0x45c));
  pwStack_30 = (wchar_t *)0x164f106;
  piVar2 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(*(int *)(param_4 + -4) + 0x45c));
  pwStack_30 = L"䖋謈ﱀ肋ќ";
  (**(code **)(*piVar2 + 0x44))();
  pwStack_30 = (wchar_t *)0x164f11c;
  pwStack_30 = (wchar_t *)TADCustomQuery_GetSQL(*(undefined4 *)(*(int *)(param_4 + -4) + 0x45c));
  puStack_34 = (undefined *)0x164f12d;
  System__UStrCat3(&puStack_34,pwStack_c,&UNK_0164f2e4);
  pwVar1 = pwStack_30;
  iVar4 = *(int *)pwStack_30;
  pwStack_30 = L"䖋謈ﱀ肋ќ";
  (**(code **)(iVar4 + 0x38))(pwVar1,puStack_34);
  pwStack_30 = L"쀳奚摙ႉ楨擱贁큅಺";
  TADCustomQuery_ExecSQL(*(undefined4 *)(*(int *)(param_4 + -4) + 0x45c));
  pwVar1 = pwStack_24;
  *in_FS_OFFSET = pwStack_2c;
  pwStack_24 = L"\xe58b썝";
  puStack_28 = (undefined1 *)0x164f161;
  System__LStrArrayClr(&puStack_34,0xc,pwVar1);
  return;
}

