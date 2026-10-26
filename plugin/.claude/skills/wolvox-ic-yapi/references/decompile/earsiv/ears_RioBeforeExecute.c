// TAsEArsiv_SUPER_RioBeforeExecute  entry=013016c4  body=137 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x13016c4  AsEArsiv_SUPERU.TAsEArsiv_SUPER.RioBeforeExecute
//   0x12b4778  AsSuper_GenelU.XMLReplace_SUPER
//   0x454fec  Classes.TStream.SetPosition
//   0xd2c9e8  AsEGenelU.TempDizini
//   0x4096a4  System.@UStrCat
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1301770  "EArşiv_Request.xml"



void TAsEArsiv_SUPER_RioBeforeExecute(int param_1,undefined4 param_2,undefined4 param_3)

{
  undefined *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  puStack_24 = &stack0xfffffffc;
  local_8 = 0;
  puStack_1c = &DAT_01301757;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  puStack_28 = &DAT_01301737;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  AsSuper_GenelU_XMLReplace_SUPER(param_3,param_2,*(undefined4 *)(param_1 + 0x48));
  TStream_SetPosition(param_3);
  (**(code **)(**(int **)(param_1 + 0x40) + 0x70))(*(int **)(param_1 + 0x40),param_3);
  AsEGenelU_TempDizini(&local_8);
  System__UStrCat(&local_8,&DAT_01301770);
  (**(code **)(**(int **)(param_1 + 0x40) + 0x7c))(*(int **)(param_1 + 0x40),local_8);
  puVar1 = puStack_1c;
  *in_FS_OFFSET = 0;
  *in_FS_OFFSET = puStack_24;
  puStack_1c = &LAB_0130175e;
  uStack_20 = 0x1301756;
  System__LStrClr(&local_8,puStack_24,puVar1);
  return;
}

