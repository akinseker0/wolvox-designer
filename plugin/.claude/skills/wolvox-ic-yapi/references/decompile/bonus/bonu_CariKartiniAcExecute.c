// TF_BonusHrkRaporuF_CariKartiniAcExecute  entry=02451c94  body=78 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2451c94  F_BonusHrkRaporuU.TF_BonusHrkRaporuF.CariKartiniAcExecute
//   0x24ecbd8  Genel.FormGoster



void TF_BonusHrkRaporuF_CariKartiniAcExecute(int param_1)

{
  undefined *puVar1;
  int iVar2;
  undefined4 uVar3;
  int extraout_EDX;
  undefined4 extraout_EDX_00;
  
  iVar2 = (**(code **)(**(int **)(param_1 + 0x580) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar2 == 0) goto LAB_02451cc6;
  }
  else if (extraout_EDX < 1) goto LAB_02451cc6;
  uVar3 = (**(code **)(**(int **)(param_1 + 0x580) + 0x68))();
  puVar1 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = uVar3;
  *(undefined4 *)(puVar1 + 4) = extraout_EDX_00;
LAB_02451cc6:
  Genel_FormGoster(&PTR_FUN_01fc08e8,PTR_DAT_026ced54,1,0,0,0xffffffff,0);
  return;
}

