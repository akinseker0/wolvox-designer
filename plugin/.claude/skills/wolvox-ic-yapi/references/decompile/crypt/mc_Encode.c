// madCrypt_Encode  entry=007de454  body=310 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7de454  madCrypt.Encode
//   0x407e34  System.@LStrClr
//   0x408970  System.@LStrSetLength



uint madCrypt_Encode(byte *param_1,int param_2,undefined4 *param_3)

{
  byte bVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  char *pcVar5;
  
  if (param_2 < 1) {
    uVar3 = System__LStrClr(param_3);
  }
  else {
    System__LStrSetLength(param_3,((param_2 + 2) / 3) * 4,0);
    pcVar5 = (char *)*param_3;
    iVar2 = param_2 / 3;
    if (0 < iVar2) {
      do {
        uVar3 = (uint)*param_1 * 0x10000 + (uint)param_1[1] * 0x100 + (uint)param_1[2];
        *pcVar5 = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar3 >> 0x12) + 1];
        pcVar5[1] = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar3 >> 0xc & 0x3f) + 1];
        pcVar5[2] = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar3 >> 6 & 0x3f) + 1];
        pcVar5[3] = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar3 & 0x3f) + 1];
        pcVar5 = pcVar5 + 4;
        param_1 = param_1 + 3;
        iVar2 = iVar2 + -1;
      } while (iVar2 != 0);
    }
    uVar3 = param_2 / 3;
    if (param_2 % 3 == 1) {
      bVar1 = *param_1;
      *pcVar5 = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(bVar1 >> 2) + 1];
      uVar3 = (uint)(byte)s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(bVar1 & 3) * 0x10 + 1];
      pcVar5[1] = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(bVar1 & 3) * 0x10 + 1];
      pcVar5[2] = '=';
      pcVar5[3] = '=';
    }
    else if (param_2 % 3 == 2) {
      uVar4 = (uint)*param_1 * 0x10000 + (uint)param_1[1] * 0x100;
      *pcVar5 = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar4 >> 0x12) + 1];
      pcVar5[1] = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar4 >> 0xc & 0x3f) + 1];
      uVar3 = (uint)(byte)s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar4 >> 6 & 0x3f) + 1];
      pcVar5[2] = s__ABCDEFGHIJKLMNOPQRSTUVWXYZabcde_02685acb[(uVar4 >> 6 & 0x3f) + 1];
      pcVar5[3] = '=';
    }
  }
  return uVar3;
}

