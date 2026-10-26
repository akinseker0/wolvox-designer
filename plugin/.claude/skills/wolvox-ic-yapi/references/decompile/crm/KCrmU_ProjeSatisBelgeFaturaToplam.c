// TK_CrmF_ProjeSatisBelgeFaturaToplam  entry=01d9bc98  body=1218 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d9bc98  K_CrmU.TK_CrmF.ProjeSatisBelgeFaturaToplam
//   0x67c8a4  sPageControl.TsPageControl.GetActivePage
//   0x61517c  DB.TDataSet.GetActive
//   0x454f28  Classes.TStringList.Create
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x409e30  System.Pos
//   0x409a70  System.@UStrCopy
//   0x429ccc  SysUtils.StringReplace
//   0x409848  System.@UStrCatN
//   0x615030  DB.TDataSet.Open
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x617e34  DB.TDataSet.Append
//   0x6178cc  DB.TDataSet.First
//   0x6163b0  DB.TDataSet.FieldByName
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr
//   0x40b2f0  System.@DynArrayClear
// --- Referans verilen string'ler ---
//   0x1d9c640  "\n"
//   0x1d9c7f0  "F_1"



void TK_CrmF_ProjeSatisBelgeFaturaToplam(int param_1)

{
  float10 fVar1;
  float10 fVar2;
  undefined1 *puVar3;
  char cVar4;
  int *piVar5;
  int *piVar6;
  int iVar7;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  undefined4 uStackY_7c;
  undefined4 uVar8;
  undefined4 local_64;
  undefined8 local_60;
  int local_58;
  int *piStack_54;
  undefined2 uStack_50;
  undefined2 uStack_4e;
  undefined8 local_4c;
  undefined4 *local_44;
  int local_40;
  undefined4 *local_3c;
  undefined4 local_38;
  undefined *local_34;
  undefined1 *local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined *puStack_20;
  undefined1 *local_1c;
  undefined4 local_c;
  undefined4 local_8;
  
  local_1c = &stack0xfffffffc;
  iVar7 = 0xc;
  do {
    local_8 = 0;
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  puStack_20 = &DAT_01d9c56f;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_28 = 0x1d9bccc;
  iVar7 = TsPageControl_GetActivePage(*(undefined4 *)(param_1 + 0x1038));
  if (iVar7 == *(int *)(param_1 + 0x1044)) {
    local_28 = 0x1d9bced;
    cVar4 = TDataSet_GetActive(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x2ec));
    if (cVar4 != '\0') {
      local_28 = 0x1d9bd01;
      piVar5 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
      local_28 = 0;
      local_2c = 0;
      local_30 = (undefined1 *)0x1d9bd20;
      local_1c = (undefined1 *)
                 TAsGenelCmp_QueryCreate(*(undefined4 *)PTR_DAT_026cdad8,
                              *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),0);
      local_34 = &DAT_01d9c121;
      local_38 = *in_FS_OFFSET;
      *in_FS_OFFSET = &local_38;
      local_3c = (undefined4 *)0x1d9bd43;
      local_30 = &stack0xfffffffc;
      piVar6 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x2ec));
      local_3c = (undefined4 *)0x1d9bd4b;
      (**(code **)(*piVar6 + 0x1c))(piVar6,&local_24);
      local_3c = (undefined4 *)0x1d9bd56;
      (**(code **)(*piVar5 + 0x2c))(piVar5,local_24);
      local_3c = (undefined4 *)0x1d9bd65;
      (**(code **)(*piVar5 + 0x20))(piVar5,0,L"SELECT FIRSAT.BLKODU AS MASTERBLKODU FROM FIRSAT");
      local_3c = (undefined4 *)0x1d9bd70;
      (**(code **)(*piVar5 + 0x1c))(piVar5,&local_28);
      local_3c = (undefined4 *)0x1d9bd7d;
      iVar7 = System_Pos(L"ORDER BY",local_28);
      if (0 < iVar7) {
        local_3c = &local_2c;
        local_40 = 0x1d9bd90;
        (**(code **)(*piVar5 + 0x1c))(piVar5,&local_30);
        local_40 = 0x1d9bd9d;
        local_40 = System_Pos(L"ORDER BY",local_30);
        local_40 = local_40 + -1;
        local_44 = (undefined4 *)0x1d9bdaa;
        (**(code **)(*piVar5 + 0x1c))(piVar5,&local_34);
        iVar7 = local_40;
        local_40 = 0x1d9bdb8;
        System__UStrCopy(local_34,1,iVar7);
        local_40 = 0x1d9bdc3;
        (**(code **)(*piVar5 + 0x2c))(piVar5,local_2c);
      }
      local_3c = (undefined4 *)&DAT_01d9c61c;
      local_40 = 1;
      local_44 = &local_38;
      local_4c = (double)CONCAT44(0x1d9bddf,(undefined4)local_4c);
      (**(code **)(*piVar5 + 0x1c))(piVar5,&local_3c);
      local_4c = (double)CONCAT44(0x1d9bdf1,(undefined4)local_4c);
      SysUtils_StringReplace(local_3c,&DAT_01d9c640,&DAT_01d9c630);
      local_4c = (double)CONCAT44(local_38,&DAT_01d9c654);
      uStack_50 = 0xbe06;
      uStack_4e = 0x1d9;
      System__UStrCatN(&local_c,3);
      uStack_50 = 0xbe0e;
      uStack_4e = 0x1d9;
      piVar6 = (int *)TADCustomQuery_GetSQL(local_1c);
      uStack_50 = 0xbe18;
      uStack_4e = 0x1d9;
      (**(code **)(*piVar6 + 0x2c))
                (piVar6,
                 L"SELECT CAST(\'1\' AS VARCHAR(1)) F_1, FATURA_DURUMU, TOPLAM_GENEL_KPB FROM FATURA INNER JOIN [SUBQRY] MS ON BLFIRSATKODU=MS.MASTERBLKODU WHERE SILINDI=0 AND COALESCE(IPTAL,0)=0"
                );
      uStack_50 = 1;
      uStack_4e = 0;
      piStack_54 = &local_40;
      local_58 = 0x1d9be2c;
      piVar6 = (int *)TADCustomQuery_GetSQL(local_1c);
      local_58 = 0x1d9be34;
      (**(code **)(*piVar6 + 0x1c))(piVar6,&local_44);
      local_58 = 0x1d9be44;
      SysUtils_StringReplace(local_44,L"[SUBQRY]",local_c);
      local_58 = local_40;
      local_60 = (double)CONCAT44(0x1d9be50,(undefined4)local_60);
      piVar6 = (int *)TADCustomQuery_GetSQL(local_1c);
      iVar7 = local_58;
      local_58 = 0x1d9be56;
      (**(code **)(*piVar6 + 0x2c))(piVar6,iVar7);
      local_58 = 0x1d9be5e;
      TDataSet_Open(local_1c);
      local_58 = 0x1d9be6c;
      cVar4 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x1784));
      if (cVar4 == '\0') {
        local_58 = 0x1d9be7e;
        TDataSet_Open(*(undefined4 *)(param_1 + 0x1784));
      }
      local_58 = 0x1d9be8c;
      TJvMemoryData_EmptyTable(*(undefined4 *)(param_1 + 0x1784));
      local_58 = 0x1d9be9a;
      TDataSet_Append(*(undefined4 *)(param_1 + 0x1784));
      local_58 = 0;
      local_60._4_4_ = 0;
      local_60._0_4_ = 0x1d9beaf;
      (**(code **)(**(int **)(param_1 + 0x178c) + 0xcc))();
      local_60 = (double)((ulonglong)local_60._4_4_ << 0x20);
      local_64 = 0;
      (**(code **)(**(int **)(param_1 + 0x1790) + 0xcc))();
      (**(code **)(**(int **)(param_1 + 0x1794) + 0xcc))();
      uVar8 = 0;
      (**(code **)(**(int **)(param_1 + 0x1798) + 0xcc))();
      TDataSet_First(local_1c);
      while (*(char *)((int)local_1c + 0xa5) == '\0') {
        piVar6 = (int *)TDataSet_FieldByName(local_1c,&DAT_01d9c7f0);
        iVar7 = (**(code **)(*piVar6 + 100))();
        if (iVar7 == 1) {
          piVar6 = (int *)TDataSet_FieldByName(local_1c,L"FATURA_DURUMU");
          iVar7 = (**(code **)(*piVar6 + 100))();
          if ((iVar7 == 1) || (iVar7 == 3)) {
            piVar6 = (int *)TDataSet_FieldByName(local_1c,L"TOPLAM_GENEL_KPB");
            in_ST1 = in_ST3;
            in_ST3 = in_ST5;
            in_ST5 = in_ST7;
            (**(code **)(*piVar6 + 0x5c))();
            local_4c = (double)in_ST0;
            piVar6 = *(int **)(param_1 + 0x1790);
            in_ST0 = in_ST2;
            in_ST2 = in_ST4;
            in_ST4 = in_ST6;
            in_ST6 = in_ST5;
            (**(code **)(*piVar6 + 0x5c))();
            in_ST7 = in_ST6;
            (**(code **)(*piVar6 + 0xcc))();
          }
          else {
            piVar6 = (int *)TDataSet_FieldByName(local_1c,L"FATURA_DURUMU");
            iVar7 = (**(code **)(*piVar6 + 100))();
            if (iVar7 == 2) {
              piVar6 = (int *)TDataSet_FieldByName(local_1c,L"TOPLAM_GENEL_KPB");
              in_ST1 = in_ST3;
              in_ST3 = in_ST5;
              in_ST5 = in_ST7;
              (**(code **)(*piVar6 + 0x5c))();
              local_4c = (double)in_ST0;
              piVar6 = *(int **)(param_1 + 0x1798);
              in_ST0 = in_ST2;
              in_ST2 = in_ST4;
              in_ST4 = in_ST6;
              in_ST6 = in_ST5;
              (**(code **)(*piVar6 + 0x5c))();
              in_ST7 = in_ST6;
              (**(code **)(*piVar6 + 0xcc))();
            }
            else {
              piVar6 = (int *)TDataSet_FieldByName(local_1c,L"FATURA_DURUMU");
              iVar7 = (**(code **)(*piVar6 + 100))();
              if (iVar7 == 5) {
                piVar6 = (int *)TDataSet_FieldByName(local_1c,L"TOPLAM_GENEL_KPB");
                in_ST1 = in_ST3;
                in_ST3 = in_ST5;
                in_ST5 = in_ST7;
                (**(code **)(*piVar6 + 0x5c))();
                local_4c = (double)in_ST0;
                in_ST0 = in_ST2;
                in_ST2 = in_ST4;
                in_ST4 = in_ST6;
                in_ST6 = in_ST5;
                (**(code **)(**(int **)(param_1 + 0x178c) + 0x5c))();
                in_ST7 = in_ST6;
                (**(code **)(**(int **)(param_1 + 0x178c) + 0xcc))();
              }
              else {
                piVar6 = (int *)TDataSet_FieldByName(local_1c,L"FATURA_DURUMU");
                iVar7 = (**(code **)(*piVar6 + 100))();
                if (iVar7 == 6) {
                  piVar6 = (int *)TDataSet_FieldByName(local_1c,L"TOPLAM_GENEL_KPB");
                  in_ST1 = in_ST3;
                  in_ST3 = in_ST5;
                  in_ST5 = in_ST7;
                  (**(code **)(*piVar6 + 0x5c))();
                  local_4c = (double)in_ST0;
                  in_ST0 = in_ST2;
                  in_ST2 = in_ST4;
                  in_ST4 = in_ST6;
                  in_ST6 = in_ST5;
                  (**(code **)(**(int **)(param_1 + 0x1794) + 0x5c))();
                  in_ST7 = in_ST6;
                  (**(code **)(**(int **)(param_1 + 0x1794) + 0xcc))();
                }
              }
            }
          }
        }
        TDataSet_Next(local_1c);
      }
      (**(code **)(**(int **)(param_1 + 0x1790) + 0x5c))();
      local_4c = (double)in_ST0;
      (**(code **)(**(int **)(param_1 + 0x1798) + 0x5c))();
      in_ST1 = (float10)local_4c - in_ST1;
      local_58 = SUB104(in_ST1,0);
      piStack_54 = (int *)((unkuint10)in_ST1 >> 0x20);
      uStack_50 = (undefined2)((unkuint10)in_ST1 >> 0x40);
      (**(code **)(**(int **)(param_1 + 0x178c) + 0x5c))();
      local_60 = (double)in_ST2;
      (**(code **)(**(int **)(param_1 + 0x1794) + 0x5c))();
      fVar1 = (float10)local_60;
      fVar2 = (float10)CONCAT28(uStack_50,CONCAT44(piStack_54,local_58));
      (**(code **)(**(int **)(param_1 + 0x179c) + 0xcc))();
      (**(code **)(**(int **)(param_1 + 0x1784) + 0x2a4))();
      uStackY_7c = SUB84((double)(fVar2 - (fVar1 - in_ST3)),0);
      *in_FS_OFFSET = uStackY_7c;
      TObject_Free(local_1c,uStackY_7c,uVar8,0x1d9c536);
      TObject_Free(piVar5);
      return;
    }
  }
  puVar3 = local_1c;
  *in_FS_OFFSET = local_24;
  local_1c = &LAB_01d9c576;
  puStack_20 = (undefined *)0x1d9c54b;
  System__LStrClr(&local_64,local_24,puVar3);
  puStack_20 = (undefined *)0x1d9c558;
  System__LStrArrayClr(&local_44,9);
  puStack_20 = (undefined *)0x1d9c560;
  System__LStrClr(&local_c);
  puStack_20 = (undefined *)0x1d9c56e;
  System__DynArrayClear(&local_8,&DAT_0041648c);
  return;
}

