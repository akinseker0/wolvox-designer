// TF_SqlRaporFormPSF_ExecuteScript  entry=0163e1a0  body=134 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x163e1a0  F_SqlRaporFormPSU.TF_SqlRaporFormPSF.ExecuteScript
//   0x166ea24  AsSqlFiltreFormU.TSqlRapor.GetPrefix
//   0x409280  System.@UStrAsg
//   0x1735738  AsScriptU.TAsScript.Execute
//   0x407e34  System.@LStrClr



void TF_SqlRaporFormPSF_ExecuteScript(int param_1)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_8;
  
  puStack_14 = &stack0xfffffffc;
  local_8 = 0;
  puStack_18 = &DAT_0163e226;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  TSqlRapor_GetPrefix(*(undefined4 *)(param_1 + 0x420),&local_8);
  System__UStrAsg(*(int *)(param_1 + 0x450) + 0x4c,local_8);
  if (*(short *)(*(int *)PTR_DAT_026cea20 + 0xa2) != 0) {
    (**(code **)(*(int *)PTR_DAT_026cea20 + 0xa0))
              (*(undefined4 *)(*(int *)PTR_DAT_026cea20 + 0xa4),*(undefined4 *)(param_1 + 0x450),
               param_1);
  }
  TAsScript_Execute(*(undefined4 *)(param_1 + 0x450),0);
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_0163e22d;
  puStack_18 = (undefined *)0x163e225;
  System__LStrClr(&local_8,uStack_1c,puVar1);
  return;
}

