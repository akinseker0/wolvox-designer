// TK_SiparisF_FaturalandirExecute  entry=0251fbb4  body=363 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x251fbb4  K_SiparisU.TK_SiparisF.FaturalandirExecute
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x182c2c8  WolvoxGenel.TSiparisGenel.GetMuhasebelendirilsin
//   0x251e624  K_SiparisU.TK_SiparisF.AlinanSiparisMi
//   0x1b35ab4  D_SiparisU.TSiparisERP.FormGosterSiparisTeslim
//   0x4e0a1c  Forms.TApplication.ProcessMessages
//   0x6163b0  DB.TDataSet.FieldByName
//   0x416370  Math.IfThen
//   0x1b2c290  F_SiparisTeslimRaporu2U.TF_SiparisTeslimRaporu2F.DurumAyarla
//   0x407e58  System.@LStrArrayClr



void TK_SiparisF_FaturalandirExecute(int param_1,int param_2)

{
  char cVar1;
  uint uVar2;
  int iVar3;
  undefined4 uVar4;
  int *piVar5;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_38;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_24 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  puStack_28 = &DAT_0251fd1f;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  uVar2 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  cVar1 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x95c),0,0);
  if (cVar1 == '\0') {
    iVar3 = (**(code **)(**(int **)(param_1 + 0x960) + 0x68))();
    if (extraout_EDX == 0) {
      if (iVar3 == 0) goto LAB_0251fc15;
    }
    else if (extraout_EDX < 0) goto LAB_0251fc15;
    uVar4 = 0;
  }
  else {
LAB_0251fc15:
    uVar4 = 1;
  }
  System_LoadResString(PTR_PTR_026ccc64,&local_c);
  Genel__(local_c,&local_8);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar4,local_8);
  uStack_38 = 1;
  cVar1 = TSiparisGenel_GetMuhasebelendirilsin(&LAB_0180d7c8,*(undefined4 *)(*(int *)PTR_DAT_026ccae8 + 100),
                       *(undefined4 *)(param_1 + 0x95c));
  if (cVar1 != '\0') {
    cVar1 = TK_SiparisF_AlinanSiparisMi(param_1);
    if (cVar1 == '\0') {
      iVar3 = TSiparisERP_FormGosterSiparisTeslim(&DAT_01b2ef50,1);
    }
    else {
      iVar3 = TSiparisERP_FormGosterSiparisTeslim(&DAT_01b2ef50,2);
    }
    if (iVar3 != 0) {
      while (*(char *)(iVar3 + 0x394) == '\0') {
        TApplication_ProcessMessages(*(undefined4 *)PTR_DAT_026cf3f4);
      }
      (**(code **)(**(int **)(param_1 + 0x99c) + 0x74))(*(int **)(param_1 + 0x99c),&local_10);
      uVar4 = local_10;
      piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0xcf0),L"CARIKODU");
      (**(code **)(*piVar5 + 0x74))(piVar5,&local_14,*piVar5,uVar4);
      uStack_38 = local_14;
      uVar4 = Math_IfThen(param_2 == *(int *)(param_1 + 0x714),2,1);
      TF_SiparisTeslimRaporu2F_DurumAyarla(iVar3,uVar4,*(undefined2 *)(param_1 + 0x388));
    }
  }
  *in_FS_OFFSET = uStack_38;
  System__LStrArrayClr(&local_14,4,uVar2,&LAB_0251fd26);
  return;
}

