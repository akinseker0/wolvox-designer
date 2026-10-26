// K_MailSMSSablonU_AddModule  entry=0233ae7c  body=120 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x233ae7c  K_MailSMSSablonU.AddModule
//   0x40867c  System.@LStrAddRef
//   0xc56898  JvDBCombobox.TJvCustomDBComboBox.GetValues
//   0x407e58  System.@LStrArrayClr



void K_MailSMSSablonU_AddModule(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  int *piVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_10 = (undefined1 *)0x233ae90;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_10 = (undefined1 *)0x233ae98;
  System__LStrAddRef(local_c);
  puStack_14 = &DAT_0233aef4;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  piVar2 = *(int **)(*(int *)(*(int *)(param_4 + -4) + 0x430) + 0x2ac);
  puStack_10 = &stack0xfffffffc;
  (**(code **)(*piVar2 + 0x38))(piVar2,local_8);
  piVar2 = (int *)TJvCustomDBComboBox_GetValues(*(undefined4 *)(*(int *)(param_4 + -4) + 0x430));
  (**(code **)(*piVar2 + 0x38))(piVar2,local_c);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_0233aefb;
  puStack_14 = (undefined *)0x233aef3;
  System__LStrArrayClr(&local_c,2,puVar1);
  return;
}

