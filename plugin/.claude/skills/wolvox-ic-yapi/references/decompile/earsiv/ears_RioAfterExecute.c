// ears_RioAfterExecute  entry=01301798  body=125 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x454fec  Classes.TStream.SetPosition
//   0xd2c9e8  AsEGenelU.TempDizini
//   0x4096a4  System.@UStrCat
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1301838  "EArşiv_Response.xml"



void ears_RioAfterExecute(int param_1,undefined4 param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_1c = &DAT_0130181f;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_28 = &DAT_013017ff;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  TStream_SetPosition(param_3,param_2,param_3,0,0);
  (**(code **)(**(int **)(param_1 + 0x44) + 0x70))(*(int **)(param_1 + 0x44),param_3);
  AsEGenelU_TempDizini(&uStack_8);
  System__UStrCat(&uStack_8,&DAT_01301838);
  (**(code **)(**(int **)(param_1 + 0x44) + 0x7c))(*(int **)(param_1 + 0x44),uStack_8);
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_2c;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_01301826;
  puStack_1c = (undefined *)0x130181e;
  System__LStrClr(&uStack_8,uStack_20,puVar1);
  return;
}

