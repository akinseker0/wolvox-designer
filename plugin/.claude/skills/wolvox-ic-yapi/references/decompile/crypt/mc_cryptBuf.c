// madCrypt_cryptBuf  entry=007de114  body=480 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7de114  madCrypt.cryptBuf
//   0x40867c  System.@LStrAddRef
//   0x408060  System.@EnsureAnsiString
//   0x40823c  System.@LStrLen
//   0x40868c  System.@LStrToPChar
//   0x7de00c  madCrypt.SetPassword
//   0x7ddc20  madCrypt.SwapDword
//   0x7ddc4c  madCrypt.crypt2dwords
//   0x407e34  System.@LStrClr



void madCrypt_cryptBuf(uint *param_1,uint param_2,char param_3,char param_4,int param_5,int param_6,
                 undefined4 param_7)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  uint uVar4;
  int iVar5;
  undefined4 *puVar6;
  undefined4 *puVar7;
  undefined4 *in_FS_OFFSET;
  byte bVar8;
  undefined4 uStack_107c;
  undefined *puStack_1078;
  undefined1 *puStack_1074;
  uint local_1064;
  undefined4 local_1060;
  int local_105c;
  undefined4 local_1058;
  undefined4 *local_1054;
  char local_104d;
  undefined4 local_104c [18];
  uint *puStack_1004;
  undefined4 local_4c [17];
  undefined4 local_8;
  
  bVar8 = 0;
  puStack_1074 = (undefined1 *)0x7de136;
  local_104d = param_3;
  puStack_1004 = param_1;
  System__LStrAddRef(param_7);
  puStack_1078 = &DAT_007de2f4;
  uStack_107c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_107c;
  puVar6 = &DAT_02684a84;
  puVar7 = local_4c;
  for (iVar5 = 0x12; iVar5 != 0; iVar5 = iVar5 + -1) {
    *puVar7 = *puVar6;
    puVar6 = puVar6 + (uint)bVar8 * -2 + 1;
    puVar7 = puVar7 + (uint)bVar8 * -2 + 1;
  }
  puVar6 = &DAT_02684acc;
  puVar7 = local_104c;
  for (iVar5 = 0x400; iVar5 != 0; iVar5 = iVar5 + -1) {
    *puVar7 = *puVar6;
    puVar6 = puVar6 + (uint)bVar8 * -2 + 1;
    puVar7 = puVar7 + (uint)bVar8 * -2 + 1;
  }
  puStack_1074 = &stack0xfffffffc;
  System__EnsureAnsiString(&param_7,0,0,&stack0xfffffffc);
  uVar2 = System__LStrLen();
  uVar3 = System__LStrToPChar(param_7);
  madCrypt_SetPassword(uVar3,uVar2);
  if (local_104d == '\0') {
    local_1054 = &local_8;
    local_1058 = 0xffffffff;
  }
  else {
    local_1054 = local_4c;
    local_1058 = 1;
  }
  local_1064 = param_2 >> 3;
  if (-1 < (int)(local_1064 - 1)) {
    do {
      if (param_6 == 0 && param_5 == 0) {
        if (param_4 == '\0') {
          local_105c = madCrypt_SwapDword(*param_1);
          local_1060 = madCrypt_SwapDword(param_1[1]);
          madCrypt_crypt2dwords(&local_105c,&local_1060,local_1054,local_1058);
          uVar4 = madCrypt_SwapDword(local_105c);
          *param_1 = uVar4;
          uVar4 = madCrypt_SwapDword(local_1060);
          param_1[1] = uVar4;
        }
        else {
          madCrypt_crypt2dwords(param_1 + 1,param_1,local_1054,local_1058);
        }
      }
      else {
        local_105c = 7;
        do {
          *(char *)((int)&param_5 + local_105c) = *(char *)((int)&param_5 + local_105c) + '\x01';
          if (*(char *)((int)&param_5 + local_105c) != '\0') break;
          local_105c = local_105c + -1;
        } while (local_105c != -1);
        local_105c = madCrypt_SwapDword(param_5);
        local_1060 = madCrypt_SwapDword(param_6);
        madCrypt_crypt2dwords(&local_105c,&local_1060,local_1054,local_1058);
        uVar4 = madCrypt_SwapDword(local_105c);
        *param_1 = *param_1 ^ uVar4;
        uVar4 = madCrypt_SwapDword(local_1060);
        param_1[1] = param_1[1] ^ uVar4;
      }
      param_1 = param_1 + 2;
      local_1064 = local_1064 - 1;
    } while (local_1064 != 0);
  }
  puVar1 = puStack_1074;
  *in_FS_OFFSET = uStack_107c;
  puStack_1074 = &LAB_007de2fb;
  puStack_1078 = (undefined *)0x7de2f3;
  System__LStrClr(&param_7,uStack_107c,puVar1);
  return;
}

