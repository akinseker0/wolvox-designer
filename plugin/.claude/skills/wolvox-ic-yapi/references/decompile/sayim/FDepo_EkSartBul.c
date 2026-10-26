// FDepo_EkSartBul  entry=02229c44  body=408 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409280  System.@UStrAsg
//   0xc9b738  AsFiltreEdit.TAsFiltreEdit.GetFilterCode
//   0x409848  System.@UStrCatN
//   0x41c2c0  SysUtils.Trim
//   0x41ff84  SysUtils.Format
//   0x407e58  System.@LStrArrayClr



void FDepo_EkSartBul(undefined4 *param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined4 **ppuVar1;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  int *piVar2;
  int *in_FS_OFFSET;
  undefined4 ***pppuVar3;
  undefined4 **ppuStack_54;
  undefined4 **ppuStack_50;
  undefined4 **ppuStack_4c;
  undefined **ppuStack_48;
  undefined4 **ppuStack_44;
  undefined4 **ppuStack_40;
  undefined4 uStack_3c;
  undefined **ppuStack_38;
  undefined4 uStack_34;
  undefined4 **ppuStack_30;
  undefined4 *puStack_2c;
  undefined4 **ppuStack_28;
  int iStack_24;
  undefined *puStack_20;
  undefined4 **ppuStack_1c;
  undefined4 *puStack_10;
  undefined4 uStack_c;
  int iStack_8;
  
  ppuStack_1c = (undefined4 **)&stack0xfffffffc;
  puStack_10 = (undefined **)0x9;
  do {
    iStack_8 = 0;
    puStack_10 = (undefined4 *)((int)puStack_10 + -1);
  } while ((undefined **)puStack_10 != (undefined **)0x0);
  piVar2 = (int *)(param_4 + -4);
  puStack_20 = &UNK_02229ddc;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  ppuStack_28 = (undefined4 **)0x2229c75;
  System__UStrAsg(param_1,0);
  ppuStack_28 = &puStack_10;
  puStack_2c = (undefined4 *)0x2229c8d;
  TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x518),&UNK_02229df8,0);
  puStack_2c = puStack_10;
  ppuStack_30 = (undefined4 **)&stack0xffffffec;
  uStack_34 = 0x2229ca8;
  TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x69c),&UNK_02229df8,0);
  ppuStack_38 = (undefined **)&stack0xffffffe8;
  uStack_3c = 0x2229cc3;
  uStack_34 = unaff_EBX;
  TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x518),&UNK_02229df8,0);
  ppuStack_40 = &ppuStack_1c;
  ppuStack_44 = (undefined4 **)0x2229cde;
  uStack_3c = unaff_ESI;
  TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x69c),&UNK_02229df8,0);
  ppuStack_44 = ppuStack_1c;
  ppuStack_48 = (undefined **)0x2229cee;
  System__UStrCatN(&uStack_c,4);
  ppuStack_48 = (undefined **)0x2229cf9;
  SysUtils_Trim(uStack_c,&iStack_8);
  if (iStack_8 != 0) {
    ppuStack_48 = (undefined **)0x2229d0f;
    System__UStrAsg(param_1,L" AND ((1=1 %s %s) OR (1=1 %s %s))");
    ppuStack_48 = &puStack_20;
    ppuStack_4c = &ppuStack_44;
    ppuStack_50 = (undefined4 **)0x2229d2b;
    TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x518),L"S.STOKKODU",0);
    ppuStack_40 = ppuStack_44;
    uStack_3c = CONCAT31(uStack_3c._1_3_,0x11);
    ppuStack_50 = &ppuStack_48;
    TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x69c),L"S.STOKKODU",0);
    ppuStack_38 = ppuStack_48;
    uStack_34 = CONCAT31(uStack_34._1_3_,0x11);
    ppuStack_54 = &ppuStack_4c;
    TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x518),L"S.ANA_STOKKODU",0);
    ppuStack_30 = ppuStack_4c;
    puStack_2c = (undefined4 *)CONCAT31(puStack_2c._1_3_,0x11);
    pppuVar3 = &ppuStack_50;
    TAsFiltreEdit_GetFilterCode(*(undefined4 *)(*piVar2 + 0x69c),L"S.ANA_STOKKODU",0,pppuVar3);
    ppuStack_28 = ppuStack_50;
    iStack_24 = CONCAT31(iStack_24._1_3_,0x11);
    SysUtils_Format(*param_1,&ppuStack_40,3,pppuVar3);
    System__UStrAsg(param_1,puStack_20);
  }
  ppuVar1 = ppuStack_4c;
  *in_FS_OFFSET = (int)ppuStack_54;
  ppuStack_4c = (undefined4 **)&UNK_02229de3;
  ppuStack_50 = (undefined4 **)0x2229dce;
  System__LStrArrayClr(&ppuStack_50,4,ppuVar1);
  ppuStack_50 = (undefined4 **)0x2229ddb;
  System__LStrArrayClr(&puStack_20,7);
  return;
}

