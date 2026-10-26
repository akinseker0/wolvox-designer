// TK_CrmF_KampanyaBelgeFaturaToplam  entry=01d9c88c  body=1079 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d9c88c  K_CrmU.TK_CrmF.KampanyaBelgeFaturaToplam
//   0x67c8a4  sPageControl.TsPageControl.GetActivePage
//   0x61517c  DB.TDataSet.GetActive
//   0x615030  DB.TDataSet.Open
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x617e34  DB.TDataSet.Append
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x616e34  DB.TDataSet.EnableControls
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409a08  System.@UStrEqual
//   0x617be8  DB.TDataSet.Next
//   0x407e34  System.@LStrClr



void TK_CrmF_KampanyaBelgeFaturaToplam(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  char cVar3;
  int iVar4;
  int *piVar5;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar6;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  undefined4 uStack_78;
  undefined8 uStack_74;
  undefined4 uStack_6c;
  undefined4 uStack_68;
  undefined4 uStack_64;
  undefined4 uStack_60;
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  undefined4 local_10;
  int local_c;
  int local_8;
  
  puStack_38 = &stack0xfffffffc;
  local_10 = 0;
  puStack_3c = &DAT_01d9ccd9;
  uStack_40 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_40;
  puStack_44 = (undefined1 *)0x1d9c8b8;
  local_8 = param_1;
  iVar4 = TsPageControl_GetActivePage(*(undefined4 *)(param_1 + 0xfd8));
  if (iVar4 == *(int *)(local_8 + 0x1644)) {
    puStack_44 = (undefined1 *)0x1d9c8d9;
    cVar3 = TDataSet_GetActive(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x288));
    if (cVar3 != '\0') {
      local_c = *(int *)(*(int *)PTR_DAT_026ccfb0 + 0x288);
      puStack_48 = &DAT_01d9ccbc;
      uStack_4c = *in_FS_OFFSET;
      *in_FS_OFFSET = &uStack_4c;
      uStack_50 = 0x1d9c90d;
      puStack_44 = &stack0xfffffffc;
      cVar3 = TDataSet_GetActive(*(undefined4 *)(local_8 + 0x1894));
      if (cVar3 == '\0') {
        uStack_50 = 0x1d9c91f;
        TDataSet_Open(*(undefined4 *)(local_8 + 0x1894));
      }
      uStack_50 = 0x1d9c92d;
      TJvMemoryData_EmptyTable(*(undefined4 *)(local_8 + 0x1894));
      uStack_50 = 0x1d9c93b;
      TDataSet_Append(*(undefined4 *)(local_8 + 0x1894));
      uStack_50 = 0;
      uStack_54 = 0;
      uStack_58 = 0x1d9c950;
      (**(code **)(**(int **)(local_8 + 0x189c) + 0xcc))();
      uStack_58 = 0;
      uStack_5c = 0;
      uStack_60 = 0x1d9c965;
      (**(code **)(**(int **)(local_8 + 0x18a0) + 0xcc))();
      uStack_60 = 0;
      uStack_64 = 0;
      uStack_68 = 0x1d9c97a;
      (**(code **)(**(int **)(local_8 + 0x18a4) + 0xcc))();
      uStack_68 = 0;
      uStack_6c = 0;
      uStack_74 = (double)CONCAT44(0x1d9c98f,(undefined4)uStack_74);
      (**(code **)(**(int **)(local_8 + 0x18a8) + 0xcc))();
      uStack_74 = (double)CONCAT44(0x1d9c997,(undefined4)uStack_74);
      TDataSet_DisableControls(local_c);
      uStack_74 = (double)CONCAT44(0x1d9c99f,(undefined4)uStack_74);
      TDataSet_First(local_c);
      if (*(char *)(local_c + 0xa5) != '\0') {
        uStack_74 = (double)CONCAT44(0x1d9cc34,(undefined4)uStack_74);
        (**(code **)(**(int **)(local_8 + 0x18a0) + 0x5c))();
        uStack_74 = (double)CONCAT44(0x1d9cc46,(undefined4)uStack_74);
        (**(code **)(**(int **)(local_8 + 0x18a8) + 0x5c))();
        uStack_74 = (double)CONCAT44(0x1d9cc5b,(undefined4)uStack_74);
        (**(code **)(**(int **)(local_8 + 0x189c) + 0x5c))();
        uStack_74 = (double)CONCAT44(0x1d9cc6d,(undefined4)uStack_74);
        (**(code **)(**(int **)(local_8 + 0x18a4) + 0x5c))();
        uStack_74 = (double)(((float10)(double)in_ST0 - in_ST1) - ((float10)(double)in_ST2 - in_ST3)
                            );
        uStack_78 = 0x1d9cc8d;
        (**(code **)(**(int **)(local_8 + 0x18ac) + 0xcc))();
        uStack_78 = 0x1d9cc9e;
        (**(code **)(**(int **)(local_8 + 0x1894) + 0x2a4))();
        uVar1 = uStack_6c;
        *in_FS_OFFSET = (undefined4)uStack_74;
        uStack_6c = 0x1d9ccc3;
        uStack_74 = (double)CONCAT44(0x1d9ccb3,(undefined4)uStack_74);
        TDataSet_First(local_c,(undefined4)uStack_74,uVar1);
        uStack_74 = (double)CONCAT44(0x1d9ccbb,(undefined4)uStack_74);
        TDataSet_EnableControls(local_c);
        return;
      }
      uStack_74 = (double)CONCAT44(&stack0xfffffffc,&DAT_01d9cc07);
      uStack_78 = *in_FS_OFFSET;
      *in_FS_OFFSET = &uStack_78;
      TDataSet_DisableControls(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618));
      TDataSet_First(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618));
      while( true ) {
        uVar6 = *(char *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0x618) + 0xa5) == '\0';
        if (!(bool)uVar6) break;
        piVar5 = (int *)TDataSet_FieldByName(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0x618),L"BELGETURU");
        (**(code **)(*piVar5 + 0x74))(piVar5,&local_10);
        System__UStrEqual(local_10,L"Fatura");
        if ((bool)uVar6) {
          piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                       L"FATURA_DURUMU");
          iVar4 = (**(code **)(*piVar5 + 100))();
          if ((iVar4 == 1) || (iVar4 == 3)) {
            piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                         L"TOPLAM_GENEL_KPB");
            (**(code **)(*piVar5 + 0x5c))();
            piVar5 = *(int **)(local_8 + 0x18a0);
            (**(code **)(*piVar5 + 0x5c))();
            (**(code **)(*piVar5 + 0xcc))();
          }
          else {
            piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                         L"FATURA_DURUMU");
            iVar4 = (**(code **)(*piVar5 + 100))();
            if (iVar4 == 2) {
              piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                           L"TOPLAM_GENEL_KPB");
              (**(code **)(*piVar5 + 0x5c))();
              (**(code **)(**(int **)(local_8 + 0x18a8) + 0x5c))();
              (**(code **)(**(int **)(local_8 + 0x18a8) + 0xcc))();
            }
            else {
              piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                           L"FATURA_DURUMU");
              iVar4 = (**(code **)(*piVar5 + 100))();
              if (iVar4 == 5) {
                piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                             L"TOPLAM_GENEL_KPB");
                (**(code **)(*piVar5 + 0x5c))();
                (**(code **)(**(int **)(local_8 + 0x189c) + 0x5c))();
                (**(code **)(**(int **)(local_8 + 0x189c) + 0xcc))();
              }
              else {
                piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                             L"FATURA_DURUMU");
                iVar4 = (**(code **)(*piVar5 + 100))();
                if (iVar4 == 6) {
                  piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),
                                               L"TOPLAM_GENEL_KPB");
                  (**(code **)(*piVar5 + 0x5c))();
                  (**(code **)(**(int **)(local_8 + 0x18a4) + 0x5c))();
                  (**(code **)(**(int **)(local_8 + 0x18a4) + 0xcc))();
                }
              }
            }
          }
        }
        TDataSet_Next(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618));
      }
      uVar1 = uStack_74._4_4_;
      *in_FS_OFFSET = uStack_78;
      uStack_74 = 9.630193751258165e-300;
      TDataSet_EnableControls(*(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x618),uStack_78,uVar1);
      return;
    }
  }
  puVar2 = puStack_38;
  *in_FS_OFFSET = uStack_40;
  puStack_38 = &LAB_01d9cce0;
  puStack_3c = (undefined *)0x1d9ccd8;
  System__LStrClr(&local_10,uStack_40,puVar2);
  return;
}

