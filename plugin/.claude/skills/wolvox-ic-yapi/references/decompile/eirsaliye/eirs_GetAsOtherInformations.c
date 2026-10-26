// eirs_GetAsOtherInformations  entry=019a66f4  body=98 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409280  System.@UStrAsg
//   0x4fbf90  Controls.TControl.GetText
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x19a6790  "127.0.0.1"



void eirs_GetAsOtherInformations(undefined4 param_1,int param_2)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_019a6756;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  System__UStrAsg(param_2,L"AKINSOFT");
  System__UStrAsg(param_2 + 4,&UNK_019a6790);
  TControl_GetText(*(undefined4 *)(*(int *)PTR_DAT_026cf3f4 + 0x44),&uStack_8);
  System__UStrAsg(param_2 + 8,uStack_8);
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &UNK_019a675d;
  puStack_14 = (undefined *)0x19a6755;
  System__LStrClr(&uStack_8,uStack_18,puVar1);
  return;
}

