// TAsAdminUser_Execute  entry=0176566c  body=133 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x176566c  AsAdminUserU.TAsAdminUser.Execute
//   0x176559c  AsAdminUserU.TAsAdminUser.Login
//   0x4d6178  Forms.TCustomForm.Create
//   0x406a0c  System.TObject.Free



void TAsAdminUser_Execute(int param_1,char param_2)

{
  undefined1 *puVar1;
  char cVar2;
  int *piVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  
  if (param_2 != '\0') {
    puStack_14 = (undefined1 *)0x1765681;
    cVar2 = TAsAdminUser_Login(param_1);
    if (cVar2 == '\0') {
      return;
    }
  }
  if ((*(char *)(param_1 + 0x68) == '\0') && (*(short *)(param_1 + 0x5a) != 0)) {
    puStack_14 = (undefined1 *)0x176569a;
    (**(code **)(param_1 + 0x58))(*(undefined4 *)(param_1 + 0x5c),param_1);
  }
  *(undefined1 *)(param_1 + 0x68) = 1;
  puStack_14 = (undefined1 *)0x17656ac;
  piVar3 = (int *)TCustomForm_Create(&PTR_FUN_0176202c,1,param_1);
  puStack_18 = &DAT_017656ec;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  piVar3[0xfc] = param_1;
  puStack_14 = &stack0xfffffffc;
  (**(code **)(*piVar3 + 0x110))();
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = (undefined1 *)0x17656f3;
  puStack_18 = (undefined *)0x17656eb;
  TObject_Free(piVar3,0,puVar1);
  return;
}

