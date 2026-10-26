// TDizaynAnaF_MesajBilgi  entry=0161a2d4  body=80 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x161a2d4  DizaynAnaU.TDizaynAnaF.MesajBilgi
//   0x40867c  System.@LStrAddRef
//   0x40930c  System.@UStrToPWChar
//   0x4e0edc  Forms.TApplication.MessageBox
//   0x407e34  System.@LStrClr



void TDizaynAnaF_MesajBilgi(undefined4 param_1,undefined4 param_2)

{
  undefined *puVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_14;
  undefined *puStack_10;
  undefined1 *puStack_c;
  undefined4 local_8;
  
  puStack_c = (undefined1 *)0x161a2e3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_10 = &DAT_0161a324;
  uStack_14 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_14;
  puStack_c = &stack0xfffffffc;
  uVar2 = System__UStrToPWChar(local_8);
  TApplication_MessageBox(*(undefined4 *)PTR_DAT_026cf3f4,uVar2,L"Bilgi");
  puVar1 = puStack_10;
  *in_FS_OFFSET = 0x40;
  puStack_10 = &LAB_0161a32b;
  uStack_14 = 0x161a323;
  System__LStrClr(&local_8,0x40,puVar1);
  return;
}

