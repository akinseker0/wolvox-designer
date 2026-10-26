// Dizay_DsnStage1MoveQuery  entry=0161aab4  body=51 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x406c28  System.@IsClass



void Dizay_DsnStage1MoveQuery
               (undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined1 *param_4)

{
  char cVar1;
  
  cVar1 = System__IsClass(param_3,&PTR_FUN_00a41130);
  if ((cVar1 == '\0') && (cVar1 = System__IsClass(param_3,&PTR_FUN_015bc9cc), cVar1 == '\0')) {
    return;
  }
  *param_4 = 0;
  return;
}

