// TK_FirsatF_KampanyaDatasetAc  entry=01d69d10  body=141 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d69d10  K_FirsatU.TK_FirsatF.KampanyaDatasetAc
//   0x409764  System.@UStrCat3
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x407e58  System.@LStrArrayClr



void TK_FirsatF_KampanyaDatasetAc(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_14 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  puStack_18 = &DAT_01d69d9d;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x19c) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar2 == 0) goto LAB_01d69d82;
  }
  else if (extraout_EDX < 1) goto LAB_01d69d82;
  (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x19c) + 0x74))
            (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x19c),&local_c);
  System__UStrCat3(&local_8,L"SELECT * FROM KAMPANYA WHERE BLKODU=",local_c);
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x518),local_8);
LAB_01d69d82:
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_01d69da4;
  puStack_18 = (undefined *)0x1d69d9c;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

