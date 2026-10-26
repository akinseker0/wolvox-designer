// KTaks_TaksitGrupAfterScroll  entry=01be556c  body=708 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x4092d4  System.@UStrLAsg
//   0x409848  System.@UStrCatN
//   0x4096a4  System.@UStrCat
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x6178cc  DB.TDataSet.First
//   0x617e34  DB.TDataSet.Append
//   0x25f76d8  DmGenelU.KPBSimge
//   0x617be8  DB.TDataSet.Next
//   0x407e58  System.@LStrArrayClr



void KTaks_TaksitGrupAfterScroll(int param_1)

{
  int *piVar1;
  int iVar2;
  undefined4 extraout_EDX;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 fVar3;
  float10 fVar4;
  float10 in_ST6;
  float10 in_ST7;
  float10 fVar5;
  double dVar6;
  double dVar7;
  undefined4 uVar8;
  wchar_t *pwVar9;
  undefined1 *puVar10;
  wchar_t *pwVar11;
  undefined4 uStack_38;
  wchar_t *pwStack_34;
  undefined4 uStack_30;
  int iStack_2c;
  wchar_t *pwStack_28;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  int iStack_10;
  undefined1 *puStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iStack_10 = 6;
  do {
    uStack_8 = 0;
    iStack_10 = iStack_10 + -1;
  } while (iStack_10 != 0);
  puStack_1c = &UNK_01be5830;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uStack_24 = 0x1be559a;
  System__UStrLAsg(&uStack_8,L" CARIHR.BLKODU=TAKSITHR.BLCRHRKODU");
  uStack_24 = uStack_8;
  pwStack_28 = L" AND TAKSITHR.BLCRKODU=";
  piVar1 = *(int **)(*(int *)(param_1 + 0x520) + 0x410);
  iStack_2c = 0x1be55b6;
  (**(code **)(*piVar1 + 0x74))(piVar1,&iStack_10);
  iStack_2c = iStack_10;
  uStack_30 = 0x1be55c6;
  System__UStrCatN(&uStack_8,3);
  uStack_30 = uStack_8;
  pwStack_34 = L" AND TAKSITHR.BLCRHRKODU<>";
  piVar1 = *(int **)(*(int *)(param_1 + 0x520) + 0x478);
  uStack_38 = 0x1be55e2;
  (**(code **)(*piVar1 + 0x74))(piVar1,&stack0xffffffec);
  uStack_38 = unaff_EBX;
  System__UStrCatN(&uStack_8,3);
  System__UStrCat(&uStack_8,L" AND TAKSITHR.ODEDI=0");
  (**(code **)(**(int **)(*(int *)(param_1 + 0x520) + 0x4c4) + 0x5c))();
  fVar3 = in_ST7;
  if (in_ST0 <= (float10)0.0) {
    System__UStrLAsg(&puStack_c,L" AND KPB_ATUT > 0.00 ");
  }
  else {
    System__UStrLAsg(&puStack_c,L" AND KPB_BTUT > 0.00 ");
  }
  pwVar11 = L" AND COALESCE(TAKSITHR.IPTAL,0)=0 ";
  uVar8 = uStack_8;
  System__UStrCatN(&uStack_8,3);
  (**(code **)(**(int **)(param_1 + 0x4e8) + 0x5c))();
  puVar10 = puStack_c;
  if (in_ST1 != (float10)0.0) {
    iVar2 = **(int **)(param_1 + 0x4e8);
    (**(code **)(iVar2 + 0x74))
              (*(int **)(param_1 + 0x4e8),&puStack_18,iVar2,L" AND TAKSITHR.BLCRHRKODU=",uStack_8,
               puStack_c,pwVar11,uVar8);
    puVar10 = puStack_18;
    System__UStrCatN(&uStack_8,3);
  }
  pwVar9 = L"SELECT * FROM CARIHR,TAKSITHR WHERE ";
  pwVar11 = L" ORDER BY VADE";
  uVar8 = uStack_8;
  System__UStrCatN(&puStack_1c,3);
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x400),puStack_1c,pwVar11,
               uVar8,pwVar9,puVar10);
  TJvMemoryData_EmptyTable(*(undefined4 *)(param_1 + 0x4c0));
  TDataSet_First(*(undefined4 *)(param_1 + 0x400));
  while (*(char *)(*(int *)(param_1 + 0x400) + 0xa5) == '\0') {
    TDataSet_Append(*(undefined4 *)(param_1 + 0x4c0));
    uStack_24 = (**(code **)(**(int **)(param_1 + 0x48c) + 0x68))();
    dVar7 = (double)CONCAT44(extraout_EDX,uStack_24);
    fVar4 = fVar3;
    uStack_20 = extraout_EDX;
    (**(code **)(**(int **)(param_1 + 0x4c4) + 0xcc))();
    (**(code **)(**(int **)(param_1 + 0x494) + 0x54))();
    dVar6 = (double)in_ST2;
    fVar5 = fVar4;
    (**(code **)(**(int **)(param_1 + 0x4c8) + 0xc4))();
    iVar2 = **(int **)(param_1 + 0x4bc);
    (**(code **)(iVar2 + 0x74))(*(int **)(param_1 + 0x4bc),&pwStack_28,iVar2,dVar6,dVar7);
    (**(code **)(**(int **)(param_1 + 0x4cc) + 0xe4))(*(int **)(param_1 + 0x4cc),pwStack_28);
    in_ST2 = in_ST4;
    in_ST4 = in_ST6;
    in_ST6 = fVar3;
    fVar3 = fVar5;
    (**(code **)(**(int **)(param_1 + 0x49c) + 0x5c))();
    dVar6 = (double)in_ST3;
    (**(code **)(**(int **)(param_1 + 0x4d0) + 0xcc))();
    iVar2 = **(int **)(param_1 + 0x4b8);
    (**(code **)(iVar2 + 0x74))(*(int **)(param_1 + 0x4b8),&iStack_2c,iVar2,dVar6);
    if (iStack_2c == 0) {
      DmGenelU_KPBSimge(&uStack_30);
      (**(code **)(**(int **)(param_1 + 0x4d4) + 0xe4))(*(int **)(param_1 + 0x4d4),uStack_30);
      in_ST3 = in_ST5;
      in_ST5 = in_ST7;
      in_ST7 = fVar4;
    }
    else {
      (**(code **)(**(int **)(param_1 + 0x4b8) + 0x74))(*(int **)(param_1 + 0x4b8),&pwStack_34);
      (**(code **)(**(int **)(param_1 + 0x4d4) + 0xe4))(*(int **)(param_1 + 0x4d4),pwStack_34);
      in_ST3 = in_ST5;
      in_ST5 = in_ST7;
      in_ST7 = fVar4;
    }
    (**(code **)(**(int **)(param_1 + 0x4a0) + 0x74))(*(int **)(param_1 + 0x4a0),&uStack_38);
    (**(code **)(**(int **)(param_1 + 0x4d8) + 0xe4))(*(int **)(param_1 + 0x4d8),uStack_38);
    (**(code **)(**(int **)(param_1 + 0x4c0) + 0x2a4))();
    TDataSet_Next(*(undefined4 *)(param_1 + 0x400));
  }
  *in_FS_OFFSET = pwVar11;
  System__LStrArrayClr(&uStack_38,5,pwVar9,&UNK_01be5837);
  System__LStrArrayClr(&puStack_1c,6);
  return;
}

