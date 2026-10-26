// AsEFatura_WolvoxU_AddTaxLine  entry=018b8cc0  body=751 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b8cc0  AsEFatura_WolvoxU.AddTaxLine
//   0x40867c  System.@LStrAddRef
//   0x1375cb4  AsUBL.TVergi.Create
//   0x1376404  AsUBL.TList<AsUBL.TVergi>.Add
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x409280  System.@UStrAsg
//   0x18cbc78  AsEFatura_WolvoxU.TMyDataSet.FieldByName
//   0x41c2c0  SysUtils.Trim
//   0x18cbc8c  AsEFatura_WolvoxU.TMyField.GetAsString
//   0x17b2580  AsGenelU.TAsGenelCmp.AsIn
//   0x45392c  Classes.TStrings.GetValue
//   0x42250c  SysUtils.StrToFloatDef
//   0x422160  SysUtils.FloatToStr
//   0x454284  Classes.TStrings.SetValue
//   0x43a5cc  Variants.@VarFromUStr
//   0x6163b0  DB.TDataSet.FieldByName
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr



void AsEFatura_WolvoxU_AddTaxLine(int param_1,undefined1 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,undefined4 param_6,undefined4 param_7,char param_8,
                 undefined4 param_9,undefined4 param_10,undefined4 param_11,undefined2 param_12,
                 undefined4 param_13,undefined4 param_14,undefined2 param_15,uint param_16,
                 uint param_17,ushort param_18,int param_19)

