// AsEFatura_WolvoxU_AddTaxTotal  entry=018b9098  body=379 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b9098  AsEFatura_WolvoxU.AddTaxTotal
//   0x40867c  System.@LStrAddRef
//   0x409a08  System.@UStrEqual
//   0x1375cb4  AsUBL.TVergi.Create
//   0x1376404  AsUBL.TList<AsUBL.TVergi>.Add
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x409280  System.@UStrAsg
//   0x407e58  System.@LStrArrayClr



void AsEFatura_WolvoxU_AddTaxTotal(char param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,int param_5,
                 undefined4 param_6,undefined4 param_7,undefined2 param_8,undefined4 param_9,
                 undefined4 param_10,undefined2 param_11,undefined4 param_12,undefined4 param_13,
                 undefined2 param_14,int param_15)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  bool bVar2;
  unkbyte10 in_ST0;
  undefined4 uStackY_38;
  undefined4 in_stack_ffffffd0;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = (undefined1 *)0x18b90b0;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_18 = (undefined1 *)0x18b90b8;
  System__LStrAddRef(local_c);
  puStack_18 = (undefined1 *)0x18b90c0;
  System__LStrAddRef(param_5);
  puStack_18 = (undefined1 *)0x18b90c8;
  System__LStrAddRef(param_4);
  puStack_1c = &DAT_018b9213;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_18 = &stack0xfffffffc;
  if (((float10)CONCAT28(param_11,CONCAT44(param_10,param_9)) <= (float10)0.0) &&
     (bVar2 = param_5 == 0, puStack_18 = &stack0xfffffffc, bVar2)) {
    puStack_18 = &stack0xfffffffc;
    System__UStrEqual(local_c,L"0003");
    if ((!bVar2) ||
       (*(char *)(*(int *)(*(int *)(*(int *)(param_15 + -8) + 0x11c) + 0x48) + 0x88) != '\x03'))
    goto LAB_018b91eb;
  }
  iVar1 = TVergi_Create(&DAT_013040b8,1);
  if (param_1 == '\0') {
    TVergi__Add(*(undefined4 *)(*(int *)(*(int *)(*(int *)(param_15 + -8) + 0x11c) + 0x48) + 0x34),
                 iVar1);
    *(undefined1 *)(iVar1 + 0x50) = 0;
  }
  else {
    TVergi__Add(*(undefined4 *)(*(int *)(*(int *)(*(int *)(param_15 + -8) + 0x11c) + 0x48) + 0x38),
                 iVar1);
    *(undefined1 *)(iVar1 + 0x50) = 1;
  }
  in_stack_ffffffd0 = 0x4000;
  uStackY_38 = 0;
  TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(param_15 + -8) + 0x48),0);
  *(unkbyte10 *)(iVar1 + 8) = in_ST0;
  *(undefined4 *)(iVar1 + 0x18) = param_9;
  *(undefined4 *)(iVar1 + 0x1c) = param_10;
  *(undefined2 *)(iVar1 + 0x20) = param_11;
  *(undefined4 *)(iVar1 + 0x28) = param_6;
  *(undefined4 *)(iVar1 + 0x2c) = param_7;
  *(undefined2 *)(iVar1 + 0x30) = param_8;
  System__UStrAsg(iVar1 + 0x34,local_8);
  System__UStrAsg(iVar1 + 0x38,local_c);
  System__UStrAsg(iVar1 + 0x3c,param_5);
  System__UStrAsg(iVar1 + 0x40,param_4);
LAB_018b91eb:
  *in_FS_OFFSET = uStackY_38;
  System__LStrArrayClr(&local_c,2,in_stack_ffffffd0,&LAB_018b921a);
  System__LStrArrayClr(&param_4,2);
  return;
}

