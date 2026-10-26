// TK_FiyatListeF_StokBilgiAktar  entry=020f355c  body=233 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x20f355c  K_FiyatListeU.TK_FiyatListeF.StokBilgiAktar
//   0x40867c  System.@LStrAddRef
//   0x20f52dc  K_FiyatListeU.TK_FiyatListeF.GecerliStok
//   0x6163b0  DB.TDataSet.FieldByName
//   0x20f07bc  K_FiyatListeU.TK_FiyatListeF.IsExistsStock
//   0x617d7c  DB.TDataSet.Insert
//   0x407e34  System.@LStrClr



void TK_FiyatListeF_StokBilgiAktar(int param_1,undefined4 param_2,int param_3,char param_4,float10 param_5)

{
  int iVar1;
  undefined1 *puVar2;
  char cVar3;
  int *piVar4;
  undefined4 uVar5;
  undefined *extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  int local_8;
  
  puStack_14 = (undefined1 *)0x20f3571;
  local_8 = param_3;
  System__LStrAddRef(param_3);
  puStack_18 = &DAT_020f3645;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  puStack_14 = &stack0xfffffffc;
  cVar3 = TK_FiyatListeF_GecerliStok(param_1,param_2);
  if (cVar3 != '\0') {
    if (param_4 != '\0') {
      piVar4 = (int *)TDataSet_FieldByName(param_2,L"BLKODU");
      uStack_1c = (**(code **)(*piVar4 + 0x68))();
      puStack_18 = extraout_EDX;
      cVar3 = TK_FiyatListeF_IsExistsStock(param_1,local_8);
      if (cVar3 != '\0') goto LAB_020f362f;
    }
    TDataSet_Insert(*(undefined4 *)(param_1 + 0x440));
    piVar4 = (int *)TDataSet_FieldByName(param_2,L"BLKODU");
    uVar5 = (**(code **)(*piVar4 + 0x68))();
    uVar6 = extraout_EDX_00;
    (**(code **)(**(int **)(param_1 + 0x450) + 0xd8))();
    if (param_5 != (float10)-1.0) {
      (**(code **)(**(int **)(param_1 + 0x454) + 0xcc))();
    }
    if (local_8 != 0) {
      iVar1 = **(int **)(param_1 + 0x458);
      (**(code **)(iVar1 + 0xe4))(*(int **)(param_1 + 0x458),local_8,iVar1,uVar5,uVar6);
    }
    (**(code **)(**(int **)(param_1 + 0x440) + 0x2a4))();
  }
LAB_020f362f:
  puVar2 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_020f364c;
  puStack_18 = (undefined *)0x20f3644;
  System__LStrClr(&local_8,uStack_1c,puVar2);
  return;
}

