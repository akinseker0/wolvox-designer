// K_SeriNoBulU_SeriNoAyir  entry=01b1c9a0  body=260 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b1c9a0  K_SeriNoBulU.SeriNoAyir
//   0x409a70  System.@UStrCopy
//   0x41d180  SysUtils.StrToInt64Def
//   0x41d048  SysUtils.IntToStr
//   0x407e58  System.@LStrArrayClr



void K_SeriNoBulU_SeriNoAyir(undefined4 *param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 extraout_EDX;
  int iVar3;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  int local_10;
  undefined4 local_c;
  int local_8;
  
  puStack_1c = &stack0xfffffffc;
  local_c = 0;
  local_10 = 0;
  puStack_20 = &DAT_01b1caa4;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  local_8 = *(int *)(param_4 + -0xc);
  iVar3 = 0;
  if (local_8 != 0) {
    iVar3 = *(int *)(local_8 + -4);
  }
  puVar1 = &stack0xfffffffc;
  if (-1 < iVar3) {
    do {
      puVar1 = puStack_1c;
      if (9 < (ushort)(*(short *)(*(int *)(param_4 + -0xc) + -2 + iVar3 * 2) - 0x30U)) break;
      System__UStrCopy(*(undefined4 *)(param_4 + -0xc),iVar3,0x7fffffff,&local_c,0,0);
      uVar2 = SysUtils_StrToInt64Def(local_c);
      *param_1 = uVar2;
      param_1[1] = extraout_EDX;
      iVar3 = iVar3 + -1;
      puVar1 = puStack_1c;
    } while (iVar3 != -1);
  }
  puStack_1c = puVar1;
  if (*(int *)(PTR_DAT_026cf100 + 4) == 0) {
    if (*(int *)PTR_DAT_026cf100 == 0) goto LAB_01b1ca89;
  }
  else if (*(int *)(PTR_DAT_026cf100 + 4) < 1) goto LAB_01b1ca89;
  if (*(int *)PTR_DAT_026cf868 == 0) {
    local_8 = *(int *)(param_4 + -0xc);
    iVar3 = 0;
    if (local_8 != 0) {
      iVar3 = *(int *)(local_8 + -4);
    }
    SysUtils_IntToStr(&local_10);
    local_8 = local_10;
    iVar4 = 0;
    if (local_10 != 0) {
      iVar4 = *(int *)(local_10 + -4);
    }
    System__UStrCopy(*(undefined4 *)(param_4 + -0xc),1,iVar3 - iVar4,PTR_DAT_026cf868);
  }
LAB_01b1ca89:
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &LAB_01b1caab;
  puStack_20 = (undefined *)0x1b1caa3;
  System__LStrArrayClr(&local_10,2,puVar1);
  return;
}

