// eirs_EFHassaiyetAyarla  entry=019a6914  body=109 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19a67a4  EDespatchSenderU.TEDespatchSender.HassasiyetAyarla
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409280  System.@UStrAsg



void eirs_EFHassaiyetAyarla(int param_1)

{
  char cVar1;
  undefined1 uVar2;
  int *piVar3;
  int iVar4;
  
  TEDespatchSender_HassasiyetAyarla(param_1);
  cVar1 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)(param_1 + 0x44),0xd);
  if (cVar1 != '\0') {
    piVar3 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x58),L"DOVIZ_KULLAN");
    iVar4 = (**(code **)(*piVar3 + 100))();
    if (iVar4 == 1) {
      uVar2 = 1;
      goto LAB_019a694b;
    }
  }
  uVar2 = 0;
LAB_019a694b:
  iVar4 = *(int *)(param_1 + 0x54);
  *(undefined1 *)(iVar4 + 0x90) = uVar2;
  *(undefined2 *)(iVar4 + 0x86) = *(undefined2 *)(param_1 + 0x88);
  *(undefined2 *)(iVar4 + 0x88) = *(undefined2 *)(param_1 + 0x8a);
  System__UStrAsg(iVar4 + 0x8c,*(undefined4 *)(param_1 + 0x68));
  return;
}

