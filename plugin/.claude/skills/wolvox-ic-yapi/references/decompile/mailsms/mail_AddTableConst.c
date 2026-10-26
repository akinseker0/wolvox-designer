// mail_AddTableConst  entry=0233f39c  body=283 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409848  System.@UStrCatN
//   0x43a5cc  Variants.@VarFromUStr
//   0x617e34  DB.TDataSet.Append
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
// --- Referans verilen string'ler ---
//   0x233f510  " ("



void mail_AddTableConst(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  int *piVar1;
  int iVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 *puVar4;
  undefined4 uVar5;
  undefined *puVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_34 = &stack0xfffffffc;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  uStack_24 = 0;
  puStack_38 = &DAT_0233f4b7;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_3c;
  uVar7 = param_2;
  uVar8 = param_1;
  uStack_8 = param_3;
  System__UStrCatN(&uStack_1c,3,param_3,param_2,&DAT_0233f4d8,param_1,0);
  Variants__VarFromUStr(&uStack_18,uStack_1c);
  piVar1 = *(int **)(*(int *)(param_4 + -4) + 0x4d0);
  cVar3 = (**(code **)(*piVar1 + 0x298))(piVar1,L"FIELD_ORIGIN",&uStack_18);
  if (cVar3 == '\0') {
    TDataSet_Append(*(undefined4 *)(*(int *)(param_4 + -4) + 0x4d0));
    puVar6 = &DAT_0233f4d8;
    uVar5 = param_2;
    System__UStrCatN(&uStack_20,3);
    piVar1 = *(int **)(*(int *)(param_4 + -4) + 0x4d8);
    iVar2 = *piVar1;
    (**(code **)(iVar2 + 0xe4))(piVar1,uStack_20,iVar2,uVar5,puVar6,param_1);
    puVar6 = &DAT_0233f510;
    puVar4 = &LAB_0233f524;
    uVar5 = uStack_8;
    System__UStrCatN(&uStack_24,4);
    piVar1 = *(int **)(*(int *)(param_4 + -4) + 0x4d4);
    iVar2 = *piVar1;
    (**(code **)(iVar2 + 0xe4))(piVar1,uStack_24,iVar2,puVar4,uVar5,puVar6,param_2);
    (**(code **)(**(int **)(*(int *)(param_4 + -4) + 0x4d0) + 0x2a4))();
  }
  *in_FS_OFFSET = uVar7;
  System__LStrArrayClr(&uStack_24,3,uVar8,&LAB_0233f4be);
  Variants__VarClr(&uStack_18);
  return;
}

