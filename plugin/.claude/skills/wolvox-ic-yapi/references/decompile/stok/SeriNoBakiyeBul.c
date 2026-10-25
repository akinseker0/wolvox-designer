// stok_SeriNoBakiyeBul  entry=01e5dda4  body=377 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409268  System.@UStrAddRef
//   0x41c2c0  SysUtils.Trim
//   0x4092d4  System.@UStrLAsg
//   0x61503c  DB.TDataSet.Close
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL
//   0x17b3498  AsGenelU.TAsGenelCmp.AsUpperCase
//   0x8a3738  uADStanParam.TADParams.GetItem
//   0x8a6ddc  uADStanParam.TADParam.SetAsString
//   0x25d5034  AnaFormU.GetSubeKodu
//   0x409764  System.@UStrCat3
//   0x1e5db6c  D_StokU.GetDepoAdi
//   0x615030  DB.TDataSet.Open
//   0x409278  System.@UStrArrayClr
//   0x409270  System.@UStrClr
// --- Referans verilen string'ler ---
//   0x1e5df38  "SELECT * FROM SERINOBAKIYEBUL(:P1,:P2,:P3)"
//   0x1e5df9c  "EXEC SERINOBAKIYEBUL :P1,:P2,:P3"
//   0x1e5e00c  "SN"
//   0x1e5dfec  "SUBE_KODU"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void stok_SeriNoBakiyeBul(undefined4 param_1,int *param_2,undefined4 param_3,undefined4 param_4)

{
  undefined *puVar1;
  int *piVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  int *in_FS_OFFSET;
  undefined4 *puVar5;
  undefined *puStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  iStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_28 = (undefined1 *)0x1e5ddc3;
  uStack_8 = param_3;
  System__UStrAddRef(param_3);
  puStack_28 = (undefined1 *)0x1e5ddcb;
  System__UStrAddRef(param_4);
  puStack_2c = &UNK_01e5df1d;
  puStack_30 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_30;
  puStack_28 = &stack0xfffffffc;
  SysUtils_Trim(param_4,&iStack_c);
  if (iStack_c == 0) {
    System__UStrLAsg(&param_4,*(undefined4 *)(*(int *)(*_DAT_026d0c60 + 0x690) + 0x88));
  }
  TDataSet_Close(param_2);
  piVar2 = (int *)TADCustomQuery_GetSQL(param_2);
  (**(code **)(*piVar2 + 0x44))();
  if (*(char *)(*_DAT_026cdad8 + 0x34) == '\0') {
    piVar2 = (int *)TADCustomQuery_GetSQL(param_2);
    (**(code **)(*piVar2 + 0x38))(piVar2,&UNK_01e5df38);
  }
  else {
    piVar2 = (int *)TADCustomQuery_GetSQL(param_2);
    (**(code **)(*piVar2 + 0x38))(piVar2,&UNK_01e5df9c);
  }
  TAsGenelCmp_AsUpperCase(*_DAT_026cdad8,uStack_8,&uStack_10);
  uVar4 = uStack_10;
  uVar3 = (**(code **)(*param_2 + 0x360))();
  uVar3 = TADParams_GetItem(uVar3,0);
  TADParam_SetAsString(uVar3,uVar4);
  puVar5 = &uStack_18;
  AnaFormU_GetSubeKodu(0,&UNK_01e5e00c,param_4,puVar5,&UNK_01e5dfec);
  System__UStrCat3(&uStack_14,&UNK_01e5e020,uStack_18);
  uVar4 = uStack_14;
  uVar3 = (**(code **)(*param_2 + 0x360))();
  uVar3 = TADParams_GetItem(uVar3,1);
  TADParam_SetAsString(uVar3,uVar4);
  uVar4 = (**(code **)(*param_2 + 0x360))();
  uVar4 = TADParams_GetItem(uVar4,2);
  D_StokU_GetDepoAdi(&uStack_20);
  System__UStrCat3(&uStack_1c,&UNK_01e5e020,uStack_20);
  TADParam_SetAsString(uVar4,uStack_1c);
  TDataSet_Open(param_2);
  puVar1 = puStack_30;
  *in_FS_OFFSET = (int)puVar5;
  puStack_30 = &UNK_01e5df24;
  System__UStrArrayClr(&uStack_20,7,puVar1);
  System__UStrClr(&param_4);
  return;
}

