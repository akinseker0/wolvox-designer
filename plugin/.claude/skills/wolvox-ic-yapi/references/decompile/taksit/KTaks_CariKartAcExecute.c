// KTaks_CariKartAcExecute  entry=01bf5240  body=53 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ecbd8  Genel.FormGoster



void KTaks_CariKartAcExecute(int param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  undefined4 extraout_EDX;
  
  uVar2 = (**(code **)(**(int **)(param_1 + 0x410) + 0x68))();
  puVar1 = PTR_DAT_026cfcfc;
  *(undefined4 *)PTR_DAT_026cfcfc = uVar2;
  *(undefined4 *)(puVar1 + 4) = extraout_EDX;
  Genel_FormGoster(&PTR_FUN_01fc08e8,PTR_DAT_026ced54,1,0,0,0xffffffff,0);
  return;
}

