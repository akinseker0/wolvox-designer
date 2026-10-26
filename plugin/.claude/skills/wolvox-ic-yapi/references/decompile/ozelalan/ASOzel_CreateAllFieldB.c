// ASOzel_CreateAllFieldB  entry=01650e10  body=329 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x40a370  System.@AddRefArray
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x6163b0  DB.TDataSet.FieldByName
//   0x16511d8  ASOzelAlan.TASOzelAlan.CreateOddField
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x16510bc  "UZUNLUK"



void ASOzel_CreateAllFieldB
               (undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,
               undefined4 param_5,undefined4 param_6)

{
  undefined *puVar1;
  int *piVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 *puVar5;
  int iVar6;
  int iVar7;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined *puStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined1 uStack_1c;
  undefined4 auStack_18 [2];
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uStack_28 = 0;
  auStack_18[0] = 0;
  uStack_24 = 0;
  for (iVar6 = param_4; -1 < iVar6; iVar6 = iVar6 + -1) {
  }
  puStack_38 = (undefined1 *)0x1650e49;
  uStack_10 = param_3;
  uStack_c = param_2;
  uStack_8 = param_1;
  System__LStrAddRef(param_6);
  puStack_38 = (undefined1 *)0x1650e5b;
  System__AddRefArray(&stack0xffffffcc,&DAT_004012cc,param_4 + 1);
  puStack_3c = &UNK_01650f59;
  puStack_40 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_40;
  uVar9 = 0;
  uVar8 = 0;
  puVar5 = auStack_18;
  puStack_38 = &stack0xfffffffc;
  SysUtils_QuotedStr(param_6,&uStack_24);
  uStack_20 = uStack_24;
  uStack_1c = 0x11;
  SysUtils_Format(L"SELECT MODUL, OT.BLKODU BLTANIMKODU, UZUNLUK, VERITIPI FROM OZELALANGRUP OG, OZELALANTANIM OT WHERE OG.BLKODU=OT.BLGRUPKODU AND MODUL=%s"
               ,&uStack_20,0,puVar5);
  iVar6 = TAsGenelCmp_QueryCreate(uStack_c,uStack_10,auStack_18[0],uVar8,uVar9);
  while (*(char *)(iVar6 + 0xa5) == '\0') {
    if (-1 < param_4) {
      iVar7 = param_4 + 1;
      puVar5 = (undefined4 *)&stack0xffffffcc;
      do {
        piVar2 = (int *)TDataSet_FieldByName(iVar6,L"VERITIPI");
        uVar3 = (**(code **)(*piVar2 + 100))();
        piVar2 = (int *)TDataSet_FieldByName(iVar6,&UNK_016510bc);
        uVar4 = (**(code **)(*piVar2 + 100))();
        uVar9 = *puVar5;
        piVar2 = (int *)TDataSet_FieldByName(iVar6,L"BLTANIMKODU");
        (**(code **)(*piVar2 + 0x74))(piVar2,&uStack_28,*piVar2,uVar9,uVar4,uVar3);
        TASOzelAlan_CreateOddField(uStack_8,uStack_c,uStack_10,uStack_28);
        puVar5 = puVar5 + 1;
        iVar7 = iVar7 + -1;
      } while (iVar7 != 0);
    }
    TDataSet_Next(iVar6);
  }
  TObject_Free(iVar6);
  puVar1 = puStack_40;
  *in_FS_OFFSET = uVar8;
  puStack_40 = &UNK_01650f60;
  System__LStrArrayClr(&uStack_28,2,puVar1);
  System__LStrClr(auStack_18);
  System__FinalizeArray(&stack0xffffffcc,&DAT_004012cc,param_4 + 1);
  System__LStrClr(&param_6);
  return;
}

