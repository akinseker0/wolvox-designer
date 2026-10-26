// TK_BasitUretimF_BeforeUretimFinish  entry=01b1115c  body=188 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b1115c  K_BasitUretimU.TK_BasitUretimF.BeforeUretimFinish
//   0x24ed69c  Genel._
//   0x409848  System.@UStrCatN
//   0x41c2c0  SysUtils.Trim
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1b11240  "Üretimi"



void TK_BasitUretimF_BeforeUretimFinish(int param_1)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined *puVar3;
  undefined4 uVar4;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_20 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  puStack_24 = &DAT_01b11218;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  (**(code **)(**(int **)(param_1 + 0x3ac) + 0x74))(*(int **)(param_1 + 0x3ac),&local_10);
  iVar1 = **(int **)(param_1 + 0x3b0);
  (**(code **)(iVar1 + 0x74))(*(int **)(param_1 + 0x3b0),&local_14,iVar1,&DAT_01b11230,local_10);
  puVar3 = &DAT_01b11230;
  uVar4 = local_14;
  Genel__(&DAT_01b11240,&local_18);
  uVar2 = local_18;
  System__UStrCatN(&local_c,5);
  SysUtils_Trim(local_c,&local_8);
  iVar1 = **(int **)(param_1 + 0x6f8);
  (**(code **)(iVar1 + 0xe4))(*(int **)(param_1 + 0x6f8),local_8,iVar1,uVar2,puVar3,uVar4);
  uVar4 = *(undefined4 *)(*(int *)PTR_DAT_026cdad8 + 0x388);
  (**(code **)(**(int **)(param_1 + 0x6f4) + 0xc4))();
  *in_FS_OFFSET = uVar4;
  System__LStrArrayClr(&local_18,5,uVar2,&LAB_01b1121f);
  return;
}

