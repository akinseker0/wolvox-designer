// GMGenelU_GMTempFisAktar  entry=019788e0  body=481 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19788e0  GMGenelU.GMTempFisAktar
//   0x40867c  System.@LStrAddRef
//   0x454f28  Classes.TStringList.Create
//   0x617e34  DB.TDataSet.Append
//   0x409a70  System.@UStrCopy
//   0x1978860  GMGenelU.GetParam
//   0x406a0c  System.TObject.Free



void GMGenelU_GMTempFisAktar(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8,
                 undefined4 param_9,undefined4 param_10,undefined4 param_11,undefined4 param_12)

{
  int iVar1;
  undefined *puVar2;
  int *in_FS_OFFSET;
  int iStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  int iStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  int *local_8;
  
  local_1c = 0;
  local_18 = 0;
  local_14 = 0;
  puStack_2c = (undefined1 *)0x1978904;
  local_10 = param_3;
  local_c = param_2;
  System__LStrAddRef(param_2);
  puStack_2c = (undefined1 *)0x197890c;
  System__LStrAddRef(local_10);
  puStack_2c = (undefined1 *)0x1978914;
  System__LStrAddRef(param_10);
  puStack_2c = (undefined1 *)0x197891c;
  System__LStrAddRef(param_9);
  puStack_2c = (undefined1 *)0x1978924;
  System__LStrAddRef(param_8);
  puStack_2c = (undefined1 *)0x197892c;
  System__LStrAddRef(param_5);
  puStack_2c = (undefined1 *)0x1978934;
  System__LStrAddRef(param_4);
  puVar2 = PTR_DAT_026cf018;
  puStack_30 = &DAT_01978afd;
  iStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_34;
  puStack_3c = &DAT_01978ac1;
  iStack_40 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_40;
  puStack_38 = &stack0xfffffffc;
  puStack_2c = &stack0xfffffffc;
  local_8 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
  (**(code **)(*local_8 + 0x2c))(local_8,param_4);
  TDataSet_Append(*(undefined4 *)(*(int *)puVar2 + 0xa8));
  (**(code **)(**(int **)(*(int *)puVar2 + 0xac) + 0xc4))();
  iVar1 = **(int **)(*(int *)puVar2 + 0xb8);
  (**(code **)(iVar1 + 0xd4))(*(int **)(*(int *)puVar2 + 0xb8),param_1,iVar1,param_11);
  (**(code **)(**(int **)(*(int *)puVar2 + 0xb0) + 0xe4))(*(int **)(*(int *)puVar2 + 0xb0),local_c);
  (**(code **)(**(int **)(*(int *)puVar2 + 0xbc) + 0xe4))(*(int **)(*(int *)puVar2 + 0xbc),local_10)
  ;
  System__UStrCopy(param_10,1,100);
  (**(code **)(**(int **)(*(int *)puVar2 + 0xb4) + 0xe4))(*(int **)(*(int *)puVar2 + 0xb4),local_14)
  ;
  (**(code **)(**(int **)(*(int *)puVar2 + 0xd0) + 0xe4))(*(int **)(*(int *)puVar2 + 0xd0),param_9);
  (**(code **)(**(int **)(*(int *)puVar2 + 0xe0) + 0xe4))(*(int **)(*(int *)puVar2 + 0xe0),param_8);
  (**(code **)(**(int **)(*(int *)puVar2 + 0xf8) + 0xd4))(*(int **)(*(int *)puVar2 + 0xf8),param_7);
  (**(code **)(**(int **)(*(int *)puVar2 + 0x1dc) + 0xd4))
            (*(int **)(*(int *)puVar2 + 0x1dc),param_6);
  (**(code **)(**(int **)(*(int *)puVar2 + 0x1f8) + 0xe4))
            (*(int **)(*(int *)puVar2 + 0x1f8),param_5);
  GMGenelU_GetParam(L"belgeTuru",0,&local_18,&stack0xfffffffc);
  (**(code **)(**(int **)(*(int *)puVar2 + 0x234) + 0xe4))
            (*(int **)(*(int *)puVar2 + 0x234),local_18);
  GMGenelU_GetParam(L"belgeTuruDiger",0,&local_1c,&stack0xfffffffc);
  (**(code **)(**(int **)(*(int *)puVar2 + 0x238) + 0xe4))
            (*(int **)(*(int *)puVar2 + 0x238),local_1c);
  (**(code **)(**(int **)(*(int *)puVar2 + 0xa8) + 0x2a4))();
  *in_FS_OFFSET = (int)&local_14;
  TObject_Free(local_8,&local_14,param_12,&LAB_01978ac8);
  return;
}

