// TF_BankaApiImportF_KAYIT_SAYISIExecute  entry=021618b4  body=112 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x21618b4  F_BankaApiImportU.TF_BankaApiImportF.KAYIT_SAYISIExecute
//   0x17ac290  AsGenelU.TAsGenelCmp.KayitSayisiAl1
//   0x41ce04  SysUtils.IntToStr
//   0x53a350  ComCtrls.TStatusPanels.GetItem
//   0x53a2ac  ComCtrls.TStatusPanel.SetText
//   0x407e34  System.@LStrClr



void TF_BankaApiImportF_KAYIT_SAYISIExecute(int param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = &stack0xfffffffc;
  local_8 = 0;
  puStack_14 = &DAT_02161924;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  uVar2 = TAsGenelCmp_KayitSayisiAl1(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x3c4),
                       L"BANKAHR_IMPORT");
  SysUtils_IntToStr(uVar2,&local_8);
  uVar2 = local_8;
  uVar3 = TStatusPanels_GetItem(*(undefined4 *)(*(int *)(param_1 + 0x3a4) + 0x270),1);
  TStatusPanel_SetText(uVar3,uVar2);
  puVar1 = puStack_14;
  *in_FS_OFFSET = L"BLKODU";
  puStack_14 = &LAB_0216192b;
  uStack_18 = 0x2161923;
  System__LStrClr(&local_8,L"BLKODU",puVar1);
  return;
}

