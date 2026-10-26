// TF_SqlRaporFormF_ParametreCompAyarla  entry=0165c92c  body=1192 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x165c92c  F_SqlRaporFormU.TF_SqlRaporFormF.ParametreCompAyarla
//   0x429ccc  SysUtils.StringReplace
//   0x41c2c0  SysUtils.Trim
//   0x538f08  ComCtrls.TTabSheet.SetTabVisible
//   0x454f28  Classes.TStringList.Create
//   0x4546c8  Classes.TStrings.GetValueFromIndex
//   0x165c54c  F_SqlRaporFormU.TF_SqlRaporFormF.ValueToFieldType
//   0x409a08  System.@UStrEqual
//   0x41ff84  SysUtils.Format
//   0x4536dc  Classes.TStrings.GetName
//   0x409280  System.@UStrAsg
//   0x41d0c8  SysUtils.StrToInt
//   0x7559f8  sEdit.TsEdit.Create
//   0x165c76c  F_SqlRaporFormU.GetParent1
//   0x165c8fc  F_SqlRaporFormU.CompDurumAyarla
//   0xb2a99c  JvBaseEdits.TJvCustomCalcEdit.Create
//   0xb1c57c  JvToolEdit.TJvCustomComboEdit.SetShowButton
//   0xb29b7c  JvBaseEdits.TJvCustomNumEdit.SetDecimalPlaces
//   0xb29b10  JvBaseEdits.TJvCustomNumEdit.SetFormatOnEditing
//   0xb29a18  JvBaseEdits.TJvCustomNumEdit.SetDisplayFormat
//   0x75baa4  AsEdit.TAsTimeEdit.Create
//   0x71dba4  sToolEdit.TsDateEdit.Create
//   0x4fb238  Controls.TControl.SetAlign
//   0x4fb5d0  Controls.TControl.SetWidth
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x165ce0c  "\n"



void TF_SqlRaporFormF_ParametreCompAyarla(int param_1)

