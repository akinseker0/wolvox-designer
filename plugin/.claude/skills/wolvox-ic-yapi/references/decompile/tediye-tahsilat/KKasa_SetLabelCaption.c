// TK_KasaHrkF_SetLabelCaption  entry=019fb2f8  body=156 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19fb2f8  K_KasaHrkU.TK_KasaHrkF.SetLabelCaption
//   0x19fa7d0  K_KasaHrkU.TK_KasaHrkF.GetFormDurumu
//   0x24ed69c  Genel._
//   0x4fbfc8  Controls.TControl.SetText
//   0x4fbf90  Controls.TControl.GetText
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr



void TK_KasaHrkF_SetLabelCaption(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &DAT_019fb394;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  cVar2 = TK_KasaHrkF_GetFormDurumu(param_1);
  if (cVar2 == '\x01') {
    Genel__(L"Gelir",&local_8);
    TControl_SetText(*(undefined4 *)(param_1 + 0x444),local_8);
  }
  else {
    Genel__(L"Gider",&local_c);
    TControl_SetText(*(undefined4 *)(param_1 + 0x444),local_c);
  }
  TControl_GetText(*(undefined4 *)(param_1 + 0x444),&local_10);
  TControl_SetText(*(undefined4 *)(param_1 + 0x448),local_10);
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &LAB_019fb39b;
  puStack_1c = (undefined *)0x19fb386;
  System__LStrClr(&local_10,uStack_20,puVar1);
  puStack_1c = (undefined *)0x19fb393;
  System__LStrArrayClr(&local_c,2);
  return;
}

