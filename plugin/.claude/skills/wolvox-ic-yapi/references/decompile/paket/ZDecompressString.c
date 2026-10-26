// AsScriptGenelU_ZDecompressString  entry=017224e0  body=165 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17224e0  AsScriptGenelU.ZDecompressString
//   0x40867c  System.@LStrAddRef
//   0x409280  System.@UStrAsg
//   0x455f24  Classes.TStringStream.Create
//   0x4560b0  Classes.TStringStream.Create
//   0x48d1ac  ZLib.TZDecompressionStream.Create
//   0x455290  Classes.TStream.CopyFrom
//   0x406a0c  System.TObject.Free



void AsScriptGenelU_ZDecompressString(undefined4 param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined1 *puStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 *local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_1c = (undefined1 *)0x17224f4;
  local_c = param_2;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_20 = &DAT_017225de;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puStack_28 = (undefined1 *)0x172250c;
  puStack_1c = &stack0xfffffffc;
  System__UStrAsg(local_c,0);
  puStack_28 = (undefined1 *)0x172251b;
  local_10 = TStringStream_Create(&PTR_LAB_004489e0,1,local_8);
  puStack_28 = (undefined1 *)0x172252a;
  local_14 = TStringStream_Create(&PTR_LAB_004489e0,1);
  puStack_2c = &DAT_017225c1;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  puStack_34 = (undefined1 *)0x172254a;
  puStack_28 = &stack0xfffffffc;
  local_18 = (undefined4 *)TZDecompressionStream_Create(&PTR_LAB_0048c808,1,local_10);
  puStack_38 = &DAT_01722585;
  puStack_3c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_3c;
  puStack_34 = &stack0xfffffffc;
  uVar2 = (**(code **)*local_18)();
  TStream_CopyFrom(local_14,local_18);
  puVar1 = puStack_3c;
  *in_FS_OFFSET = uVar2;
  puStack_3c = &LAB_0172258c;
  TObject_Free(local_18,uVar2,puVar1);
  return;
}

