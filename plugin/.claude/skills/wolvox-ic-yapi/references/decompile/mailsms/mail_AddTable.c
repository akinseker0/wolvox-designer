// K_MailSMSSablonU_AddTable  entry=0233f084  body=673 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x233f084  K_MailSMSSablonU.AddTable
//   0x40a370  System.@AddRefArray
//   0x605310  DB.TFields.GetCount
//   0x6052b8  DB.TFields.GetField
//   0x409848  System.@UStrCatN
//   0x43a5cc  Variants.@VarFromUStr
//   0x617e34  DB.TDataSet.Append
//   0x24ed69c  Genel._
//   0x409a08  System.@UStrEqual
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x233f384  " ("



void K_MailSMSSablonU_AddTable(undefined4 param_1,int param_2,undefined4 param_3,int param_4,undefined4 param_5,
                 int param_6,int param_7)

{
  int *piVar1;
  undefined4 uVar2;
  char cVar3;
  int iVar4;
  int iVar5;
  int *piVar6;
  undefined4 *puVar7;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar8;
  undefined1 *puVar9;
  undefined4 local_44;
  undefined *local_40;
  undefined4 local_3c;
  undefined *local_38;
  undefined *local_34;
  undefined4 local_30;
  undefined4 local_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 *puVar10;
  int local_14;
  int local_10;
  undefined4 local_c;
  undefined4 *local_8;
  
  iVar5 = 7;
  do {
    local_c = 0;
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  LOCK();
  UNLOCK();
  for (iVar5 = param_4; -1 < iVar5; iVar5 = iVar5 + -1) {
  }
  puVar10 = (undefined4 *)&stack0xffffffe0;
  for (iVar5 = param_6; -1 < iVar5; iVar5 = iVar5 + -1) {
  }
  local_8 = (undefined4 *)&stack0xffffffe0;
  for (iVar5 = param_2; -1 < iVar5; iVar5 = iVar5 + -1) {
  }
  piVar6 = (int *)&stack0xffffffe0;
  puStack_24 = (undefined1 *)0x233f0e7;
  System__AddRefArray(&stack0xffffffe0,&DAT_004012cc,param_6 + 1);
  puStack_24 = (undefined1 *)0x233f0f9;
  System__AddRefArray(&stack0xffffffe0,&DAT_004012cc,param_4 + 1);
  puStack_28 = &DAT_0233f325;
  local_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_2c;
  puStack_24 = &stack0xfffffffc;
  if (-1 < param_2) {
    local_14 = param_2 + 1;
    puVar7 = local_8;
    puStack_24 = &stack0xfffffffc;
    do {
      local_30 = 0x233f126;
      iVar5 = TFields_GetCount(*(undefined4 *)(*piVar6 + 0x34));
      if (-1 < iVar5 + -1) {
        local_10 = 0;
        do {
          local_30 = 0;
          local_34 = (undefined *)*puVar7;
          local_38 = &DAT_0233f34c;
          local_3c = 0x233f156;
          iVar4 = TFields_GetField(*(undefined4 *)(*piVar6 + 0x34),local_10);
          local_3c = *(undefined4 *)(iVar4 + 0x3c);
          local_40 = (undefined *)0x233f166;
          System__UStrCatN(&local_30,3);
          local_40 = (undefined *)0x233f171;
          Variants__VarFromUStr(&local_2c,local_30);
          piVar1 = *(int **)(*(int *)(param_7 + -4) + 0x4d0);
          local_40 = (undefined *)0x233f18d;
          cVar3 = (**(code **)(*piVar1 + 0x298))(piVar1,L"FIELD_ORIGIN",&local_2c);
          uVar8 = cVar3 == '\0';
          if ((bool)uVar8) {
            local_30 = 0x233f1a6;
            TDataSet_Append(*(undefined4 *)(*(int *)(param_7 + -4) + 0x4d0));
            local_30 = *puVar7;
            local_34 = &DAT_0233f34c;
            local_38 = (undefined *)0x233f1ba;
            iVar4 = TFields_GetField(*(undefined4 *)(*piVar6 + 0x34),local_10);
            local_38 = *(undefined **)(iVar4 + 0x3c);
            local_3c = 0x233f1ca;
            System__UStrCatN(&local_34,3);
            piVar1 = *(int **)(*(int *)(param_7 + -4) + 0x4d8);
            local_3c = 0x233f1e1;
            (**(code **)(*piVar1 + 0xe4))(piVar1,local_34);
            piVar1 = *(int **)(*(int *)(param_7 + -4) + 0x4d8);
            local_3c = 0x233f1f5;
            (**(code **)(*piVar1 + 0x74))(piVar1,&local_38);
            local_3c = 0x233f200;
            Genel__(local_38,&local_c);
            piVar1 = *(int **)(*(int *)(param_7 + -4) + 0x4d8);
            local_3c = 0x233f214;
            (**(code **)(*piVar1 + 0x74))(piVar1,&local_3c);
            uVar2 = local_3c;
            local_3c = 0x233f21f;
            System__UStrEqual(local_c,uVar2);
            if ((bool)uVar8) {
              local_3c = 0x233f247;
              iVar4 = TFields_GetField(*(undefined4 *)(*piVar6 + 0x34),local_10);
              piVar1 = *(int **)(*(int *)(param_7 + -4) + 0x4d4);
              local_3c = 0x233f25e;
              (**(code **)(*piVar1 + 0xe4))(piVar1,*(undefined4 *)(iVar4 + 0x3c));
            }
            else {
              piVar1 = *(int **)(*(int *)(param_7 + -4) + 0x4d4);
              local_3c = 0x233f238;
              (**(code **)(*piVar1 + 0xe4))(piVar1,local_c);
            }
            piVar1 = *(int **)(*(int *)(param_7 + -4) + 0x4d4);
            local_3c = 0x233f274;
            (**(code **)(*piVar1 + 0x74))(piVar1,&local_44);
            local_3c = local_44;
            local_40 = &DAT_0233f384;
            local_44 = *puVar10;
            puVar9 = &LAB_0233f398;
            System__UStrCatN(&local_40,4);
            (**(code **)(*piVar1 + 0xe4))(piVar1,local_40,*piVar1,puVar9);
            (**(code **)(**(int **)(*(int *)(param_7 + -4) + 0x4d0) + 0x2a4))();
          }
          local_10 = local_10 + 1;
          iVar5 = iVar5 + -1;
        } while (iVar5 != 0);
      }
      puVar10 = puVar10 + 1;
      puVar7 = puVar7 + 1;
      piVar6 = piVar6 + 1;
      local_14 = local_14 + -1;
    } while (local_14 != 0);
  }
  puVar9 = puStack_24;
  *in_FS_OFFSET = local_2c;
  puStack_24 = &LAB_0233f32c;
  puStack_28 = (undefined *)0x233f2f0;
  System__LStrArrayClr(&local_44,6,puVar9);
  puStack_28 = (undefined *)0x233f2f8;
  Variants__VarClr(&local_2c);
  puStack_28 = (undefined *)0x233f300;
  System__LStrClr(&local_c);
  puStack_28 = (undefined *)0x233f312;
  System__FinalizeArray(local_8,&DAT_004012cc,param_6 + 1);
  puStack_28 = (undefined *)0x233f324;
  System__FinalizeArray(&stack0xffffffe0,&DAT_004012cc,param_4 + 1);
  return;
}

