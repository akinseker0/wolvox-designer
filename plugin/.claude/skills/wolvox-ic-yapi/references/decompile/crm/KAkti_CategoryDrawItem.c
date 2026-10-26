// KAkti_CategoryDrawItem  entry=01d71844  body=291 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x4092d4  System.@UStrLAsg
//   0x47e1b0  Graphics.TBrush.SetColor
//   0x47dddc  Graphics.TPen.SetColor
//   0x407e34  System.@LStrClr



void KAkti_CategoryDrawItem
               (int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,int *param_5)

{
  int *piVar1;
  int iVar2;
  undefined4 uVar3;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_44;
  undefined *puStack_40;
  undefined1 *puStack_3c;
  int iStack_2c;
  int iStack_28;
  int iStack_24;
  int iStack_20;
  int iStack_1c;
  int iStack_18;
  int iStack_14;
  int iStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_3c = &stack0xfffffffc;
  uStack_8 = 0;
  iStack_1c = *param_5;
  iStack_18 = param_5[1];
  iStack_14 = param_5[2];
  iStack_10 = param_5[3];
  puStack_40 = &UNK_01d71b40;
  uStack_44 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_44;
  piVar1 = *(int **)(*(int *)(param_1 + 0x3a0) + 0x270);
  (**(code **)(*piVar1 + 0x4c))(piVar1,&iStack_1c);
  uVar3 = 0;
  switch(param_3) {
  case 0:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 4);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 1:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 8);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 2:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0xc);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 3:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0x10);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 4:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0x14);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 5:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0x18);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 6:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0x1c);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 7:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0x20);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 8:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0x24);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
    break;
  case 9:
    iVar2 = *(int *)(*(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0xc0) + 0x38) + 0x28);
    uVar3 = *(undefined4 *)(iVar2 + 0xc);
    System__UStrLAsg(&uStack_8,*(undefined4 *)(iVar2 + 0x10));
  }
  iVar2 = *(int *)(*(int *)(*(int *)(param_1 + 0x3a0) + 0x270) + 0x48);
  uStack_c = *(undefined4 *)(*(int *)(iVar2 + 0x10) + 0x14);
  TBrush_SetColor(iVar2,uVar3);
  TPen_SetColor(*(undefined4 *)(*(int *)(*(int *)(param_1 + 0x3a0) + 0x270) + 0x44),0);
  iVar2 = iStack_1c;
  iStack_2c = iStack_1c + 3;
  iStack_28 = iStack_18 + 2;
  iStack_20 = iStack_10 + -2;
  iVar4 = iStack_1c + 0x17;
  piVar1 = *(int **)(*(int *)(param_1 + 0x3a0) + 0x270);
  iStack_24 = iVar4;
  (**(code **)(*piVar1 + 0x4c))(piVar1,&iStack_2c);
  piVar1 = *(int **)(*(int *)(param_1 + 0x3a0) + 0x270);
  (**(code **)(*piVar1 + 0x74))(piVar1,iStack_2c,iStack_28,iStack_20);
  iStack_1c = iVar2 + 0x1c;
  TBrush_SetColor(*(undefined4 *)(*(int *)(*(int *)(param_1 + 0x3a0) + 0x270) + 0x48),uStack_c);
  uVar3 = uStack_8;
  piVar1 = *(int **)(*(int *)(param_1 + 0x3a0) + 0x270);
  (**(code **)(*piVar1 + 0x88))(piVar1,iStack_1c,iStack_18);
  *in_FS_OFFSET = uVar3;
  System__LStrClr(&uStack_8,uVar3,iVar4,&LAB_01d71b47);
  return;
}

