// TK_StokDepoSayimiF_LokasyonObjAyar  entry=01de9948  body=356 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1de9948  K_StokDepoSayimiU.TK_StokDepoSayimiF.LokasyonObjAyar
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x4fbf90  Controls.TControl.GetText
//   0x41c2c0  SysUtils.Trim
//   0x43a294  Variants.@VarFromInt
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x43f2b0  Variants.@VarCmpGT
//   0x5199c4  ActnList.TCustomAction.SetVisible
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray



void TK_StokDepoSayimiF_LokasyonObjAyar(int param_1)

{
  int *piVar1;
  undefined1 *puVar2;
  char cVar3;
  int iVar4;
  undefined4 uVar5;
  int *in_FS_OFFSET;
  undefined1 uVar6;
  char cVar7;
  undefined1 local_4c [16];
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  int *local_30;
  int *local_2c;
  undefined4 uStack_28;
  undefined1 *puStack_24;
  int **ppiStack_20;
  int local_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_c;
  int local_8;
  
  puStack_14 = &stack0xfffffffc;
  iVar4 = 9;
  do {
    local_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_18 = &DAT_01de9aac;
  local_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_1c;
  ppiStack_20 = (int **)0x1de9979;
  cVar3 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,6);
  if (cVar3 != '\0') {
    ppiStack_20 = (int **)0x1de9992;
    cVar3 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,0x35);
    if ((cVar3 != '\0') && (*(char *)(*(int *)(param_1 + 0x3b0) + 0x59) != '\0')) {
      ppiStack_20 = (int **)0x1de99b8;
      TControl_GetText(*(undefined4 *)(param_1 + 0x3b0),&local_c);
      ppiStack_20 = (int **)0x1de99c3;
      SysUtils_Trim(local_c,&local_8);
      if (local_8 != 0) {
        ppiStack_20 = (int **)0x1de99d9;
        Variants__VarFromInt(&local_2c,0,1);
        ppiStack_20 = &local_2c;
        puStack_24 = (undefined1 *)0x0;
        uStack_28 = 0;
        local_2c = &local_1c;
        local_30 = (int *)0x1de99f3;
        TControl_GetText(*(undefined4 *)(param_1 + 0x3b0),&local_3c);
        local_30 = (int *)0x1de99fe;
        SysUtils_Trim(local_3c,&local_38);
        local_30 = (int *)0x1de9a09;
        SysUtils_QuotedStr(local_38,&local_34);
        local_30 = (int *)0x1de9a19;
        System__UStrCat3(&local_30,L"SELECT COUNT(*) FROM DEPO_LOKASYON_TANIM WHERE DEPO_ADI=",local_34)
        ;
        piVar1 = local_30;
        local_30 = (int *)0x1de9a32;
        TAsGenelCmp_SQLCalistir1(*(undefined4 *)PTR_DAT_026cdad8,
                     *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),piVar1);
        local_30 = &local_1c;
        cVar7 = '\0';
        cVar3 = '\0';
        uVar6 = 1;
        local_34 = 0x1de9a42;
        Variants__VarFromInt(local_4c,0,1);
        piVar1 = local_30;
        local_30 = (int *)0x1de9a4b;
        Variants__VarCmpGT(piVar1,local_4c);
        if (!(bool)uVar6 && cVar7 == cVar3) {
          uVar5 = 1;
          goto LAB_01de9a53;
        }
      }
    }
  }
  uVar5 = 0;
LAB_01de9a53:
  local_30 = (int *)0x1de9a5e;
  TCustomAction_SetVisible(*(undefined4 *)(param_1 + 0x650),uVar5);
  puVar2 = puStack_24;
  *in_FS_OFFSET = (int)local_2c;
  puStack_24 = &LAB_01de9ab3;
  uStack_28 = 0x1de9a73;
  Variants__VarClr(local_4c,local_2c,puVar2);
  uStack_28 = 0x1de9a7b;
  System__LStrClr(&local_3c);
  uStack_28 = 0x1de9a88;
  System__LStrArrayClr(&local_38,3);
  uStack_28 = 0x1de9a9b;
  System__FinalizeArray(&local_2c,&DAT_00401304,2);
  uStack_28 = 0x1de9aa3;
  System__LStrClr(&local_c);
  uStack_28 = 0x1de9aab;
  System__LStrClr(&local_8);
  return;
}

