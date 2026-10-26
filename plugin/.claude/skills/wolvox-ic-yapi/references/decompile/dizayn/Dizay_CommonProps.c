// TDizaynAnaF_CommonProps  entry=0161abfc  body=130 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x161abfc  DizaynAnaU.TDizaynAnaF.CommonProps
//   0x40867c  System.@LStrAddRef
//   0xc18730  DsnUnit.TDsnStage.TargetsCount
//   0xc18714  DsnUnit.TDsnStage.GetControls
//   0x4418a0  TypInfo.GetPropInfo
//   0x407e34  System.@LStrClr



void TDizaynAnaF_CommonProps(int param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  int iVar2;
  undefined4 uVar3;
  int iVar4;
  int iVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_8;
  
  puStack_1c = (undefined1 *)0x161ac12;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_20 = &DAT_0161ac7e;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puStack_1c = &stack0xfffffffc;
  iVar2 = TDsnStage_TargetsCount(*(undefined4 *)(param_1 + 0x534));
  if (-1 < iVar2 + -1) {
    iVar5 = 0;
    do {
      uVar3 = TDsnStage_GetControls(*(undefined4 *)(param_1 + 0x534),iVar5);
      iVar4 = TypInfo_GetPropInfo(uVar3,local_8,0);
      if (iVar4 == 0) break;
      iVar5 = iVar5 + 1;
      iVar2 = iVar2 + -1;
    } while (iVar2 != 0);
  }
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &LAB_0161ac85;
  puStack_20 = (undefined *)0x161ac7d;
  System__LStrClr(&local_8,uStack_24,puVar1);
  return;
}