{
  undefined4 *puVar1;
  undefined1 *puVar2;
  undefined1 uVar3;
  int *piVar4;
  int *piVar5;
  int *piVar6;
  int iVar7;
  undefined4 uVar8;
  int iVar9;
  undefined4 uVar10;
  undefined4 unaff_EBX;
  int iVar11;
  int *in_FS_OFFSET;
  undefined1 uVar12;
  undefined1 auStack_100 [140];
  undefined4 local_74;
  undefined4 local_70;
  undefined4 local_6c;
  int local_68;
  undefined4 local_64;
  int local_60;
  undefined1 local_5c;
  undefined4 local_58;
  undefined *local_54;
  int local_50;
  uint local_4c;
  undefined1 *local_48;
  undefined4 *local_44;
  undefined **local_40;
  undefined4 local_3c;
  int local_38;
  undefined *local_34;
  undefined1 *local_30;
  undefined4 ***local_2c;
  int local_28;
  undefined1 *local_24;
  undefined *local_20;
  undefined4 uStack_1c;
  
  uStack_1c = &stack0xfffffffc;
  iVar9 = 0xe;
  do {
    iVar9 = iVar9 + -1;
  } while (iVar9 != 0);
  local_20 = &DAT_0165cddb;
  local_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_24;
  local_28 = 1;
  local_2c = &local_2c;
  local_30 = (undefined1 *)0x165c973;
  SysUtils_StringReplace(*(undefined4 *)(*(int *)(param_1 + 0x464) + 100),&DAT_0165cdfc,0);
  local_30 = (undefined1 *)0x165c97e;
  SysUtils_Trim(local_2c,&local_28);
  if (local_28 == 0) {
    local_30 = (undefined1 *)0x165c998;
    SysUtils_Trim(*(undefined4 *)(*(int *)(param_1 + 0x464) + 0x6c),&local_30);
    if (local_30 == (undefined1 *)0x0) {
      uVar10 = 0;
      goto LAB_0165c9a4;
    }
  }
  uVar10 = 1;
LAB_0165c9a4:
  local_30 = (undefined1 *)0x165c9b2;
  TTabSheet_SetTabVisible(*(undefined4 *)(param_1 + 0x458),uVar10);
  puVar2 = local_24;
  if (*(char *)(*(int *)(param_1 + 0x458) + 0x278) != '\0') {
    local_30 = (undefined1 *)0x165c9d4;
    piVar4 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
    local_30 = (undefined1 *)0x165c9e3;
    piVar5 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
    local_30 = (undefined1 *)0x165c9f2;
    piVar6 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
    local_34 = &DAT_0165cd97;
    local_38 = *in_FS_OFFSET;
    *in_FS_OFFSET = (int)&local_38;
    local_3c = 1;
    local_40 = &local_34;
    local_44 = (undefined4 *)0x165ca2a;
    local_30 = &stack0xfffffffc;
    SysUtils_StringReplace(*(undefined4 *)(*(int *)(param_1 + 0x464) + 100),&DAT_0165cdfc,&DAT_0165ce0c);
    local_44 = (undefined4 *)0x165ca35;
    (**(code **)(*piVar4 + 0x2c))(piVar4,local_34);
    local_44 = (undefined4 *)0x165ca49;
    (**(code **)(*piVar6 + 0x2c))(piVar6,*(undefined4 *)(*(int *)(param_1 + 0x464) + 0x6c));
    local_44 = (undefined4 *)0x165ca51;
    iVar9 = (**(code **)(*piVar6 + 0x14))();
    if (-1 < iVar9 + -1) {
      iVar11 = 0;
      uVar12 = true;
      do {
        local_44 = (undefined4 *)0x165ca6c;
        TStrings_GetValueFromIndex(piVar6,iVar11,&local_38);
        local_44 = (undefined4 *)0x165ca77;
        uVar3 = TF_SqlRaporFormF_ValueToFieldType(param_1,local_38);
        uStack_1c = (undefined1 *)CONCAT13(uVar3,(undefined3)uStack_1c);
        local_44 = (undefined4 *)0x165ca87;
        TStrings_GetValueFromIndex(piVar6,iVar11,&local_3c);
        local_44 = (undefined4 *)0x165ca94;
        System__UStrEqual(local_3c,L"datetime");
        if ((bool)uVar12) {
          uStack_1c = (undefined1 *)CONCAT13(0xb,(undefined3)uStack_1c);
        }
        local_50 = iVar11 + 1;
        local_4c = local_4c & 0xffffff00;
        local_44 = (undefined4 *)auStack_100;
        local_48 = (undefined1 *)0x165cac5;
        SysUtils_Format(L"OZPRM_%d=%d",&local_50,1);
        local_44 = (undefined4 *)0x165cad0;
        (**(code **)(*piVar4 + 0x38))(piVar4,local_40);
        local_3c = 1;
        local_40 = &local_54;
        local_44 = &local_58;
        local_60 = iVar11 + 1;
        local_5c = 0;
        local_48 = (undefined1 *)0x165caf9;
        SysUtils_Format(L":OZPRM_%d",&local_60,0);
        local_44 = (undefined4 *)local_58;
        local_48 = (undefined1 *)0x165cb0a;
        TStrings_GetName(piVar6,iVar11,&local_64);
        puVar1 = local_44;
        local_44 = (undefined4 *)0x165cb1c;
        SysUtils_StringReplace(*(undefined4 *)(param_1 + 0x468),local_64,puVar1);
        local_44 = (undefined4 *)0x165cb2c;
        System__UStrAsg(param_1 + 0x468,local_54);
        iVar11 = iVar11 + 1;
        iVar9 = iVar9 + -1;
        uVar12 = iVar9 == 0;
      } while (!(bool)uVar12);
    }
    local_44 = (undefined4 *)0x165cb3c;
    iVar9 = (**(code **)(*piVar4 + 0x14))();
    if (-1 < iVar9 + -1) {
      iVar11 = 0;
      do {
        local_44 = (undefined4 *)0x165cb57;
        (**(code **)(*piVar4 + 0xc))(piVar4,iVar11,&local_6c);
        local_44 = (undefined4 *)0x165cb62;
        SysUtils_Trim(local_6c,&local_68);
        if (local_68 != 0) {
          local_44 = (undefined4 *)0x165cb79;
          TStrings_GetName(piVar4,iVar11,&stack0xfffffff0);
          local_44 = (undefined4 *)0x165cb86;
          TStrings_GetValueFromIndex(piVar4,iVar11,&local_74);
          local_44 = (undefined4 *)0x165cb91;
          SysUtils_Trim(local_74,&local_70);
          local_44 = (undefined4 *)0x165cb99;
          uVar12 = SysUtils_StrToInt(local_70);
          uStack_1c = (undefined1 *)CONCAT13(uVar12,(undefined3)uStack_1c);
          local_44 = (undefined4 *)0x165cba7;
          iVar7 = (**(code **)(*piVar5 + 0x54))(piVar5,unaff_EBX);
          if (iVar7 == -1) {
            local_44 = (undefined4 *)0x165cbb9;
            (**(code **)(*piVar5 + 0x38))(piVar5,unaff_EBX);
            if (((uStack_1c._3_1_ == '\x01') || (uStack_1c._3_1_ == '\x18')) ||
               (uStack_1c._3_1_ == '\'')) {
              local_44 = (undefined4 *)0x165cbde;
              uVar10 = TsEdit_Create(&PTR_FUN_0075563c,1,*(undefined4 *)(param_1 + 0x45c));
              local_4c = 0x165cbe7;
              local_48 = &stack0xfffffffc;
              local_44 = (undefined4 *)&stack0xfffffffc;
              uVar8 = F_SqlRaporFormU_GetParent1();
              local_48 = (undefined1 *)0x165cbf3;
              F_SqlRaporFormU_CompDurumAyarla(uVar10,uVar8,1);
            }
            if ((((byte)(uStack_1c._3_1_ - 2U) < 3) || (uStack_1c._3_1_ == '\x06')) ||
               ((uStack_1c._3_1_ == '\x19' || (uStack_1c._3_1_ == '-')))) {
              local_44 = (undefined4 *)0x165cc1f;
              uVar10 = TJvCustomCalcEdit_Create(&LAB_00b27f98,1,*(undefined4 *)(param_1 + 0x45c));
              local_44 = (undefined4 *)0x165cc2a;
              TJvCustomComboEdit_SetShowButton(uVar10,0);
              local_44 = (undefined4 *)0x165cc33;
              TJvCustomNumEdit_SetDecimalPlaces(uVar10,0);
              local_44 = (undefined4 *)0x165cc3c;
              TJvCustomNumEdit_SetFormatOnEditing(uVar10,1);
              local_44 = (undefined4 *)0x165cc48;
              TJvCustomNumEdit_SetDisplayFormat(uVar10,L",0.######");
              if ((uStack_1c._3_1_ == '\x06') || (uStack_1c._3_1_ == '-')) {
                local_44 = (undefined4 *)0x165cc60;
                TJvCustomNumEdit_SetDecimalPlaces(uVar10,6);
              }
              local_4c = 0x165cc67;
              local_48 = &stack0xfffffffc;
              local_44 = (undefined4 *)&stack0xfffffffc;
              uVar8 = F_SqlRaporFormU_GetParent1();
              local_48 = (undefined1 *)0x165cc73;
              F_SqlRaporFormU_CompDurumAyarla(uVar10,uVar8,1);
            }
            if (uStack_1c._3_1_ == '\n') {
              local_44 = (undefined4 *)0x165cc91;
              uVar10 = TAsTimeEdit_Create(&PTR_FUN_00759b04,1,*(undefined4 *)(param_1 + 0x45c));
              local_4c = 0x165cc9a;
              local_48 = &stack0xfffffffc;
              local_44 = (undefined4 *)&stack0xfffffffc;
              uVar8 = F_SqlRaporFormU_GetParent1();
              local_48 = (undefined1 *)0x165cca6;
              F_SqlRaporFormU_CompDurumAyarla(uVar10,uVar8,1);
            }
            if (uStack_1c._3_1_ == '\t') {
              local_44 = (undefined4 *)0x165ccc4;
              uVar10 = TsDateEdit_Create(&PTR_FUN_0071aa34,1,*(undefined4 *)(param_1 + 0x45c));
              local_4c = 0x165cccd;
              local_48 = &stack0xfffffffc;
              local_44 = (undefined4 *)&stack0xfffffffc;
              uVar8 = F_SqlRaporFormU_GetParent1();
              local_48 = (undefined1 *)0x165ccd9;
              F_SqlRaporFormU_CompDurumAyarla(uVar10,uVar8,1);
            }
            if ((uStack_1c._3_1_ == '\v') || (uStack_1c._3_1_ == '$')) {
              local_48 = (undefined1 *)0x165ccec;
              local_44 = (undefined4 *)&stack0xfffffffc;
              local_20 = (undefined *)F_SqlRaporFormU_GetParent1();
              local_44 = (undefined4 *)0x165cd05;
              local_24 = (undefined1 *)
                         TsDateEdit_Create(&PTR_FUN_0165a034,1,*(undefined4 *)(param_1 + 0x45c));
              local_44 = (undefined4 *)0x165cd1d;
              uVar10 = TAsTimeEdit_Create(&PTR_FUN_00759b04,1,*(undefined4 *)(param_1 + 0x45c));
              *(undefined4 *)(local_24 + 0x380) = uVar10;
              local_48 = (undefined1 *)0x165cd36;
              local_44 = (undefined4 *)&stack0xfffffffc;
              F_SqlRaporFormU_CompDurumAyarla(local_24,local_20,1);
              local_48 = (undefined1 *)0x165cd44;
              local_44 = (undefined4 *)&stack0xfffffffc;
              F_SqlRaporFormU_CompDurumAyarla(uVar10,local_20,0);
              puVar1 = local_44;
              local_44 = (undefined4 *)0x165cd4e;
              TControl_SetAlign(uVar10,4,puVar1);
              local_44 = (undefined4 *)0x165cd5a;
              TControl_SetWidth(uVar10,0x3c);
            }
          }
        }
        iVar11 = iVar11 + 1;
        iVar9 = iVar9 + -1;
      } while (iVar9 != 0);
    }
    iVar9 = local_38;
    *in_FS_OFFSET = (int)local_40;
    local_38 = 0x165cd9e;
    local_3c = 0x165cd7c;
    TObject_Free(piVar4,0,iVar9);
    local_3c = 0x165cd89;
    TObject_Free(piVar5);
    local_3c = 0x165cd96;
    TObject_Free(piVar6);
    return;
  }
  *in_FS_OFFSET = (int)local_2c;
  local_24 = &LAB_0165cde2;
  local_28 = 0x165cdb8;
  System__LStrArrayClr(&local_74,5,puVar2);
  local_28 = 0x165cdc5;
  System__LStrArrayClr(&local_58,2);
  local_28 = 0x165cdd2;
  System__LStrArrayClr(&local_40,7);
  local_28 = 0x165cdda;
  System__LStrClr(&stack0xfffffff0);
  return;
}

