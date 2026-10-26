// KIskon_FormShow  entry=021f48ec  body=155 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17b60e0  AsGenelU.TAsGenelCmp.SetFocus
//   0x4fbf90  Controls.TControl.GetText
//   0x24ed69c  Genel._
//   0x409848  System.@UStrCatN
//   0x4fbfc8  Controls.TControl.SetText
//   0x21f49e8  K_IskontoKistTanimU.TK_IskontoKistTanimF.VarObjAyar
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x21f49a0  " ("



void KIskon_FormShow(int param_1)

{
  undefined4 uVar1;
  undefined4 *in_FS_OFFSET;
  undefined *puVar2;
  undefined4 uVar3;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_20 = &UNK_021f4987;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x4b8));
  uVar1 = *(undefined4 *)(param_1 + 0x4d0);
  TControl_GetText(uVar1,&uStack_c);
  puVar2 = &UNK_021f49a0;
  uVar3 = uStack_c;
  Genel__(L"Gruplanan Alanlar",&uStack_10);
  System__UStrCatN(&uStack_8,4);
  TControl_SetText(uVar1,uStack_8);
  TK_IskontoKistTanimF_VarObjAyar(param_1);
  *in_FS_OFFSET = &UNK_021f49e4;
  System__LStrClr(&uStack_10,&UNK_021f49e4,puVar2,&UNK_021f498e,uVar3);
  System__LStrArrayClr(&uStack_c,2);
  return;
}

