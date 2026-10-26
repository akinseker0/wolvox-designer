// TK_AktiviteF_BaglantiAyarla  entry=01d73d38  body=575 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d73d38  K_AktiviteU.TK_AktiviteF.BaglantiAyarla
//   0x61503c  DB.TDataSet.Close
//   0x43a294  Variants.@VarFromInt
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x1d738ac  K_AktiviteU.TK_AktiviteF.Cari_QAc
//   0x409764  System.@UStrCat3
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x1d72674  K_AktiviteU.TK_AktiviteF.ComboBoxDurumEnter
//   0xcaaf1c  AsDBComboBox.TAsDBComboBox.RefreshData
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr



/* WARNING: Type propagation algorithm not settling */

void TK_AktiviteF_BaglantiAyarla(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  int *piVar3;
  int *in_FS_OFFSET;
  byte bVar4;
  int *apiStack_1808 [1526];
  int *local_30;
  int local_2c;
  int iStack_28;
  undefined1 *apuStack_24 [2];
  undefined4 local_c;
  int local_8;
  
  piVar3 = (int *)PTR_DAT_026ccfb0;
  bVar4 = 0;
  apuStack_24[1] = &stack0xfffffffc;
  iVar2 = 9;
  do {
    local_8 = 0;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  apuStack_24[0] = &DAT_01d73f77;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  local_2c = 0x1d73d71;
  (**(code **)(**(int **)(*piVar3 + 0x534) + 0x74))(*(int **)(*piVar3 + 0x534),&local_8);
  if (local_8 == 0) {
    local_2c = 0x1d73dd5;
    TDataSet_Close(*(undefined4 *)(param_1 + 0x464));
    local_2c = 0;
    local_30 = (int *)0x1d73de3;
    Variants__VarFromInt(&local_2c,0,1);
    local_30 = piVar3;
    *(int *)(&stack0xffffffe8 + (uint)bVar4 * -8) = (&iStack_28)[(uint)bVar4 * -2];
    *(undefined1 **)(&stack0xffffffec + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
         apuStack_24[(uint)bVar4 * -2 + (uint)bVar4 * -2];
    *(undefined1 **)
     ((int)(&stack0xffffffec + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
         (apuStack_24 + (uint)bVar4 * -2 + (uint)bVar4 * -2)[(uint)bVar4 * -2 + 1];
    piVar3 = local_30;
    local_30 = (int *)0x1d73e04;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x81c),&stack0xffffffe4);
    local_30 = (int *)0x1d73e11;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x4b8),0);
    local_30 = (int *)0x1d73e1e;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x7bc),0);
    local_30 = (int *)0x1d73e2b;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x4a4),0);
  }
  else {
    local_2c = 0x1d73d84;
    local_30 = (int *)(**(code **)(**(int **)(*piVar3 + 0x534) + 100))();
    local_2c = (int)local_30 >> 0x1f;
    apiStack_1808[0x5f5] = (int *)0x1d73d97;
    (**(code **)(**(int **)(*piVar3 + 0x5e8) + 0x74))(*(int **)(*piVar3 + 0x5e8),&local_c);
    local_30 = (int *)0x1d73da1;
    TK_AktiviteF_Cari_QAc(param_1,local_c);
    local_30 = (int *)0x1d73dae;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x4b8),1);
    local_30 = (int *)0x1d73dbb;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x7bc),1);
    local_30 = (int *)0x1d73dc8;
    TControl_SetVisible(*(undefined4 *)(param_1 + 0x4a4),1);
  }
  local_30 = (int *)0x1d73e3b;
  (**(code **)(**(int **)(*piVar3 + 0x544) + 0x74))
            (*(int **)(*piVar3 + 0x544),apiStack_1808 + 0x5f6);
  if (local_30 == (int *)0x0) {
    local_30 = (int *)0x1d73e83;
    TDataSet_Close(*(undefined4 *)(param_1 + 0x46c));
  }
  else {
    local_30 = (int *)0x1d73e51;
    (**(code **)(**(int **)(*piVar3 + 0x544) + 0x74))
              (*(int **)(*piVar3 + 0x544),apiStack_1808 + 0x5f4);
    local_30 = (int *)0x1d73e61;
    System__UStrCat3(apiStack_1808 + 0x5f5,L"SELECT * FROM KAMPANYA WHERE BLKODU=",apiStack_1808[0x5f4])
    ;
    local_30 = (int *)0x1d73e76;
    TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x46c),
                 apiStack_1808[0x5f5]);
  }
  local_30 = (int *)0x1d73e93;
  (**(code **)(**(int **)(*piVar3 + 0x548) + 0x74))
            (*(int **)(*piVar3 + 0x548),apiStack_1808 + 0x5f3);
  if (apiStack_1808[0x5f3] == (int *)0x0) {
    local_30 = (int *)0x1d73edb;
    TDataSet_Close(*(undefined4 *)(param_1 + 0x474));
  }
  else {
    local_30 = (int *)0x1d73ea9;
    (**(code **)(**(int **)(*piVar3 + 0x548) + 0x74))
              (*(int **)(*piVar3 + 0x548),apiStack_1808 + 0x5f1);
    local_30 = (int *)0x1d73eb9;
    System__UStrCat3(apiStack_1808 + 0x5f2,L"SELECT * FROM FIRSAT WHERE BLKODU=",apiStack_1808[0x5f1]);
    local_30 = (int *)0x1d73ece;
    TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x474),
                 apiStack_1808[0x5f2]);
  }
  local_30 = (int *)0x1d73eeb;
  (**(code **)(**(int **)(*piVar3 + 0x54c) + 0x74))
            (*(int **)(*piVar3 + 0x54c),apiStack_1808 + 0x5f0);
  if (apiStack_1808[0x5f0] == (int *)0x0) {
    local_30 = (int *)0x1d73f33;
    TDataSet_Close(*(undefined4 *)(param_1 + 0x648));
  }
  else {
    local_30 = (int *)0x1d73f01;
    (**(code **)(**(int **)(*piVar3 + 0x54c) + 0x74))
              (*(int **)(*piVar3 + 0x54c),apiStack_1808 + 0x5ee);
    local_30 = (int *)0x1d73f11;
    System__UStrCat3(apiStack_1808 + 0x5ef,L"SELECT * FROM TEKNIKDESTEK WHERE BLKODU=",
                 apiStack_1808[0x5ee]);
    local_30 = (int *)0x1d73f26;
    TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x648),
                 apiStack_1808[0x5ef]);
  }
  local_30 = (int *)0x1d73f3c;
  TK_AktiviteF_ComboBoxDurumEnter(param_1,param_1);
  local_30 = (int *)0x1d73f47;
  TAsDBComboBox_RefreshData(*(undefined4 *)(param_1 + 0x3a8));
  puVar1 = apuStack_24[0];
  *in_FS_OFFSET = local_2c;
  apuStack_24[0] = &LAB_01d73f7e;
  iStack_28 = 0x1d73f61;
  System__LStrArrayClr(apiStack_1808 + 0x5ee,9,puVar1);
  iStack_28 = 0x1d73f69;
  Variants__VarClr(&local_2c);
  iStack_28 = 0x1d73f76;
  System__LStrArrayClr(&local_c,2);
  return;
}

