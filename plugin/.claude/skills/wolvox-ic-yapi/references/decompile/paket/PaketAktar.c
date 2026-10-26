// TF_ScriptItemF_AsSpeedButtonPaketAktarClick  entry=010932a0  body=176 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x10932a0  F_ScriptItemU.TF_ScriptItemF.AsSpeedButtonPaketAktarClick
//   0x1092c48  F_ScriptItemU.TF_ScriptItemF.Locate
//   0x4d6178  Forms.TCustomForm.Create
//   0x108ddfc  K_ScriptExportU.TK_ScriptExportF.SetComponent
//   0x1796a6c  AsGenelU.TAsGenelCmp.ControlDilYukle
//   0x10951b4  F_ScriptItemU.PanelItemAyarla
//   0x406a0c  System.TObject.Free



void TF_ScriptItemF_AsSpeedButtonPaketAktarClick(int param_1,int param_2)

{
  undefined4 uVar1;
  undefined *puVar2;
  char cVar3;
  int *piVar4;
  int iVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  
  puStack_14 = (undefined1 *)0x10932b1;
  cVar3 = TF_ScriptItemF_Locate(param_1);
  if (cVar3 != '\0') {
    puStack_14 = (undefined1 *)0x10932c7;
    piVar4 = (int *)TCustomForm_Create(&PTR_FUN_0108a378,1,param_1);
    puStack_18 = &DAT_0109334b;
    uStack_1c = *in_FS_OFFSET;
    *in_FS_OFFSET = &uStack_1c;
    uVar1 = *(undefined4 *)(param_1 + 0x494);
    puStack_14 = &stack0xfffffffc;
    TK_ScriptExportF_SetComponent(piVar4,param_2 != *(int *)(param_1 + 0x3ec),*(undefined4 *)(param_1 + 0x4a0));
    TAsGenelCmp_ControlDilYukle(*(undefined4 *)(param_1 + 0x4a0),piVar4);
    iVar5 = (**(code **)(*piVar4 + 0x110))();
    if (iVar5 == 1) {
      F_ScriptItemU_PanelItemAyarla(*(undefined4 *)(param_1 + 0x4a0),*(undefined4 *)(param_1 + 0x494),
                   *(undefined4 *)(param_1 + 0x4a8),0);
    }
    puVar2 = puStack_18;
    *in_FS_OFFSET = uVar1;
    puStack_18 = (undefined *)0x1093352;
    uStack_1c = 0x109334a;
    TObject_Free(piVar4,0,puVar2);
    return;
  }
  return;
}

