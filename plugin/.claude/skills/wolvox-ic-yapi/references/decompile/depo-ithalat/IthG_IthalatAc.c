// TK_IthalatGirisF_IthalatAcExecute  entry=021a6494  body=233 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x21a6494  K_IthalatGirisU.TK_IthalatGirisF.IthalatAcExecute
//   0x17c59b0  AsGenelU.TAsWolvoxGenelCmp.YetkiKontrol
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x40d030  System.LoadResString
//   0x17af25c  AsGenelU.TAsGenelCmp.MesajBilgiB
//   0x25e91e8  AnaFormU.TAnaF.YIthalatDosyasi1Click
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x21a65cc  "Bu işlem için yetkiniz yok"



void TK_IthalatGirisF_IthalatAcExecute(int param_1)

{
  undefined *puVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  undefined4 uVar5;
  int extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &DAT_021a657d;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uVar2 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  uVar6 = 0;
  uVar3 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_ITH_ISL_ITH_DSY",1,0,
                       *(undefined4 *)(param_1 + 0x6c4));
  Genel__(&DAT_021a65cc,&local_8);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar3 ^ 1,local_8);
  iVar4 = (**(code **)(**(int **)(param_1 + 0x418) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 == 0) {
LAB_021a6535:
      System_LoadResString(PTR_PTR_026cf398,&local_10);
      Genel__(local_10,&local_c);
      TAsGenelCmp_MesajBilgiB(*(undefined4 *)PTR_DAT_026cdad8,local_c,*(undefined4 *)(param_1 + 0x404));
      goto LAB_021a6562;
    }
  }
  else if (extraout_EDX < 1) goto LAB_021a6535;
  uVar5 = (**(code **)(**(int **)(param_1 + 0x418) + 0x68))();
  puVar1 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = uVar5;
  *(undefined4 *)(puVar1 + 4) = extraout_EDX_00;
  TAnaF_YIthalatDosyasi1Click(*(undefined4 *)PTR_DAT_026d0c60,param_1);
LAB_021a6562:
  *in_FS_OFFSET = uVar6;
  System__LStrArrayClr(&local_10,3,uVar2,&LAB_021a6584);
  return;
}

