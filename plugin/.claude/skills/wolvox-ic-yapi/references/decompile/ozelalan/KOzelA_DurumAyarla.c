// TK_OzelAlanAyarF_DurumAyarla  entry=01b3b5e4  body=1456 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b3b5e4  K_OzelAlanAyarU.TK_OzelAlanAyarF.DurumAyarla
//   0x40867c  System.@LStrAddRef
//   0xafa8f8  ASFormHeader.TASFormHeader.SetTitle
//   0x409280  System.@UStrAsg
//   0x9363b0  DBGrids.TDBGridColumns.GetColumn
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x6178cc  DB.TDataSet.First
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409a70  System.@UStrCopy
//   0x409a08  System.@UStrEqual
//   0x409764  System.@UStrCat3
//   0x617be8  DB.TDataSet.Next
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x1794a14  AsGenelU.TAsGenelCmp.BlobGetPart
//   0x17a82c0  AsGenelU.TAsGenelCmp.GriddeAlanBulIndex
//   0x9359bc  DBGrids.TColumn.GetPickList
//   0x617e34  DB.TDataSet.Append
//   0x406a0c  System.TObject.Free



void TK_OzelAlanAyarF_DurumAyarla(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  undefined1 **ppuVar3;
  undefined4 uVar4;
  int *piVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar9;
  undefined4 local_84;
  undefined4 local_80;
  undefined4 local_7c;
  undefined4 local_78;
  undefined4 local_74;
  undefined4 local_70;
  undefined1 *local_6c;
  undefined1 *local_68;
  undefined4 local_64;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  undefined1 *local_50;
  undefined *local_4c;
  undefined1 *local_48;
  undefined1 **local_44;
  undefined4 local_40;
  undefined1 *local_3c;
  undefined4 local_38;
  undefined *local_34;
  undefined1 *local_30;
  undefined1 *local_2c;
  undefined *local_28;
  undefined1 *local_24;
  uint uVar10;
  
  iVar8 = 0xf;
  do {
    iVar8 = iVar8 + -1;
  } while (iVar8 != 0);
  LOCK();
  UNLOCK();
  local_24 = (undefined1 *)0x1b3b60c;
  System__LStrAddRef(param_2);
  local_24 = (undefined1 *)0x1b3b614;
  System__LStrAddRef(0);
  local_24 = (undefined1 *)0x1b3b61c;
  System__LStrAddRef(param_8);
  local_24 = (undefined1 *)0x1b3b624;
  System__LStrAddRef(param_7);
  local_24 = (undefined1 *)0x1b3b62c;
  System__LStrAddRef(param_6);
  local_24 = (undefined1 *)0x1b3b634;
  System__LStrAddRef(param_4);
  local_28 = &DAT_01b3bbea;
  local_2c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &local_2c;
  local_30 = (undefined1 *)0x1b3b653;
  local_24 = &stack0xfffffffc;
  TASFormHeader_SetTitle(*(undefined4 *)(param_1 + 0x390),param_8);
  *(undefined4 *)(param_1 + 0x3b8) = param_5;
  local_30 = (undefined1 *)0x1b3b66f;
  System__UStrAsg(param_1 + 0x3bc,param_4);
  local_30 = (undefined1 *)0x1b3b685;
  iVar8 = TDBGridColumns_GetColumn(*(undefined4 *)(*(int *)(param_1 + 0x3a4) + 900),0);
  local_30 = (undefined1 *)0x1b3b690;
  (**(code **)(**(int **)(iVar8 + 0x1c) + 0xc))(*(int **)(iVar8 + 0x1c),param_7);
  local_30 = (undefined1 *)0x1b3b6a9;
  iVar8 = TDBGridColumns_GetColumn(*(undefined4 *)(*(int *)(param_1 + 0x3a4) + 900),1);
  local_30 = (undefined1 *)0x1b3b6b4;
  (**(code **)(**(int **)(iVar8 + 0x1c) + 0xc))(*(int **)(iVar8 + 0x1c),param_6);
  local_34 = &DAT_01b3bb9e;
  local_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_38;
  local_3c = (undefined1 *)0x1b3b6d5;
  local_30 = &stack0xfffffffc;
  (**(code **)(**(int **)(param_1 + 0x394) + 0x1a8))(*(int **)(param_1 + 0x394),1);
  local_3c = (undefined1 *)0x1b3b6e3;
  TJvMemoryData_EmptyTable(*(undefined4 *)(param_1 + 0x394));
  local_3c = (undefined1 *)0x0;
  local_40 = 0;
  local_44 = &local_24;
  local_48 = (undefined1 *)0x1b3b6f6;
  SysUtils_QuotedStr(param_2,&local_30);
  local_2c = local_30;
  local_28 = (undefined *)CONCAT31(local_28._1_3_,0x11);
  local_48 = (undefined1 *)0x1b3b70f;
  SysUtils_Format(L"SELECT * FROM OZELALANGRUP G, OZELALANTANIM T WHERE G.BLKODU=T.BLGRUPKODU AND G.AKTIF=1 AND T.AKTIF=1 AND MODUL=%s ORDER BY G.SIRALAMA, T.SIRALAMA"
               ,&local_2c,0);
  local_44 = (undefined1 **)0x1b3b728;
  iVar8 = TAsGenelCmp_QueryCreate(*(undefined4 *)PTR_DAT_026cdad8,
                       *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),local_24);
  local_44 = (undefined1 **)0x1b3b733;
  TDataSet_First(iVar8);
  while (uVar9 = *(char *)(iVar8 + 0xa5) == '\0', (bool)uVar9) {
    local_44 = &local_34;
    local_48 = (undefined1 *)0x1b3b749;
    piVar5 = (int *)TDataSet_FieldByName(iVar8,L"BASLIK");
    local_48 = (undefined1 *)0x1b3b751;
    (**(code **)(*piVar5 + 0x74))(piVar5,&local_38);
    local_44 = (undefined1 **)0x1b3b763;
    System__UStrCopy(local_38,1,1);
    local_44 = (undefined1 **)0x1b3b770;
    System__UStrEqual(local_34,&DAT_01b3bd58);
    if (!(bool)uVar9) {
      local_44 = (undefined1 **)0x1b3b77f;
      piVar5 = (int *)TDataSet_FieldByName(iVar8,L"BLKODU_1");
      local_44 = (undefined1 **)0x1b3b787;
      (**(code **)(*piVar5 + 0x74))(piVar5,&local_40);
      local_44 = (undefined1 **)0x1b3b797;
      System__UStrCat3(&local_3c,L"OZELALANTANIM_",local_40);
      local_44 = (undefined1 **)0x1b3b7a8;
      (**(code **)(**(int **)(param_1 + 0x3c0) + 0x38))(*(int **)(param_1 + 0x3c0),local_3c);
      local_44 = (undefined1 **)0x1b3b7b5;
      piVar5 = (int *)TDataSet_FieldByName(iVar8,L"BASLIK_1");
      local_44 = (undefined1 **)0x1b3b7bd;
      (**(code **)(*piVar5 + 0x74))(piVar5,&local_44);
      ppuVar3 = local_44;
      local_44 = (undefined1 **)0x1b3b7ce;
      (**(code **)(**(int **)(param_1 + 0x3c0) + 0x38))(*(int **)(param_1 + 0x3c0),ppuVar3);
    }
    local_44 = (undefined1 **)0x1b3b7d6;
    TDataSet_Next(iVar8);
  }
  local_44 = &local_48;
  local_48 = (undefined1 *)0x1b3b7f5;
  SysUtils_QuotedStr(0,&local_4c);
  local_2c = local_4c;
  local_28 = (undefined *)CONCAT31(local_28._1_3_,0x11);
  local_48 = (undefined1 *)0x1b3b80e;
  SysUtils_Format(L"SELECT * FROM OZELALANGRUP G, OZELALANTANIM T WHERE G.BLKODU=T.BLGRUPKODU AND G.AKTIF=1 AND T.AKTIF=1 AND MODUL=%s ORDER BY G.SIRALAMA, T.SIRALAMA"
               ,&local_2c,0);
  local_44 = (undefined1 **)0x1b3b820;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,iVar8,local_48);
  local_44 = (undefined1 **)0x1b3b828;
  TDataSet_First(iVar8);
  while (uVar9 = *(char *)(iVar8 + 0xa5) == '\0', (bool)uVar9) {
    local_44 = &local_50;
    local_48 = (undefined1 *)0x1b3b83e;
    piVar5 = (int *)TDataSet_FieldByName(iVar8,L"BASLIK");
    local_48 = (undefined1 *)0x1b3b846;
    (**(code **)(*piVar5 + 0x74))(piVar5,&local_54);
    local_44 = (undefined1 **)0x1b3b858;
    System__UStrCopy(local_54,1,1);
    local_44 = (undefined1 **)0x1b3b865;
    System__UStrEqual(local_50,&DAT_01b3bd58);
    if (!(bool)uVar9) {
      local_44 = (undefined1 **)0x1b3b874;
      piVar5 = (int *)TDataSet_FieldByName(iVar8,L"BLKODU_1");
      local_44 = (undefined1 **)0x1b3b87c;
      (**(code **)(*piVar5 + 0x74))(piVar5,&local_5c);
      local_44 = (undefined1 **)0x1b3b88c;
      System__UStrCat3(&local_58,L"OZELALANTANIM_",local_5c);
      local_44 = (undefined1 **)0x1b3b89d;
      (**(code **)(**(int **)(param_1 + 0x3c4) + 0x38))(*(int **)(param_1 + 0x3c4),local_58);
      local_44 = (undefined1 **)0x1b3b8aa;
      piVar5 = (int *)TDataSet_FieldByName(iVar8,L"BASLIK_1");
      local_44 = (undefined1 **)0x1b3b8b2;
      (**(code **)(*piVar5 + 0x74))(piVar5,&local_60);
      local_44 = (undefined1 **)0x1b3b8c3;
      (**(code **)(**(int **)(param_1 + 0x3c4) + 0x38))(*(int **)(param_1 + 0x3c4),local_60);
    }
    local_44 = (undefined1 **)0x1b3b8cb;
    TDataSet_Next(iVar8);
  }
  if (*(int *)(param_1 + 0x3bc) == 0) {
    local_44 = (undefined1 **)0x1b3b8f8;
    (**(code **)(**(int **)(param_1 + 0x3b8) + 0x74))(*(int **)(param_1 + 0x3b8),&local_64);
    local_44 = (undefined1 **)0x1b3b909;
    (**(code **)(**(int **)(param_1 + 0x3c8) + 0x2c))(*(int **)(param_1 + 0x3c8),local_64);
  }
  else {
    local_44 = &local_68;
    local_48 = (undefined1 *)0x1b3b92d;
    TAsGenelCmp_BlobGetPart(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3b8),
                 *(undefined4 *)(param_1 + 0x3bc));
    local_48 = (undefined1 *)0x1b3b93e;
    (**(code **)(**(int **)(param_1 + 0x3c8) + 0x2c))(*(int **)(param_1 + 0x3c8),local_68);
  }
  local_44 = (undefined1 **)0x0;
  local_48 = (undefined1 *)0x1b3b95a;
  uVar4 = TAsGenelCmp_GriddeAlanBulIndex(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3a4),
                       L"FNAME_CARI");
  local_48 = (undefined1 *)0x1b3b974;
  TDBGridColumns_GetColumn(*(undefined4 *)(*(int *)(param_1 + 0x3a4) + 900),uVar4);
  local_48 = (undefined1 *)0x1b3b979;
  piVar5 = (int *)TColumn_GetPickList();
  local_48 = (undefined1 *)0x1b3b97e;
  (**(code **)(*piVar5 + 0x44))();
  local_48 = (undefined1 *)0x1b3b98c;
  iVar6 = (**(code **)(**(int **)(param_1 + 0x3c0) + 0x14))();
  if (-1 < iVar6 + -1) {
    uVar10 = 0;
    do {
      if ((uVar10 & 1) != 0) {
        local_48 = (undefined1 *)0x1b3b9b6;
        (**(code **)(**(int **)(param_1 + 0x3c0) + 0xc))
                  (*(int **)(param_1 + 0x3c0),uVar10,&local_6c);
        local_48 = local_6c;
        local_4c = (undefined *)0x1b3b9d1;
        TDBGridColumns_GetColumn(*(undefined4 *)(*(int *)(param_1 + 0x3a4) + 900),uVar4);
        local_4c = (undefined *)0x1b3b9d6;
        piVar5 = (int *)TColumn_GetPickList();
        puVar2 = local_48;
        local_48 = (undefined1 *)0x1b3b9dc;
        (**(code **)(*piVar5 + 0x38))(piVar5,puVar2);
      }
      uVar10 = uVar10 + 1;
      iVar6 = iVar6 + -1;
    } while (iVar6 != 0);
  }
  *(undefined1 *)(param_1 + 0x3b4) = 1;
  local_48 = (undefined1 *)0x1b3b9fc;
  iVar6 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0x14))();
  if (-1 < iVar6 + -1) {
    uVar10 = 0;
    do {
      if ((uVar10 & 1) != 0) {
        local_48 = (undefined1 *)0x1b3ba28;
        TDataSet_Append(*(undefined4 *)(param_1 + 0x394));
        local_48 = (undefined1 *)0x1b3ba3c;
        (**(code **)(**(int **)(param_1 + 0x3c4) + 0xc))
                  (*(int **)(param_1 + 0x3c4),uVar10,&local_70);
        local_48 = (undefined1 *)0x1b3ba50;
        (**(code **)(**(int **)(param_1 + 0x39c) + 0xe4))(*(int **)(param_1 + 0x39c),local_70);
        local_4c = &DAT_01b3bb49;
        local_50 = (undefined1 *)*in_FS_OFFSET;
        *in_FS_OFFSET = &local_50;
        local_54 = 0x1b3ba73;
        local_48 = &stack0xfffffffc;
        (**(code **)(**(int **)(param_1 + 0x3c4) + 0xc))
                  (*(int **)(param_1 + 0x3c4),uVar10 - 1,&local_74);
        local_54 = 0x1b3ba84;
        iVar7 = (**(code **)(**(int **)(param_1 + 0x3c8) + 0x54))
                          (*(int **)(param_1 + 0x3c8),local_74);
        if (-1 < iVar7) {
          local_54 = 0x1b3baa0;
          (**(code **)(**(int **)(param_1 + 0x3c4) + 0xc))
                    (*(int **)(param_1 + 0x3c4),uVar10 - 1,&local_80);
          piVar5 = *(int **)(param_1 + 0x3c8);
          local_54 = 0x1b3bab3;
          iVar7 = (**(code **)(*piVar5 + 0x54))(piVar5,local_80);
          local_54 = 0x1b3bac0;
          (**(code **)(*piVar5 + 0xc))(piVar5,iVar7 + 1,&local_7c);
          piVar5 = *(int **)(param_1 + 0x3c0);
          local_54 = 0x1b3bad3;
          iVar7 = (**(code **)(*piVar5 + 0x54))(piVar5,local_7c);
          local_54 = 0x1b3bae0;
          (**(code **)(*piVar5 + 0xc))(piVar5,iVar7 + 1,&local_78);
          local_54 = 0x1b3baf4;
          (**(code **)(**(int **)(param_1 + 0x398) + 0xe4))(*(int **)(param_1 + 0x398),local_78);
          local_54 = 0x1b3bb05;
          (**(code **)(**(int **)(param_1 + 0x398) + 0x74))(*(int **)(param_1 + 0x398),&local_84);
          local_54 = local_84;
          local_58 = 0x1b3bb20;
          TDBGridColumns_GetColumn(*(undefined4 *)(*(int *)(param_1 + 0x3a4) + 900),uVar4);
          local_58 = 0x1b3bb25;
          piVar5 = (int *)TColumn_GetPickList();
          uVar1 = local_54;
          local_54 = 0x1b3bb2b;
          iVar7 = (**(code **)(*piVar5 + 0x54))(piVar5,uVar1);
          if (iVar7 == -1) {
            local_54 = 0x1b3bb3f;
            (**(code **)(**(int **)(param_1 + 0x398) + 0x118))();
          }
        }
        puVar2 = local_48;
        *in_FS_OFFSET = local_50;
        iVar7 = **(int **)(param_1 + 0x394);
        local_48 = (undefined1 *)0x1b3bb64;
        (**(code **)(iVar7 + 0x2a4))(*(int **)(param_1 + 0x394),iVar7,puVar2);
      }
      uVar10 = uVar10 + 1;
      iVar6 = iVar6 + -1;
    } while (iVar6 != 0);
  }
  *(undefined1 *)(param_1 + 0x3b4) = 0;
  local_48 = (undefined1 *)0x1b3bb88;
  TDataSet_First(*(undefined4 *)(param_1 + 0x394));
  puVar2 = local_3c;
  *in_FS_OFFSET = local_44;
  local_3c = &LAB_01b3bba5;
  local_40 = 0x1b3bb9d;
  TObject_Free(iVar8,local_44,puVar2);
  return;
}

