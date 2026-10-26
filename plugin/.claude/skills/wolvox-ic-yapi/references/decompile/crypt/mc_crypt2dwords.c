// madCrypt_crypt2dwords  entry=007ddc4c  body=960 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7ddc4c  madCrypt.crypt2dwords



void madCrypt_crypt2dwords(uint *param_1,uint *param_2,uint *param_3,int param_4,int param_5)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  
  iVar1 = param_5 + -0x1048;
  uVar2 = *param_1 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ *param_2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ uVar3 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ uVar3 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ uVar3 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ uVar3 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ uVar3 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ uVar3 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ *param_3;
  param_3 = param_3 + param_4;
  uVar3 = (*(int *)(iVar1 + (uVar2 >> 0x18) * 4) +
           *(int *)(param_5 + -0xc48 + (uVar2 >> 0x10 & 0xff) * 4) ^
          *(uint *)(param_5 + -0x848 + (uVar2 >> 8 & 0xff) * 4)) +
          *(int *)(param_5 + -0x448 + (uVar2 & 0xff) * 4) ^ uVar3 ^ *param_3;
  *param_2 = (*(int *)(iVar1 + (uVar3 >> 0x18) * 4) +
              *(int *)(param_5 + -0xc48 + (uVar3 >> 0x10 & 0xff) * 4) ^
             *(uint *)(param_5 + -0x848 + (uVar3 >> 8 & 0xff) * 4)) +
             *(int *)(param_5 + -0x448 + (uVar3 & 0xff) * 4) ^ uVar2 ^ param_3[param_4];
  *param_1 = uVar3 ^ (param_3 + param_4)[param_4];
  return;
}

