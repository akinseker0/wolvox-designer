// TK_ServisF_ServisRandevuKapat  entry=01e86080  body=87 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e86080  K_ServisU.TK_ServisF.ServisRandevuKapat
//   0x4dbae8  Forms.TCustomForm.Close



undefined * TK_ServisF_ServisRandevuKapat(int param_1)

{
  int iVar1;
  int iVar2;
  undefined *puVar3;
  undefined *extraout_EDX;
  undefined *extraout_EDX_00;
  
  puVar3 = PTR_DAT_026ccbe4;
  if (*(int *)PTR_DAT_026ccbe4 != 0) {
    iVar1 = (**(code **)(**(int **)(param_1 + 0x9a0) + 0x68))();
    iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccbe4 + 0x470) + 0x68))();
    puVar3 = extraout_EDX;
    if ((extraout_EDX_00 == extraout_EDX && iVar2 == iVar1) &&
       (puVar3 = (undefined *)(**(code **)(**(int **)(param_1 + 0xb38) + 100))(),
       puVar3 == (undefined *)0x3)) {
      puVar3 = (undefined *)TCustomForm_Close(*(undefined4 *)PTR_DAT_026ccbe4);
    }
  }
  return puVar3;
}

