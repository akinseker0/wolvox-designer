// madCrypt_SetPassword  entry=007de00c  body=261 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7de00c  madCrypt.SetPassword
//   0x7ddc4c  madCrypt.crypt2dwords



void madCrypt_SetPassword(int param_1,uint param_2,undefined4 param_3,int param_4)

{
  uint *puVar1;
  uint uVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  undefined4 local_14;
  undefined4 local_10;
  uint local_c;
  int local_8;
  
  uVar2 = 0;
  iVar4 = 0x12;
  puVar1 = (uint *)(param_4 + -0x48);
  do {
    *puVar1 = *puVar1 ^ (uint)*(byte *)(param_1 + (uVar2 + 1) % param_2) * 0x10000 +
                        (uint)*(byte *)(param_1 + uVar2) * 0x1000000 +
                        (uint)*(byte *)(param_1 + (uVar2 + 2) % param_2) * 0x100 +
                        (uint)*(byte *)(param_1 + (uVar2 + 3) % param_2);
    uVar2 = (uVar2 + 4) % param_2;
    puVar1 = puVar1 + 1;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  local_10 = 0;
  local_14 = 0;
  iVar4 = 0;
  local_c = param_2;
  local_8 = param_1;
  do {
    madCrypt_crypt2dwords(&local_10,&local_14,param_4 + -0x48,1);
    *(undefined4 *)(param_4 + -0x48 + iVar4 * 8) = local_10;
    *(undefined4 *)(param_4 + -0x44 + iVar4 * 8) = local_14;
    iVar4 = iVar4 + 1;
  } while (iVar4 != 9);
  iVar5 = 4;
  iVar4 = param_4 + -0x1048;
  do {
    iVar3 = 0;
    do {
      madCrypt_crypt2dwords(&local_10,&local_14,param_4 + -0x48,1);
      *(undefined4 *)(iVar4 + iVar3 * 8) = local_10;
      *(undefined4 *)(iVar4 + 4 + iVar3 * 8) = local_14;
      iVar3 = iVar3 + 1;
    } while (iVar3 != 0x80);
    iVar4 = iVar4 + 0x400;
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  return;
}

