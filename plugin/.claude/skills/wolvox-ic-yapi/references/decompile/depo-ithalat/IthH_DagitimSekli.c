// TK_IthalatHizmetF_Hizmet_DsITHALAT_DAGITIM_SEKLIGetText  entry=021fbc30  body=79 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x21fbc30  K_IthalatHizmetU.TK_IthalatHizmetF.Hizmet_DsITHALAT_DAGITIM_SEKLIGetText
//   0x18421a4  WolvoxGenel.TIthalatGenel.GetCostMethodStr
//   0x409280  System.@UStrAsg
//   0x407e34  System.@LStrClr



void TK_IthalatHizmetF_Hizmet_DsITHALAT_DAGITIM_SEKLIGetText(undefined4 param_1,int *param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_8;
  
  puStack_14 = &stack0xfffffffc;
  local_8 = 0;
  puStack_18 = &DAT_021fbc7f;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  uVar2 = (**(code **)(*param_2 + 100))();
  TIthalatGenel_GetCostMethodStr(&DAT_0180fb80,uVar2,&local_8);
  System__UStrAsg(param_3,local_8);
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_021fbc86;
  puStack_18 = (undefined *)0x21fbc7e;
  System__LStrClr(&local_8,uStack_1c,puVar1);
  return;
}

