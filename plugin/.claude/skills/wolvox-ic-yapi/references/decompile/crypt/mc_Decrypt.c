// madCrypt_Decrypt  entry=007de398  body=186 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7de398  madCrypt.Decrypt
//   0x408060  System.@EnsureAnsiString
//   0x40823c  System.@LStrLen
//   0x4086a4  System.InternalUniqueString
//   0x7de114  madCrypt.cryptBuf
//   0x408770  System.@LStrDelete



void madCrypt_Decrypt(int *param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  byte bVar1;
  bool bVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  
  System__EnsureAnsiString(param_1,0);
  iVar3 = System__LStrLen();
  if (0 < iVar3) {
    System_InternalUniqueString(param_1);
    madCrypt_cryptBuf(*param_1,iVar3,param_5 != 0 || param_4 != 0,0,param_4,param_5,param_2);
    bVar1 = *(byte *)(*param_1 + -1 + iVar3);
    if ((bVar1 < 9) && (bVar1 != 0)) {
      bVar2 = true;
      iVar4 = bVar1 - 1;
      if (0 < iVar4) {
        iVar5 = 1;
        do {
          if (*(char *)(*param_1 + -1 + (iVar3 - iVar5)) != *(char *)(*param_1 + -1 + iVar3)) {
            bVar2 = false;
            break;
          }
          iVar5 = iVar5 + 1;
          iVar4 = iVar4 + -1;
        } while (iVar4 != 0);
      }
      if (bVar2) {
        System__EnsureAnsiString(param_1,0);
        iVar4 = System__LStrLen();
        System__LStrDelete(param_1,(iVar4 + 1) - (uint)*(byte *)(*param_1 + -1 + iVar3),8);
      }
    }
  }
  return;
}

