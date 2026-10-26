// FProm_KartiniAcExecute  entry=021fe0ac  body=207 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x61517c  DB.TDataSet.GetActive
//   0x24ecbd8  Genel.FormGoster
//   0x2039b20  K_PromosyonTanimU.TK_PromosyonTanimF.SetFilterDs
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af25c  AsGenelU.TAsGenelCmp.MesajBilgiB
//   0x407e58  System.@LStrArrayClr



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FProm_KartiniAcExecute(int param_1)

{
  undefined *puVar1;
  undefined1 *puVar2;
  char cVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_021fe17b;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  cVar3 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x3c4));
  if (cVar3 != '\0') {
    iVar4 = (**(code **)(**(int **)(param_1 + 0x3c4) + 0x17c))();
    if (0 < iVar4) {
      uVar5 = (**(code **)(**(int **)(param_1 + 0x46c) + 0x68))();
      puVar1 = PTR_DAT_026cfcfc;
      *(undefined4 *)PTR_DAT_026cfcfc = uVar5;
      *(undefined4 *)(puVar1 + 4) = extraout_EDX;
      puStack_14 = (undefined1 *)0xffffffff;
      puStack_18 = (undefined *)0x0;
      uStack_1c = 0;
      Genel_FormGoster(&PTR_FUN_020341cc,_DAT_026ce510,1);
      if (*_DAT_026ce510 != 0) {
        TK_PromosyonTanimF_SetFilterDs(*_DAT_026ce510,*(undefined4 *)(param_1 + 0x3c4));
      }
      goto LAB_021fe160;
    }
  }
  System_LoadResString(PTR_PTR_026cdb58,&uStack_c);
  Genel__(uStack_c,&uStack_8);
  TAsGenelCmp_MesajBilgiB(*(undefined4 *)PTR_DAT_026cdad8,uStack_8,*(undefined4 *)(param_1 + 0x40c));
LAB_021fe160:
  puVar2 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &UNK_021fe182;
  puStack_18 = (undefined *)0x21fe17a;
  System__LStrArrayClr(&uStack_c,2,puVar2);
  return;
}

