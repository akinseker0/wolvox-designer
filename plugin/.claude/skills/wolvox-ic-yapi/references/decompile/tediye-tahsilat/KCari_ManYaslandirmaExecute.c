// KCari_ManYaslandirmaExecute  entry=01ff186c  body=402 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed69c  Genel._
//   0x61517c  DB.TDataSet.GetActive
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ecbd8  Genel.FormGoster
//   0x4e0a1c  Forms.TApplication.ProcessMessages
//   0x1fea5bc  F_CariManYaslandirmaU.TF_CariManYaslandirmaF.TemizleAExecute
//   0x6163b0  DB.TDataSet.FieldByName
//   0x5aa468  Mask.TCustomMaskEdit.SetText
//   0x1fea5b4  F_CariManYaslandirmaU.TF_CariManYaslandirmaF.FiltreleAExecute
//   0x409280  System.@UStrAsg
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1ff1a18  "Öncelikle cariyi belirleyiniz."



void KCari_ManYaslandirmaExecute(int param_1)

{
  undefined *puVar1;
  uint uVar2;
  undefined4 uVar3;
  int *piVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar5;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puVar1 = PTR_DAT_026cceb8;
  puStack_28 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_2c = &UNK_01ff19fe;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  Genel__(&UNK_01ff1a18,&uStack_8,0,*(undefined4 *)(param_1 + 0x684),
               *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  uVar3 = uStack_8;
  uVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x3d8));
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar2 ^ 1,uVar3);
  uVar3 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x550),0,
                       *(undefined4 *)(param_1 + 0x3d4),
                       *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  System_LoadResString(PTR_PTR_026ccc64,&uStack_10);
  Genel__(uStack_10,&uStack_c);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar3,uStack_c);
  uVar5 = 0xffffffff;
  uVar3 = 0;
  Genel_FormGoster(&PTR_FUN_01fe54b0,puVar1,1,0,0,0xffffffff,0);
  if (*(int *)puVar1 != 0) {
    while (*(char *)(*(int *)puVar1 + 0x394) == '\0') {
      TApplication_ProcessMessages(*(undefined4 *)PTR_DAT_026cf3f4);
    }
    TF_CariManYaslandirmaF_TemizleAExecute(*(undefined4 *)puVar1,param_1);
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x3d8),L"CARIKODU");
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_14);
    TCustomMaskEdit_SetText(*(undefined4 *)(*(int *)(*(int *)puVar1 + 0x614) + 0x2cc),uStack_14);
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x3d8),L"CARIKODU");
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_18);
    TCustomMaskEdit_SetText(*(undefined4 *)(*(int *)(*(int *)puVar1 + 0x614) + 0x2cc),uStack_18);
    TF_CariManYaslandirmaF_FiltreleAExecute(*(undefined4 *)puVar1,param_1);
    (**(code **)(**(int **)(param_1 + 0x564) + 0x74))(*(int **)(param_1 + 0x564),&uStack_1c);
    System__UStrAsg(*(int *)puVar1 + 0x7c8,uStack_1c);
  }
  *in_FS_OFFSET = uVar3;
  System__LStrArrayClr(&uStack_1c,6,uVar5,&UNK_01ff1a05);
  return;
}

