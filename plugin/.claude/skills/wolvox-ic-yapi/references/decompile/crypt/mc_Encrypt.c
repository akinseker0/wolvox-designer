// madCrypt_Encrypt  entry=007de304  body=148 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7de304  madCrypt.Encrypt
//   0x4086a4  System.InternalUniqueString
//   0x408060  System.@EnsureAnsiString
//   0x40823c  System.@LStrLen
//   0x408970  System.@LStrSetLength
//   0x7de114  madCrypt.cryptBuf



void madCrypt_Encrypt(int *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5)

{
  uint uVar1;
  int iVar2;
  undefined4 uVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  undefined4 uVar7;
  undefined1 local_c;
  
  if (*param_1 != 0) {
    System_InternalUniqueString(param_1);
    System__EnsureAnsiString(param_1,0);
    uVar1 = System__LStrLen();
    iVar4 = 8 - (uVar1 & 7);
    iVar6 = iVar4 + uVar1;
    System__LStrSetLength(param_1,iVar6,0);
    iVar5 = uVar1 + 1;
    if (iVar5 <= iVar6) {
      iVar6 = (iVar6 - iVar5) + 1;
      do {
        iVar2 = System_InternalUniqueString(param_1);
        local_c = (undefined1)iVar4;
        *(undefined1 *)(iVar2 + -1 + iVar5) = local_c;
        iVar5 = iVar5 + 1;
        iVar6 = iVar6 + -1;
      } while (iVar6 != 0);
    }
    uVar7 = 0;
    System__EnsureAnsiString(param_1,0);
    uVar3 = System__LStrLen();
    madCrypt_cryptBuf(*param_1,uVar3,1,uVar7,param_4,param_5,param_2);
  }
  return;
}

