// TAsEFatura_Wolvox_LoadUserInfo  entry=018cb310  body=1095 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18cb310  AsEFatura_WolvoxU.TAsEFatura_Wolvox.LoadUserInfo
//   0x40a328  System.@AddRefRecord
//   0x40a44c  System.@CopyRecord
//   0x4092d4  System.@UStrLAsg
//   0x41ff84  SysUtils.Format
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409280  System.@UStrAsg
//   0x406c68  System.@SafeIntfAsClass
//   0x1387434  AsEFatura_QNBU.TAsEFatura_QNB.AssingGonderici
//   0x406a0c  System.TObject.Free



void TAsEFatura_Wolvox_LoadUserInfo(int param_1,undefined4 *param_2)

{
  undefined1 *puVar1;
  int *piVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined1 *puStack_6c;
  undefined *puStack_68;
  undefined1 *puStack_64;
  undefined4 uStack_60;
  undefined *puStack_5c;
  undefined1 *puStack_58;
  undefined4 local_48;
  undefined4 local_44;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined1 local_34;
  undefined4 local_30;
  undefined1 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined4 local_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_48 = 0;
  local_44 = 0;
  local_40 = 0;
  local_3c = 0;
  local_28 = 0;
  local_8 = 0;
  local_c = 0;
  local_20 = *param_2;
  uStack_1c = param_2[1];
  uStack_18 = param_2[2];
  uStack_14 = param_2[3];
  local_10 = param_2[4];
  puStack_58 = (undefined1 *)0x18cb34a;
  System__AddRefRecord(&local_20,&DAT_0138f1b0);
  puStack_5c = &DAT_018cb79c;
  uStack_60 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_60;
  puStack_68 = &DAT_018cb757;
  puStack_6c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_6c;
  puStack_64 = &stack0xfffffffc;
  puStack_58 = &stack0xfffffffc;
  System__CopyRecord(param_1 + 0x138,&local_20,&DAT_0138f1b0);
  System__UStrLAsg(&local_8,L"WS_USER");
  System__UStrLAsg(&local_c,L"WS_PWD");
  uVar5 = 0;
  uVar4 = 0;
  local_38 = local_8;
  local_34 = 0x11;
  local_30 = local_c;
  local_2c = 0x11;
  SysUtils_Format(L"SELECT FIRMA_KODU, %s AS WS_USER, ENDECRYPT(COALESCE(%s,\'\'), -8) AS WS_PWD FROM EFATURA_AYAR"
               ,&local_38,1,&local_28);
  local_24 = TAsGenelCmp_QueryCreate(*(undefined4 *)(param_1 + 0x48),*(undefined4 *)(param_1 + 0x4c),local_28,
                          uVar4,uVar5);
  piVar2 = (int *)TDataSet_FieldByName(local_24,L"WS_USER");
  (**(code **)(*piVar2 + 0x74))(piVar2,&local_3c);
  System__UStrAsg(param_1 + 0x124,local_3c);
  piVar2 = (int *)TDataSet_FieldByName(local_24,L"WS_PWD");
  (**(code **)(*piVar2 + 0x74))(piVar2,&local_40);
  System__UStrAsg(param_1 + 0x128,local_40);
  if ((char)local_10 != '\0') {
    System__UStrAsg(param_1 + 0x124,L"edm_gibuserlist");
    System__UStrAsg(param_1 + 0x128,L"edm_gibuserlist");
  }
  if (*(char *)(param_1 + 0x34) == '\x01') {
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_0138cf30);
    iVar3 = iVar3 + 0x40;
    piVar2 = (int *)TDataSet_FieldByName(local_24,L"FIRMA_KODU");
    (**(code **)(*piVar2 + 0x74))(piVar2,&local_44);
    System__UStrAsg(iVar3,local_44);
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_0138cf30);
    System__UStrAsg(iVar3 + 0x44,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_0138cf30);
    System__UStrAsg(iVar3 + 0x48,*(undefined4 *)(param_1 + 0x128));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b4004);
    iVar3 = iVar3 + 0x3c;
    piVar2 = (int *)TDataSet_FieldByName(local_24,L"FIRMA_KODU");
    (**(code **)(*piVar2 + 0x74))(piVar2,&local_48);
    System__UStrAsg(iVar3,local_48);
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b4004);
    System__UStrAsg(iVar3 + 0x40,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b4004);
    System__UStrAsg(iVar3 + 0x44,*(undefined4 *)(param_1 + 0x128));
  }
  if (*(char *)(param_1 + 0x34) == '\x02') {
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_0139150c);
    System__UStrAsg(iVar3 + 0x3c,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_0139150c);
    System__UStrAsg(iVar3 + 0x40,*(undefined4 *)(param_1 + 0x128));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b29b0);
    System__UStrAsg(iVar3 + 0x38,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b29b0);
    System__UStrAsg(iVar3 + 0x3c,*(undefined4 *)(param_1 + 0x128));
  }
  if (*(char *)(param_1 + 0x34) == '\x03') {
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_0138a170);
    System__UStrAsg(iVar3 + 0x3c,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_0138a170);
    System__UStrAsg(iVar3 + 0x40,*(undefined4 *)(param_1 + 0x128));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b1684);
    System__UStrAsg(iVar3 + 0x38,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b1684);
    System__UStrAsg(iVar3 + 0x3c,*(undefined4 *)(param_1 + 0x128));
  }
  if (*(char *)(param_1 + 0x34) == '\x04') {
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_01385fac);
    System__UStrAsg(iVar3 + 0x3c,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_01385fac);
    System__UStrAsg(iVar3 + 0x40,*(undefined4 *)(param_1 + 0x128));
    uVar5 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_01385fac);
    TAsEFatura_QNB_AssingGonderici(uVar5,&local_20);
  }
  if (*(char *)(param_1 + 0x34) == '\x05') {
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_01301a1c);
    System__UStrAsg(iVar3 + 0x3c,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_01301a1c);
    System__UStrAsg(iVar3 + 0x40,*(undefined4 *)(param_1 + 0x128));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(param_1 + 0x44),&PTR_FUN_01301a1c);
    System__UStrAsg(iVar3 + 0x5c,local_20);
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b0640);
    System__UStrAsg(iVar3 + 0x38,*(undefined4 *)(param_1 + 0x124));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b0640);
    System__UStrAsg(iVar3 + 0x3c,*(undefined4 *)(param_1 + 0x128));
    iVar3 = System__SafeIntfAsClass(*(undefined4 *)(*(int *)(param_1 + 0x104) + 0x4c),&PTR_FUN_018b0640);
    System__UStrAsg(iVar3 + 100,local_20);
  }
  puVar1 = puStack_6c;
  *in_FS_OFFSET = uVar4;
  puStack_6c = &LAB_018cb75e;
  TObject_Free(local_24,uVar4,puVar1);
  return;
}

