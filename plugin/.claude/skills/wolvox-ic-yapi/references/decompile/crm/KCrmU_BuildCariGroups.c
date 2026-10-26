// TK_CrmF_BuildCariGroups  entry=01d9d6b0  body=612 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d9d6b0  K_CrmU.TK_CrmF.BuildCariGroups
//   0x53e558  ComCtrls.TTreeNodes.Clear
//   0x6178cc  DB.TDataSet.First
//   0x409a08  System.@UStrEqual
//   0x53e664  ComCtrls.TTreeNodes.Add
//   0x53cf90  ComCtrls.TTreeNode.SetImageIndex
//   0x53e614  ComCtrls.TTreeNodes.AddChild
//   0x617be8  DB.TDataSet.Next
//   0x540874  ComCtrls.TCustomTreeView.FullExpand
//   0x407e58  System.@LStrArrayClr



void TK_CrmF_BuildCariGroups(int param_1)

{
  undefined *puVar1;
  undefined1 *puVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  int iVar6;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar7;
  undefined4 local_34;
  undefined4 local_30;
  undefined1 *local_2c;
  undefined1 *local_28;
  undefined4 local_24;
  undefined *local_20;
  undefined1 *local_1c;
  
  puVar1 = PTR_DAT_026cf5f0;
  local_1c = &stack0xfffffffc;
  iVar6 = 6;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  local_20 = &DAT_01d9d914;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_28 = (undefined1 *)0x1d9d6e9;
  TTreeNodes_Clear(*(undefined4 *)(*(int *)(param_1 + 0xd4c) + 0x2d8));
  local_28 = (undefined1 *)0x1d9d6f6;
  TDataSet_First(*(undefined4 *)(*(int *)puVar1 + 0x398));
  while( true ) {
    uVar7 = *(char *)(*(int *)(*(int *)puVar1 + 0x398) + 0xa5) == '\0';
    if (!(bool)uVar7) break;
    local_28 = (undefined1 *)0x1d9d70b;
    (**(code **)(**(int **)(*(int *)puVar1 + 0x3a0) + 0x74))
              (*(int **)(*(int *)puVar1 + 0x3a0),&stack0xfffffff0);
    local_28 = (undefined1 *)0x1d9d718;
    System__UStrEqual(unaff_EBX,L"CARI");
    if ((bool)uVar7) {
      local_28 = (undefined1 *)0x1d9d72e;
      (**(code **)(**(int **)(*(int *)puVar1 + 0x39c) + 0x74))
                (*(int **)(*(int *)puVar1 + 0x39c),&stack0xffffffec);
      local_28 = (undefined1 *)0x1d9d744;
      uVar3 = TTreeNodes_Add(*(undefined4 *)(*(int *)(param_1 + 0xd4c) + 0x2d8),0,unaff_ESI);
      local_28 = (undefined1 *)0x1d9d754;
      TTreeNode_SetImageIndex(uVar3,1);
      local_28 = (undefined1 *)0x1d9d761;
      TDataSet_First(*(undefined4 *)(*(int *)puVar1 + 0x3a4));
      while (uVar7 = *(char *)(*(int *)(*(int *)puVar1 + 0x3a4) + 0xa5) == '\0', (bool)uVar7) {
        local_28 = (undefined1 *)0x1d9d776;
        (**(code **)(**(int **)(*(int *)puVar1 + 0x3ac) + 0x74))
                  (*(int **)(*(int *)puVar1 + 0x3ac),&stack0xffffffe8);
        local_28 = (undefined1 *)0x1d9d783;
        System__UStrEqual(unaff_EDI,L"CARI");
        if ((bool)uVar7) {
          local_28 = (undefined1 *)0x1d9d799;
          (**(code **)(**(int **)(*(int *)puVar1 + 0x3b0) + 0x74))
                    (*(int **)(*(int *)puVar1 + 0x3b0),&local_1c);
          local_28 = local_1c;
          local_2c = (undefined1 *)0x1d9d7ad;
          (**(code **)(**(int **)(*(int *)puVar1 + 0x39c) + 0x74))
                    (*(int **)(*(int *)puVar1 + 0x39c),&local_20);
          puVar2 = local_28;
          local_28 = (undefined1 *)0x1d9d7b6;
          System__UStrEqual(puVar2,local_20);
          if ((bool)uVar7) {
            local_28 = (undefined1 *)0x1d9d7cc;
            (**(code **)(**(int **)(*(int *)puVar1 + 0x3a8) + 0x74))
                      (*(int **)(*(int *)puVar1 + 0x3a8),&local_24);
            local_28 = (undefined1 *)0x1d9d7e3;
            uVar4 = TTreeNodes_AddChild(*(undefined4 *)(*(int *)(param_1 + 0xd4c) + 0x2d8),uVar3,local_24);
            local_28 = (undefined1 *)0x1d9d7f3;
            TTreeNode_SetImageIndex(uVar4,1);
            local_28 = (undefined1 *)0x1d9d800;
            TDataSet_First(*(undefined4 *)(*(int *)puVar1 + 0x3b4));
            while (uVar7 = *(char *)(*(int *)(*(int *)puVar1 + 0x3b4) + 0xa5) == '\0', (bool)uVar7)
            {
              local_28 = (undefined1 *)0x1d9d815;
              (**(code **)(**(int **)(*(int *)puVar1 + 0x3bc) + 0x74))
                        (*(int **)(*(int *)puVar1 + 0x3bc),&local_28);
              puVar2 = local_28;
              local_28 = (undefined1 *)0x1d9d822;
              System__UStrEqual(puVar2,L"CARI");
              if ((bool)uVar7) {
                local_28 = (undefined1 *)0x1d9d834;
                (**(code **)(**(int **)(*(int *)puVar1 + 0x3c0) + 0x74))
                          (*(int **)(*(int *)puVar1 + 0x3c0),&local_2c);
                local_28 = local_2c;
                local_2c = (undefined1 *)0x1d9d848;
                (**(code **)(**(int **)(*(int *)puVar1 + 0x3a8) + 0x74))
                          (*(int **)(*(int *)puVar1 + 0x3a8),&local_30);
                puVar2 = local_28;
                local_28 = (undefined1 *)0x1d9d851;
                System__UStrEqual(puVar2,local_30);
                if ((bool)uVar7) {
                  local_28 = (undefined1 *)0x1d9d863;
                  (**(code **)(**(int **)(*(int *)puVar1 + 0x3b8) + 0x74))
                            (*(int **)(*(int *)puVar1 + 0x3b8),&local_34);
                  local_28 = (undefined1 *)0x1d9d87a;
                  uVar5 = TTreeNodes_AddChild(*(undefined4 *)(*(int *)(param_1 + 0xd4c) + 0x2d8),uVar4,
                                       local_34);
                  local_28 = (undefined1 *)0x1d9d888;
                  TTreeNode_SetImageIndex(uVar5,1);
                }
              }
              local_28 = (undefined1 *)0x1d9d895;
              TDataSet_Next(*(undefined4 *)(*(int *)puVar1 + 0x3b4));
            }
          }
        }
        local_28 = (undefined1 *)0x1d9d8b7;
        TDataSet_Next(*(undefined4 *)(*(int *)puVar1 + 0x3a4));
      }
    }
    local_28 = (undefined1 *)0x1d9d8d9;
    TDataSet_Next(*(undefined4 *)(*(int *)puVar1 + 0x398));
  }
  local_28 = (undefined1 *)0x1d9d8f9;
  TCustomTreeView_FullExpand(*(undefined4 *)(param_1 + 0xd4c));
  puVar2 = local_1c;
  *in_FS_OFFSET = local_24;
  local_1c = &LAB_01d9d91b;
  local_20 = (undefined *)0x1d9d913;
  System__LStrArrayClr(&local_34,10,puVar2);
  return;
}

