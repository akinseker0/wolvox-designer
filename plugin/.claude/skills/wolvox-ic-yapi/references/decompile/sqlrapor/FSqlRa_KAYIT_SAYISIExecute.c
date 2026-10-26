// FSqlRa_KAYIT_SAYISIExecute  entry=01660de4  body=305 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x53a350  ComCtrls.TStatusPanels.GetItem
//   0x53a2ac  ComCtrls.TStatusPanel.SetText
//   0x43a294  Variants.@VarFromInt
//   0x16611b0  F_SqlRaporFormU.TF_SqlRaporFormF.AsGenel
//   0x1660c88  F_SqlRaporFormU.GetBlKodu
//   0x1660d44  F_SqlRaporFormU.GetSqlKodu
//   0x17ac78c  AsGenelU.TAsGenelCmp.KayitSayisiAlBase
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x436854  Variants.@VarToInt64
//   0x41d048  SysUtils.IntToStr
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray
//   0x407e34  System.@LStrClr



void FSqlRa_KAYIT_SAYISIExecute(int param_1)

{
  undefined **ppuVar1;
  undefined *puVar2;
  undefined4 uVar3;
  int iVar4;
  int *in_FS_OFFSET;
  undefined **ppuVar5;
  undefined1 **ppuVar6;
  undefined4 uStack_3c;
  int iStack_38;
  undefined **ppuStack_34;
  undefined *puStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_c;
  int iStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar4 = 7;
  do {
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_20 = &UNK_01660f7b;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  puStack_28 = (undefined1 *)0x1660e20;
  iStack_8 = param_1;
  uVar3 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x398) + 0x270),1);
  puStack_28 = (undefined1 *)0x1660e2a;
  TStatusPanel_SetText(uVar3,&UNK_01660f98);
  puStack_2c = &UNK_01660edf;
  puStack_30 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_30;
  ppuStack_34 = (undefined **)0x1660e44;
  puStack_28 = &stack0xfffffffc;
  Variants__VarFromInt(&puStack_2c,0,1);
  ppuStack_34 = &puStack_2c;
  iStack_38 = 1;
  uStack_3c = 0;
  ppuVar6 = &puStack_1c;
  ppuVar5 = &puStack_30;
  uVar3 = TF_SqlRaporFormF_AsGenel(iStack_8);
  F_SqlRaporFormU_GetBlKodu(&ppuStack_34);
  ppuVar1 = ppuStack_34;
  F_SqlRaporFormU_GetSqlKodu(&iStack_38);
  TAsGenelCmp_KayitSayisiAlBase(uVar3,iStack_38,ppuVar1,ppuVar5,ppuVar6);
  puVar2 = puStack_30;
  uVar3 = TF_SqlRaporFormF_AsGenel(iStack_8);
  TAsGenelCmp_SQLCalistir1(uVar3,*(undefined4 *)(*(int *)(iStack_8 + 0x464) + 0xa0),puVar2);
  Variants__VarToInt64(&puStack_1c);
  SysUtils_IntToStr(&uStack_c);
  uVar3 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(iStack_8 + 0x398) + 0x270),1);
  TStatusPanel_SetText(uVar3,uStack_c);
  puVar2 = puStack_30;
  *in_FS_OFFSET = (int)ppuVar5;
  *in_FS_OFFSET = iStack_38;
  puStack_30 = &UNK_01660f82;
  ppuStack_34 = (undefined **)0x1660f5f;
  System__LStrArrayClr(&uStack_3c,4,puVar2);
  ppuStack_34 = (undefined **)0x1660f72;
  System__FinalizeArray(&puStack_2c,&DAT_00401304,2);
  ppuStack_34 = (undefined **)0x1660f7a;
  System__LStrClr(&uStack_c);
  return;
}

