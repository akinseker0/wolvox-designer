// TK_TeklifF_FaturalandirExecute  entry=01d371a4  body=336 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d371a4  K_TeklifU.TK_TeklifF.FaturalandirExecute
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x24ecbd8  Genel.FormGoster
//   0x1d39264  K_TeklifU.TK_TeklifF.VerilenTeklifMi
//   0x1d02250  F_TeklifFaturalandirU.TF_TeklifFaturalandirF.SetTeklifTuru
//   0x4e0a1c  Forms.TApplication.ProcessMessages
//   0x1d03388  F_TeklifFaturalandirU.TF_TeklifFaturalandirF.FisDurumAyarla
//   0x407e58  System.@LStrArrayClr



void TK_TeklifF_FaturalandirExecute(int param_1,int param_2)

{
  short sVar1;
  char cVar2;
  int iVar3;
  undefined4 uVar4;
  uint uVar5;
  uint uVar6;
  int extraout_EDX;
  uint unaff_EBX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  puStack_28 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  puStack_2c = &DAT_01d372f4;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x9ac),0,0,
                       *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  if (cVar2 == '\0') {
    iVar3 = (**(code **)(**(int **)(param_1 + 0x9b0) + 0x68))();
    if (extraout_EDX == 0) {
      if (iVar3 == 0) goto LAB_01d37206;
    }
    else if (extraout_EDX < 0) goto LAB_01d37206;
    uVar4 = 0;
  }
  else {
LAB_01d37206:
    uVar4 = 1;
  }
  System_LoadResString(PTR_PTR_026ccc64,&local_10);
  Genel__(local_10,&local_c);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar4,local_c);
  if (param_2 == *(int *)(param_1 + 0x828)) {
    unaff_EBX = 2;
  }
  else if (param_2 == *(int *)(param_1 + 0x824)) {
    unaff_EBX = 1;
  }
  else if (param_2 == *(int *)(param_1 + 0xdc4)) {
    unaff_EBX = 3;
  }
  local_8 = 0;
  uVar5 = unaff_EBX & 0xff;
  uVar4 = 0;
  Genel_FormGoster(&PTR_FUN_01cfe4e0,&local_8,1,0,0,uVar5,1);
  uVar6 = TK_TeklifF_VerilenTeklifMi(param_1);
  TF_TeklifFaturalandirF_SetTeklifTuru(local_8,uVar6 ^ 1);
  if (local_8 != 0) {
    while (*(char *)(local_8 + 0x394) == '\0') {
      TApplication_ProcessMessages(*(undefined4 *)PTR_DAT_026cf3f4);
    }
    sVar1 = *(short *)(param_1 + 0x388);
    (**(code **)(**(int **)(param_1 + 0x9ec) + 0x74))(*(int **)(param_1 + 0x9ec),&local_14);
    iVar3 = **(int **)(param_1 + 0x9bc);
    (**(code **)(iVar3 + 0x74))(*(int **)(param_1 + 0x9bc),&local_18,iVar3,local_14);
    TF_TeklifFaturalandirF_FisDurumAyarla(local_8,local_18,(int)sVar1);
  }
  *in_FS_OFFSET = uVar4;
  System__LStrArrayClr(&local_18,4,uVar5,&LAB_01d372fb);
  return;
}

