// FUN_01a74dc4  entry=01a74dc4  body=862 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Removing unreachable block (ram,0x01a74eda) */

void FUN_01a74dc4(int param_1,int *param_2)

{
  undefined1 *puVar1;
  char cVar2;
  int *piVar3;
  undefined4 uVar4;
  uint uVar5;
  int extraout_EDX;
  undefined4 unaff_EDI;
  int *in_FS_OFFSET;
  undefined1 uVar6;
  undefined1 *local_ac;
  undefined1 local_a8 [4];
  undefined4 local_a4;
  undefined1 local_a0 [16];
  undefined1 local_90 [16];
  wchar_t *local_80;
  undefined4 *local_7c;
  undefined1 *local_78;
  undefined4 local_74;
  undefined4 local_70;
  undefined4 *puStack_6c;
  wchar_t *pwStack_68;
  undefined4 *puStack_64;
  undefined4 local_60;
  undefined4 *puStack_5c;
  undefined1 **ppuStack_58;
  undefined4 uStack_54;
  wchar_t *local_50;
  undefined1 *local_4c;
  undefined4 uStack_48;
  undefined4 uStack_44;
  int *piStack_40;
  undefined4 local_3c;
  int iStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  int local_2c;
  undefined *local_28;
  undefined1 *local_24;
  undefined4 local_c;
  int local_8;
  
  local_24 = &stack0xfffffffc;
  local_8 = 0x14;
  do {
    local_c = 0;
    local_8 = local_8 + -1;
  } while (local_8 != 0);
  LOCK();
  UNLOCK();
  local_28 = &DAT_01a75129;
  local_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_2c;
  puStack_30 = (undefined1 *)0x1a74df6;
  cVar2 = (**(code **)(*param_2 + 0x3c))();
  puVar1 = local_24;
  if (cVar2 == '\0') {
    *in_FS_OFFSET = local_2c;
    local_24 = &LAB_01a75133;
    local_28 = (undefined *)0x1a750bd;
    thunk_FUN_004081d0(&local_ac,3,puVar1);
    local_28 = (undefined *)0x1a750d3;
    FUN_0040a584(local_a0,&DAT_00401304,2);
    local_28 = (undefined *)0x1a750e0;
    thunk_FUN_004081d0(&local_78,2);
    local_28 = (undefined *)0x1a750f3;
    FUN_0040a584(&local_70,&DAT_00401304,2);
    local_28 = (undefined *)0x1a750fb;
    thunk_FUN_004081ac(&local_50);
    local_28 = (undefined *)0x1a7510e;
    FUN_0040a584(&local_4c,&DAT_00401304,2);
    local_28 = (undefined *)0x1a7511b;
    thunk_FUN_004081d0(&local_2c,4);
    local_28 = (undefined *)0x1a75128;
    thunk_FUN_004081d0(&local_c,2);
    return;
  }
  puStack_30 = (undefined1 *)0x1a74e0a;
  piVar3 = (int *)FUN_00471520(&PTR_FUN_0046308c,1);
  uVar6 = 1;
  puStack_34 = &DAT_01a75099;
  iStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_38;
  local_3c = 0x1a74e25;
  puStack_30 = &stack0xfffffffc;
  FUN_0068df0c(param_2,&stack0xffffffe0);
  local_3c = 0x1a74e32;
  FUN_00409d80(unaff_EDI,&DAT_01a75148);
  piStack_40 = piVar3;
  if ((bool)uVar6) {
    local_3c = 0;
    uStack_44 = 0;
    uStack_48 = 7;
    local_4c = (undefined1 *)0x1a74e55;
    FUN_006907a8(param_2,0,0);
  }
  else {
    local_3c = 0;
    uStack_44 = 1;
    uStack_48 = 7;
    local_4c = (undefined1 *)0x1a74e78;
    FUN_006907a8(param_2,0,0);
  }
  local_4c = (undefined1 *)0x1a74e85;
  FUN_0040964c(&local_c,L"HABER_NOTIFY");
  if (*(char *)(param_1 + 0x34) == '\x01') {
    local_4c = (undefined1 *)0x1a74e92;
    uVar4 = FUN_0068ddf4(param_2);
    local_4c = (undefined1 *)0x1a74e9f;
    FUN_0046ff24(uVar4,L"Database",&local_24);
    local_4c = local_24;
    local_50 = L".dbo.";
    uStack_54 = local_c;
    ppuStack_58 = (undefined1 **)0x1a74eb7;
    FUN_00409bc0(&local_c,3);
  }
  ppuStack_58 = (undefined1 **)0x1a74ec2;
  uVar5 = (**(code **)(*piVar3 + 0x54))(piVar3,local_c);
  if (0x7fffffff < uVar5) {
    ppuStack_58 = (undefined1 **)0x1a74ed6;
    FUN_0040964c(&local_8,
                 L"CREATE TABLE HABER_NOTIFY ( BLKODU BIGINT NOT NULL PRIMARY KEY, HABER_BASLIGI VARCHAR(200) COLLATE PXW_TURK_CI_AI, HABER_ICERIGI VARCHAR(500) COLLATE PXW_TURK_CI_AI, HABER_URL VARCHAR(500) COLLATE PXW_TURK_CI_AI, BASLANGIC_TARIHI ASTIMESTAMP,BITIS_TARIHI ASTIMESTAMP,GOSTERILEN_KULLANICILAR BLOB SUB_TYPE 1 SEGMENT SIZE 80, PRG_KODU VARCHAR(500) COLLATE PXW_TURK_CI_AI, GUID VARCHAR(60) COLLATE PXW_TURK_CI_AI, HABER_TURU SMALLINT );"
                );
    ppuStack_58 = (undefined1 **)0x1a74f10;
    FUN_017fb430(param_1,local_8,&local_2c);
    ppuStack_58 = (undefined1 **)0x1a74f1b;
    FUN_0040964c(&local_8,local_2c);
    ppuStack_58 = (undefined1 **)0x1a74f27;
    FUN_00455f9c(&local_4c,0,1);
    ppuStack_58 = &local_4c;
    puStack_5c = (undefined4 *)0x0;
    local_60 = 0;
    puStack_64 = &local_3c;
    pwStack_68 = L"喍뢴\x03";
    FUN_0181934c(param_1,param_2,local_8);
    pwStack_68 = (wchar_t *)0x1a74f4c;
    FUN_0041d5d8(3,&local_50);
    pwStack_68 = local_50;
    puStack_6c = (undefined4 *)0x1a74f5e;
    FUN_017fad5c(param_1,param_2,L"HABER_NOTIFY_UPDATE_GEN");
    goto LAB_01a75083;
  }
  ppuStack_58 = (undefined1 **)0x0;
  puStack_5c = (undefined4 *)0x1a74f73;
  uVar5 = FUN_01812dbc(param_1,param_2,L"HABER_NOTIFY_UPDATE_GEN");
  if (extraout_EDX == 0) {
    if (uVar5 < 2) {
LAB_01a74f89:
      puStack_5c = (undefined4 *)0x1a74f95;
      FUN_00455f9c(&local_70,0,1);
      puStack_5c = &local_70;
      local_60 = 0;
      puStack_64 = (undefined4 *)0x0;
      pwStack_68 = (wchar_t *)&local_60;
      puStack_6c = &local_74;
      local_70 = 0x1a74fb4;
      FUN_017fb430(param_1,L"ALTER TABLE %s ADD PRG_KODU VARCHAR(500) COLLATE PXW_TURK_CI_AI;",
                   &local_78);
      local_80 = L"HABER_NOTIFY";
      local_7c = (undefined4 *)CONCAT31(local_7c._1_3_,0x11);
      local_70 = 0x1a74fcf;
      FUN_00420758(local_78,&local_80,0);
      puStack_6c = (undefined4 *)0x1a74fdb;
      FUN_0181934c(param_1,param_2,local_74);
    }
  }
  else if (extraout_EDX < 0) goto LAB_01a74f89;
  if (extraout_EDX == 0) {
    if (uVar5 < 3) {
LAB_01a74feb:
      puStack_6c = (undefined4 *)0x1a74ffa;
      FUN_00455f9c(local_a0,0,1);
      puStack_6c = (undefined4 *)local_a0;
      local_70 = 0;
      local_74 = 0;
      local_78 = local_90;
      local_7c = &local_a4;
      local_80 = (wchar_t *)0x1a75025;
      FUN_017fb430(param_1,L"ALTER TABLE %s ADD GUID VARCHAR(60) COLLATE PXW_TURK_CI_AI;",local_a8);
      local_7c = (undefined4 *)CONCAT31(local_7c._1_3_,0x11);
      local_80 = (wchar_t *)0x1a75043;
      FUN_00420758(L"HABER_NOTIFY",&local_80,0);
      local_7c = (undefined4 *)0x1a75052;
      FUN_0181934c(param_1,param_2,local_a4);
    }
  }
  else if (extraout_EDX < 0) goto LAB_01a74feb;
  if (extraout_EDX != 0 || uVar5 != 3) {
    puStack_6c = (undefined4 *)0x1a7506e;
    FUN_0041d5d8(3,&local_ac);
    puStack_6c = (undefined4 *)local_ac;
    local_70 = 0x1a75083;
    FUN_017fad5c(param_1,param_2,L"HABER_NOTIFY_UPDATE_GEN");
  }
LAB_01a75083:
  uVar4 = local_60;
  *in_FS_OFFSET = (int)pwStack_68;
  local_60 = 0x1a750a0;
  puStack_64 = (undefined4 *)0x1a75098;
  FUN_00406a1c(piVar3,pwStack_68,uVar4);
  return;
}

