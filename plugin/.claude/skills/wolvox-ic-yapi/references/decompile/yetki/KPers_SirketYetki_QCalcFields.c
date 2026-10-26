// KPers_SirketYetki_QCalcFields  entry=0256b690  body=233 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17ab6f0  AsGenelU.TAsGenelCmp.LangStrDecode
//   0x17ab7a4  AsGenelU.TAsGenelCmp.LangStrEncode
//   0x177cc04  FileSearch.TBaseSearch.Find
//   0x41ff84  SysUtils.Format
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x256b794  "Şirket : %s"



void KPers_SirketYetki_QCalcFields(int param_1)

{
  int iVar1;
  undefined1 *puVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 *puVar3;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_30 = &stack0xfffffffc;
  uStack_8 = 0;
  iStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_34 = &UNK_0256b779;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  puVar2 = &stack0xfffffffc;
  if (DAT_027aa6d4 == 0) goto LAB_0256b756;
  iVar1 = *(int *)(*(int *)(param_1 + 0x600) + 0x58);
  puVar2 = &stack0xfffffffc;
  if (iVar1 == 0) {
LAB_0256b709:
    puStack_30 = puVar2;
    TAsGenelCmp_LangStrDecode(*(undefined4 *)(param_1 + 0x600),&UNK_0256b794,&uStack_8);
  }
  else {
    TAsGenelCmp_LangStrEncode(*(int *)(param_1 + 0x600),&UNK_0256b794,&uStack_10,&iStack_c);
    TBaseSearch_Find(iVar1,uStack_10,1);
    puVar2 = puStack_30;
    if (iStack_c == 0) goto LAB_0256b709;
    TAsGenelCmp_LangStrDecode(*(int *)(param_1 + 0x600),
                 *(undefined4 *)(*(int *)(*(int *)(param_1 + 0x600) + 0x58) + 0x60050),&uStack_8);
  }
  puVar3 = &uStack_14;
  iVar1 = **(int **)(param_1 + 0x538);
  (**(code **)(iVar1 + 0x74))(*(int **)(param_1 + 0x538),&uStack_20,iVar1,puVar3);
  uStack_1c = uStack_20;
  uStack_18 = CONCAT31(uStack_18._1_3_,0x11);
  SysUtils_Format(uStack_8,&uStack_1c,0,puVar3);
  (**(code **)(**(int **)(param_1 + 0x53c) + 0xe4))(*(int **)(param_1 + 0x53c),uStack_14);
  puVar2 = puStack_30;
LAB_0256b756:
  puStack_30 = puVar2;
  puVar2 = puStack_30;
  *in_FS_OFFSET = uStack_38;
  puStack_30 = &UNK_0256b780;
  puStack_34 = (undefined *)0x256b76b;
  System__LStrClr(&uStack_20,uStack_38,puVar2);
  puStack_34 = (undefined *)0x256b778;
  System__LStrArrayClr(&uStack_14,4);
  return;
}

