// ASOzel_CreateAllFieldA  entry=01650bbc  body=202 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x6163b0  DB.TDataSet.FieldByName
//   0x16511d8  ASOzelAlan.TASOzelAlan.CreateOddField
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1650dc4  "UZUNLUK"



void ASOzel_CreateAllFieldA(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  undefined *puVar1;
  int iVar2;
  int *piVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined *puStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_24 = &UNK_01650c86;
  puStack_28 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_28;
  uVar6 = 0;
  uStack_8 = param_3;
  iVar2 = TAsGenelCmp_QueryCreate(param_2,param_3,
                       L"SELECT MODUL, OT.BLKODU BLTANIMKODU, UZUNLUK, VERITIPI FROM OZELALANGRUP OG, OZELALANTANIM OT WHERE OG.BLKODU=OT.BLGRUPKODU"
                       ,0,0);
  while (*(char *)(iVar2 + 0xa5) == '\0') {
    piVar3 = (int *)TDataSet_FieldByName(iVar2,L"VERITIPI");
    uVar4 = (**(code **)(*piVar3 + 100))();
    piVar3 = (int *)TDataSet_FieldByName(iVar2,&UNK_01650dc4);
    uVar5 = (**(code **)(*piVar3 + 100))();
    piVar3 = (int *)TDataSet_FieldByName(iVar2,L"MODUL");
    (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_c,*piVar3,uVar5,uVar4);
    uVar4 = uStack_c;
    piVar3 = (int *)TDataSet_FieldByName(iVar2,L"BLTANIMKODU");
    (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_10,*piVar3,uVar4);
    TASOzelAlan_CreateOddField(param_1,param_2,uStack_8,uStack_10);
    TDataSet_Next(iVar2);
  }
  TObject_Free(iVar2);
  puVar1 = puStack_28;
  *in_FS_OFFSET = uVar6;
  puStack_28 = &UNK_01650c8d;
  System__LStrArrayClr(&uStack_10,2,puVar1);
  return;
}

