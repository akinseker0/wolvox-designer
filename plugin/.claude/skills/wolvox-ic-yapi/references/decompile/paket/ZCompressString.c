// ZCompressString  entry=017223dc  body=169 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x409280  System.@UStrAsg
//   0x455f24  Classes.TStringStream.Create
//   0x4560b0  Classes.TStringStream.Create
//   0x48ce70  ZLib.TZCompressionStream.Create
//   0x455290  Classes.TStream.CopyFrom
//   0x406a0c  System.TObject.Free



void ZCompressString(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  undefined *puVar1;
  undefined4 *puVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined *puStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  
  puStack_20 = (undefined1 *)0x17223f3;
  System__LStrAddRef(param_1);
  puStack_24 = &UNK_017224d2;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  puStack_2c = (undefined1 *)0x172240b;
  puStack_20 = &stack0xfffffffc;
  System__UStrAsg(param_3,0);
  puStack_2c = (undefined1 *)0x172241a;
  puVar2 = (undefined4 *)TStringStream_Create(&PTR_LAB_004489e0,1,param_1);
  puStack_2c = (undefined1 *)0x1722429;
  uVar3 = TStringStream_Create(&PTR_LAB_004489e0,1);
  puStack_30 = &UNK_017224b5;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  puStack_3c = (undefined *)0x172244a;
  puStack_38 = (undefined1 *)param_2;
  puStack_2c = &stack0xfffffffc;
  uVar3 = TZCompressionStream_Create(&LAB_0048c530,1,uVar3);
  puStack_3c = &UNK_01722485;
  puStack_40 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_40;
  puStack_38 = &stack0xfffffffc;
  uVar4 = (**(code **)*puVar2)();
  TStream_CopyFrom(uVar3,puVar2);
  puVar1 = puStack_40;
  *in_FS_OFFSET = uVar4;
  puStack_40 = &UNK_0172248c;
  TObject_Free(uVar3,uVar4,puVar1);
  return;
}