{
  wchar_t *pwVar1;
  char cVar2;
  int *piVar3;
  undefined4 uVar4;
  int iVar5;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  unkbyte10 in_ST0;
  float10 in_ST1;
  unkbyte10 in_ST2;
  float10 in_ST3;
  undefined4 local_48;
  undefined2 local_44;
  undefined2 uStack_42;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  uint local_34;
  uint local_30;
  uint uStack_2c;
  ushort uStack_28;
  undefined2 uStack_26;
  undefined4 local_24;
  undefined *local_20;
  wchar_t *local_1c;
  int local_10;
  undefined3 uStack_c;
  undefined1 local_9;
  undefined4 local_8;
  
  iVar5 = 8;
  do {
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  LOCK();
  UNLOCK();
  local_8 = 0;
  uStack_c = 0;
  local_1c = (wchar_t *)0x18b8ce5;
  local_9 = param_2;
  System__LStrAddRef(0);
  local_1c = (wchar_t *)0x18b8ced;
  System__LStrAddRef(param_9);
  local_1c = (wchar_t *)0x18b8cf5;
  System__LStrAddRef(param_7);
  local_1c = (wchar_t *)0x18b8cfd;
  System__LStrAddRef(param_6);
  local_1c = (wchar_t *)0x18b8d05;
  System__LStrAddRef(param_5);
  local_1c = (wchar_t *)0x18b8d0d;
  System__LStrAddRef(param_4);
  local_20 = &DAT_018b8faf;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  if (((float10)0.0 < (float10)CONCAT28(param_12,CONCAT44(param_11,param_10))) ||
     (local_1c = (wchar_t *)&stack0xfffffffc, param_8 != '\0')) {
    uStack_28 = 0x8d40;
    uStack_26 = 0x18b;
    local_1c = (wchar_t *)&stack0xfffffffc;
    iVar5 = TVergi_Create(&DAT_013040b8,1);
    uStack_28 = 0x8d4f;
    uStack_26 = 0x18b;
    TVergi__Add(*(undefined4 *)(param_1 + 0xb0),iVar5);
    uStack_28 = param_18;
    uStack_26 = 0;
    uStack_2c = param_17;
    local_30 = param_16;
    local_34 = 0x4000;
    uStack_38 = 0x80000000;
    uStack_3c = 0;
    uStack_40 = 0x18b8d76;
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(param_19 + -8) + 0x48),0);
    *(unkbyte10 *)(iVar5 + 8) = in_ST0;
    *(undefined4 *)(iVar5 + 0x18) = param_10;
    *(undefined4 *)(iVar5 + 0x1c) = param_11;
    *(undefined2 *)(iVar5 + 0x20) = param_12;
    *(undefined4 *)(iVar5 + 0x28) = param_13;
    *(undefined4 *)(iVar5 + 0x2c) = param_14;
    *(undefined2 *)(iVar5 + 0x30) = param_15;
    uStack_40 = 0x18b8dad;
    System__UStrAsg(iVar5 + 0x34,local_8);
    uStack_40 = 0x18b8db8;
    System__UStrAsg(iVar5 + 0x38,param_9);
    *(undefined1 *)(iVar5 + 0x50) = local_9;
    uStack_40 = 0x18b8dd2;
    piVar3 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(param_19 + -8) + 0x5c),L"KPB_FIYATI");
    uStack_40 = 0x18b8dd7;
    (**(code **)(*piVar3 + 0x5c))();
    *(bool *)(iVar5 + 4) = (float10)0.0 < in_ST1;
    uStack_28 = 0x8df2;
    uStack_26 = 0x18b;
    System__UStrAsg(iVar5 + 0x44,param_5);
    uStack_28 = 0x8dfd;
    uStack_26 = 0x18b;
    System__UStrAsg(iVar5 + 0x48,param_4);
    uStack_28 = 0x8e08;
    uStack_26 = 0x18b;
    SysUtils_Trim(param_7,&local_10);
    if (local_10 != 0) {
      uStack_28 = 0x8e1d;
      uStack_26 = 0x18b;
      System__UStrAsg(iVar5 + 0x3c,param_7);
      uStack_28 = 0x8e28;
      uStack_26 = 0x18b;
      System__UStrAsg(iVar5 + 0x40,param_6);
      local_24 = 1;
      uStack_2c = 0x18b8e3d;
      uVar4 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(param_19 + -8) + 0x58),L"EFATURA_TIPI");
      uStack_2c = 0x18b8e45;
      TMyField_GetAsString(uVar4,&stack0xffffffec);
      local_1c = L"OZELMATRAH";
      uStack_2c = 0x18b8e6b;
      cVar2 = TAsGenelCmp_AsIn(*(undefined4 *)(*(int *)(param_19 + -8) + 0x48),unaff_EBX,&local_1c);
      if (cVar2 == '\0') {
        uStack_2c = 0;
        local_30 = 0;
        local_34 = 0;
        uVar4 = *(undefined4 *)(*(int *)(param_19 + -8) + 0x88);
        uStack_38 = 0x18b8e8e;
        TStrings_GetValue(uVar4,param_7,&local_24);
        uStack_38 = 0x18b8e96;
        SysUtils_StrToFloatDef(local_24);
        uStack_28 = (ushort)((unkuint10)in_ST2 >> 0x40);
        uStack_2c = (uint)param_18;
        local_30 = param_17;
        local_34 = param_16;
        uStack_38 = 0x4000;
        uStack_3c = 0x80000000;
        uStack_40 = 0;
        local_44 = 0x8ec1;
        uStack_42 = 0x18b;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(param_19 + -8) + 0x48),0);
        in_ST3 = (float10)CONCAT28(uStack_28,CONCAT44(uStack_2c,local_30)) + in_ST3;
        local_48 = (undefined4)((unkuint10)in_ST3 >> 0x20);
        local_44 = (undefined2)((unkuint10)in_ST3 >> 0x40);
        SysUtils_FloatToStr(&local_20);
        local_44 = 0x8ee5;
        uStack_42 = 0x18b;
        TStrings_SetValue(uVar4,param_7,local_20);
      }
    }
    uStack_28 = 0x8ef0;
    uStack_26 = 0x18b;
    SysUtils_Trim(*(undefined4 *)(iVar5 + 0x48),&local_34);
    if (local_34 != 0) {
      uStack_28 = 0;
      uStack_26 = 0;
      uStack_2c = 0x18b8f09;
      Variants__VarFromUStr(&local_44,*(undefined4 *)(iVar5 + 0x48));
      piVar3 = *(int **)(*(int *)(param_19 + -8) + 0xf8);
      uStack_2c = 0x18b8f25;
      cVar2 = (**(code **)(*piVar3 + 0x298))(piVar3,L"kodu",&local_44);
      if (cVar2 != '\0') {
        uStack_28 = 0x8f3f;
        uStack_26 = 0x18b;
        piVar3 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(param_19 + -8) + 0xf8),L"aciklama");
        uStack_28 = 0x8f47;
        uStack_26 = 0x18b;
        (**(code **)(*piVar3 + 0x74))(piVar3,&local_48);
        uStack_28 = 0x8f52;
        uStack_26 = 0x18b;
        System__UStrAsg(iVar5 + 0x4c,local_48);
      }
    }
  }
  pwVar1 = local_1c;
  *in_FS_OFFSET = local_24;
  local_1c = L"孞\xe58b쉝<";
  local_20 = (undefined *)0x18b8f67;
  System__LStrClr(&local_48,local_24,pwVar1);
  local_20 = (undefined *)0x18b8f6f;
  Variants__VarClr(&local_44);
  local_20 = (undefined *)0x18b8f77;
  System__LStrClr(&local_34);
  local_20 = (undefined *)0x18b8f84;
  System__LStrArrayClr(&local_24,2);
  local_20 = (undefined *)0x18b8f91;
  System__LStrArrayClr(&stack0xffffffec,2);
  local_20 = (undefined *)0x18b8f99;
  System__LStrClr(&local_8);
  local_20 = (undefined *)0x18b8fa6;
  System__LStrArrayClr(&param_4,4);
  local_20 = (undefined *)0x18b8fae;
  System__LStrClr(&param_9);
  return;
}

