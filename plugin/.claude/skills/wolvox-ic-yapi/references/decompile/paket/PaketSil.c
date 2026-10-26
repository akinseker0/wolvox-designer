// TF_ScriptItemF_PaketSil  entry=01092f20  body=648 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1092f20  F_ScriptItemU.TF_ScriptItemF.PaketSil
//   0x1092c48  F_ScriptItemU.TF_ScriptItemF.Locate
//   0x1092a64  F_ScriptItemU.TF_ScriptItemF._
//   0x40d030  System.LoadResString
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x454f28  Classes.TStringList.Create
//   0x172ba10  AScrQueryU.TScrQuery.GetBLKODU
//   0x172b414  AScrQueryU.TScrQuery.GetData
//   0x171edd0  ScrDataStorageU.TScriptStores.GetItem
//   0xb62e38  uPSUtils.IntToStr
//   0x4094ac  System.@UStrFromLStr
//   0x454284  Classes.TStrings.SetValue
//   0x618028  DB.TDataSet.Delete
//   0x172b778  AScrQueryU.TScrQuery.Commit
//   0x61503c  DB.TDataSet.Close
//   0x615030  DB.TDataSet.Open
//   0x43a294  Variants.@VarFromInt
//   0x41ff84  SysUtils.Format
//   0x91cb20  uADCompClient.TADRdbmsDataSet.GetConnection
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x10c5b1c  F_ScriptU.TF_ScriptF.DeletePanelItem
//   0x4536dc  Classes.TStrings.GetName
//   0x41d180  SysUtils.StrToInt64Def
//   0x4546c8  Classes.TStrings.GetValueFromIndex
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x1093200  "\n"



void TF_ScriptItemF_PaketSil(int param_1)

