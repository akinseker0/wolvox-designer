// AsScriptGenelU_StreamCompression  entry=017210bc  body=122 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17210bc  AsScriptGenelU.StreamCompression
//   0x454fec  Classes.TStream.SetPosition
//   0x4069dc  System.TObject.Create
//   0x48ced0  ZLib.TZCompressionStream.Create
//   0x455290  Classes.TStream.CopyFrom
//   0x406a0c  System.TObject.Free



void AsScriptGenelU_StreamCompression(undefined4 *param_1)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined1 *puStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  
  puStack_14 = (undefined1 *)0x0;
  puStack_18 = (undefined *)0x0;
  puStack_1c = (undefined1 *)0x17210d0;
  TStream_SetPosition(param_1);
  puStack_14 = (undefined1 *)0x17210dc;
  uVar2 = TObject_Create(&PTR_LAB_00448650,1);
  puStack_18 = (undefined *)0x17210f1;
  puStack_14 = (undefined1 *)uVar2;
  uVar3 = TZCompressionStream_Create(&LAB_0048c530,1,3);
  puStack_18 = &DAT_01721136;
  puStack_1c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_1c;
  puStack_14 = &stack0xfffffffc;
  uVar4 = (**(code **)*param_1)();
  TStream_CopyFrom(uVar3,param_1);
  TStream_SetPosition(uVar2);
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uVar4;
  puStack_1c = &LAB_0172113d;
  TObject_Free(uVar3,uVar4,puVar1);
  return;
}

