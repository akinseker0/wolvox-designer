// Srv_Faturalandir  entry=01e8b7b0  body=299 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af33c  AsGenelU.TAsGenelCmp.MesajBilgiExitB
//   0x24ecbd8  Genel.FormGoster
//   0x4e0a1c  Forms.TApplication.ProcessMessages
//   0x1db954c  F_ServisFaturalandirU.TF_ServisFaturalandirF.FisDurumAyarla
//   0x407e58  System.@LStrArrayClr



void Srv_Faturalandir(int param_1,int param_2)

{
  undefined4 uVar1;
  char cVar2;
  int iVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_24 = &stack0xfffffffc;
  iStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_28 = &UNK_01e8b8db;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x99c),0,0);
  if (cVar2 == '\0') {
    iVar3 = (**(code **)(**(int **)(param_1 + 0x9a0) + 0x68))();
    if (extraout_EDX == 0) {
      if (iVar3 == 0) goto LAB_01e8b805;
    }
    else if (extraout_EDX < 0) goto LAB_01e8b805;
    uVar4 = 0;
  }
  else {
LAB_01e8b805:
    uVar4 = 1;
  }
  System_LoadResString(PTR_PTR_026ccc64,&uStack_10);
  Genel__(uStack_10,&uStack_c);
  TAsGenelCmp_MesajBilgiExitB(*(undefined4 *)PTR_DAT_026cdad8,uVar4,uStack_c);
  if (param_2 == *(int *)(param_1 + 0x740)) {
    uVar4 = 1;
  }
  else {
    uVar4 = 2;
  }
  iStack_8 = 0;
  uVar6 = 0;
  Genel_FormGoster(&PTR_FUN_01db46f0,&iStack_8,1,0,0,uVar4,1);
  if (iStack_8 != 0) {
    while (*(char *)(iStack_8 + 0x394) == '\0') {
      TApplication_ProcessMessages(*(undefined4 *)PTR_DAT_026cf3f4);
    }
    *(undefined1 *)(iStack_8 + 0x674) = 1;
    (**(code **)(**(int **)(param_1 + 0x9dc) + 0x74))(*(int **)(param_1 + 0x9dc),&uStack_14);
    iVar3 = **(int **)(param_1 + 0x9ac);
    (**(code **)(iVar3 + 0x74))(*(int **)(param_1 + 0x9ac),&uStack_18,iVar3,uStack_14);
    uVar1 = uStack_18;
    uVar5 = (**(code **)(**(int **)(param_1 + 0x9a8) + 100))();
    TF_ServisFaturalandirF_FisDurumAyarla(iStack_8,uVar5,uVar1);
  }
  *in_FS_OFFSET = uVar6;
  System__LStrArrayClr(&uStack_18,4,uVar4,&UNK_01e8b8e2);
  return;
}

