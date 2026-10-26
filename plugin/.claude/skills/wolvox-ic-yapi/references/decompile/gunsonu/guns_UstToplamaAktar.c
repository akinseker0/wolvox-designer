// F_GunSonuRaporuU_UstToplamaAktar  entry=023a6424  body=485 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x23a6424  F_GunSonuRaporuU.UstToplamaAktar
//   0x40867c  System.@LStrAddRef
//   0x409e30  System.Pos
//   0x4092d4  System.@UStrLAsg
//   0x409a70  System.@UStrCopy
//   0x409b40  System.@UStrDelete
//   0x6178cc  DB.TDataSet.First
//   0x409a08  System.@UStrEqual
//   0x617be8  DB.TDataSet.Next
//   0x618880  DB.TDataSet.GotoBookmark
//   0x617ce8  DB.TDataSet.Edit
//   0x407e34  System.@LStrClr
//   0x40b2f0  System.@DynArrayClear
//   0x407e58  System.@LStrArrayClr



void F_GunSonuRaporuU_UstToplamaAktar(char param_1,int param_2,undefined4 param_3,int param_4)

{
  undefined1 *puVar1;
  int iVar2;
  int *piVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  float10 in_ST0;
  float10 fVar5;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  double dStack_40;
  undefined1 *puStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 local_20;
  float10 local_1c;
  undefined4 local_10;
  int local_c;
  int local_8;
  
  local_20 = 0;
  local_10 = 0;
  local_c = 0;
  puStack_30 = (undefined1 *)0x23a6445;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  piVar3 = (int *)(param_4 + -4);
  puStack_34 = &DAT_023a6609;
  puStack_38 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_38;
  puStack_30 = &stack0xfffffffc;
  (**(code **)(**(int **)(*piVar3 + 0x404) + 0x26c))(*(int **)(*piVar3 + 0x404),&local_10);
  local_1c = (float10)(unkuint10)0;
  while (local_8 != 0) {
    iVar2 = System_Pos(&DAT_023a6624,local_8);
    if (iVar2 < 1) {
      System__UStrLAsg(&local_c,local_8);
    }
    else {
      iVar2 = System_Pos(&DAT_023a6624,local_8);
      System__UStrCopy(local_8,1,iVar2 + -1);
    }
    iVar2 = 0;
    if (local_c != 0) {
      iVar2 = *(int *)(local_c + -4);
    }
    System__UStrDelete(&local_8,1,iVar2 + 1);
    TDataSet_First(*(undefined4 *)(*piVar3 + 0x404));
    while (uVar4 = *(char *)(*(int *)(*piVar3 + 0x404) + 0xa5) == '\0', (bool)uVar4) {
      (**(code **)(**(int **)(*piVar3 + 0x41c) + 0x74))(*(int **)(*piVar3 + 0x41c),&local_20);
      System__UStrEqual(local_20,local_c);
      fVar5 = in_ST0;
      if ((bool)uVar4) {
        fVar5 = in_ST1;
        in_ST1 = in_ST2;
        in_ST2 = in_ST3;
        in_ST3 = in_ST4;
        in_ST4 = in_ST5;
        in_ST5 = in_ST6;
        if (param_1 == '\0') {
          (**(code **)(**(int **)(*piVar3 + 0x414) + 0x5c))();
          local_1c = local_1c + in_ST0;
          in_ST6 = in_ST5;
        }
        else {
          (**(code **)(**(int **)(*piVar3 + 0x410) + 0x5c))();
          local_1c = local_1c + in_ST0;
          in_ST6 = in_ST5;
        }
      }
      TDataSet_Next(*(undefined4 *)(*piVar3 + 0x404));
      in_ST0 = fVar5;
    }
  }
  TDataSet_GotoBookmark(*(undefined4 *)(*piVar3 + 0x404),local_10);
  (**(code **)(**(int **)(*piVar3 + 0x404) + 0x268))(*(int **)(*piVar3 + 0x404),local_10);
  TDataSet_Edit(*(undefined4 *)(*piVar3 + 0x404));
  fVar5 = local_1c;
  if (param_1 == '\0') {
    (**(code **)(**(int **)(*piVar3 + 0x414) + 0xcc))();
  }
  else {
    (**(code **)(**(int **)(*piVar3 + 0x410) + 0xcc))();
  }
  dStack_40 = (double)fVar5;
  (**(code **)(**(int **)(*piVar3 + 0x404) + 0x2a4))();
  puVar1 = puStack_38;
  *in_FS_OFFSET = dStack_40._0_4_;
  puStack_38 = &LAB_023a6610;
  System__LStrClr(&local_20,dStack_40._0_4_,puVar1);
  System__DynArrayClear(&local_10,&DAT_0041648c);
  System__LStrArrayClr(&local_c,2);
  return;
}

