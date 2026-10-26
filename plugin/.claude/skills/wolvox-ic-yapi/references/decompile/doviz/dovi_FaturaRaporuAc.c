// dovi_FaturaRaporuAc  entry=020d85d0  body=204 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ecbd8  Genel.FormGoster
//   0x1d191e0  F_FaturalarU.TF_FaturalarF.SetFaturaTuru
//   0x4e0a1c  Forms.TApplication.ProcessMessages
//   0x41ce04  SysUtils.IntToStr
//   0x407e58  System.@LStrArrayClr



void dovi_FaturaRaporuAc(undefined4 param_1)

{
  int *piVar1;
  int iVar2;
  undefined4 uVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_020d869c;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  iStack_8 = 0;
  uVar5 = 1;
  uVar4 = 0;
  Genel_FormGoster(&PTR_FUN_01d0e72c,&iStack_8,1,0,0,1,1);
  TF_FaturalarF_SetFaturaTuru(iStack_8,param_1);
  while (*(char *)(iStack_8 + 0x394) == '\0') {
    TApplication_ProcessMessages(*(undefined4 *)PTR_DAT_026cf3f4);
  }
  SysUtils_IntToStr(5,&uStack_c);
  piVar1 = *(int **)(*(int *)(iStack_8 + 0x774) + 0x348);
  iVar2 = (**(code **)(*piVar1 + 0x54))(piVar1,uStack_c);
  if (iVar2 != -1) {
    SysUtils_IntToStr(5,&uStack_10);
    piVar1 = *(int **)(iStack_8 + 0x774);
    uVar3 = (**(code **)(*(int *)piVar1[0xd2] + 0x54))((int *)piVar1[0xd2],uStack_10);
    (**(code **)(*piVar1 + 0xf0))(piVar1,uVar3);
  }
  *in_FS_OFFSET = uVar4;
  System__LStrArrayClr(&uStack_10,2,uVar5,&UNK_020d86a3);
  return;
}

