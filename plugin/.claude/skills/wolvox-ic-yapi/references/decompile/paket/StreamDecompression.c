// AsScriptGenelU_StreamDecompression  entry=01721148  body=104 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1721148  AsScriptGenelU.StreamDecompression
//   0x4069dc  System.TObject.Create
//   0x48d1ac  ZLib.TZDecompressionStream.Create
//   0x455290  Classes.TStream.CopyFrom
//   0x454fec  Classes.TStream.SetPosition
//   0x406a0c  System.TObject.Free



void AsScriptGenelU_StreamDecompression(undefined4 param_1)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 *puStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  
  puStack_14 = (undefined1 *)0x172115d;
  uVar2 = TObject_Create(&PTR_LAB_00448650,1);
  puStack_14 = (undefined1 *)0x172116e;
  uVar3 = TZDecompressionStream_Create(&PTR_LAB_0048c808,1,param_1);
  puStack_18 = &DAT_017211b0;
  puStack_1c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_1c;
  puStack_14 = &stack0xfffffffc;
  TStream_CopyFrom(uVar2,uVar3);
  TStream_SetPosition(uVar2);
  puVar1 = puStack_1c;
  *in_FS_OFFSET = 0;
  puStack_1c = &LAB_017211b7;
  TObject_Free(uVar3,0,puVar1);
  return;
}

