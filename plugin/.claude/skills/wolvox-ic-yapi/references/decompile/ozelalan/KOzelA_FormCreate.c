// KOzelA_FormCreate  entry=01b3c014  body=59 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x454f28  Classes.TStringList.Create



void KOzelA_FormCreate(int param_1)

{
  undefined4 uVar1;
  
  uVar1 = TStringList_Create(&PTR_FUN_00447384,1);
  *(undefined4 *)(param_1 + 0x3c0) = uVar1;
  uVar1 = TStringList_Create(&PTR_FUN_00447384,1);
  *(undefined4 *)(param_1 + 0x3c4) = uVar1;
  uVar1 = TStringList_Create(&PTR_FUN_00447384,1);
  *(undefined4 *)(param_1 + 0x3c8) = uVar1;
  return;
}

