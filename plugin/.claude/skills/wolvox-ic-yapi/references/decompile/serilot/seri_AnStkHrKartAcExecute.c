// seri_AnStkHrKartAcExecute  entry=01e46344  body=154 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x24f6404  Genel.OpenOldStockTrs
//   0x407e34  System.@LStrClr



void seri_AnStkHrKartAcExecute(int param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  int extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 *in_FS_OFFSET;
  bool bVar4;
  undefined4 uVar5;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_01e463de;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  Genel__(L"Ana stok hareketi yok",&uStack_8,param_3,*(undefined4 *)(param_1 + 0x550),
               *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  uVar5 = uStack_8;
  iVar1 = (**(code **)(**(int **)(param_1 + 0x534) + 0x68))();
  if (extraout_EDX == 0) {
    bVar4 = iVar1 == 0;
  }
  else {
    bVar4 = extraout_EDX < 1;
  }
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,bVar4,uVar5);
  uVar2 = (**(code **)(**(int **)(param_1 + 0x4b4) + 0x68))();
  uVar5 = extraout_EDX_00;
  uVar3 = (**(code **)(**(int **)(param_1 + 0x534) + 0x68))();
  Genel_OpenOldStockTrs(0xffffffff);
  *in_FS_OFFSET = uVar3;
  System__LStrClr(&uStack_8,uVar3,uVar2,&UNK_01e463e5,uVar5);
  return;
}