{
  undefined4 ***pppuVar1;
  undefined1 *puVar2;
  char cVar3;
  int *piVar4;
  int *piVar5;
  int iVar6;
  int iVar7;
  undefined4 uVar8;
  int iVar9;
  undefined4 ***extraout_EDX;
  undefined4 *extraout_EDX_00;
  int *in_FS_OFFSET;
  undefined4 local_64;
  undefined4 local_60;
  undefined4 *local_5c;
  undefined4 local_58;
  undefined4 ***local_54;
  int *local_50;
  undefined4 uStack_4c;
  undefined4 uStack_48;
  int **ppiStack_44;
  int local_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  int iStack_34;
  undefined *local_30;
  undefined1 *local_2c;
  undefined4 local_28;
  int local_24;
  undefined *local_20;
  undefined1 *local_1c;
  int iVar10;
  undefined4 local_c;
  undefined4 **local_8;
  
  local_1c = &stack0xfffffffc;
  iVar9 = 0xc;
  do {
    local_8 = (undefined4 **)0x0;
    iVar9 = iVar9 + -1;
  } while (iVar9 != 0);
  local_20 = &DAT_010931af;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_24;
  local_28 = 0x1092f49;
  cVar3 = TF_ScriptItemF_Locate(param_1);
  if (cVar3 != '\0') {
    local_28 = 0x20;
    local_2c = (undefined1 *)0x1092f62;
    TF_ScriptItemF__(param_1,L"Paket silinecektir.",&local_20);
    local_2c = local_20;
    local_30 = &DAT_01093200;
    iStack_34 = 0x1092f77;
    System_LoadResString(PTR_PTR_026cdc68,&local_28);
    iStack_34 = 0x1092f84;
    TF_ScriptItemF__(param_1,local_28,&local_24);
    iStack_34 = local_24;
    puStack_38 = (undefined1 *)0x1092f94;
    System__UStrCatN(&local_1c,3);
    puStack_38 = (undefined1 *)0x1092fa7;
    iVar9 = TAsGenelCmp_MesajYESNO(*(undefined4 *)(param_1 + 0x4a0),local_1c,0x100);
    if (iVar9 == 6) {
      puStack_38 = (undefined1 *)0x1092fbc;
      piVar4 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
      puStack_3c = &DAT_0109315d;
      local_40 = *in_FS_OFFSET;
      *in_FS_OFFSET = (int)&local_40;
      ppiStack_44 = (int **)0x1092fd8;
      puStack_38 = &stack0xfffffffc;
      piVar5 = (int *)TScrQuery_GetBLKODU(*(undefined4 *)(param_1 + 0x494));
      ppiStack_44 = (int **)0x1092fdd;
      local_c = (**(code **)(*piVar5 + 0x68))();
      ppiStack_44 = (int **)0x1092fee;
      local_8 = extraout_EDX;
      iVar6 = TScrQuery_GetData(*(undefined4 *)(param_1 + 0x494));
      iVar9 = *(int *)(*(int *)(*(int *)(iVar6 + 0x38) + 8) + 8);
      if (-1 < iVar9 + -1) {
        iVar10 = 0;
        do {
          ppiStack_44 = (int **)0x1093018;
          iVar7 = TScriptStores_GetItem(*(undefined4 *)(iVar6 + 0x38),iVar10);
          ppiStack_44 = (int **)0x1093025;
          uPSUtils_IntToStr(*(undefined4 *)(iVar7 + 0x20),&local_30);
          ppiStack_44 = (int **)0x1093030;
          System__UStrFromLStr(&local_2c,local_30);
          ppiStack_44 = (int **)0x109303e;
          TStrings_SetValue(piVar4,local_2c,*(undefined4 *)(iVar7 + 0xc));
          iVar10 = iVar10 + 1;
          iVar9 = iVar9 + -1;
        } while (iVar9 != 0);
      }
      ppiStack_44 = (int **)0x109304f;
      TDataSet_Delete(*(undefined4 *)(param_1 + 0x494));
      ppiStack_44 = (int **)0x109305a;
      TScrQuery_Commit(*(undefined4 *)(param_1 + 0x494));
      ppiStack_44 = (int **)0x1093066;
      TDataSet_Close(*(undefined4 *)PTR_DAT_026cd6dc);
      ppiStack_44 = (int **)0x1093072;
      TDataSet_Open(*(undefined4 *)PTR_DAT_026cd6dc);
      ppiStack_44 = (int **)0x109307e;
      Variants__VarFromInt(&local_50,0,1);
      ppiStack_44 = &local_50;
      uStack_48 = 0;
      uStack_4c = 0;
      local_50 = &local_40;
      local_54 = &local_54;
      local_5c = &local_c;
      local_58 = 0x10930a7;
      SysUtils_Format(L"DELETE FROM USER_DB_SQL WHERE BAG_KODU=\'SCRIPT_%d\'",&local_5c,0);
      local_58 = 0x10930b6;
      uVar8 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(param_1 + 0x494));
      pppuVar1 = local_54;
      local_54 = (undefined4 ***)0x10930c4;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)(param_1 + 0x4a0),uVar8,pppuVar1);
      local_54 = *(undefined4 ****)(param_1 + 0x49c);
      local_58 = *(undefined4 *)(param_1 + 0x498);
      local_5c = (undefined4 *)0x10930dc;
      TF_ScriptF_DeletePanelItem(*(undefined4 *)PTR_DAT_026cc698);
      if (*(short *)(*(int *)(param_1 + 0x4ac) + 0x7a) != 0) {
        local_54 = (undefined4 ***)0x10930f1;
        iVar9 = (**(code **)(*piVar4 + 0x14))();
        if (-1 < iVar9 + -1) {
          iVar6 = 0;
          do {
            local_54 = (undefined4 ***)local_8;
            local_58 = local_c;
            local_5c = (undefined4 *)0x0;
            local_60 = 0;
            local_64 = 0x1093118;
            TStrings_GetName(piVar4,iVar6,&local_60);
            local_64 = 0x1093120;
            local_60 = SysUtils_StrToInt64Def(local_60);
            local_64 = 0x1093130;
            local_5c = extraout_EDX_00;
            TStrings_GetValueFromIndex(piVar4,iVar6,&local_64);
            uVar8 = local_64;
            local_64 = 0x1093141;
            (**(code **)(*(int *)(param_1 + 0x4ac) + 0x78))
                      (*(undefined4 *)(*(int *)(param_1 + 0x4ac) + 0x7c),uVar8,2);
            iVar6 = iVar6 + 1;
            iVar9 = iVar9 + -1;
          } while (iVar9 != 0);
        }
      }
      uVar8 = uStack_48;
      *in_FS_OFFSET = (int)local_50;
      uStack_48 = 0x1093164;
      uStack_4c = 0x109315c;
      TObject_Free(piVar4,local_50,uVar8);
      return;
    }
  }
  puVar2 = local_2c;
  *in_FS_OFFSET = iStack_34;
  local_2c = &LAB_010931b6;
  local_30 = (undefined *)0x109317e;
  System__LStrArrayClr(&local_64,2,puVar2);
  local_30 = (undefined *)0x1093186;
  System__LStrClr(&local_54);
  local_30 = (undefined *)0x1093199;
  System__FinalizeArray(&local_50,&DAT_00401304,2);
  local_30 = (undefined *)0x10931a1;
  System__LStrClr(&local_30);
  local_30 = (undefined *)0x10931ae;
  System__LStrArrayClr(&local_2c,5);
  return;
}

