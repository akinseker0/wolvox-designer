// mail_AddValue  entry=0233f528  body=370 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x454f28  Classes.TStringList.Create
//   0x4fbf90  Controls.TControl.GetText
//   0x4092d4  System.@UStrLAsg
//   0x409a70  System.@UStrCopy
//   0x409848  System.@UStrCatN
//   0x92b550  DBCtrls.TDBMemo.GetField
//   0x617ce8  DB.TDataSet.Edit
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void mail_AddValue(int *param_1,undefined4 param_2)

{
  int *piVar1;
  int *piVar2;
  int iVar3;
  int unaff_EBX;
  undefined4 unaff_ESI;
  int unaff_EDI;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined *puStackY_3c;
  undefined4 in_stack_ffffffcc;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  int iStack_c;
  undefined4 uStack_8;
  
  iVar3 = 4;
  do {
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puStack_20 = (undefined1 *)0x233f548;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_24 = &DAT_0233f69a;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  puStack_20 = &stack0xfffffffc;
  piVar1 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
  TControl_GetText(param_1,&stack0xffffffe8);
  (**(code **)(*piVar1 + 0x2c))(piVar1,unaff_ESI);
  (**(code **)(*piVar1 + 0x1c))(piVar1,&stack0xffffffe4);
  if (unaff_EDI == 0) {
    (**(code **)(*piVar1 + 0x2c))(piVar1,uStack_8);
  }
  else {
    (**(code **)(*param_1 + 0x110))(param_1,&stack0xffffffec);
    iVar3 = (**(code **)(*piVar1 + 0x14))();
    if (iVar3 + -1 < 0) {
      System__UStrLAsg(&iStack_c,0);
    }
    else {
      (**(code **)(*piVar1 + 0xc))(piVar1,0,&iStack_c);
    }
    uVar4 = 0;
    if (iStack_c != 0) {
      uVar4 = *(undefined4 *)(iStack_c + -4);
    }
    System__UStrCopy(iStack_c,0,unaff_EBX,&puStack_20);
    in_stack_ffffffcc = uStack_8;
    System__UStrCopy(iStack_c,unaff_EBX + 1,uVar4,&puStack_24,uStack_8,puStack_20);
    puStackY_3c = puStack_24;
    System__UStrCatN(&iStack_c,3);
    iVar3 = (**(code **)(*piVar1 + 0x14))();
    if (iVar3 + -1 < 0) {
      (**(code **)(*piVar1 + 0x38))(piVar1,iStack_c);
    }
    else {
      (**(code **)(*piVar1 + 0x20))(piVar1,0,iStack_c);
    }
  }
  iVar3 = TDBMemo_GetField(param_1);
  TDataSet_Edit(*(undefined4 *)(iVar3 + 0x38));
  (**(code **)(*piVar1 + 0x1c))(piVar1,&uStack_28);
  uVar4 = uStack_28;
  piVar2 = (int *)TDBMemo_GetField(param_1);
  (**(code **)(*piVar2 + 0xe4))(piVar2,uVar4);
  TObject_Free(piVar1);
  *in_FS_OFFSET = puStackY_3c;
  System__LStrArrayClr(&uStack_28,4,in_stack_ffffffcc,&LAB_0233f6a1);
  System__LStrClr(&stack0xffffffe8);
  System__LStrArrayClr(&iStack_c,2);
  return;
}

